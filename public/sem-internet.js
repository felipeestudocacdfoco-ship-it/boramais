// Formulário da página sem-internet.html. Guarda o registro no aparelho, nas mesmas chaves e no mesmo formato da fila do index.html ("registrar sem internet").
// Só aparece para quem já entrou neste aparelho com a função ligada. Não fala com a internet.
(() => {
  'use strict';
  const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, uid = ler('altiplano.fila.ligada'), lugar = document.getElementById('registrar');
  if (!uid || !lugar) return;
  const chave = 'altiplano.fila.' + uid, fila = () => { try { const l = JSON.parse(ler(chave)); return Array.isArray(l) ? l : []; } catch { return []; } };
  const el = (t, a, ...f) => { const x = document.createElement(t); for (const [k, v] of Object.entries(a || {})) if (v != null && v !== false) x.setAttribute(k, v === true ? '' : v); x.append(...f.filter(Boolean)); return x; };
  const SP = { timeZone: 'America/Sao_Paulo' }, dia = (d) => d.toLocaleDateString('sv', SP), hora = (d) => d.toLocaleTimeString('sv', { ...SP, hour: '2-digit', minute: '2-digit' });
  const TIPOS = { tarefa: 'Tarefa', estudo: 'Estudo', treino: 'Treino', corrida: 'Corrida', ...(ler('bmb.regras') ? { checkin: 'Check-in' } : {}) };
  const css = el('style'); css.textContent = 'form{display:grid;gap:14px;margin-top:12px}label{display:grid;gap:4px;font-weight:600}input,select,button{font:inherit;color:inherit;min-height:48px;padding:8px 12px;border:1px solid var(--linha);border-radius:12px;background:transparent;width:100%}option{color:#101a16;background:#fff}button{background:var(--verde);color:var(--sobre);font-weight:600;border:0;cursor:pointer}[hidden]{display:none!important}:focus-visible{outline:3px solid var(--verde);outline-offset:2px}'; document.head.append(css);
  const tipo = el('select', {}, ...Object.entries(TIPOS).map(([v, t]) => el('option', { value: v }, t))), nome = el('input', { type: 'text', maxlength: 120, autocomplete: 'off' }), minutos = el('input', { type: 'number', inputmode: 'numeric', min: 1, max: 720 }), km = el('input', { type: 'text', inputmode: 'decimal', maxlength: 6 }), trilha = el('select', {}, ...['Estudo', 'Shape', 'Rotina'].map((t) => el('option', {}, t)));
  const rotulo = el('span'), c = (t, x) => el('label', {}, typeof t === 'string' ? el('span', {}, t) : t, x), cNome = c(rotulo, nome), cMin = c('Minutos', minutos), cKm = c('Quilômetros', km), cTri = c('Trilha', trilha), diz = el('p', { role: 'status' }), conta = el('p');
  const f = el('form', {}, c('O que você fez?', tipo), cTri, cNome, cKm, cMin, el('button', { type: 'submit' }, 'Guardar neste aparelho'), diz);
  const contar = () => { const n = fila().length; conta.textContent = n ? `${n} ${n === 1 ? 'registro guardado' : 'registros guardados'}. Quando a internet voltar, abra o Altiplano e ${n === 1 ? 'ele segue sozinho' : 'eles seguem sozinhos'}.` : 'O registro fica guardado aqui e segue quando a internet voltar e você abrir o Altiplano.'; };
  const muda = () => { const t = tipo.value; rotulo.textContent = { tarefa: 'Tarefa', estudo: 'Matéria (opcional)', treino: 'Nome do treino (opcional)', corrida: 'Nome (opcional)', checkin: 'Legenda, aparece no mural' }[t]; nome.required = t === 'tarefa' || t === 'checkin'; nome.maxLength = t === 'checkin' ? 140 : t === 'tarefa' ? 120 : 80; cMin.hidden = t === 'tarefa' || t === 'checkin'; minutos.required = !cMin.hidden; cKm.hidden = t !== 'corrida'; km.required = !cKm.hidden; cTri.hidden = t !== 'checkin'; };
  tipo.addEventListener('change', muda); muda(); contar();
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const t = tipo.value, d = new Date(), n = nome.value.trim(); let fn, a;
    if (nome.required && !n) { diz.textContent = 'Escreva primeiro.'; nome.focus(); return; }
    if (t === 'tarefa') { fn = 'task_save'; a = { p_task: { title: n, due: dia(d) } }; } else if (t === 'checkin') { fn = 'register_checkin'; a = { p_trilha: trilha.value, p_legenda: n }; } else {
      const m = Math.round(Number(minutos.value)), ini = new Date(d - m * 6e4), metros = Math.round(Number(km.value.replace(',', '.')) * 1000); if (t === 'corrida' && !(metros > 0)) { diz.textContent = 'Confira a distância.'; km.focus(); return; }
      fn = 'activity_add'; a = { p: { kind: t, title: n || null, minutes: m, day: dia(d), ...(dia(ini) === dia(d) ? { time: hora(ini) } : {}), ...(t === 'corrida' ? { meters: metros } : {}) } };
    }
    const l = fila(); if (l.length >= 100) { diz.textContent = 'Já há 100 registros guardados. Conecte à internet para enviar.'; return; }
    try { localStorage.setItem(chave, JSON.stringify([...l, { k: crypto.randomUUID(), f: fn, a, o: a, em: d.toISOString() }])); } catch { diz.textContent = 'Este aparelho não deixou guardar.'; return; }
    nome.value = minutos.value = km.value = ''; diz.textContent = 'Guardado.'; contar();
  });
  lugar.append(el('h2', {}, 'Registrar sem internet'), conta, f);
})();
