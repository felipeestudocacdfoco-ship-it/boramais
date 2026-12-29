// Executa public/sw.js fora do navegador e confere o texto, o som e o destino de cada notificação.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'
const codigo = readFileSync(join(import.meta.dirname, '../public/sw.js'), 'utf8')
async function receber(dado, escolhas = {}, antes = 0) {
  const ouve = {}, saiu = [], aberto = []; let espera
  const janela = { addEventListener: (n, f) => { ouve[n] = f }, navigator: { userAgent: 'x' }, location: { origin: 'https://site.invalid' }, registration: { showNotification: async (titulo, o) => { saiu.push({ titulo, ...o }) } }, clients: { matchAll: async () => [], openWindow: async (u) => { aberto.push(u) } } }
  vm.runInNewContext(codigo, { self: janela, caches: { open: async () => ({ match: async (k) => (k === '/escolhas' ? { json: async () => escolhas, text: async () => JSON.stringify(escolhas) } : k === '/mensagem' && antes ? { text: async () => String(Date.now() - antes * 6e4) } : undefined) }) }, URL, Request, Response, console })
  ouve.push({ data: dado === undefined ? null : { json: () => dado }, waitUntil: (p) => { espera = p } }); await espera
  ouve.notificationclick({ notification: { close() {}, data: saiu[0].data }, waitUntil: (p) => { espera = p } }); await espera
  return { ...saiu[0], abre: aberto[0], quantas: saiu.length }
}
let ruim = 0, n = 0; const T = (nome, ok, x) => { n++; if (!ok) { ruim++; console.log('FALHOU ' + nome, x) } }
const noite = { som: true, quieto: true, de: '00:00', ate: '23:59' }
let a = await receber({ n: 2 }); T('mensagens', a.titulo === '2 conversas com mensagem nova' && a.quantas === 1, a)
a = await receber(undefined); T('aviso vazio vale por uma mensagem', a.titulo === 'Mensagem nova no Altiplano', a)
a = await receber({ n: 3 }, { som: true, freq: 60 }, 10); T('mensagem dentro da frequência só troca o número, sem tocar', a.quantas === 1 && a.silent === true && a.renotify === false, a)
a = await receber({ n: 3 }, { som: true, freq: 60 }, 61); T('mensagem depois da frequência toca', a.silent === false && a.renotify === true, a)
a = await receber({ p: 'foco', b: 1, r: 5, m: 1, s: 'foco' }); T('fim do foco', a.titulo === 'Bloco 1 concluído' && a.body === 'Intervalo de 5 minutos.', a)
a = await receber({ d: 'nova' }); T('denúncia nova abre a fila', a.titulo === 'Denúncia nova para analisar' && a.abre === 'https://site.invalid/#/dono/denuncias' && !a.silent, a)
a = await receber({ d: 'nova' }, noite); T('denúncia comum respeita o horário silencioso', a.silent === true, a)
a = await receber({ d: 'urgente' }, noite); T('denúncia urgente toca mesmo assim', a.titulo === 'Denúncia urgente para analisar' && a.silent === false, a)
a = await receber({ d: 'urgente' }, { som: false }); T('sem som nas escolhas, nem a urgente toca', a.silent === true, a)
console.log(ruim ? `${ruim} de ${n} avisos com problema.` : `Avisos: ${n} checagens passaram.`)
process.exit(ruim ? 1 : 0)
