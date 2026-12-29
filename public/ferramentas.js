// Ferramentas que só baixam quando a pessoa abre uma delas: simulados e redação. O index.html chama window.BMBFerramentas uma vez, com as peças dele,
// e recebe uma função por tela. Mesmas regras de lá: tudo vira elemento, nunca HTML, e quem manda no plano é o servidor.
window.BMBFerramentas = (app) => {
  'use strict';
  const { h, troca, botao, campo, janela, confirmar, aviso, rpc, ir, partes, topoConfig, linhaConfig, blocoConfig, plural, trancado, avisarPlano, cartaoTrancado, temFerramenta, lerAssinatura, minhaAssinatura, inicio, eu, agora, acertar, ocupar, tempoRelogio, duracao, barras, graficoColunas, csv, barraNota, textoNota, diaCurto } = app;
  const telas = {}, porcento = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);
  const linha = (valor, max, extra) => h('input', { type: 'text', maxlength: max, value: valor || '', autocomplete: 'off', ...extra }), area = (valor, max, linhas, extra) => h('textarea', { rows: linhas, maxlength: max, value: valor || '', ...extra });
  const numero = (valor, min, max, extra) => h('input', { type: 'number', inputmode: 'numeric', min, max, value: valor ?? '', ...extra });
  const lista = (itens) => h('ul', { class: 'pg-lista' }, itens);
  const dataHora = (d) => new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replaceAll(' de ', ' ').replace('.', '');
  const guardarLocal = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem armazenamento */ } }, lerLocal = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  // monta o topo e diz se a ferramenta existe no banco. Devolve o corpo, ou nada
  async function abrir(el, titulo, volta, ferramenta) {
    const corpo = h('div', { class: 'grid gap-3' }); troca(el, h('div', { class: 'max-w-2xl mx-auto' }, topoConfig(titulo, volta), corpo));
    corpo.titulo = (t) => { el.querySelector('h1').textContent = t; };
    if (!minhaAssinatura()) await lerAssinatura().catch(() => {});
    if (ferramenta && !temFerramenta(ferramenta)) { troca(corpo, h('p', { class: 'cartao suave' }, 'Ainda não está disponível.')); return null; }
    return corpo;
  }
  function formulario(titulo, campos, enviar, texto = 'Salvar') {
    const f = h('form', { class: 'grid gap-4' }, campos, h('button', { class: 'btn verde cheio', type: 'submit' }, texto)), j = janela(titulo, f);
    f.addEventListener('submit', (e) => { e.preventDefault(); ocupar(f.lastElementChild, async () => { if (await enviar(j) !== false) j.fechar(); }); }); return j;
  }
  function baixar(nome, texto, tipo = 'text/csv') {
    const url = URL.createObjectURL(new Blob([texto], { type: tipo })), a = h('a', { href: url, download: nome, hidden: true }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const imprimir = () => (typeof window.print === 'function' && !/; wv\)/.test(navigator.userAgent) ? window.print() : aviso('Neste app não dá para imprimir. Abra o site no navegador.', true));
  // CSV ou texto com tabulação. Aceita ; , e tab, aspas e quebra de linha dentro das aspas
  function lerTabela(t) {
    t = t.replace(/^\uFEFF/, ''); const primeira = t.split('\n').find((l) => l.trim() && !l.startsWith('#')) || '', sep = ['\t', ';', ','].map((s) => [s, primeira.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const ls = []; let l = [], c = '', dentro = false;
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (dentro) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else dentro = false; } else c += x; } else if (x === '"' && !c) dentro = true; else if (x === sep) { l.push(c); c = ''; } else if (x === '\n') { l.push(c.replace(/\r$/, '')); ls.push(l); l = []; c = ''; } else c += x;
    }
    if (c || l.length) { l.push(c.replace(/\r$/, '')); ls.push(l); }
    return ls.filter((x) => x.some((y) => y.trim()));
  }
  const escolherArquivo = (tipos, fn) => { const a = h('input', { type: 'file', accept: tipos, hidden: true }); a.addEventListener('change', async () => { const f = a.files[0]; a.remove(); if (!f) return; if (f.size > 3e6) return aviso('O arquivo passa de 3 MB.', true); try { await fn(await f.text(), f.name); } catch (e) { aviso(e.message, true); } }); document.body.append(a); a.click(); };

  /* ---------- simulados ---------- */
  const LETRAS = 'ABCDE', deDesempenho = (m) => h('li', {}, h('span', {}, m.materia, h('span', { class: 'suave mini block' }, `${m.certas} de ${plural(m.questoes, 'questão', 'questões')} · ${tempoRelogio(m.segundos / m.questoes)} por questão`)), h('strong', { class: 'num' }, porcento(m.certas, m.questoes) + '%'));
  telas.simulados = async (el, parte, id) => {
    const corpo = await abrir(el, 'Simulados', parte ? 'simulados' : inicio(), 'simulados'); if (!corpo) return null;
    const plano = trancado('mock_exams'), pede = (fn) => (plano ? () => avisarPlano(plano) : fn);
    if (parte === 'fazer') return fazer(corpo, id); if (parte === 'resultado') return resultado(corpo, id); if (parte === 'desempenho') return desempenho(corpo); if (parte) return prova(corpo, parte);
    const ps = await rpc('mock_exam_list');
    troca(corpo, plano && cartaoTrancado('Simulados', 'Escreva suas questões, faça a prova com o tempo contado e veja em que matéria você mais erra.' + (ps.length ? ' O que você já criou continua aqui.' : ''), plano),
      !plano && h('section', { class: 'cartao' }, h('h2', {}, ps.length ? 'Treine como no dia da prova' : 'Monte seu primeiro simulado'), h('p', { class: 'suave mt-1' }, 'Escreva suas questões ou traga de uma planilha. No fim, você vê o acerto por matéria.'), h('button', { class: 'btn verde mt-4', type: 'button', onclick: () => editarProva() }, 'Novo simulado')),
      ps.length > 0 && h('section', { class: 'grupo-config' }, h('h2', {}, 'Meus simulados'), ps.map((p) => linhaConfig(null, p.nome, 'simulados/' + p.id, { valor: p.aberta ? 'Em andamento' : p.ultima != null ? p.ultima + '%' : plural(p.questoes, 'questão', 'questões') }))),
      h('section', { class: 'grupo-config' }, ps.some((p) => p.feitas) && linhaConfig(null, 'Desempenho por matéria', 'simulados/desempenho'), linhaConfig(null, 'Redação', 'redacao'), temFerramenta('analise') && linhaConfig(null, 'Só o relógio da prova', 'prova')));
    return null;
  };
  function editarProva(p, depois) {
    const n = linha(p?.nome, 80, { required: true, placeholder: 'Ex.: Simulado de Direito' }), m = numero(p?.minutos, 1, 600, { placeholder: 'Ex.: 60' });
    formulario(p ? 'Editar simulado' : 'Novo simulado', [campo('Nome', n), campo('Tempo em minutos (opcional)', m, 'Sem tempo, o relógio só conta quanto você levou.')], async () => { const r = await rpc('mock_exam_save', { p_id: p?.id || null, p_title: n.value, p_minutes: Number(m.value) || null }); if (depois) await depois(); else ir('simulados/' + r); });
  }
  async function prova(corpo, id) {
    const p = await rpc('mock_exam_get', { p_id: id }), plano = trancado('mock_exams'), pede = (fn) => (plano ? () => avisarPlano(plano) : fn), denovo = () => prova(corpo, id); corpo.titulo('Simulado');
    const editar = (q) => {
      const e = area(q?.enunciado, 3000, 4), alts = h('div', { class: 'grid gap-2' }), m = linha(q?.materia, 60, { placeholder: 'Ex.: Direito Internacional' }), x = area(q?.explicacao, 2000, 2), pontos = h('input', { type: 'number', min: 0.01, max: 100, step: 'any', value: q?.pontos ?? 1, inputmode: 'decimal' }), nome = 'c' + Math.random().toString(36).slice(2);
      const por = (texto, certa) => { if (alts.children.length >= 5) return; const i = alts.children.length; alts.append(h('div', { class: 'fe-alt' }, h('label', {}, h('input', { type: 'radio', name: nome, value: i, checked: certa }), h('span', {}, LETRAS[i]), h('span', { class: 'so-leitor' }, 'é a certa')), area(texto, 1000, 1, { 'aria-label': 'Alternativa ' + LETRAS[i] }))); mais.hidden = alts.children.length >= 5; };
      const mais = h('button', { class: 'btn', type: 'button', onclick: () => por('') }, 'Mais uma alternativa'), certoErrado = !q && h('button', { class: 'btn', type: 'button', onclick: () => { alts.replaceChildren(); por('Certo', false); por('Errado', false); } }, 'Certo ou errado');
      (q?.alternativas || ['', '', '', '']).forEach((a, i) => por(a, q?.certa === i));
      const limpar = () => { e.value = x.value = ''; alts.replaceChildren(); ['', '', '', ''].forEach((a) => por(a)); e.focus(); };
      formulario(q ? 'Editar questão' : 'Nova questão', [campo('Enunciado', e), h('fieldset', { class: 'grid gap-2' }, h('legend', { class: 'font-semibold mb-2' }, 'Alternativas'), h('p', { class: 'suave mini' }, 'Marque a bolinha da resposta certa. Alternativas em branco são ignoradas.'), alts, h('div', { class: 'flex gap-2 flex-wrap' }, mais, certoErrado)), campo('Matéria (opcional)', m), campo('Explicação (opcional)', x, 'Aparece só no resultado.'), campo('Pontos', pontos)], async () => {
        const ts = [...alts.querySelectorAll('textarea')].map((t) => t.value.trim()), marcada = Number(alts.querySelector('input:checked')?.value ?? -1); if (marcada < 0 || !ts[marcada]) throw new Error('Marque qual alternativa é a certa.');
        await rpc('mock_question_save', { p_id: q?.id || null, p_exam: id, p: { enunciado: e.value, alternativas: ts.filter(Boolean), certa: ts.slice(0, marcada).filter(Boolean).length, materia: m.value, explicacao: x.value, pontos: pontos.value } }); await denovo(); if (q) return true; aviso('Questão salva. Pode escrever a próxima.'); limpar(); return false; }); e.focus();
    };
    const importar = () => { const t = trancado('mock_import'); if (t) return avisarPlano(t);
      const j = janela('Trazer de uma planilha', h('div', { class: 'grid gap-3' }, h('p', {}, 'Salve a planilha como CSV, com uma questão por linha e estas colunas:'), h('p', { class: 'nb-exemplo mini' }, 'enunciado; A; B; C; D; E; certa; matéria; explicação'), h('p', { class: 'suave' }, 'Em “certa”, escreva a letra. Deixe em branco as alternativas que não usar. Até 200 questões por arquivo.'),
        h('button', { class: 'btn', type: 'button', onclick: () => baixar('altiplano-modelo-questoes.csv', csv({ colunas: ['enunciado', 'A', 'B', 'C', 'D', 'E', 'certa', 'matéria', 'explicação'], linhas: [['Qual é a capital do Chile?', 'Lima', 'Santiago', 'Quito', '', '', 'B', 'Geografia', 'Santiago é a capital desde 1541.'], ['O Brasil faz fronteira com o Chile.', 'Certo', 'Errado', '', '', '', 'B', 'Geografia', '']] })) }, 'Baixar um modelo'),
        h('button', { class: 'btn verde', type: 'button', onclick: () => escolherArquivo('.csv,.txt,text/csv', async (t2) => {
          let ls = lerTabela(t2); if (/^enunciado$/i.test(ls[0]?.[0]?.trim())) ls = ls.slice(1); if (!ls.length) throw new Error('O arquivo está vazio.'); if (ls.length > 200) throw new Error('O arquivo tem mais de 200 questões.');
          const rows = ls.map((l, i) => { const as = l.slice(1, 6).map((x) => (x || '').trim()), c = LETRAS.indexOf((l[6] || '').trim().toUpperCase()[0] || '-'); if (c < 0 || !as[c]) throw new Error(`Linha ${i + 1}: a coluna “certa” precisa ter a letra de uma alternativa preenchida.`); return { enunciado: l[0], alternativas: as.filter(Boolean), certa: as.slice(0, c).filter(Boolean).length, materia: l[7] || '', explicacao: l[8] || '' }; });
          const n = await rpc('mock_import', { p_exam: id, p_rows: rows }); j.fechar(); aviso(`${plural(n, 'questão trazida', 'questões trazidas')}.`); await denovo(); }) }, 'Escolher o arquivo'))); };
    troca(corpo, h('section', { class: 'cartao' }, h('h2', { class: 'wrap-anywhere' }, p.nome), h('p', { class: 'suave' }, [plural(p.questoes.length, 'questão', 'questões'), p.minutos ? `${p.minutos} minutos` : 'sem limite de tempo'].join(' · ')),
      h('div', { class: 'flex gap-2 flex-wrap mt-4' }, p.questoes.length > 0 && h(plano && !p.aberta ? 'button' : 'a', { class: 'btn verde', ...(plano && !p.aberta ? { type: 'button', onclick: () => avisarPlano(plano) } : { href: '#/simulados/fazer/' + id }) }, p.aberta ? 'Continuar a prova' : 'Começar a prova'),
        !p.aberta && [h('button', { class: 'btn' + (p.questoes.length ? '' : ' verde'), type: 'button', onclick: pede(() => editar()) }, 'Nova questão'), h('button', { class: 'btn', type: 'button', onclick: importar }, 'Trazer de uma planilha')], h('button', { class: 'btn', type: 'button', onclick: () => editarProva(p, denovo) }, 'Editar'),
        botao('Apagar', async () => { if (!await confirmar('Apagar o simulado?', `${p.nome}, as questões e os resultados somem. Não dá para desfazer.`, 'Apagar', true)) return; await rpc('mock_exam_delete', { p_id: id }); ir('simulados'); }, 'perigo')), p.aberta && h('p', { class: 'suave mini mt-3' }, 'Termine a prova para poder mudar as questões.')),
    p.tentativas.length > 0 && h('section', { class: 'grupo-config' }, h('h2', {}, 'Resultados'), p.tentativas.map((t) => linhaConfig(null, dataHora(t.quando), 'simulados/resultado/' + t.id, { valor: `${porcento(t.pontos, t.de)}%` }))),
    p.questoes.map((q, i) => h('details', { class: 'cartao fe-questao' }, h('summary', {}, h('span', { class: 'wrap-anywhere line-clamp-2' }, `${i + 1}. ${q.enunciado}`)), q.materia && h('p', { class: 'suave mini mt-2' }, q.materia), h('p', { class: 'whitespace-pre-wrap wrap-anywhere mt-2' }, q.enunciado), h('ol', { class: 'fe-alts mt-2' }, q.alternativas.map((a, k) => h('li', { class: k === q.certa ? 'certa' : null }, `${LETRAS[k]}) ${a}`, k === q.certa && h('span', { class: 'mini' }, ' (certa)')))),
      !p.aberta && h('div', { class: 'flex gap-2 mt-3' }, h('button', { class: 'btn', type: 'button', onclick: () => editar(q) }, 'Editar'), botao('Apagar', async () => { if (!await confirmar('Apagar a questão?', 'Os resultados antigos continuam.', 'Apagar', true)) return; await rpc('mock_question_delete', { p_id: q.id }); await denovo(); }, 'perigo')))));
    return null;
  }
  async function fazer(corpo, id) {
    const a = await rpc('mock_attempt_start', { p_exam: id }); acertar(a.agora); corpo.titulo('Prova'); const chave = 'bmb.simulado.' + a.id;
    const r = { ...a.respostas, ...(lerLocal(chave) || {}) }; let i = Math.max(0, a.questoes.findIndex((q) => r[q.id]?.a == null)), desde = Date.now(), espera, fim = false, relogio;
    const da = (q) => (r[q.id] ||= { a: null, s: 0, m: false }), somar = () => { const t = Date.now(); if (!document.hidden && !fim) da(a.questoes[i]).s += Math.min(600, (t - desde) / 1000); desde = t; }, limpo = () => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, s: Math.round(v.s) }]));
    const salvar = async () => { clearTimeout(espera); if (fim) return; const x = limpo(); guardarLocal(chave, x); try { await rpc('mock_attempt_save', { p_id: a.id, p_answers: x }); if (!espera) guardarLocal(chave, null); } catch { /* fica guardado no aparelho e vai na próxima */ } }, mudou = () => { guardarLocal(chave, limpo()); clearTimeout(espera); espera = setTimeout(() => { espera = 0; salvar(); }, 2500); };
    const tempo = h('strong', { class: 'num', role: 'timer' }), fala = h('p', { class: 'so-leitor', 'aria-live': 'polite' }), mapa = h('nav', { class: 'fe-mapa', 'aria-label': 'Questões' }), questao = h('section', { class: 'cartao' }), pe = h('div', { class: 'flex gap-2 flex-wrap' });
    const terminar = async () => { somar(); fim = true; clearInterval(relogio); clearTimeout(espera); try { const x = await rpc('mock_attempt_finish', { p_id: a.id, p_answers: limpo() }); guardarLocal(chave, null); try { sessionStorage.setItem('bmb.prova.fresca', x.id); } catch { /* sem armazenamento */ } ir('simulados/resultado/' + x.id); }
      catch (e) { troca(corpo, h('section', { class: 'cartao', role: 'alert' }, h('h2', {}, 'Falta enviar as respostas'), h('p', { class: 'mt-1' }, e.message), h('p', { class: 'suave mt-1' }, 'Suas respostas estão guardadas neste aparelho.'), botao('Enviar de novo', terminar, 'verde mt-3'))); } };
    const pintar = () => {
      const q = a.questoes[i], x = da(q), nome = 'r' + i;
      troca(mapa, a.questoes.map((y, k) => h('button', { type: 'button', class: [r[y.id]?.a != null && 'feita', r[y.id]?.m && 'rever'].filter(Boolean).join(' '), 'aria-current': k === i ? 'step' : null, 'aria-label': `Questão ${k + 1}${r[y.id]?.a != null ? ', respondida' : ''}${r[y.id]?.m ? ', para rever' : ''}`, onclick: () => vai(k) }, String(k + 1))));
      troca(questao, h('p', { class: 'suave mini' }, [`Questão ${i + 1} de ${a.questoes.length}`, q.materia].filter(Boolean).join(' · ')), h('p', { class: 'whitespace-pre-wrap wrap-anywhere mt-2 text-lg', id: 'fe-enun', tabindex: -1 }, q.enunciado),
        h('div', { class: 'fe-opcoes mt-4', role: 'radiogroup', 'aria-labelledby': 'fe-enun' }, q.alternativas.map((t, k) => h('label', {}, h('input', { type: 'radio', name: nome, checked: x.a === k, onchange: () => { x.a = k; mudou(); marcar(); } }), h('span', { class: 'whitespace-pre-wrap wrap-anywhere' }, h('strong', {}, LETRAS[k] + ') '), t)))),
        h('label', { class: 'flex items-center gap-3 min-h-11 mt-3' }, h('input', { type: 'checkbox', class: 'fe-caixa', checked: x.m, onchange: (e) => { x.m = e.target.checked; mudou(); marcar(); } }), 'Rever depois'));
      troca(pe, i > 0 && h('button', { class: 'btn', type: 'button', onclick: () => vai(i - 1) }, 'Anterior'), i < a.questoes.length - 1 && h('button', { class: 'btn verde', type: 'button', onclick: () => vai(i + 1) }, 'Próxima'), h('button', { class: 'btn' + (i === a.questoes.length - 1 ? ' verde' : ''), type: 'button', onclick: async () => { const falta = a.questoes.filter((y) => r[y.id]?.a == null).length; if (await confirmar('Terminar a prova?', falta ? `${plural(falta, 'questão está', 'questões estão')} sem resposta e ${falta === 1 ? 'conta' : 'contam'} como erro.` : 'Todas as questões foram respondidas.', 'Terminar') && !fim) await terminar(); } }, 'Terminar'));
    };
    const marcar = () => { const b = mapa.children[i], x = da(a.questoes[i]); b.classList.toggle('feita', x.a != null); b.classList.toggle('rever', x.m); }, vai = (k) => { somar(); i = k; pintar(); mudou(); questao.querySelector('#fe-enun').focus({ preventScroll: true }); questao.scrollIntoView({ block: 'nearest' }); };
    let avisou = a.fim && a.fim - agora() <= 300; const passo = () => { if (a.fim) { const falta = a.fim - agora(); if (falta <= 0 && !fim) { for (const d of document.querySelectorAll('dialog[open]')) d.close(); aviso('O tempo acabou.'); return terminar(); } tempo.textContent = tempoRelogio(falta); if (!avisou && falta <= 300) { avisou = true; fala.textContent = 'Faltam 5 minutos.'; } } else tempo.textContent = tempoRelogio(agora() - a.comecou); };
    troca(corpo, h('div', { class: 'cartao fe-topo' }, h('span', { class: 'wrap-anywhere min-w-0' }, a.nome), tempo), fala, mapa, questao, pe); pintar(); relogio = setInterval(passo, 500); passo();
    const some = () => { somar(); if (document.hidden) salvar(); }; document.addEventListener('visibilitychange', some);
    return () => { clearInterval(relogio); document.removeEventListener('visibilitychange', some); if (!fim) { somar(); salvar(); } };
  }
  async function resultado(corpo, id) {
    const r = await rpc('mock_attempt_get', { p_id: id }); corpo.titulo('Resultado'); let fresca = false; try { fresca = sessionStorage.getItem('bmb.prova.fresca') === id; } catch { /* sem armazenamento */ }
    const erros = r.itens.filter((q) => q.marquei !== q.certa), filtro = h('select', { 'aria-label': 'Quais questões ver' }, [['', 'Todas as questões'], ['erros', 'Só as que errei'], ['rever', 'Só as marcadas']].map(([v, n]) => h('option', { value: v }, n))), onde = h('div', { class: 'grid gap-3' }), anotadas = new Set();
    const itens = () => troca(onde, r.itens.filter((q) => (filtro.value === 'erros' ? q.marquei !== q.certa : filtro.value === 'rever' ? q.rever : true)).map((q) => h('section', { class: 'cartao' }, h('p', { class: 'suave mini' }, [q.marquei == null ? 'Sem resposta' : q.marquei === q.certa ? 'Certa' : 'Errada', q.materia, tempoRelogio(q.segundos || 0)].filter(Boolean).join(' · ')), h('p', { class: 'whitespace-pre-wrap wrap-anywhere mt-1 font-semibold' }, q.enunciado),
      h('ol', { class: 'fe-alts mt-2' }, q.alternativas.map((t, k) => h('li', { class: k === q.certa ? 'certa' : k === q.marquei ? 'errada' : null }, `${LETRAS[k]}) ${t}`, k === q.certa ? h('span', { class: 'mini' }, ' (certa)') : k === q.marquei && h('span', { class: 'mini' }, ' (você marcou)')))), q.explicacao && h('p', { class: 'mt-2 whitespace-pre-wrap wrap-anywhere suave' }, q.explicacao),
      q.marquei !== q.certa && temFerramenta('cartoes') && (() => { const b = botao(anotadas.has(q.id) ? 'Anotado' : 'Anotar no caderno de erros', async () => { const t = trancado('error_book'); if (t) return avisarPlano(t); if (anotadas.has(q.id)) return; await rpc('flashcard_error_save', { p_card_id: null, p_question: q.enunciado.slice(0, 1000), p_wrong: q.marquei == null ? 'Sem resposta' : q.alternativas[q.marquei].slice(0, 1000), p_correct: [q.alternativas[q.certa], q.explicacao].filter(Boolean).join('\n').slice(0, 1000), p_subject: q.materia || '' }); anotadas.add(q.id); b.textContent = 'Anotado'; aviso('Anotado no caderno de erros.'); }, 'mt-3'); return b; })())));
    filtro.addEventListener('change', itens); itens();
    troca(corpo, h('section', { class: 'cartao' }, h('h2', { class: 'wrap-anywhere' }, r.nome), h('p', { class: 'pg-relogio num' }, porcento(r.pontos, r.de) + '%'), h('p', { class: 'num' }, `${r.certas} de ${plural(r.questoes, 'questão certa', 'questões certas')}${r.de !== r.questoes ? ` · ${r.pontos.toLocaleString('pt-BR')} de ${r.de.toLocaleString('pt-BR')} pontos` : ''}`), h('p', { class: 'suave num' }, `${tempoRelogio(r.segundos)} de prova · ${tempoRelogio(r.segundos / r.questoes)} por questão`),
      h('div', { class: 'flex gap-2 flex-wrap mt-4' }, h('a', { class: 'btn', href: '#/simulados/' + r.prova }, 'Voltar ao simulado'), fresca && r.segundos >= 60 && botao('Somar o tempo aos estudos', async (b) => { const d = new Date(new Date(r.quando).getTime() - r.segundos * 1000), z = { timeZone: 'America/Sao_Paulo' }; await rpc('activity_add', { p: { kind: 'estudo', title: ('Simulado: ' + r.nome).slice(0, 80), day: d.toLocaleDateString('sv', z), time: d.toLocaleTimeString('sv', { ...z, hour: '2-digit', minute: '2-digit' }), minutes: Math.min(720, Math.max(1, Math.floor(r.segundos / 60))) } }); try { sessionStorage.removeItem('bmb.prova.fresca'); } catch { /* segue */ } b.remove(); aviso('Tempo somado aos seus estudos.'); }, 'verde'),
        botao('Apagar resultado', async () => { if (!await confirmar('Apagar este resultado?', 'Ele sai também do desempenho por matéria.', 'Apagar', true)) return; await rpc('mock_attempt_delete', { p_id: id }); ir('simulados/' + r.prova); }, 'perigo'))),
    blocoConfig('Por matéria', h('p', { class: 'suave mini mt-1' }, 'Da mais fraca para a mais forte.'), lista([...r.materias].sort((x, y) => x.certas / x.questoes - y.certas / y.questoes).map(deDesempenho))), r.itens.length > 0 && h('div', { class: 'pg-filtro m-0!' }, filtro), onde, r.itens.length < r.questoes && h('p', { class: 'suave mini' }, 'Uma questão apagada depois da prova não aparece aqui, mas continua no resultado.'), !erros.length && r.itens.length > 0 && null);
    return null;
  }
  async function desempenho(corpo) {
    const s = await rpc('mock_stats'), t = trancado('mock_analysis'), ev = s.evolucao; corpo.titulo('Desempenho por matéria');
    if (!s.provas) { troca(corpo, h('section', { class: 'cartao' }, h('p', {}, 'Termine uma prova para ver seu desempenho.'), h('a', { class: 'btn verde mt-3', href: '#/simulados' }, 'Ver simulados'))); return null; }
    const comparar = () => { const nome = (x) => `${x.nome}, ${dataHora(x.quando)}`, op = (sel) => ev.map((x, i) => h('option', { value: i, selected: i === sel }, nome(x))), a = h('select', { 'aria-label': 'Primeira prova' }, op(ev.length - 2)), b = h('select', { 'aria-label': 'Segunda prova' }, op(ev.length - 1)), onde = h('div', { 'aria-live': 'polite' });
      const pintar = () => { const x = ev[a.value], y = ev[b.value], ms = [...new Set([...x.materias, ...y.materias].map((m) => m.materia))], de = (p, m) => p.materias.find((z) => z.materia === m), pc = (z) => (z ? porcento(z.certas, z.questoes) : null), t2 = (m, p, q) => h('li', {}, h('span', {}, m), h('span', { class: 'num' }, `${p == null ? 'não teve' : p + '%'} → ${q == null ? 'não teve' : q + '%'}`)); troca(onde, lista([t2('Acerto total', porcento(x.pontos, x.de), porcento(y.pontos, y.de)), ...ms.map((m) => t2(m, pc(de(x, m)), pc(de(y, m))))])); };
      a.addEventListener('change', pintar); b.addEventListener('change', pintar); pintar(); return blocoConfig('Comparar duas provas', h('div', { class: 'grid gap-2 mt-2' }, a, b), onde); };
    troca(corpo, blocoConfig(plural(s.provas, 'prova terminada', 'provas terminadas'), h('p', { class: 'suave mini mt-1' }, 'Da matéria mais fraca para a mais forte.'), lista(s.materias.map(deDesempenho))),
      t ? cartaoTrancado('Comparação entre provas', 'Seu acerto prova a prova, a comparação por matéria e o arquivo para guardar.', t) : ev?.length > 1 && [blocoConfig('Acerto prova a prova', graficoColunas(ev.map((x) => ({ v: porcento(x.pontos, x.de), nome: `${x.nome}, ${dataHora(x.quando)}` })), (v) => v + '%', 'Acerto em cada prova')), comparar()],
      !t && ev?.length > 0 && h('div', { class: 'flex gap-2 flex-wrap no-papel' }, h('button', { class: 'btn', type: 'button', onclick: () => baixar('altiplano-simulados.csv', csv({ colunas: ['Prova', 'Data', 'Matéria', 'Questões', 'Certas', 'Pontos', 'De', 'Segundos'], linhas: ev.flatMap((x) => x.materias.map((m) => [x.nome, x.quando.slice(0, 10), m.materia, m.questoes, m.certas, m.pontos, m.de, m.segundos])) })) }, 'Baixar em planilha'), h('button', { class: 'btn', type: 'button', onclick: imprimir }, 'Imprimir ou salvar em PDF')));
    return null;
  }

  /* ---------- redação ---------- */
  const CRITERIOS = { tema: ['Falei do tema?', 'Do começo ao fim, sem fugir.'], estrutura: ['Tem começo, meio e fim?', 'Introdução, desenvolvimento e conclusão.'], argumentos: ['Os argumentos convencem?', 'Com exemplos, dados ou explicações.'], ligacao: ['As partes se ligam?', 'Uma frase leva à outra, sem repetir.'], lingua: ['O português está certo?', 'Ortografia, vírgulas e concordância.'] };
  const notaRed = (n) => { const v = Object.values(n || {}); return v.length ? porcento(v.reduce((a, b) => a + b, 0), v.length * 4) : null; };
  telas.redacao = async (el, id) => {
    const corpo = await abrir(el, 'Redação', id ? 'redacao' : 'simulados', 'simulados'); if (!corpo) return null; const plano = trancado('essays');
    if (id === 'nova') return plano ? void troca(corpo, cartaoTrancado('Redação', 'Escreva com o tempo e as palavras contados e avalie o próprio texto por critérios.', plano)) : redigir(corpo, null); if (id) return redigir(corpo, await rpc('essay_get', { p_id: id }));
    const rs = await rpc('essay_list'), notas = rs.filter((r) => r.nota).reverse();
    troca(corpo, plano ? cartaoTrancado('Redação', 'Escreva com o tempo e as palavras contados e avalie o próprio texto por critérios.' + (rs.length ? ' O que você já escreveu continua aqui.' : ''), plano) : h('section', { class: 'cartao' }, h('h2', {}, 'Escreva e avalie seu texto'), h('p', { class: 'suave mt-1' }, 'O app conta as palavras e o tempo. No fim, você dá nota em cinco pontos e vê se está melhorando.'), h('a', { class: 'btn verde mt-4', href: '#/redacao/nova' }, 'Nova redação')),
      rs.length > 0 && h('section', { class: 'grupo-config' }, h('h2', {}, 'Minhas redações'), rs.map((r) => linhaConfig(null, r.tema, 'redacao/' + r.id, { valor: r.nota ? notaRed(r.nota) + '%' : plural(r.palavras, 'palavra', 'palavras') }))), notas.length > 1 && blocoConfig('Sua avaliação, texto a texto', graficoColunas(notas.map((r) => ({ v: notaRed(r.nota), nome: r.tema })), (v) => v + '%', 'Sua nota em cada redação')));
    return null;
  };
  function redigir(corpo, r) {
    let atual = r, sujo = false, espera, indo = null, seg = r?.segundos || 0, conta = 0, ultima = 0; corpo.titulo(r ? 'Redação' : 'Nova redação');
    const tema = linha(r?.tema, 300, { placeholder: 'Escreva o tema' }), texto = area(r?.texto, 15000, 18, { 'aria-label': 'Texto da redação', placeholder: 'Comece pela introdução' }), estado = h('p', { class: 'suave mini', role: 'status' }, r ? 'Salva' : 'Salva sozinha depois que houver um tema'), numeros = h('p', { class: 'num' }), partesT = h('p', { class: 'suave mini' });
    const contar = () => { const p = texto.value.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length, ps = texto.value.split(/\n+/).filter((x) => x.trim()).length; numeros.textContent = `${plural(p, 'palavra', 'palavras')} · ${plural(ps, 'parágrafo', 'parágrafos')} · ${tempoRelogio(seg)} escrevendo`; partesT.textContent = ps === 0 ? 'Introdução: apresente o tema e diga o que você vai defender.' : ps < 3 ? 'Desenvolvimento: um argumento por parágrafo, com exemplo.' : 'Conclusão: retome a ideia e feche com uma proposta ou resposta.'; };
    const salvar = () => { clearTimeout(espera); if (indo) return indo; if (!sujo) return Promise.resolve(true); if (!tema.value.trim()) { estado.textContent = 'Escreva o tema para salvar.'; return Promise.resolve(false); } sujo = false; estado.textContent = 'Salvando…';
      indo = (async () => { try { const x = await rpc('essay_save', { p_id: atual?.id || null, p: { tema: tema.value, texto: texto.value, segundos: Math.round(seg) } }), nasceu = !atual; atual = x; if (nasceu && corpo.isConnected && partes()[1] === 'nova') history.replaceState(null, '', '#/redacao/' + x.id); estado.textContent = 'Salva'; return true; } catch (e) { sujo = true; estado.textContent = 'Não foi salva. ' + e.message; return false; } finally { indo = null; } })(); return indo.then((ok) => (ok && sujo ? salvar() : ok)); };
    const mudou = () => { ultima = Date.now(); sujo = true; contar(); clearTimeout(espera); espera = setTimeout(salvar, 1500); }; tema.addEventListener('input', mudou); texto.addEventListener('input', mudou);
    // o tempo só anda enquanto a pessoa escreve: um minuto sem mexer pausa
    conta = setInterval(() => { if (!document.hidden && Date.now() - ultima < 60000) { seg += 1; contar(); } }, 1000);
    const avaliacao = h('section', { class: 'cartao grid gap-4' }), melhorar = area(r?.melhorar, 2000, 3, { placeholder: 'Ex.: usar mais exemplos' });
    const pintarNota = () => { const escolhas = Object.entries(CRITERIOS).map(([k, [p, d]]) => { const s = h('select', {}, h('option', { value: '' }, 'Escolha'), ['Ainda não', 'Pouco', 'Mais ou menos', 'Bem', 'Muito bem'].map((n, i) => h('option', { value: i, selected: atual?.nota?.[k] === i }, n))); return [k, s, campo(p, s, d)]; }), geral = notaRed(atual?.nota);
      troca(avaliacao, h('div', {}, h('h2', {}, 'Avalie seu texto'), h('p', { class: 'suave mt-1' }, geral != null ? `Sua avaliação: ${geral}%.` : 'Descanse alguns minutos, leia em voz alta e responda. A nota é sua, não de um corretor.')), escolhas.map((x) => x[2]), campo('O que melhorar na próxima (opcional)', melhorar), botao('Guardar avaliação', async () => { if (!await salvar() || !atual) return aviso('Escreva e salve o texto antes de avaliar.', true); atual = await rpc('essay_evaluate', { p_id: atual.id, p_scores: Object.fromEntries(escolhas.filter((x) => x[1].value !== '').map((x) => [x[0], Number(x[1].value)])), p_feedback: melhorar.value }); aviso('Avaliação guardada.'); pintarNota(); }, 'verde')); };
    contar(); pintarNota();
    troca(corpo, h('section', { class: 'cartao grid gap-3' }, campo('Tema', tema), partesT, texto, numeros, h('div', { class: 'flex items-center justify-between gap-3' }, estado, botao('Salvar', salvar, 'verde'))), avaliacao, r && botao('Apagar redação', async () => { if (!await confirmar('Apagar a redação?', 'O texto e a avaliação somem. Não dá para desfazer.', 'Apagar', true)) return; await rpc('essay_delete', { p_id: r.id }); sujo = false; clearTimeout(espera); ir('redacao'); }, 'perigo'));
    if (!r) tema.focus({ preventScroll: true });
    return () => { clearInterval(conta); salvar().then((ok) => { if (!ok && (texto.value.trim() || tema.value.trim())) aviso('A redação não foi salva: faltou o tema ou a internet.', true); }); };
  }

  return telas;
};
