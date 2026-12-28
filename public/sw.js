// BMB: só mostra notificações. Não guarda páginas nem intercepta pedidos.
self.addEventListener('install', () => self.skipWaiting());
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
// Aviso de empresa: não diz qual empresa nem o assunto. Quem abre vê na lista de avisos.
async function chegouEmpresa() {
  const abas = await self.clients.matchAll({ type: 'window' });
  if (abas.some((a) => a.visibilityState === 'visible') && !/iPhone|iPad|Macintosh.*Version\//.test(self.navigator.userAgent)) return;
  const e = await caches.open('bmb-avisos').then((c) => c.match('/escolhas')).then((r) => r?.json()).catch(() => null) || {};
  await self.registration.showNotification('Aviso novo de empresa no Altiplano', { tag: 'empresa', renotify: true, icon: 'icon-192.png', silent: calado(e), data: { empresa: true } });
}
self.addEventListener('push', (e) => {
  let empresa = false; try { empresa = e.data.json().e === 1; } catch { /* aviso sem conteúdo: é de mensagem */ }
  if (empresa) return e.waitUntil(chegouEmpresa());
  let n = 1; try { n = Math.min(99, Math.max(1, Math.trunc(e.data.json().n) || 1)); } catch { /* aviso sem conteúdo: vale por uma */ }
  e.waitUntil(chegou(n));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const caminho = String(e.notification.data?.caminho || '');
  const url = e.notification.data?.empresa ? new URL('/empresa/#avisos', self.location.origin).href : new URL(/^[\w/|:-]*$/.test(caminho) ? `/#/${caminho}` : '/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async (abas) => {
    const aba = abas.find((x) => x.visibilityState === 'visible') || abas[0];
    if (!aba) return self.clients.openWindow(url);
    await aba.focus();
    return aba.navigate(url);
  }));
});
