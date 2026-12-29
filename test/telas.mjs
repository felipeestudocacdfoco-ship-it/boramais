// Abre as telas principais do site no celular e no computador, com pessoas inventadas. As respostas do banco vêm de public/previa.json: nada chega à produção.
//   FOTOS=pasta guarda uma imagem de cada tela. SO=ativo abre só as telas de uma pessoa.
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const PUB = join(import.meta.dirname, '../public'), dados = JSON.parse(readFileSync(PUB + '/previa.json', 'utf8')), FOTOS = process.env.FOTOS; if (FOTOS) mkdirSync(FOTOS, { recursive: true })
const pacote = (p) => { for (const base of [import.meta.dirname + '/node_modules/', process.env.PACOTES + '/']) if (existsSync(base + p)) return base + p; throw Error('Falta instalar: npm ci --prefix test') }
const CDN = { tailwind: pacote('@tailwindcss/browser/dist/index.global.js'), supabase: pacote('@supabase/supabase-js/dist/umd/supabase.js') }
const TIPO = { html: 'text/html; charset=utf-8', webp: 'image/webp', woff2: 'font/woff2', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png' }
// os mesmos cabeçalhos de segurança do Netlify, menos o que obriga https
const cabecalhos = (u) => { const r = {}; let vale = false; for (const l of readFileSync(PUB + '/_headers', 'utf8').split('\n')) { if (l[0] === '/') vale = l.trim() === '/*' || l.trim() === u; else if (vale && l.trim() && l[0] !== '#') { const i = l.indexOf(':'); r[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace('; upgrade-insecure-requests', '') } } return r }
const web = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = join(PUB, u === '/' ? 'index.html' : u); if (!f.startsWith(PUB) || !/\.\w+$/.test(f) || !existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { ...cabecalhos(u), 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }).end(readFileSync(f)) })
await new Promise((ok) => web.listen(0, '127.0.0.1', ok)); const site = `http://localhost:${web.address().port}/`
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), mesma = (a) => JSON.stringify(Object.entries(a || {}).sort()), REF = 'https://araabdfbjbwuzpwffgkl.supabase.co/'
const faltas = new Map(), ruins = []; let n = 0
const T = (nome, ok, x) => { n++; if (!ok) { ruins.push(nome); console.log('FALHOU ' + nome + (x ? ': ' + String(x).slice(0, 400) : '')) } }
const nav = await chromium.launch()
async function abrir(quem, largura) {
  const p = dados.pessoas[quem], c = await nav.newContext({ viewport: { width: largura, height: largura > 600 ? 800 : 760 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' }), erros = []
  await c.clock.install({ time: dados.agora * 1000 })
  // a última rota registrada vale primeiro: o que não é do site, do CDN nem do banco de mentira é recusado
  await c.route('**/*', (r) => (r.request().url().startsWith(site) || /^(data|blob|about):/.test(r.request().url()) ? r.continue() : r.abort()))
  await c.route('https://cdn.jsdelivr.net/**', (r) => r.fulfill({ path: r.request().url().includes('tailwind') ? CDN.tailwind : CDN.supabase, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }))
  await c.route(REF + '**', (r) => {
    const q = r.request(), headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, nome = q.url().split('/rpc/')[1]
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers }); if (!nome) return r.fulfill({ status: 200, headers, json: {} })
    const l = p.chamadas[nome]
    // função que a gravação não conhece responde como num banco que ainda não a tem: o site precisa aguentar
    if (!l) { faltas.set(nome, quem); return r.fulfill({ status: 404, headers, json: { code: 'PGRST202', message: 'função ainda não existe', hint: null } }) }
    const v = dados.respostas[(l.find(([a]) => mesma(a) === mesma(q.postDataJSON())) || l[0])[1]]
    return v.erro ? r.fulfill({ status: 400, headers, json: v.erro }) : r.fulfill({ status: 200, headers, json: v.dado })
  })
  if (p.id) await c.addInitScript((s) => { if (window.parent === window) localStorage.setItem('bmb.sessao', s) }, JSON.stringify({ access_token: `${b64({ alg: 'HS256' })}.${b64({ sub: p.id, exp: dados.agora + 9e6 })}.x`, refresh_token: 'r', token_type: 'bearer', expires_in: 9e6, expires_at: dados.agora + 9e6, user: { id: p.id, email: 'pessoa@exemplo.test' } }))
  const g = await c.newPage(); g.setDefaultTimeout(8000)
  g.on('pageerror', (e) => erros.push(e.message)); g.on('console', (m) => /Content Security|Refused to|Trusted/i.test(m.text()) && erros.push(m.text()))
  return { c, g, erros }
}
const EXTRAS = { visitante: [['ajuda', 'Ajuda'], ['ajuda/contato', 'Ajuda: suporte']], ativo: [['ajuda', 'Ajuda']] }
async function percorrer(quem, largura, telas) {
  const { c, g, erros } = await abrir(quem, largura), onde = `${quem}, ${largura > 600 ? 'computador' : 'celular'}`
  await g.goto(site + '#/' + telas[0][0]); await g.waitForFunction(() => document.documentElement.classList.contains('pronto'))
  for (const [rota, nome] of telas) {
    erros.length = 0
    await g.evaluate((r) => { for (const d of document.querySelectorAll('dialog[open]:not(.nf)')) d.close(); location.hash = '#/' + r }, rota)
    // pronto = o conteúdo parou de mudar e não há mais esqueleto de carregamento
    const calmo = await g.waitForFunction(() => { const m = document.querySelector('#conteudo'), t = m?.innerText.trim() || ''; const s = (window.__t ||= { t: '', n: 0 }); s.n = t && t === s.t && !m.querySelector('.esqueleto') ? s.n + 1 : 0; s.t = t; return s.n > 3 }, null, { polling: 60, timeout: 6000 }).then(() => true, () => false)
    await g.evaluate(() => { window.__t = null })
    const r = await g.evaluate(() => ({ texto: document.querySelector('#conteudo').innerText.trim(), titulo: Boolean(document.querySelector('#conteudo h1, header h1, h1')), sobra: document.documentElement.scrollWidth - innerWidth }))
    T(`${onde}, ${nome}: abre`, calmo && r.texto.length > 15, r.texto || 'vazia'); T(`${onde}, ${nome}: cabe na largura`, r.sobra <= 0, r.sobra + ' px a mais')
    T(`${onde}, ${nome}: sem erro de código nem bloqueio`, !erros.length, erros.join(' | '))
    if (FOTOS) await g.screenshot({ path: `${FOTOS}/${quem}-${largura}-${rota.replaceAll('/', '_')}.png` })
  }
  await c.close()
}
async function ajuda(largura) {
  const { c, g } = await abrir('visitante', largura), onde = largura > 600 ? 'computador' : 'celular'; await g.goto(site + '#/ajuda')
  const busca = g.getByLabel('Buscar na Ajuda'), achou = g.getByLabel('Resultado da busca')
  await busca.fill('denuncia'); T(`Ajuda, ${onde}: a busca acha sem acento`, await achou.getByText('O que acontece depois que eu denuncio?').isVisible())
  await achou.getByText('O que acontece depois que eu denuncio?').click(); T(`Ajuda, ${onde}: a resposta abre`, await achou.getByText('A equipe analisa e pode').isVisible())
  await busca.fill('zzzz'); T(`Ajuda, ${onde}: sem resposta, oferece o suporte`, await achou.getByRole('link', { name: 'Problema no app' }).isVisible())
  const m = decodeURIComponent(await achou.getByRole('link', { name: 'Problema no app' }).getAttribute('href')); T(`Ajuda, ${onde}: o e-mail já vai com o assunto`, m.startsWith('mailto:') && m.includes('subject=[Problema] Altiplano'), m)
  await c.close()
}
const tarefas = []
for (const quem of Object.keys(dados.pessoas).filter((q) => !process.env.SO || q === process.env.SO)) for (const l of [360, 1280]) {
  const t = [...dados.pessoas[quem].telas, ...(EXTRAS[quem] || [])]; for (let i = 0; i < t.length; i += 15) tarefas.push(() => percorrer(quem, l, t.slice(i, i + 15)))
}
if (!process.env.SO) tarefas.push(() => ajuda(360), () => ajuda(1280))
await Promise.all(Array.from({ length: 4 }, async () => { for (let t; (t = tarefas.shift());) await t().catch((e) => T('percorrer', false, e.message)) }))
await nav.close(); web.close()
if (faltas.size) console.log('Funções que a gravação não tem (o site abriu sem elas): ' + [...faltas.keys()].sort().join(', '))
console.log(ruins.length ? `${ruins.length} de ${n} checagens falharam.` : `Telas: ${n} checagens passaram.`)
process.exit(ruins.length ? 1 : 0)
