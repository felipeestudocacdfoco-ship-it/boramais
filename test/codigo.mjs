// Confere o que quebra o site inteiro sem dar aviso: erro de escrita no JavaScript e hash errado no _headers. Não precisa de internet nem de pacotes.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
const raiz = join(import.meta.dirname, '..'), pub = join(raiz, 'public'), tmp = mkdtempSync(join(tmpdir(), 'codigo-'))
let ruim = 0
const falha = (t) => { ruim++; console.log('FALHOU ' + t) }
const arquivos = (p) => readdirSync(p, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name))
const conferir = (codigo, modulo, onde, linha = 1) => {
  const f = join(tmp, modulo ? 'x.mjs' : 'x.cjs'); writeFileSync(f, '\n'.repeat(linha - 1) + codigo)
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }) } catch (e) { falha(`${onde}: ${String(e.stderr).replaceAll(f, onde).split('\n').slice(0, 5).join('\n  ').slice(0, 600)}`) }
}
let scripts = 0
const politica = readFileSync(join(pub, '_headers'), 'utf8')
for (const f of arquivos(pub)) {
  const nome = relative(raiz, f)
  if (f.endsWith('.js')) { scripts++; conferir(readFileSync(f, 'utf8'), false, nome) }
  if (f.endsWith('.json')) { try { JSON.parse(readFileSync(f, 'utf8')) } catch (e) { falha(`${nome}: ${e.message}`) } }
  if (!f.endsWith('.html')) continue
  const html = readFileSync(f, 'utf8')
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const linha = html.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length
    if (/type="application\/(ld\+)?json"/.test(m[1])) { try { JSON.parse(m[2]) } catch (e) { falha(`${nome}:${linha}: ${e.message}`) } continue }
    if (/\bsrc=/.test(m[1])) { if (/src="https:/.test(m[1]) && !/integrity="sha384-/.test(m[1])) falha(`${nome}:${linha}: script de fora sem integrity`); continue }
    scripts++; conferir(m[2], /type="module"/.test(m[1]), nome, linha)
    const hash = `'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`
    if (!politica.includes(hash)) falha(`${nome}:${linha}: o _headers não tem o hash deste script, e o navegador vai bloquear. Rode: node scripts/atualizar-csp.mjs`)
  }
}
try { execFileSync(process.execPath, [join(raiz, 'scripts/idiomas.mjs')], { stdio: 'pipe' }) } catch (e) { falha('idiomas: ' + String(e.stdout).trim()) }
rmSync(tmp, { recursive: true })
console.log(ruim ? `${ruim} problema(s) no código.` : `Código: ${scripts} scripts sem erro, e o _headers combina com eles.`)
process.exit(ruim ? 1 : 0)
