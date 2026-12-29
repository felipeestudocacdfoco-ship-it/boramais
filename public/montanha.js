/* Boas-vindas da montanha. Um canvas 2D, nenhuma imagem, nenhum arquivo de som. Ver docs/BOAS-VINDAS-MONTANHA.md.
   Montanha.abrir(onde, { criar, entrar, pular, voltar, som, volume, calmo }) monta a experiência e devolve { fechar }.
   Com "voltar" é a pessoa revendo, já com conta: no lugar de criar conta e entrar, só há como voltar ao app. */
window.Montanha = (() => {
  const { PI, sin, cos, min, max, hypot, floor, abs, atan2, acos } = Math;
  const lim = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const suave = (t) => { t = lim(t); return t * t * (3 - 2 * t); };
  const cor = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const misturar = (a, b, t) => { const x = cor(a), y = cor(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join()})`; };
  const sorteio = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const el = (tag, props = {}, ...filhos) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) if (v != null) (k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v));
    e.append(...filhos); return e;
  };

  /* ---------- a montanha, em unidades do mundo: 1 é quase a altura da pessoa ---------- */
  const ALTO = 14, r0 = sorteio(4021);
  const ESQ = [], DIR = [];
  for (let y = 0; y <= ALTO + .01; y += .5) {
    const t = y / ALTO, tremor = y > ALTO - .6 ? 0 : .26;
    ESQ.push([-.38 - 5.1 * (1 - t) ** 1.12 + (r0() - .5) * tremor, y]);
    DIR.push([.42 + 5.6 * (1 - t) ** 1.18 + (r0() - .5) * .5 * min(1, (1 - t) * 4), y]);
  }
  const xEm = (lado, y) => { const i = lim(y * 2, 0, lado.length - 1.001), k = floor(i); return mix(lado[k][0], lado[k + 1][0], i - k); };
  const PE = [[-26, -7], [-26, -2.6], [-17, -2.1], [-12, -1.5], [-8.4, -1.1], [-6.4, -.55]], PD = [[6.9, -.5], [9, -1.2], [13, -1.7], [18, -2.3], [26, -2.7], [26, -7]];
  const CONTORNO = [...PE, ...ESQ, ...[...DIR].reverse(), ...PD];
  const comp = [0]; for (let i = 1; i < ESQ.length; i++) comp.push(comp[i - 1] + hypot(ESQ[i][0] - ESQ[i - 1][0], ESQ[i][1] - ESQ[i - 1][1]));
  const TOTAL = comp.at(-1);
  const ponto = (s) => {
    if (s >= TOTAL) return [min(.25, ESQ.at(-1)[0] + s - TOTAL), ALTO];
    s = max(0, s); let i = 1; while (comp[i] < s) i++;
    const t = (s - comp[i - 1]) / (comp[i] - comp[i - 1]); return [mix(ESQ[i - 1][0], ESQ[i][0], t), mix(ESQ[i - 1][1], ESQ[i][1], t)];
  };
  // faces da rocha: malha irregular entre as duas encostas
  const FACES = (() => {
    const linhas = [], n = 9;
    for (let y = -1; y <= ALTO + .01; y += .75) {
      const yy = min(y, ALTO), a = y < 0 ? -7 : xEm(ESQ, yy), b = y < 0 ? 7.4 : xEm(DIR, yy);
      linhas.push(Array.from({ length: n + 1 }, (_, i) => { const m = i && i < n; return [mix(a, b, i / n) + (m ? (r0() - .5) * (b - a) / n * .9 : 0), yy + (m && y > -1 && y < ALTO ? (r0() - .5) * .6 : 0)]; }));
    }
    linhas.push(Array.from({ length: n + 1 }, (_, i) => [mix(-.38, .42, i / n), ALTO]));
    const f = [];
    for (let j = 0; j < linhas.length - 1; j++) for (let i = 0; i < n; i++) {
      const A = linhas[j][i], B = linhas[j][i + 1], C = linhas[j + 1][i], D = linhas[j + 1][i + 1];
      for (const t of [[A, B, C], [B, D, C]]) {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3, lado = i / n;
        const luz = lim(.62 - lado * .62 + (r0() - .5) * .3), neve = cy > ALTO - 3.4 + sin(cx * 3.1) * .9 + (r0() - .5) * .9;
        f.push({ t, cx, cy, luz, neve });
      }
    }
    return f;
  })();
  // linhas de altura, como no topo verde do app
  const CURVAS = Array.from({ length: 27 }, (_, k) => {
    const y = .35 + k * .5, a = xEm(ESQ, y), b = xEm(DIR, y), fase = r0() * 6;
    return Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [mix(a, b, t), y - sin(t * PI) * (.38 + (ALTO - y) * .05) + sin(t * 9 + fase) * .07 * sin(t * PI)]; });
  });
  const FENDAS = Array.from({ length: 90 }, () => {
    const y = r0() * 13, a = xEm(ESQ, y), x = a + .15 + r0() * 2.6, l = .2 + r0() * .45, d = -.5 - r0() * .7;
    return [[x, y], [x + l * .4, y + l * d * .5], [x + l * .55, y + l * d * 1.1], [x + l, y + l * d * 1.5]];
  });
  const SERRAS = [[7, .1], [9, .13], [11, .17]].map(([picos, alt], k) => {
    const r = sorteio(771 + k * 37), p = []; for (let i = 0; i <= picos * 4; i++) p.push([i / (picos * 4), (i % 4 === 2 ? .55 + r() * .45 : i % 4 ? .3 + r() * .25 : r() * .2) * alt]); return p;
  });

  /* ---------- a pessoa: as mesmas juntas servem para o escalador e para o esqueleto ---------- */
  const PASSO = .5;
  const apoio = (s, fase, base) => { const k = s / PASSO + fase, i = floor(k), f = lim((k - i) * 2), e = suave(f); return [(i + e - fase) * PASSO + base, sin(f * PI) * .13]; };
  const dobra = (a, b, l1, l2, para) => {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || .001; const m = min(d, (l1 + l2) * .995); if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; d = m; }
    const ang = atan2(b[1] - a[1], b[0] - a[0]), c = acos(lim((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const j = [1, -1].map((q) => [a[0] + cos(ang + c * q) * l1, a[1] + sin(ang + c * q) * l1]).sort((p, q) => (q[0] - p[0]) * para[0] + (q[1] - p[1]) * para[1])[0];
    return [a, j, b];
  };
  function corpo(s, pe, bracos, t) {
    // subindo
    const P = ponto(s), A = ponto(s - .45), B = ponto(s + .45), d = hypot(B[0] - A[0], B[1] - A[1]) || 1, T = [(B[0] - A[0]) / d, (B[1] - A[1]) / d], N = [-T[1], T[0]];
    const j = (a, k, n) => [a[0] + T[0] * k + N[0] * n, a[1] + T[1] * k + N[1] * n];
    const vai = sin(s / PASSO * PI * 2) * .025, quadril = j(P, 0, .37 + vai), peito = j(quadril, .4, -.02), cabeca = j(peito, .2, .02);
    const noRochedo = (fase, base, solta) => { const [k, alto] = apoio(s, fase, base); const q = ponto(k); return [q[0] + N[0] * (alto + solta), q[1] + N[1] * (alto + solta)]; };
    let c = { quadril, peito, cabeca, m1: noRochedo(0, .3, .03), m2: noRochedo(.5, .34, .03), p1: noRochedo(.5, -.52, .07), p2: noRochedo(0, -.52, .07), N, T };
    if (pe > 0) {
      // de pé no topo, olhando o horizonte, e depois com os braços erguidos
      const x = -.02, y = ALTO, r = sin(t * 1.6) * .008, up = suave(bracos), so = sin(up * PI) * .03;
      const f = { quadril: [x, y + .655 + so], peito: [x + .02, y + 1.055 + r + so], cabeca: [x + .03 + up * -.02, y + 1.285 + r + so + up * .015],
        m1: [mix(x + .2, x + .33, up), mix(y + .61, y + 1.52, up) + r], m2: [mix(x - .15, x - .31, up), mix(y + .61, y + 1.52, up) + r], p1: [x + .15, y + .05], p2: [x - .15, y + .05], N: [-1, 0], T: [0, 1] };
      const e = suave(pe), l = (a, b) => [mix(a[0], b[0], e), mix(a[1], b[1], e)];
      c = Object.fromEntries(Object.keys(f).map((k) => [k, l(c[k], f[k])]));
      c.up = up; c.pe = e;
    }
    const sobe = [-N[0] + T[0] * .5, -N[1] + T[1] * .5], joelho = c.pe ? [mix(sobe[0], 1, c.pe), mix(sobe[1], 0, c.pe)] : sobe, q1 = [c.quadril[0] + .045 * (c.pe || 0), c.quadril[1]], q2 = [c.quadril[0] - .045 * (c.pe || 0), c.quadril[1]], cot = (q) => c.pe ? [mix(c.N[0], q * (c.up > .5 ? 1 : .8), c.pe), mix(c.N[1] - .4, -.4, c.pe)] : [N[0] - T[0] * .5, N[1] - T[1] * .5];
    const o1 = [c.peito[0] + .02, c.peito[1] - .03], o2 = [c.peito[0] - .02, c.peito[1] - .03];
    return { ...c, braco1: dobra(o1, c.m1, .25, .25, cot(1)), braco2: dobra(o2, c.m2, .25, .25, cot(-1)), perna1: dobra(q1, c.p1, .31, .31, joelho), perna2: dobra(q2, c.p2, .31, .31, joelho) };
  }

  /* ---------- trilha: tudo sintetizado, em Ré, com a assinatura Ré para Lá do app ---------- */
  function Trilha(Contexto = window.AudioContext) {
    let c, geral, vento, ventoCorte, cama, camaCorte, medo, mudo = false, volume = .8, nota = 0, fim = false;
    const ESCADA = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66, 1318.5];
    const nivel = () => (mudo ? 0 : volume ** 2);
    function abrir() {
      if (c || fim || !Contexto) return;
      try {
        try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* não existe aqui */ }
        c = new Contexto(); const t = c.currentTime;
        const teto = c.createDynamicsCompressor(); teto.threshold.value = -10; teto.ratio.value = 8; teto.attack.value = .004;
        geral = c.createGain(); geral.gain.value = nivel(); geral.connect(teto); teto.connect(c.destination);
        // vento
        const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0), r = sorteio(99); let ant = 0;
        for (let i = 0; i < d.length; i++) { ant = ant * .94 + (r() * 2 - 1) * .3; d[i] = ant; }
        const emenda = c.sampleRate * .3 | 0; for (let i = 0; i < emenda; i++) d[d.length - emenda + i] = d[d.length - emenda + i] * (1 - i / emenda) + d[i] * (i / emenda);
        const src = c.createBufferSource(); src.buffer = b; src.loop = true; ventoCorte = c.createBiquadFilter(); ventoCorte.type = 'bandpass'; ventoCorte.frequency.value = 520; ventoCorte.Q.value = .7;
        vento = c.createGain(); vento.gain.setValueAtTime(0, t); vento.gain.linearRampToValueAtTime(.22, t + 2.5);
        const onda = c.createOscillator(), quanto = c.createGain(); onda.frequency.value = .13; quanto.gain.value = 210; onda.connect(quanto); quanto.connect(ventoCorte.frequency);
        src.connect(ventoCorte); ventoCorte.connect(vento); vento.connect(geral); src.start(); onda.start();
        // cama: ré, lá, ré, com brilho que abre conforme a pessoa sobe
        cama = c.createGain(); cama.gain.setValueAtTime(0, t); cama.gain.linearRampToValueAtTime(.5, t + 3); camaCorte = c.createBiquadFilter(); camaCorte.type = 'lowpass'; camaCorte.frequency.value = 520; camaCorte.connect(cama); cama.connect(geral);
        [[146.83, .13], [220, .12], [293.66, .11], [440, .06], [739.99, .025]].forEach(([hz, g], i) => [-5, 6].forEach((des) => { const o = c.createOscillator(), a = c.createGain(); o.type = i < 3 ? 'sawtooth' : 'triangle'; o.frequency.value = hz; o.detune.value = des; a.gain.value = g; o.connect(a); a.connect(camaCorte); o.start(); }));
        medo = c.createGain(); medo.gain.value = 0; medo.connect(geral);
        [155.56, 233.08].forEach((hz) => { const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = hz * 2; a.gain.value = .12; o.connect(a); a.connect(medo); o.start(); });
      } catch { c = null; }
    }
    const ir = (p, v, em) => { if (!c) return; const t = c.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, em / 3); };
    function toca(hz, ini, dura, forca, tipo = 'triangle', ataque = .01, brilho = 4) {
      if (!c || mudo) return; const t = c.currentTime + ini, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(hz * brilho, t); f.frequency.exponentialRampToValueAtTime(hz * 1.4, t + dura);
      g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(forca, t + ataque); g.gain.setValueAtTime(forca, t + max(ataque, dura * .35)); g.gain.exponentialRampToValueAtTime(1e-4, t + dura); f.connect(g); g.connect(geral);
      [-4, 4].forEach((des) => { const o = c.createOscillator(); o.type = tipo; o.frequency.value = hz; o.detune.value = des; o.connect(f); o.start(t); o.stop(t + dura + .05); });
    }
    function golpe(ini, hz, forca) {
      if (!c || mudo) return; const t = c.currentTime + ini, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * 2.4, t); o.frequency.exponentialRampToValueAtTime(hz * .5, t + .22);
      g.gain.setValueAtTime(forca, t); g.gain.exponentialRampToValueAtTime(1e-4, t + .32); o.connect(g); g.connect(geral); o.start(t); o.stop(t + .35);
    }
    return {
      abrir, contexto: () => c, saida: () => geral,
      passo(p) { if (!c) return; golpe(0, 190, .22); toca(ESCADA[min(ESCADA.length - 1, nota++)], .02, .7, .1); ir(camaCorte.frequency, 520 + p * 1500, 1); ir(vento.gain, .22 + p * .1, 1); },
      parou() { if (!c) return; ir(cama.gain, .07, 1.2); ir(medo.gain, .55, 1.6); ir(vento.gain, .42, 1.5); [[440, 0], [349.23, .5], [293.66, 1]].forEach(([hz, i]) => toca(hz, i, 1.1, .13, 'sawtooth', .06, 2.4)); },
      voltou() { if (!c) return; ir(medo.gain, 0, .8); ir(cama.gain, .5, 1.2); ir(vento.gain, .28, 1); },
      vitoria() {
        if (!c) return; ir(medo.gain, 0, .3); ir(camaCorte.frequency, 3200, 2); ir(cama.gain, .62, 1.5); ir(vento.gain, .12, 2);
        [[293.66, .1, .7], [440, .65, .7], [587.33, 1.2, 1.1]].forEach(([hz, i, d]) => { toca(hz, i, d, .2, 'sawtooth', .02, 3.2); golpe(i, 200, .5); });
        golpe(2.4, 170, .7); [293.66, 440, 587.33, 739.99, 880].forEach((hz) => toca(hz, 2.4, 4.2, .1, 'sawtooth', .03, 3));
        [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((hz, i) => toca(hz, 2.7 + i * .16, 1.8, .07));
      },
      encerrar() { if (!c) return; ir(vento.gain, .06, 3); [[293.66, 0], [440, .9]].forEach(([hz, i]) => toca(hz, i, 3.6, .12, 'sawtooth', .3, 2.6)); ir(camaCorte.frequency, 1100, 4); setTimeout(() => c && ir(cama.gain, 0, 5), 4200); },
      mudo(v) { mudo = v; if (c) ir(geral.gain, nivel(), .15); if (!v) c?.resume?.(); }, volume(v) { volume = lim(v); if (c) ir(geral.gain, nivel(), .1); },
      dormir(v) { if (c) (v ? c.suspend() : c.resume()).catch(() => {}); },
      parar(em = .4) { fim = true; if (!c) return; ir(geral.gain, 0, em); const x = c; c = null; setTimeout(() => x.close().catch(() => {}), em * 1000 + 300); },
    };
  }

  /* ---------- a experiência ---------- */
  function abrir(onde, { criar, entrar, pular, voltar, som = true, volume = .8, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches } = {}) {
    const tela = el('canvas', { 'aria-hidden': 'true' }), g = tela.getContext && tela.getContext('2d', { alpha: false });
    const trilha = Trilha(); trilha.volume(volume); trilha.mudo(!som);
    let mudo = !som;
    const bSom = el('button', { type: 'button', class: 'mt-som', 'aria-pressed': String(!mudo), 'aria-label': 'Som', onclick: () => { mudo = !mudo; trilha.mudo(mudo); if (!mudo && cena !== 'abertura') trilha.abrir(); pintarSom(); } });
    const pintarSom = () => { bSom.setAttribute('aria-pressed', String(!mudo)); bSom.replaceChildren(svg(mudo ? 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5' : 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11')); };
    const svg = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
    const bPular = el('button', { type: 'button', class: 'mt-pular', onclick: () => sair(voltar || pular) }, voltar ? 'Fechar' : 'Pular');
    const marcador = el('i'), trilho = el('div', { class: 'mt-trilho', role: 'progressbar', 'aria-label': 'Quanto da montanha você subiu', 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('b'), el('b'), el('b'), el('b'), el('b'), marcador);
    const texto = el('div', { class: 'mt-texto', role: 'status' }), acoes = el('div', { class: 'mt-acoes' });
    const raiz = el('section', { class: 'mt', 'aria-label': 'Boas-vindas do Altiplano' }, tela, el('header', { class: 'mt-topo' }, el('strong', {}, 'Altiplano'), bSom, bPular), trilho, texto, acoes);
    pintarSom(); onde.append(raiz);

    let W, H, dpr, leve = false, vivo = true, quadro = 0, antes = performance.now(), t = 0, cena = 'abertura', tc = 0;
    let alvo = 0, p = 0, feitos = 0, parado = 0, esq = 0, sol = 0, pe = 0, bracos = 0, cam = null, lentos = 0, etapa = -1, falou = 0;
    const S0 = 3.3, S1 = TOTAL - .72, GESTOS = 12;
    const medir = () => { W = raiz.clientWidth; H = raiz.clientHeight; dpr = min(leve ? 1 : 2, devicePixelRatio || 1); tela.width = W * dpr; tela.height = H * dpr; if (calmo && vivo) agendar(); };
    const flocos = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), v: .4 + Math.random(), r: .6 + Math.random() * 1.5 }));
    const nuvem = (() => { const c = document.createElement('canvas'); c.width = 420; c.height = 170; const k = c.getContext('2d'), r = sorteio(55); if (!k) return c; for (let i = 0; i < 34; i++) { const u = i / 33, x = 50 + u * 320, R = 20 + sin(u * PI) * 48 * (.6 + r() * .5), y = 112 - sin(u * PI) * 26 * r(), q = k.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = q; k.fillRect(0, 0, 420, 170); } return c; })();
    const NUVENS = Array.from({ length: 22 }, (_, i) => { const r = sorteio(300 + i * 71); r(); return { x: -9 + r() * 18, y: i < 9 ? 7.2 + r() * 2.2 : i < 16 ? 1 + r() * 5 : -1.6 + r() * 1.8, l: 3 + r() * 4, v: .04 + r() * .07, a: .35 + r() * .5, frente: i % 4 === 0 }; });

    const ALVOS = () => {
      const perto = min(H * .155, W * .31, 150), P = ponto(mix(S0, S1, p)), longe = min(H * .56 / ALTO, W / 11);
      if (cena === 'abertura') return { x: W > H ? 1.5 : 0, y: 7, z: longe, ax: .5, ay: W > H ? .5 : .46 };
      if (cena === 'vitoria') return { x: 0, y: ALTO + .75, z: perto * 1.12, ax: .5, ay: .6 };
      if (cena === 'fim') return { x: 0, y: 7, z: longe, ax: .5, ay: .64 };
      return { x: P[0], y: P[1] + .25, z: perto * (cena === 'parado' ? 1.1 : 1), ax: .42, ay: cena === 'parado' ? .43 : .5 };
    };
    const X = (x) => cam.ax * W + (x - cam.x) * cam.z, Y = (y) => cam.ay * H - (y - cam.y) * cam.z;
    const caminho = (pts, fechar) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (fechar) g.closePath(); };

    function pintar() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dia = lim(p * .55 + sol * .45), frio = esq;
      // céu
      const q = g.createLinearGradient(0, 0, 0, H), c3 = (a, b, c, d) => misturar2(dia < .55 ? mixHex(a, b, dia / .55) : mixHex(b, c, (dia - .55) / .45), d, frio * .85);
      q.addColorStop(0, c3('#041c22', '#0a3b48', '#14606b', '#10181c')); q.addColorStop(.5, c3('#0b4246', '#23787a', '#e3b566', '#222f33')); q.addColorStop(1, c3('#1b6b60', '#d99c55', '#ffe2a0', '#3b4a4c'));
      g.fillStyle = q; g.fillRect(0, 0, W, H);
      if (dia < .7) { g.fillStyle = '#fff'; const r = sorteio(12); for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H * .62, b = r(); g.globalAlpha = (1 - dia / .7) * (.25 + b * .6) * (leve || calmo ? 1 : .75 + .25 * sin(t * (1 + b * 2) + i)); g.fillRect(x, y, 1 + b, 1 + b); } g.globalAlpha = 1; }
      if (sol > 0) pintarSol();
      // serras ao longe
      SERRAS.forEach((s, k) => {
        const f = .05 + k * .05, base = H * (.72 + k * .07) + (cam.y - 7) * cam.z * f * .55, larg = max(W * 1.5, 760), dx = -larg * .16 - cam.x * cam.z * f;
        g.fillStyle = misturar2(mixHex(['#17575a', '#114a4b', '#0c3b3b'][k], ['#c98f52', '#8c7448', '#3f6350'][k], dia ** 1.5 * .8), ['#2c3a3d', '#253235', '#1e2a2d'][k], frio * .9);
        g.beginPath(); g.moveTo(0, H); s.forEach(([u, v]) => g.lineTo(dx + u * larg, base - v * H * 1.1)); g.lineTo(W, H); g.closePath(); g.fill();
      });
      pintarNuvens(false); pintarRocha(dia, frio);
      const s = mix(S0, S1, p), c = corpo(calmo ? s : s + (cena === 'parado' ? tentando() : 0), pe, bracos, calmo ? 0 : t);
      if (esq < 1) { g.globalAlpha = 1 - esq; pessoa(c, dia); } if (esq > 0) { g.globalAlpha = esq; esqueleto(c); } g.globalAlpha = 1;
      pintarNuvens(true);
      if (!leve && !calmo) { g.fillStyle = sol > .5 ? '#ffe9b0' : '#e9fff6'; for (const f of flocos) { f.x += (sol > .5 ? .01 : .06 + esq * .12) * f.v * dt; f.y += (sol > .5 ? -.03 : .035) * f.v * dt; if (f.x > 1) f.x = 0; if (f.y > 1) f.y = 0; if (f.y < 0) f.y = 1; g.globalAlpha = .16 + f.v * .26; g.beginPath(); g.arc(f.x * W, f.y * H, f.r, 0, 7); g.fill(); } g.globalAlpha = 1; }
      // sombra para o texto ler bem
      const alto = cena === 'subida' || cena === 'vitoria' ? 0 : 1; if (alto) { const v = g.createLinearGradient(0, H * .5, 0, H); v.addColorStop(0, 'rgba(4,28,24,0)'); v.addColorStop(.5, 'rgba(4,28,24,.62)'); v.addColorStop(1, 'rgba(4,28,24,.92)'); g.fillStyle = v; g.fillRect(0, H * .5, W, H * .5); }
    }
    const cache = new Map();
    const mixHex = (a, b, t) => [a, b, lim(t)], misturar2 = ([a, b, t], c, f) => { const k = `${a}${b}${(t * 60) | 0}${c}${(f * 30) | 0}`; if (!cache.has(k)) { if (cache.size > 4000) cache.clear(); const x = cor(a), y = cor(b), z = cor(c); cache.set(k, `rgb(${x.map((v, i) => Math.round(mix(mix(v, y[i], t), z[i], f))).join()})`); } return cache.get(k); };
    // o esqueleto sobe um pouco, escorrega e volta: nunca passa daquele ponto
    const tentando = () => { const u = (tc % 5) / 5; return u < .78 ? suave(u / .78) * .8 : .8 * (1 - suave((u - .78) / .22)); };

    function pintarSol() {
      const x = X(0), y = Y(ALTO + mix(-1.6, .95, sol)), R = max(cam.z * 1.25, 46);
      const h = g.createRadialGradient(x, y, 0, x, y, max(W, H) * .8); h.addColorStop(0, `rgba(255,236,180,${.95 * sol})`); h.addColorStop(.25, `rgba(255,200,110,${.5 * sol})`); h.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = h; g.fillRect(0, 0, W, H);
      g.save(); g.translate(x, y); g.rotate(calmo ? 0 : t * .035); const L = max(W, H) * 1.1, raio = g.createRadialGradient(0, 0, R * .8, 0, 0, L); raio.addColorStop(0, `rgba(255,244,205,${.42 * sol})`); raio.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = raio;
      for (let i = 0; i < 16; i++) { const a = i * PI / 8 + sin(i * 5.3) * .09, w = .035 + (i % 3) * .026; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a - w) * L, sin(a - w) * L); g.lineTo(cos(a + w) * L, sin(a + w) * L); g.fill(); } g.restore();
      g.fillStyle = '#fff6d8'; g.globalAlpha = suave(sol * 1.6); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    function pintarNuvens(frente) {
      if (!nuvem.getContext) return;
      for (const n of NUVENS) { if (n.frente !== frente) continue; const par = frente ? 1.12 : .8, l = n.l * max(cam.z, 34), x = cam.ax * W + (((n.x + (calmo ? 0 : t * n.v) + 11) % 22) - 11 - cam.x) * cam.z * par, y = cam.ay * H - (n.y - cam.y) * cam.z * par; if (x > W || x + l < 0 || y > H || y + l * .4 < 0) continue;
        g.globalAlpha = n.a * (frente ? .55 : .9) * (cena === 'vitoria' && frente ? .4 : 1) * mix(1, .4, esq); g.drawImage(nuvem, x - l / 2, y - l * .2, l, l * .4); } g.globalAlpha = 1;
    }
    function pintarRocha(dia, frio) {
      const v0 = cam.y - (1 - cam.ay) * H / cam.z - 1.2, v1 = cam.y + cam.ay * H / cam.z + 1.2, h0 = cam.x - cam.ax * W / cam.z - 1.4, h1 = cam.x + (1 - cam.ax) * W / cam.z + 1.4;
      g.fillStyle = misturar2(mixHex('#0a3a31', '#0f4a36', dia), '#1a2427', frio); caminho(CONTORNO, true); g.fill();
      g.lineWidth = 1; for (const f of FACES) {
        if (f.cy < v0 || f.cy > v1 || f.cx < h0 || f.cx > h1) continue; const l = f.luz;
        const c = f.neve ? misturar2(mixHex(l > .4 ? '#a9cfc9' : l > .2 ? '#6fa3a0' : '#4b8284', l > .4 ? '#fff0cf' : l > .2 ? '#e3b98a' : '#a88a72', dia ** 1.4), '#77858a', frio * .9)
          : misturar2(mixHex(l > .5 ? '#1f7561' : l > .35 ? '#17604f' : l > .2 ? '#115043' : '#0b3f36', l > .5 ? '#4f8a5c' : l > .35 ? '#2c6b4c' : l > .2 ? '#1b573f' : '#114634', dia ** 1.4), l > .4 ? '#414e52' : l > .2 ? '#313c40' : '#242e31', frio * .9);
        g.fillStyle = g.strokeStyle = c; caminho(f.t, true); g.fill(); g.stroke();
      }
      // o pé da montanha
      const b = g.createLinearGradient(0, Y(1.6), 0, Y(-1.2)); b.addColorStop(0, 'rgba(6,42,34,0)'); b.addColorStop(1, misturar2(mixHex('#062a22', '#0a3527', dia), '#141c1e', frio)); g.fillStyle = b; caminho(CONTORNO, true); g.fill();
      g.strokeStyle = '#b8ffdf'; g.globalAlpha = .15; g.lineWidth = max(.7, cam.z * .009); for (const k of CURVAS) { if (k[0][1] < v0 || k[0][1] > v1 + 1) continue; caminho(k); g.stroke(); }
      if (cam.z > 55) { g.globalAlpha = .34; g.strokeStyle = '#04201a'; g.lineWidth = cam.z * .014; for (const k of FENDAS) if (k[0][1] > v0 && k[0][1] < v1) { caminho(k); g.stroke(); } }
      // luz na borda da encosta
      g.globalAlpha = mix(.35, .95, dia) * (1 - frio * .7); g.strokeStyle = misturar2(mixHex('#7fd8c0', '#ffdf9a', dia), '#9fb0b4', frio); g.lineWidth = max(1.2, cam.z * .022); g.lineJoin = 'round'; caminho([...ESQ, DIR.at(-1)]); g.stroke(); g.globalAlpha *= .45; caminho(DIR); g.stroke(); g.globalAlpha = 1;
    }
    const traco = (pts, larg, c) => { g.strokeStyle = c; g.lineWidth = larg * cam.z; g.lineCap = g.lineJoin = 'round'; caminho(pts); g.stroke(); };
    const bola = (a, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(a[0]), Y(a[1]), r * cam.z, 0, 7); g.fill(); };
    const soma = (a, N, n, T, k) => [a[0] + N[0] * n + T[0] * k, a[1] + N[1] * n + T[1] * k];
    function pessoa(c, dia) {
      const { N, T } = c, P = '#f2c4a2', frente = [-N[0], -N[1]];
      const perna = (l, e) => { traco([l[0], l[1]], .15, e ? '#0e2f49' : '#17496b'); traco([l[1], l[2]], .115, e ? '#0c2940' : '#143f5e'); const b = l[2], d = c.pe ? [mix(frente[0], 1, c.pe), mix(frente[1], 0, c.pe)] : [frente[0] * .95 + T[0] * .25, frente[1] * .95 + T[1] * .25]; traco([[b[0] - d[0] * .03, b[1] - d[1] * .03], [b[0] + d[0] * .09, b[1] + d[1] * .09]], .1, e ? '#3a2212' : '#54321b'); };
      const braco = (l, e) => { traco([l[0], l[1]], .12, e ? '#b9741d' : '#f0ab35'); traco([l[1], [mix(l[1][0], l[2][0], .8), mix(l[1][1], l[2][1], .8)]], .1, e ? '#a96818' : '#e79f2c'); bola(l[2], .052, e ? '#d6a07c' : P); };
      if (dia < .5 && !c.pe) { const a = soma(c.cabeca, N, -.08, T, .06), d = [frente[0] * .45 + T[0], frente[1] * .45 + T[1]], x = X(a[0]), y = Y(a[1]), R = cam.z * 1.5, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(255,240,190,${.55 * (1 - dia * 2)})`); q.addColorStop(1, 'rgba(255,240,190,0)'); const an = atan2(-d[1], d[0]); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, an - .3, an + .3); g.fill(); }
      perna(c.perna2, true); braco(c.braco2, true);
      // mochila, atrás do corpo
      const m = [soma(c.quadril, N, .09, T, .04), soma(c.peito, N, .1, T, .06)]; if (!(c.up > .5 && c.pe > .9)) traco(m, .19, '#0f7a66'); else traco(m, .17, '#0f7a66'); traco([soma(m[0], N, .05, T, .02), soma(m[1], N, .05, T, -.14)], .07, '#15967e'); traco([soma(m[1], N, -.07, T, .1), soma(m[1], N, .07, T, .1)], .075, '#d8483a');
      traco([c.quadril, c.peito], .225, '#e29a28'); traco([soma(c.quadril, N, -.045, T, .06), soma(c.peito, N, -.045, T, -.02)], .1, '#f5b849'); traco([soma(c.quadril, N, .08, T, 0), soma(c.quadril, N, -.08, T, 0)], .055, '#7a3f1a');
      perna(c.perna1, false);
      traco([c.peito, c.cabeca], .08, '#d6a07c'); bola(c.cabeca, .108, P); bola(soma(c.cabeca, N, -.1, T, -.015), .026, P); traco([soma(c.cabeca, N, .085, T, -.01), soma(c.cabeca, N, .07, T, -.055)], .05, '#5a3a22');
      // capacete
      const a = atan2(-T[1], T[0]); g.fillStyle = '#f3f7f1'; g.beginPath(); g.arc(X(c.cabeca[0]), Y(c.cabeca[1]), .128 * cam.z, a - 1.75, a + 1.5); g.closePath(); g.fill(); traco([soma(c.cabeca, N, .115, T, .018), soma(c.cabeca, N, -.13, T, .03)], .028, '#cfd9d2'); bola(soma(c.cabeca, N, -.115, T, .06), .026, dia < .5 ? '#fff3b8' : '#8ea39a');
      braco(c.braco1, false);
      if (sol > .2) { g.globalAlpha = .75 * sol; traco([soma(c.braco1[1], N, -.05, T, 0), soma(c.braco1[2], N, -.045, T, 0)], .014, '#fff3c9'); traco([soma(c.braco2[1], N, .05, T, 0), soma(c.braco2[2], N, .045, T, 0)], .014, '#fff3c9'); g.globalAlpha = 1; }
    }
    function esqueleto(c) {
      const { N, T } = c, O = '#e6ece2', S = '#a9b6ae', osso = (a, b, q, l = .036) => { traco([a, b], l, q); bola(a, l * .82, q); bola(b, l * .82, q); };
      const membro = (l, q) => { osso(l[0], l[1], q, .042); osso(l[1], l[2], q); bola(l[2], .04, q); };
      const pe = (l, q) => traco([l[2], soma(l[2], N, -.12, T, .03)], .045, q);
      membro(c.perna2, S); pe(c.perna2, S); membro(c.braco2, S);
      traco([soma(c.quadril, N, .1, T, .06), soma(c.peito, N, .11, T, .02)], .14, '#46575a'); traco([soma(c.peito, N, .04, T, .12), soma(c.peito, N, .16, T, .1)], .05, '#6b4a48');
      traco([c.quadril, c.peito, c.cabeca], .034, O); traco([soma(c.quadril, N, .075, T, .035), c.quadril, soma(c.quadril, N, -.075, T, .035)], .05, O);
      for (let i = 0; i < 4; i++) { const k = -.05 - i * .065, w = .1 - i * .012, a = soma(c.peito, N, 0, T, k), b1 = soma(a, N, -w, T, -.025), b2 = soma(a, N, w * .8, T, -.025); traco([b2, a, b1], .021, O); }
      membro(c.perna1, O); pe(c.perna1, O); membro(c.braco1, O);
      const h = c.cabeca; bola(h, .118, O); traco([soma(h, N, -.045, T, -.095), soma(h, N, .025, T, -.1)], .075, O); bola(soma(h, N, -.052, T, .0), .033, '#26343a'); bola(soma(h, N, -.098, T, -.045), .014, '#26343a'); traco([soma(h, N, -.085, T, -.095), soma(h, N, .005, T, -.1)], .01, '#6a7a7c');
    }

    /* ---------- cenas ---------- */
    const botao = (nome, fn, classe = '') => el('button', { type: 'button', class: 'mt-b ' + classe, onclick: fn }, nome);
    const dizer = (...n) => texto.replaceChildren(...n);
    function mudar(nova) {
      cena = nova; tc = 0; raiz.dataset.cena = nova; falou = 0;
      if (nova === 'abertura') { dizer(el('h1', {}, 'Toda jornada começa com um passo'), el('p', {}, 'Suba a montanha. Leva menos de um minuto.')); acoes.replaceChildren(botao('Começar minha jornada', () => { trilha.abrir(); mudar('subida'); acoes.querySelector('button')?.focus({ preventScroll: true }); }, 'cheio'), ...(voltar ? [] : [botao('Já tenho uma conta', () => sair(entrar))])); }
      if (nova === 'subida') { parado = 0; etapa = -1; dizer(); acoes.replaceChildren(el('p', { class: 'mt-dica' }, 'Arraste para cima para escalar'), botao('Subir um trecho', gesto, 'vidro')); }
      if (nova === 'parado') { trilha.parou(); dizer(el('h2', {}, 'Se você abandonar sua jornada, seus objetivos ficarão para depois.'), el('p', {}, 'Dá para recomeçar agora, de onde você parou.')); acoes.replaceChildren(botao('Continuar subindo', () => { trilha.voltou(); mudar('subida'); gesto(); acoes.querySelector('button')?.focus({ preventScroll: true }); }, 'cheio')); }
      if (nova === 'vitoria') { trilha.vitoria(); dizer(); acoes.replaceChildren(); }
      if (nova === 'fim') { trilha.encerrar(); dizer(); acoes.replaceChildren(); }
      agendar();
    }
    function gesto() { if (cena !== 'subida') return; feitos++; alvo = min(1, alvo + 1 / GESTOS); parado = 0; trilha.passo(alvo); navigator.vibrate?.(12); agendar(); }
    let dedo = null;
    const baixa = (e) => { if (e.target.closest('button')) return; dedo = { y: e.clientY, id: e.pointerId }; if (cena === 'vitoria' && tc > 5.5) mudar('fim'); };
    const move = (e) => { if (!dedo || dedo.id !== e.pointerId) return; const d = dedo.y - e.clientY; if (d > 62) { dedo.y = e.clientY; if (cena === 'subida') gesto(); } else if (d < 0) dedo.y = e.clientY; };
    const solta = () => { dedo = null; };
    const tecla = (e) => { if (cena === 'subida' && (e.key === 'ArrowUp' || (e.key === ' ' && e.target.tagName !== 'BUTTON'))) { e.preventDefault(); gesto(); } if (e.key === 'Escape') sair(voltar || pular); };
    const some = () => { trilha.dormir(document.hidden); antes = performance.now(); };
    raiz.addEventListener('pointerdown', baixa); raiz.addEventListener('pointermove', move); addEventListener('pointerup', solta); addEventListener('pointercancel', solta); addEventListener('keydown', tecla); document.addEventListener('visibilitychange', some); addEventListener('resize', medir);
    function fechar() { if (!vivo) return; vivo = false; cancelAnimationFrame(quadro); trilha.parar(); removeEventListener('pointerup', solta); removeEventListener('pointercancel', solta); removeEventListener('keydown', tecla); document.removeEventListener('visibilitychange', some); removeEventListener('resize', medir); raiz.remove(); }
    function sair(fn) { fechar(); fn?.(); }

    const ETAPAS = ['Primeiro trecho', 'Você pegou o ritmo', 'Metade do caminho', 'Acima das nuvens', 'Falta pouco'];
    let dt = 0;
    const agendar = () => { if (vivo && !quadro) quadro = requestAnimationFrame(passo); };
    function passo(agora) {
      quadro = 0; const real = (agora - antes) / 1000; antes = agora; dt = lim(real, 0, .05); t += dt; tc += min(real, .25);
      if (!leve && real > .034 && real < .3 && ++lentos > 45) { leve = true; medir(); } // aparelho fraco: menos pontos e sem partículas
      const anda = (v, a, vel) => (calmo ? a : v + (a - v) * (1 - Math.exp(-vel * dt)));
      p = anda(p, alvo, 5); if (alvo - p < .002) p = alvo;
      esq = anda(esq, cena === 'parado' ? 1 : 0, 3.2);
      if (cena === 'subida') {
        parado += min(real, .25); if (feitos && parado > 4.5 && alvo < 1) mudar('parado');
        const e = min(4, floor(alvo * 5)); if (feitos && e !== etapa) { etapa = e; dizer(el('p', { class: 'mt-etapa' }, ETAPAS[e])); }
        if (p >= .995) { p = alvo = 1; mudar('vitoria'); }
      }
      if (cena === 'vitoria') {
        pe = calmo ? 1 : lim(tc / 1.3); sol = calmo ? 1 : suave((tc - .7) / 3.4); bracos = calmo ? 1 : lim((tc - 2.3) / .75);
        if (falou < 1 && tc > (calmo ? .2 : 3)) { falou = 1; dizer(el('h2', { class: 'grande' }, 'Você chegou ao topo.')); }
        if (falou < 2 && tc > 5.2) { falou = 2; texto.append(el('p', { class: 'mt-lema' }, 'Mas essa é apenas a primeira montanha.')); }
        if (tc > 8.8) mudar('fim');
      }
      if (cena === 'fim') {
        if (falou < 1 && tc > (calmo ? .1 : 2)) { falou = 1; dizer(el('h2', { class: 'mt-marca' }, 'Altiplano'), el('p', { class: 'mt-lema' }, 'Não é sobre chegar ao topo. É sobre nunca parar de evoluir.')); }
        if (falou < 2 && tc > (calmo ? .2 : 3.4)) { falou = 2; const b = voltar ? botao('Voltar ao Altiplano', () => sair(voltar), 'cheio') : botao('Começar minha jornada', () => sair(criar), 'cheio'); acoes.replaceChildren(b, ...(voltar ? [] : [botao('Já tenho uma conta', () => sair(entrar))])); b.focus({ preventScroll: true }); }
      }
      const A = ALVOS(), v = cena === 'fim' ? 1.15 : cena === 'vitoria' ? 1.6 : 2.6; if (!cam) cam = A; else for (const k in A) cam[k] = anda(cam[k], A[k], v);
      marcador.style.bottom = p * 100 + '%'; trilho.style.setProperty('--p', p); trilho.setAttribute('aria-valuenow', Math.round(p * 100));
      if (g) pintar(); quadro = requestAnimationFrame(passo);
    }
    if (!g) raiz.classList.add('sem-canvas');
    medir(); mudar('abertura');
    return { fechar, estado: () => ({ cena, p, esq, sol, leve, W, H }), trilha, gesto };
  }
  return { abrir, Trilha };
})();
