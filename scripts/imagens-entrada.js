// Refaz as imagens da entrada a partir da tela de verdade, com uma pessoa inventada:
//   public/entrada-app.webp (página de entrada) e public/og.jpg (imagem do link).
// Rode depois de mudar Minha Casa: node scripts/imagens-entrada.js (precisa do Playwright; CDN=pasta usa cópias locais das bibliotecas).
// Nada aqui vem de conta real: as respostas do servidor estão escritas abaixo.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const PUB = path.join(__dirname, '../public'), DIA = '2027-01-05', id = '00000000-0000-0000-0000-000000000001';
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' };
const evento = (n, title, ini, fim, category, location) => ({ id: id.slice(0, -1) + n, day: DIA, date: DIA, kind: 'evento', title, status: 'marcado', origin: 'pessoal', can_edit: true, category, start_time: ini, end_time: fim, location, in_agenda: true, repeat_freq: 'none', repeat_every: 1 });
const meta = (kind, day, week, hoje, semana) => ({ kind, day, week, month: null, totals: { day: hoje, week: semana, month: semana, week_days: [], week_count: 0, month_count: 0, week_seconds: 0 } });
const RESPOSTAS = {
  get_me: { id, uf: 'SP', bio: '', hoje: [], vira: 1799204400, agora: 1799141400, boras: 0, total: 11, avisos: 0, melhor: 12, recado: null, patente: 'Brasa', username: 'marina', sequencia: 11, privadas: [], desligados: [] },
  my_day: { live: null, next: null, today: DIA, done_today: 0, tasks: [], groups: [], habits: [], recent: [], prefs: {}, week: { tasks: 0, habits: 0, workouts: 2, run_meters: 8000, study_seconds: 9000 },
    goals: [meta('estudo', 5400, null, 3000, 9000), meta('treino', null, 4, 0, 2), meta('corrida', null, 15000, 0, 8000)],
    agenda: [evento(1, 'Treino de pernas', '07:00', '07:50', 'treino', 'Academia'), evento(2, 'História do Brasil', '09:30', '11:00', 'estudo', 'Biblioteca'), evento(3, 'Corrida leve', '18:00', '18:40', 'treino', 'Parque')] },
  home_state: { skip: [], focus: [], notes: [], notes_total: 0, layout: { ordem: ['linha', 'progresso'], ocultas: ['atalhos', 'captura', 'prioridades', 'checkin', 'tarefas', 'habitos', 'grupos', 'recentes'], recolhidas: [] } },
  tour_state: { escolher: false, passos: false, simples: true, pulou: true, escolhas: [], dicas: [], usou: {} }, // simples: sem anúncio nem convite do ranking,
};
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(PUB, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(0);
  const URL_ = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, timezoneId: 'America/Sao_Paulo', locale: 'pt-BR', bypassCSP: true });
  await c.addInitScript((u) => { const e = 1900000000, j = (o) => btoa(JSON.stringify(o)).replace(/=/g, ''); localStorage.setItem('bmb.sessao', JSON.stringify({ access_token: `${j({ alg: 'HS256' })}.${j({ sub: u, exp: e })}.x`, refresh_token: 'r', token_type: 'bearer', expires_in: 9e7, expires_at: e, user: { id: u } })); }, id);
  await c.route('https://*.supabase.co/**', (r) => { const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, f = r.request().url().split('/rpc/')[1]; return r.fulfill(r.request().method() === 'OPTIONS' ? { status: 204, headers: h } : { status: 200, headers: h, json: RESPOSTAS[f] ?? null }); });
  if (process.env.CDN) await c.route('https://cdn.jsdelivr.net/**', (r) => r.fulfill({ path: path.join(process.env.CDN, r.request().url().includes('supabase') ? 'supabase.js' : 'tailwind.js'), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  const p = await c.newPage(); await p.clock.setFixedTime(new Date(`${DIA}T06:20:00-03:00`));
  await p.goto(URL_ + '#/meudia'); await p.getByText('História do Brasil').first().waitFor();
  await p.addStyleTag({ content: '[aria-label="O que fazer agora"]{display:none!important}' }); // a imagem é pequena: mostra direto o dia e o progresso
  await p.waitForTimeout(1500);
  const tela = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
  const salvar = async (src, w, hh, tipo, q, nome) => { const d = await p.evaluate(async ([s, w2, h2, t, q2]) => { const i = new Image(); i.src = s; await i.decode(); const k = document.createElement('canvas'); k.width = w2; k.height = h2; k.getContext('2d').drawImage(i, 0, 0, w2, h2); return k.toDataURL(t, q2); }, [src, w, hh, tipo, q]); const x = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(PUB, nome), x); console.log(nome, Math.round(x.length / 1024) + ' KB'); };
  await salvar(tela, 540, 1169, 'image/webp', 0.82, 'entrada-app.webp');
  const o = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
  await o.goto(URL_ + 'manifest.json');
  await o.setContent(`<base href="${URL_}"><style>@font-face{font-family:B;src:url(bodoni-moda.woff2);font-weight:400 900}@font-face{font-family:I;src:url(inter.woff2);font-weight:100 900}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#f0ebdd;color:#17251f;font-family:I}</style>
    <div style="padding:84px 0 0 80px;width:690px"><div style="font:500 44px B">Altiplano</div><h1 style="font:500 82px/1.05 B;margin-top:56px">Sua rotina em um lugar só</h1><p style="font-size:33px;line-height:1.4;margin-top:28px">Agenda, estudos, treino e corrida.<br>Grátis.</p></div>
    <div style="position:absolute;right:90px;top:62px;width:330px;height:640px;border:9px solid #17251f;border-radius:46px;overflow:hidden;box-shadow:0 20px 50px rgb(23 37 31/.3);background:url(${tela}) top/cover"></div>`);
  await o.waitForTimeout(800);
  await salvar('data:image/png;base64,' + (await o.screenshot()).toString('base64'), 1200, 630, 'image/jpeg', 0.84, 'og.jpg');
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
