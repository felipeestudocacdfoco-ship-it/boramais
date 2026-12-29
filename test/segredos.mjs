// Procura chaves secretas nos arquivos do repositório, inclusive dentro de .zip. Diz onde está, nunca mostra o valor.
// O mesmo arquivo existe no repositório do servidor. No público (com public/index.html) também recusa banco e relatórios.
//   node segredos.mjs             os arquivos de agora
//   node segredos.mjs --historia  também tudo o que já foi enviado um dia
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { inflateRawSync } from 'node:zlib'
const raiz = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: import.meta.dirname, encoding: 'utf8' }).trim(), publico = existsSync(raiz + '/public/index.html')
const TIPOS = {
  'chave secreta do Supabase': /\bsb_secret_[\w-]{16,}/g, 'acesso pessoal do Supabase': /\bsbp_[0-9a-f]{32,}/g, 'chave do Stripe': /\b[sr]k_(?:live|test)_[A-Za-z0-9]{20,}/g, 'segredo de webhook': /\bwhsec_[A-Za-z0-9+/]{24,}/g,
  'chave do Resend': /\bre_[A-Za-z0-9]{6,12}_[A-Za-z0-9]{16,}/g, 'chave do Google': /\bAIza[\w-]{35}/g, 'acesso do Google': /\bya29\.[\w-]{40,}/g, 'acesso do GitHub': /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{60,})/g,
  'chave da Anthropic': /\bsk-ant-[\w-]{30,}/g, 'chave da OpenAI': /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/g, 'chave da AWS': /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, 'acesso do Netlify': /\bnf[pc]_[A-Za-z0-9]{36,}/g,
  'chave privada': /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----\s*(?:\\n)?[A-Za-z0-9+/=]{40,}/g, 'endereço do banco com senha': /\bpostgres(?:ql)?:\/\/[^\s:/@'"`<>$]+:[^\s@'"`<>$*[\]{}]{6,}@/g,
}
const jwt = /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{20,}/g
const dizer = (t) => { try { return JSON.parse(Buffer.from(t.split('.')[1], 'base64url')) } catch { return {} } }
export function achar(texto) {
  const r = []
  for (const [tipo, ex] of Object.entries(TIPOS)) for (const m of texto.matchAll(ex)) r.push([tipo, m.index])
  for (const m of texto.matchAll(jwt)) if (dizer(m[0]).role !== 'anon') r.push(['acesso assinado (JWT)', m.index])
  return r
}
function* abrirZip(b) {
  let f = b.length - 22; while (f >= 0 && b.readUInt32LE(f) !== 0x06054b50) f--
  if (f < 0) throw Error('zip que não abre')
  for (let i = 0, p = b.readUInt32LE(f + 16), n = b.readUInt16LE(f + 10); i < n; i++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw Error('zip que não abre')
    const modo = b.readUInt16LE(p + 10), tam = b.readUInt32LE(p + 20), nome = b.toString('utf8', p + 46, p + 46 + b.readUInt16LE(p + 28)), l = b.readUInt32LE(p + 42), ini = l + 30 + b.readUInt16LE(l + 26) + b.readUInt16LE(l + 28)
    if (b.readUInt16LE(p + 8) & 1) throw Error('zip com senha')
    if (tam) yield [nome, modo === 8 ? inflateRawSync(b.subarray(ini, ini + tam), { maxOutputLength: 2e8 }) : b.subarray(ini, ini + tam)]
    p += 46 + b.readUInt16LE(p + 28) + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32)
  }
}
const problemas = []
const PROIBIDOS = /(^|\/)(\.env(\.(?!example$|exemplo$)[^/]*)?|[^/]+\.(jks|keystore|p12|pfx|pem|key)|id_rsa|service-account[^/]*\.json)$/i, SO_NO_PRIVADO = /\.(sql|dump|bak)$|(^|\/)(supabase|relat[oó]rios?|auditoria)(\/|[^/]*\.md$)/i
function olhar(nome, b) {
  if (PROIBIDOS.test(nome)) problemas.push(`${nome}: arquivo de chave ou senha`)
  if (publico && SO_NO_PRIVADO.test(nome)) problemas.push(`${nome}: banco e relatórios ficam só no repositório privado`)
  if (b.length > 4 && b.readUInt32LE(0) === 0x04034b50) { try { for (const [n, c] of abrirZip(b)) olhar(`${nome} > ${n}`, c) } catch (e) { problemas.push(`${nome}: ${e.message}`) } return }
  const t = b.toString('latin1'); for (const [tipo, i] of achar(t)) problemas.push(`${nome}:${t.slice(0, i).split('\n').length}: ${tipo}`)
}
// novos ainda não enviados também contam; o que o .gitignore tira, não
const lista = [...new Set(execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: raiz, encoding: 'utf8', maxBuffer: 1e8 }).split('\0'))].filter((f) => f && existsSync(`${raiz}/${f}`) && statSync(`${raiz}/${f}`).isFile())
for (const f of lista) olhar(f, readFileSync(`${raiz}/${f}`))
if (process.argv.includes('--historia')) {
  const g = spawn('git', ['log', '--all', '-p', '--no-color', '--no-textconv', '--format=@@commit %h'], { cwd: raiz }); let c = '', f = ''; const ja = new Set()
  for await (const l of createInterface({ input: g.stdout })) {
    if (l.startsWith('@@commit ')) c = l.slice(9); else if (l.startsWith('+++ ')) f = l.slice(6)
    else if (l[0] === '+') for (const [tipo] of achar(l)) { const k = f + tipo; if (!ja.has(k)) { ja.add(k); problemas.push(`${f}, enviado em ${c}: ${tipo}`) } }
  }
}
for (const p of problemas) console.log('FALHOU ' + p)
console.log(problemas.length ? 'Achou o que não pode ficar aqui. Uma chave que já foi enviada precisa ser trocada no serviço dela: apagar o arquivo não basta.' : `Segredos: ${lista.length} arquivos, nada encontrado.`)
process.exit(problemas.length ? 1 : 0)
