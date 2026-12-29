// Mostra notificações (mensagem nova, fim do Pomodoro e, para a equipe, denúncia) e, sem internet, a página de aviso. Guarda só essa página: o site em si vem sempre da rede.
const SEM_REDE = '/sem-internet.html';
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open('altiplano-sem-rede').then((c) => c.add(new Request(SEM_REDE, { cache: 'reload' }))).catch(() => {}));
});
// Texto ou link que a pessoa compartilhou de outro app: fica só no aparelho, sem passar pela rede, até ela escolher o que fazer em #/receber.
async function recebido(pedido) {
  try {
    const f = await pedido.formData(), pega = (k) => String(f.get(k) || '').slice(0, 2000);
    await (await caches.open('altiplano-recebido')).put('/recebido', new Response(JSON.stringify({ titulo: pega('titulo'), texto: pega('texto'), link: pega('link'), em: Date.now() })));
  } catch { /* sem armazenamento: abre a tela vazia */ }
  return Response.redirect('/#/receber', 303);
}
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'POST' && new URL(e.request.url).pathname === '/receber') { e.respondWith(recebido(e.request)); return; }
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(SEM_REDE)) || Response.error()));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Mensagem nova com o BMB fechado. O aviso traz só quantas conversas têm novidade, nunca o texto nem quem escreveu.
const calado = ({ som = true, quieto, de, ate }) => {
  if (!som) return true;
  if (!quieto || !de || !ate || de === ate) return false;
  const d = new Date(); const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return de < ate ? t >= de && t < ate : t >= de || t < ate;
};
async function chegou(n) {
  await self.navigator.setAppBadge?.(n).catch(() => {});
  // com o BMB na tela, quem avisa é ele. A Apple exige uma notificação para cada aviso: lá sempre mostra
  const abas = await self.clients.matchAll({ type: 'window' });
  if (abas.some((a) => a.visibilityState === 'visible') && !/iPhone|iPad|Macintosh.*Version\//.test(self.navigator.userAgent)) return;
  const e = await caches.open('bmb-avisos').then((c) => c.match('/escolhas')).then((r) => r?.json()).catch(() => null) || {};
  await self.registration.showNotification(n > 1 ? `${n} conversas com mensagem nova` : 'Mensagem nova no Altiplano', { tag: 'mensagens', renotify: true, icon: 'icon-192.png', silent: calado(e), data: { caminho: 'conversas' } });
}
// Fim do foco ou do intervalo do Pomodoro com o app fora da tela. O horário silencioso não vale: foi a pessoa que ligou o Pomodoro.
async function pomodoro({ p, b, r, m, s }) {
  const abas = await self.clients.matchAll({ type: 'window' });
  if (abas.some((a) => a.visibilityState === 'visible') && !/iPhone|iPad|Macintosh.*Version\//.test(self.navigator.userAgent)) return;
  const guardado = await caches.open('bmb-avisos').catch(() => null), ler = async (k) => (await guardado?.match(k))?.text().catch(() => '') || '';
  let som = true; try { som = JSON.parse(await ler('/escolhas')).pomo?.[s] !== false; } catch { /* sem escolha guardada: com som */ }
  // se a página, escondida, já avisou, este aviso só ocupa o lugar do dela, sem tocar de novo
  const ja = await ler('/pomodoro') === `${m}|${b}|${p}`;
  const bloco = Math.max(1, Math.trunc(b) || 1), descanso = Math.trunc(r) || 0;
  const [titulo, body] = p === 'intervalo' ? ['Fim do intervalo', 'Hora de voltar para o foco.'] : descanso ? [`Bloco ${bloco} concluído`, `Intervalo de ${descanso} minutos.`] : ['Sessão concluída', bloco === 1 ? '1 bloco feito.' : `${bloco} blocos feitos.`];
  await self.registration.showNotification(titulo, { body, tag: 'pomodoro', renotify: !ja, icon: 'icon-192.png', silent: ja || !som, data: { caminho: 'meudia/agora' } });
}
// Denúncia nova, só para a equipe. Não traz o conteúdo, o motivo nem quem denunciou. A urgente ignora o horário silencioso.
async function denuncia(urgente) {
  const e = await caches.open('bmb-avisos').then((c) => c.match('/escolhas')).then((r) => r?.json()).catch(() => null) || {};
  await self.registration.showNotification(urgente ? 'Denúncia urgente para analisar' : 'Denúncia nova para analisar', { body: 'Toque para abrir a fila.', tag: 'denuncias', renotify: true, icon: 'icon-192.png', silent: urgente ? e.som === false : calado(e), data: { caminho: 'dono/denuncias' } });
}
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json() || {}; } catch { /* aviso sem conteúdo: vale por uma mensagem */ }
  if (d.p === 'foco' || d.p === 'intervalo') { e.waitUntil(pomodoro(d)); return; }
  if (d.d === 'nova' || d.d === 'urgente') { e.waitUntil(denuncia(d.d === 'urgente')); return; }
  e.waitUntil(chegou(Math.min(99, Math.max(1, Math.trunc(d.n) || 1))));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const caminho = String(e.notification.data?.caminho || '');
  const url = new URL(/^[\w/|:-]*$/.test(caminho) ? `/#/${caminho}` : '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (abas) => {
    const aba = abas.find((x) => x.visibilityState === 'visible') || abas[0];
    if (!aba) return self.clients.openWindow(url);
    await aba.focus();
    return aba.navigate(url);
  }));
});
