// Confere os dicionários de public/idiomas: a frase em português ainda existe no código, os dois idiomas têm as mesmas frases e nenhum {0} se perdeu.
//   node scripts/idiomas.mjs
// Chave com § na frente é frase fixa que vem do banco (nomes das etapas e metas): aqui não dá para conferir.
// Mudou uma frase em public/index.html? Mude a mesma frase (a chave) em en.json e es.json. Sem isso ela aparece em português, e este teste avisa.
import { readFileSync } from 'node:fs'
const ler = (p) => readFileSync(new URL('../public/' + p, import.meta.url), 'utf8')
const fonte = ler('index.html').replace(/\\(['"`])/g, '$1').replace(/\\u([0-9a-f]{4})/g, (_, x) => String.fromCharCode(parseInt(x, 16))), dics = { en: JSON.parse(ler('idiomas/en.json')), es: JSON.parse(ler('idiomas/es.json')) }
let ruim = 0
const falha = (t) => { ruim++; console.log('FALHOU ' + t) }
const marcas = (t) => (t.match(/\{\d\}/g) || []).sort().join()
for (const [k, d] of Object.entries(dics)) for (const [p, t] of Object.entries(d)) {
  if (!t.trim() || t !== t.trim()) falha(`${k}: tradução vazia ou com espaço sobrando: ${p}`)
  if (marcas(p) !== marcas(t)) falha(`${k}: as marcas {0} não combinam: ${p}`)
  const outro = k === 'en' ? 'es' : 'en'; if (!(p in dics[outro])) falha(`falta em ${outro}: ${p}`)
  if (k === 'en') if (p[0] !== '§') for (const x of p.split(/\{\d\}/).map((x) => x.trim()).filter((x) => x.length > 3)) if (!fonte.includes(x)) { falha(`a frase não está mais no código: ${p}`); break }
}
console.log(ruim ? `${ruim} problema(s) nos idiomas.` : `Idiomas: ${Object.keys(dics.en).length} frases em inglês e espanhol, todas no código.`)
process.exit(ruim ? 1 : 0)
