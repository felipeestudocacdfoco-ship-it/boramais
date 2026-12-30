// Recalcula em public/_headers o hash de cada script embutido nas páginas.
// Rode depois de mudar um script de public/index.html ou public/empresa/index.html:
//   node scripts/atualizar-csp.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const pasta = new URL('../public/', import.meta.url)
const hashes = new Set()
for (const pagina of ['index.html', 'empresa/index.html', 'agendar.html']) {
  if (!existsSync(new URL(pagina, pasta))) continue // a parte de empresas ainda não está publicada
  const html = readFileSync(new URL(pagina, pasta), 'utf8')
  for (const [, atributos, codigo] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=|\btype="(?!module|text\/javascript)/.test(atributos)) continue // com endereço ou só dados: não precisa
    hashes.add(`'sha256-${createHash('sha256').update(codigo).digest('base64')}'`)
  }
}
const arquivo = new URL('_headers', pasta), antes = readFileSync(arquivo, 'utf8')
const depois = antes.replace(/(script-src [^;]*?)(?: 'sha256-[^']+')+/, (_, inicio) => inicio + ' ' + [...hashes].join(' '))
writeFileSync(arquivo, depois)
console.log(hashes.size + ' scripts. ' + (antes === depois ? 'Nada mudou.' : 'Cabeçalho atualizado.'))
