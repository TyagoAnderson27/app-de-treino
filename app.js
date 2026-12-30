'use strict';
// Telas, cronômetro de descanso e eventos do app.
let tela = 'treino', sub = null, filtroG = 'Todos', busca = '', graf = 'peso';
let diaSel = null; // dia tocado na faixa da semana (null = automático: hoje/próximo)
const DIA_LONGO = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/* ===== Utilidades ===== */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const fmt = (n, d = 1) => n == null ? '–' : n.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const SEM_CICLO = () => S.cfg?.nivel === 'iniciante' ? 10 : 8;
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return local(d.toISOString()); };
function ciclo() { if (!S.ciclo) { S.ciclo = { n: 1, inicio: S.hist[0] ? local(S.hist[0].fim) : hojeISO() }; salva(); } return S.ciclo; }
const semanaCiclo = () => Math.floor((new Date(hojeISO() + 'T12:00') - new Date(ciclo().inicio + 'T12:00')) / 864e5 / 7) + 1;
const emLeve = () => !!(S.ciclo?.leve && hojeISO() < S.ciclo.leve);
function cardCiclo() {
  const c = ciclo(), s = semanaCiclo(), tot = SEM_CICLO();
  if (emLeve()) return `<div class="card" style="outline:2px solid var(--azul)"><div class="peq" style="color:var(--azul);font-weight:800;text-transform:uppercase;letter-spacing:.1em">Semana leve · até ${dataBR(somaDias(c.leve, -1))}</div>
    <p class="peq mut" style="margin:6px 0 12px">Metade das séries e cerca de 60% da carga de costume. Foque na técnica e durma bem: o corpo recupera as articulações e volta mais forte para a Ficha ${c.n + 1}.</p>
    <button class="btn sec" data-acao="nova-ficha">${ic('troca', 18)} Começar a Ficha ${c.n + 1} agora</button></div>`;
  if (s > tot) return `<div class="hero"><div class="letra">${c.n + 1}</div><div class="rot">Hora de mudar a ficha</div><h2>${tot} semanas na Ficha ${c.n} ✓</h2>
    <p class="peq mut" style="margin:0 0 14px">O corpo já se adaptou a esses exercícios. Trocar as variações agora mantém a evolução.${c.leveFeita ? '' : ' Se quiser, faça antes uma semana leve para recuperar.'}</p>
    <div class="${c.leveFeita ? '' : 'linha2'}">${c.leveFeita ? '' : `<button class="btn sec" data-acao="semana-leve">Semana leve antes</button>`}<button class="btn" data-acao="nova-ficha">${ic('troca', 18)} Ficha ${c.n + 1}</button></div></div>`;
  return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Ficha ${c.n}</b><span class="peq mut num">Semana ${s} de ${tot}</span></div>
    <div class="barra-prog" style="margin:10px 0 8px"><i style="width:${Math.min(100, s / tot * 100)}%"></i></div>
    <div class="peq mut">Troca de ficha sugerida em ${dataBR(somaDias(c.inicio, tot * 7))}.</div></div>`;
}
function folhaFicha() {
  const c = ciclo(), prox = c.n + 1;
  const mud = treinosDaDivisao().map(t => {
    const l = t.ex.map((x, i) => { const de = itensDoTreino(t).find(y => y.fase === 'mus' && y.pos === i).n, para = ex(variacao(t, i, prox)).n; return de.toLowerCase() === para.toLowerCase() ? '' : `<div class="medida"><span class="mut">${esc(de)}</span><b style="text-align:right">→ ${esc(para)}</b></div>`; }).join('');
    return l ? `<div class="secao">Treino ${t.k} · ${t.nome}</div><div class="card" style="background:var(--campo);padding:6px 14px">${l}</div>` : '';
  }).join('');
  abreFolha(`<h2>Ficha ${prox}</h2><p class="mut peq" style="margin-top:-6px">A divisão e os dias continuam iguais. Os básicos (supino, agachamento, terra e remada curvada) ficam, para você medir a evolução da carga. As outras variações mudam para dar um estímulo novo.</p>
    ${mud || '<div class="vazio">Nenhuma troca nesta divisão.</div>'}
    <div class="aviso" style="margin-top:14px">Quer mudar o estímulo também? Depois de 2 fichas de hipertrofia, uma ficha de força (4 a 6 repetições) costuma destravar a evolução. <button style="text-decoration:underline;font-weight:700" data-acao="config">Mudar objetivo</button></div>
    <button class="btn" style="margin-top:14px" data-acao="confirmar-ficha">Começar a Ficha ${prox}</button>`);
}
const local = iso => { if (iso.length <= 10) return iso; const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const dataBR = iso => { const [a, m, d] = local(iso).split('-'); return `${d}/${m}/${a.slice(2)}`; };
const mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const durTxt = s => s >= 60 ? (s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`) : `${s} s`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };

const I = {
  halter: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
  grade: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  corpo: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9h14M12 9v6M9 21l3-6 3 6"/>',
  grafico: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  troca: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  relogio: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2h5"/>',
  voltar: '<path d="m15 18-6-6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  fogo: '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1 2-2 3-3.5 3.5C11 7 10.5 4.5 11 2 7 4.5 5 9 5 15c0 4.3 3 7 7 7z"/>',
  seta: '<path d="m9 18 6-6-6-6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
};
const ic = (n, t = 22, w = 2) => `<svg class="ic" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const thumb = id => id ? `<span class="thumb"><img src="${gif(id)}" alt="" loading="lazy"></span>` : `<span class="thumb"></span>`;
const credito = () => `<a class="credito" href="${SITE}" target="_blank" rel="noopener"><img src="img/logo-tf.webp" alt=""><span><span class="c1">Desenvolvido por <b>Tiago Ferreira</b></span><span class="c2">Soluções em Tecnologia</span></span></a>`;

/* ===== Montagem do treino ===== */
function treinosDaDivisao() { return DIVISOES[S.cfg.dias].t; }
function itensDoTreino(t) {
  const O = OBJETIVOS[S.cfg.obj], N = NIVEIS[S.cfg.nivel];
  const it = [];
  AQUEC[t.sup].forEach(([n, s]) => it.push({ ...ex(n), fase: 'aq', series: 1, tempo: s, desc: 0 }));
  t.ex.forEach(([n, tipo], i) => {
    const troca = S.trocas[`${S.cfg.dias}${t.k}${i}`];
    const e = (troca && POR_ID.get(troca)) || ex(variacao(t, i, ciclo().n));
    it.push({ ...e, fase: 'mus', tipo, pos: i, series: emLeve() ? Math.max(1, Math.ceil(N[tipo] / 2)) : N[tipo], reps: O[tipo].r, desc: O[tipo].d });
  });
  if (S.cfg.obj === 'definicao') it.push({ ...ex('Esteira com Inclinação'), fase: 'car', series: 1, tempo: 900, desc: 0 });
  ALONG[t.sup].forEach(n => it.push({ ...ex(n), fase: 'al', series: 1, tempo: 30, desc: 0 }));
  return it;
}
function treinoDoDia(dow) {
  const sem = [...S.cfg.semana].sort((a, b) => a - b);
  const i = sem.indexOf(dow);
  return i < 0 ? null : treinosDaDivisao()[i % treinosDaDivisao().length];
}
function proximoTreino() {
  const d = new Date().getDay();
  for (let k = 0; k < 7; k++) { const t = treinoDoDia((d + k) % 7); if (t) return { t, emDias: k }; }
  return null;
}
function inicioSemana() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
function feitosSemana() { const ini = inicioSemana().getTime(); return S.hist.filter(h => new Date(h.fim).getTime() >= ini); }
function ultimaVez(id) {
  for (let i = S.hist.length - 1; i >= 0; i--) { const e = S.hist[i].ex.find(x => x.id === id && x.s.length); if (e) return e; }
  return null;
}
function topoReps(r) { const m = String(r).match(/(\d+)\D*$/); return m ? +m[1] : null; }
function deveSubir(item) {
  const u = ultimaVez(item.id); const topo = topoReps(item.reps);
  if (!u || !topo || u.s.length < item.series) return false;
  return u.s.every(s => (s.reps || 0) >= topo && s.kg);
}

/* ===== Render ===== */
function render() {
  if (!S.cfg) { telaInicio(); return; }
  const fn = { treino: telaTreino, biblioteca: telaBiblioteca, corpo: telaCorpo, evolucao: telaEvolucao }[tela];
  if (S.sessao && tela === 'treino') telaSessao(); else if (sub && tela === 'treino') telaDetalhe(); else fn();
  abas();
  window.scrollTo?.(0, render.manter ? render.y : 0); render.manter = false;
}
const MENU = [['treino', 'halter', 'Meu treino'], ['biblioteca', 'grade', 'Exercícios'], ['corpo', 'corpo', 'Corpo e IMC'], ['evolucao', 'grafico', 'Evolução']];
function abas() {
  $('#gaveta').innerHTML = `<div class="cab"><span class="logo"><img src="img/logo-tf.webp" alt=""></span><div><div class="marca">Treino<span>TF</span></div><div class="sub">${S.perfil.nome ? esc(S.perfil.nome) : 'Ficha de musculação'}</div></div></div>
    ${MENU.map(([k, i, n]) => `<button class="item ${tela === k ? 'on' : ''}" data-aba="${k}">${ic(i, 22)}${n}</button>`).join('')}
    <div class="sep"></div>
    <button class="item" data-acao="nova-ficha">${ic('troca', 22)}Mudar de ficha</button>
    <button class="item" data-acao="config">${ic('config', 22)}Configurar treino</button>
    <button class="item" data-acao="exportar">${ic('baixar', 22)}Baixar backup</button>
    <button class="item" data-acao="importar">${ic('subir', 22)}Restaurar backup</button>
    <div class="rodape">${credito()}</div>`;
}
function abreMenu() { abas(); $('#gaveta').classList.add('on'); $('#gaveta').setAttribute('aria-hidden', 'false'); $('#veu').classList.add('on'); }
function fechaMenu() { $('#gaveta').classList.remove('on'); $('#gaveta').setAttribute('aria-hidden', 'true'); if (!$('#folha').classList.contains('on')) $('#veu').classList.remove('on'); }
function topo(sub2) {
  const nome = S.perfil.nome ? `Olá, ${esc(S.perfil.nome.split(' ')[0])}` : 'Sua ficha de musculação';
  return `<header class="topo">
    <button class="redondo" data-acao="menu" aria-label="Abrir menu">${ic('menu')}</button>
    <a class="logo" href="${SITE}" target="_blank" rel="noopener" aria-label="Tiago Ferreira · Soluções em Tecnologia"><img src="img/logo-tf.webp" alt=""></a>
    <div class="txt"><div class="marca">Treino<span>TF</span></div><div class="sub">${sub2 || nome}</div></div>
  </header>`;
}

/* --- Primeira vez --- */
let rasc = { obj: 'hipertrofia', nivel: 'iniciante', dias: 3, semana: [1, 3, 5] };
function telaInicio() {
  $('#app').innerHTML = `${topo('Vamos montar seu treino')}
  <div class="hero"><div class="letra">TF</div><div class="rot">Bem-vindo</div><h2>Sua divisão semanal, pronta em 3 toques</h2>
  <p class="mut peq" style="margin:0">Escolha o objetivo, seu nível e quantos dias você treina. O app monta a divisão, as séries, as repetições e o tempo de descanso.</p></div>
  <div class="card">${formTreino()}<button class="btn" style="margin-top:16px" data-acao="criar">Montar meu treino ${ic('seta', 20, 2.5)}</button></div>
  ${credito()}`;
}
function formTreino() {
  const O = Object.entries(OBJETIVOS).map(([k, o]) => `<button class="opc ${rasc.obj === k ? 'on' : ''}" data-rasc="obj" data-v="${k}">${o.nome}<small>${o.desc}</small></button>`).join('');
  const N = Object.entries(NIVEIS).map(([k, o]) => `<button class="opc ${rasc.nivel === k ? 'on' : ''}" data-rasc="nivel" data-v="${k}">${o.nome}<small>${o.desc}</small></button>`).join('');
  const D = [3, 4, 5, 6].map(d => `<button class="opc ${rasc.dias === d ? 'on' : ''}" data-rasc="dias" data-v="${d}">${d}<small>dias</small></button>`).join('');
  const W = [1, 2, 3, 4, 5, 6, 0].map(d => `<button class="opc ${rasc.semana.includes(d) ? 'on' : ''}" data-rasc="semana" data-v="${d}" style="padding:10px 0">${NOME_DIA[d][0]}</button>`).join('');
  const aviso = rasc.nivel === 'iniciante' && rasc.dias > 4 ? `<div class="aviso">Para quem está começando, 3 ou 4 dias dão mais resultado: o corpo precisa de tempo para se recuperar.</div>` : '';
  const faltam = rasc.dias - rasc.semana.length;
  return `<label>Objetivo</label><div class="opcoes" style="grid-template-columns:repeat(3,1fr)">${O}</div>
    <label>Seu nível</label><div class="opcoes" style="grid-template-columns:repeat(3,1fr)">${N}</div>
    <label>Dias de treino por semana</label><div class="opcoes l4">${D}</div>${aviso}
    <label>Quais dias? <span style="color:${faltam ? 'var(--ambar)' : 'var(--lima)'}">${faltam > 0 ? `escolha mais ${faltam}` : faltam < 0 ? `tire ${-faltam}` : 'ok'}</span></label><div class="opcoes l7">${W}</div>
    <p class="peq mut" style="margin:12px 2px 0"><b style="color:var(--ink)">${DIVISOES[rasc.dias].nome}.</b> ${DIVISOES[rasc.dias].porque}</p>`;
}

/* --- Treino (semana) --- */
function telaTreino() {
  const hoje = new Date().getDay();
  const feitos = feitosSemana();
  const ini = inicioSemana();
  const sem = [1, 2, 3, 4, 5, 6, 0].map((d, i) => {
    const t = treinoDoDia(d);
    const dt = new Date(ini); dt.setDate(ini.getDate() + i);
    const feito = feitos.some(h => new Date(h.fim).toDateString() === dt.toDateString());
    return `<button class="dia ${d === hoje ? 'hoje' : ''} ${t ? '' : 'desc'} ${feito ? 'feito' : ''} ${d === diaSel ? 'sel' : ''}" data-dia="${d}" aria-label="Ver treino de ${DIA_LONGO[d]}">${NOME_DIA[d]}<b>${feito ? '✓' : t ? t.k : 'descanso'.slice(0, 4)}</b></button>`;
  }).join('');
  const prox = proximoTreino();
  const fezHoje = feitos.some(h => new Date(h.fim).toDateString() === new Date().toDateString());
  let hero;
  if (diaSel != null) {
    // dia escolhido na faixa da semana
    const t = treinoDoDia(diaSel); const ehHoje = diaSel === hoje;
    const dt = new Date(ini); dt.setDate(ini.getDate() + ((diaSel + 6) % 7));
    const feitoNoDia = feitos.some(h => new Date(h.fim).toDateString() === dt.toDateString());
    const nomeDia = ehHoje ? 'hoje' : DIA_LONGO[diaSel];
    if (t) {
      const it = itensDoTreino(t).filter(x => x.fase === 'mus'); const series = it.reduce((a, b) => a + b.series, 0);
      hero = `<div class="hero"><div class="letra">${t.k}</div><div class="rot">${feitoNoDia ? `Treino de ${nomeDia} concluído ✓` : `Treino de ${nomeDia}`}</div>
        <h2>${t.nome}</h2>
        <div class="meta"><span class="chip">${it.length} exercícios</span><span class="chip">${series} séries</span><span class="chip">~${Math.round(series * 2.3 + 12)} min</span><span class="chip lima">${OBJETIVOS[S.cfg.obj].nome}</span></div>
        <div class="linha2"><button class="btn sec" data-ver="${t.k}">Ver treino</button><button class="btn" data-comecar="${t.k}">${ic('play', 18)} Começar</button></div>
        ${ehHoje ? '' : `<button class="lnk peq" data-dia="${diaSel}" style="margin-top:12px">Voltar para o treino de hoje</button>`}</div>`;
    } else {
      hero = `<div class="hero"><div class="rot">${ehHoje ? 'Hoje' : DIA_LONGO[diaSel][0].toUpperCase() + DIA_LONGO[diaSel].slice(1)} · descanso</div>
        <h2>Dia de descanso</h2>
        <p class="peq mut" style="margin:6px 0 0">O descanso faz parte do treino: é nele que o músculo se recupera e cresce. Toque em outro dia da semana para ver o treino dele.</p>
        <button class="lnk peq" data-dia="${diaSel}" style="margin-top:12px">Voltar para o treino de hoje</button></div>`;
    }
  } else if (prox) {
    const it = itensDoTreino(prox.t).filter(x => x.fase === 'mus');
    const series = it.reduce((a, b) => a + b.series, 0);
    const rot = fezHoje && prox.emDias === 0 ? 'Treino de hoje concluído ✓' : prox.emDias === 0 ? 'Treino de hoje' : prox.emDias === 1 ? 'Hoje é descanso · amanhã' : `Próximo treino · ${NOME_DIA[(hoje + prox.emDias) % 7]}`;
    hero = `<div class="hero"><div class="letra">${prox.t.k}</div><div class="rot">${rot}</div>
      <h2>${prox.t.nome}</h2>
      <div class="meta"><span class="chip">${it.length} exercícios</span><span class="chip">${series} séries</span><span class="chip">~${Math.round(series * 2.3 + 12)} min</span><span class="chip lima">${OBJETIVOS[S.cfg.obj].nome}</span></div>
      <div class="linha2"><button class="btn sec" data-ver="${prox.t.k}">Ver treino</button><button class="btn" data-comecar="${prox.t.k}">${ic('play', 18)} Começar</button></div>
      ${prox.emDias > 0 ? `<p class="peq mut" style="margin:12px 0 0">O descanso faz parte do treino: é nele que o músculo cresce. Se quiser treinar mesmo assim, escolha um treino abaixo.</p>` : ''}</div>`;
  }
  const lista = treinosDaDivisao().map(t => {
    const n = t.ex.length; const dias = S.cfg.semana.filter(d => treinoDoDia(d) === t).map(d => NOME_DIA[d]).join(' · ');
    return `<button class="treino-item" data-ver="${t.k}"><span class="bola">${t.k}</span><span class="t"><b>${t.nome}</b><span>${n} exercícios · ${dias}</span></span>${ic('seta', 20)}</button>`;
  }).join('');
  $('#app').innerHTML = `${topo()}<div class="semana">${sem}</div>${cardCiclo()}${hero || ''}
    <div class="secao">${DIVISOES[S.cfg.dias].nome}</div>${lista}
    <div class="card" style="margin-top:12px"><h3>Por que essa divisão?</h3><p class="peq mut" style="margin:0">${DIVISOES[S.cfg.dias].porque}</p>
    <p class="peq mut" style="margin:10px 0 0"><b style="color:var(--ink)">Progressão:</b> quando fizer todas as séries no número máximo de repetições, aumente a carga de 2 a 5%. O app avisa com a etiqueta <span class="chip ambar" style="padding:2px 8px">↑ subir carga</span>.</p></div>
    ${credito()}`;
}

/* --- Detalhe de um treino --- */
function linhaItem(x, i, k) {
  const info = x.tempo ? durTxt(x.tempo) : `${x.series} × ${x.reps} · descanso ${durTxt(x.desc)}`;
  const sobe = x.fase === 'mus' && deveSubir(x) ? `<span class="chip ambar" style="margin-top:4px">↑ subir carga</span>` : '';
  const u = x.fase === 'mus' ? ultimaVez(x.id) : null;
  const ult = u ? ` · última: ${fmt(Math.max(...u.s.map(s => s.kg || 0)))} kg` : '';
  return `<div class="ex"><button data-gif="${x.id}" aria-label="Ver ${esc(x.n)}">${thumb(x.id)}</button>
    <div class="t"><b>${esc(x.n)}</b><span>${info}${ult}</span>${sobe}</div>
    ${x.fase === 'mus' ? `<button class="redondo" style="width:38px;height:38px;background:var(--card2)" data-trocar="${k}:${x.pos}" aria-label="Trocar exercício">${ic('troca', 18)}</button>` : ''}</div>`;
}
function telaDetalhe() {
  const t = treinosDaDivisao().find(x => x.k === sub);
  const it = itensDoTreino(t);
  const bloco = (fase, nome) => { const l = it.filter(x => x.fase === fase); return l.length ? `<div class="secao">${nome}</div><div class="card">${l.map((x, i) => linhaItem(x, i, t.k)).join('')}</div>` : ''; };
  $('#app').innerHTML = `<header class="topo"><button class="redondo" data-acao="voltar" aria-label="Voltar">${ic('voltar')}</button><div class="titulo">Treino ${t.k}</div><button class="redondo" data-acao="menu" aria-label="Abrir menu">${ic('menu')}</button></header>
    <h2 style="margin-top:0">${t.nome}</h2>
    <div class="dica" style="margin:0 0 4px"><span class="chip lima">${OBJETIVOS[S.cfg.obj].nome}</span><span class="chip">${NIVEIS[S.cfg.nivel].nome}</span><span class="chip">Toque no GIF para ver a execução</span></div>
    ${bloco('aq', 'Aquecimento')}${bloco('mus', 'Musculação')}${bloco('car', 'Cardio')}${bloco('al', 'Alongamento final')}
    <button class="btn" style="margin-top:8px" data-comecar="${t.k}">${ic('play', 18)} Começar treino ${t.k}</button>${credito()}`;
}

/* --- Sessão em andamento --- */
function telaSessao() {
  const ss = S.sessao; const it = ss.itens;
  let tot = 0, ok = 0;
  it.forEach((x, i) => { tot += x.series; ok += (ss.f[i] || []).filter(s => s.ok).length; });
  const cards = it.map((x, i) => {
    const f = ss.f[i] || [];
    const feitas = f.filter(s => s.ok).length;
    const tudo = feitas >= x.series;
    const fase = { aq: 'Aquecimento', mus: x.g, car: 'Cardio', al: 'Alongamento' }[x.fase];
    let corpo;
    if (x.tempo) {
      corpo = `<div class="dica"><button class="mini" data-exec="${i}" style="${tudo ? 'background:var(--lima);color:#fff' : ''}">${tudo ? ic('check', 16, 3) + ' Feito' : ic('play', 14) + ' Iniciar ' + durTxt(x.tempo)}</button>${!tudo ? `<button class="mini" data-pular="${i}">Marcar feito</button>` : ''}</div>`;
    } else {
      const u = ultimaVez(x.id);
      const linhas = Array.from({ length: x.series }, (_, s) => {
        const v = f[s] || {}; const us = u?.s[s] || u?.s[u.s.length - 1];
        return `<div class="serie ${v.ok ? 'feita' : ''}"><span class="n">${s + 1}</span>
          <input class="num" inputmode="decimal" placeholder="${us?.kg ? fmt(us.kg) : 'kg'}" value="${v.kg ?? ''}" data-kg="${i}:${s}" aria-label="Carga série ${s + 1}">
          <input class="num" inputmode="numeric" placeholder="${us?.reps || x.reps}" value="${v.reps ?? ''}" data-reps="${i}:${s}" aria-label="Repetições série ${s + 1}">
          <button class="ok" data-ok="${i}:${s}" aria-label="Concluir série ${s + 1}">${ic('check', 22, 3)}</button></div>`;
      }).join('');
      corpo = `<div class="serie-cab"><span>#</span><span>Carga kg</span><span>Reps</span><span></span></div><div class="series">${linhas}</div>
        <div class="dica">${ic('relogio', 16)} Descanso ${durTxt(x.desc)} entre séries${deveSubir(x) ? ' <span class="chip ambar">↑ subir carga hoje</span>' : ''}</div>`;
    }
    return `<div class="exs ${tudo ? 'ok' : ''}" id="ex${i}"><div class="cab"><button data-abre="${i}" aria-label="Ver execução">${thumb(x.id)}</button>
      <div class="t"><span>${fase}</span><b>${esc(x.n)}</b><span>${x.tempo ? durTxt(x.tempo) : `${x.series} × ${x.reps}`} · ${feitas}/${x.series}</span></div>
      ${x.fase === 'mus' ? `<button class="redondo" style="width:38px;height:38px;background:var(--card2)" data-trocar-s="${i}" aria-label="Trocar exercício">${ic('troca', 18)}</button>` : ''}</div>
      ${ss.aberto === i ? `<img class="gif-grande" src="${gif(x.id)}" alt="Execução: ${esc(x.n)}">` : ''}${corpo}</div>`;
  }).join('');
  $('#app').innerHTML = `<header class="topo"><button class="redondo" data-acao="menu" aria-label="Abrir menu">${ic('menu')}</button><button class="redondo" data-acao="sair-sessao" aria-label="Voltar">${ic('voltar')}</button>
    <div class="titulo">Treino ${ss.k}<div class="sub num" id="decorrido" style="font-weight:600">${mmss((Date.now() - ss.inicio) / 1000)}</div></div>
    <button class="redondo" data-acao="cancelar" aria-label="Cancelar treino">${ic('x')}</button></header>
    <div class="peq mut num" style="display:flex;justify-content:space-between"><span>${esc(ss.nome)}</span><span>${ok}/${tot} séries</span></div>
    <div class="barra-prog"><i style="width:${tot ? ok / tot * 100 : 0}%"></i></div>
    ${cards}<button class="btn" data-acao="finalizar">${ic('check', 20, 3)} Finalizar treino</button>`;
}

/* --- Biblioteca --- */
function telaBiblioteca() {
  const l = filtraCat();
  $('#app').innerHTML = `${topo("Biblioteca de exercícios")}
    <div class="busca">${ic('busca', 20)}<input id="busca" placeholder="Buscar exercício ou músculo" value="${esc(busca)}" autocomplete="off"></div>
    <div class="chips">${['Todos', ...GRUPOS].map(g => `<button class="${filtroG === g ? 'on' : ''}" data-grupo="${g}">${g}</button>`).join('')}</div>
    <div class="grade" id="grade">${grade(l)}</div>${credito()}`;
  centraChip($('.chips'));
}
// Busca sem diferenciar acentos nem maiúsculas ("elevacao" acha "Elevação").
const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function centraChip(faixa, suave) {
  const on = faixa.querySelector('button.on'); if (!on) return;
  const f = faixa.getBoundingClientRect(), b = on.getBoundingClientRect();
  const alvo = faixa.scrollLeft + (b.left - f.left) - (f.width - b.width) / 2;
  faixa.scrollTo({ left: Math.max(0, alvo), behavior: suave ? 'smooth' : 'auto' });
}
const filtraCat = () => { const q = semAcento(busca.trim()); return CAT.filter(e => (filtroG === 'Todos' || e.g === filtroG) && (!q || semAcento(e.n).includes(q) || semAcento(e.g).includes(q))); };
const grade = l => l.length ? l.map(e => `<button class="gcard" data-gif="${e.id}"><img src="${gif(e.id)}" alt="" loading="lazy"><div><b>${esc(e.n)}</b><span>${e.g}</span></div></button>`).join('') : `<div class="vazio" style="grid-column:1/-1">Nenhum exercício encontrado.</div>`;

/* --- Corpo: IMC e medidas --- */
function imcInfo(v) {
  if (v < 18.5) return ['Abaixo do peso', 'var(--azul)'];
  if (v < 25) return ['Peso normal', 'var(--verde)'];
  if (v < 30) return ['Sobrepeso', 'var(--ambar)'];
  if (v < 35) return ['Obesidade grau I', '#fb923c'];
  if (v < 40) return ['Obesidade grau II', 'var(--rosa)'];
  return ['Obesidade grau III', 'var(--rosa)'];
}
function blocoIdeal(peso, alturaCm) {
  const a = alturaCm / 100; if (!a) return '';
  const min = 18.5 * a * a, max = 24.9 * a * a, ideal = 22 * a * a;
  let status = '';
  if (peso) {
    if (peso > max) status = `<span style="color:var(--ambar)">Faltam <b>${fmt(peso - max)} kg</b> para entrar na faixa saudável e <b>${fmt(peso - ideal)} kg</b> para o peso ideal.</span>`;
    else if (peso < min) status = `<span style="color:var(--azul)">Faltam <b>${fmt(min - peso)} kg</b> para entrar na faixa saudável e <b>${fmt(ideal - peso)} kg</b> para o peso ideal.</span>`;
    else status = `<span style="color:var(--verde)">Você está na faixa saudável ✓</span> ${Math.abs(peso - ideal) >= .5 ? `<span class="mut">${peso > ideal ? 'Acima' : 'Abaixo'} do ideal: ${fmt(Math.abs(peso - ideal))} kg.</span>` : ''}`;
  }
  const lo = Math.min(min, peso || min) * .9, hi = Math.max(max, peso || max) * 1.1, pct = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
  return `<div class="ideal"><div class="topo2"><div><div class="peq mut">Peso ideal para ${fmt(alturaCm, 0)} cm</div><div class="grande num">${fmt(ideal)} kg</div></div>
    <div style="text-align:right"><div class="peq mut">Faixa saudável</div><b class="num">${fmt(min, 0)} a ${fmt(max, 0)} kg</b></div></div>
    <div class="faixa"><span class="ok" style="left:${pct(min)}%;width:${pct(max) - pct(min)}%"></span><span class="alvo" style="left:${pct(ideal)}%"></span>${peso ? `<span class="voce" style="left:${pct(peso)}%" title="Você: ${fmt(peso)} kg"></span>` : ''}</div>
    <div class="rot"><span>${peso ? `● você: ${fmt(peso)} kg` : ''}</span><span>| ideal (IMC 22)</span></div>
    ${status ? `<div class="peq" style="margin-top:10px">${status}</div>` : ''}</div>`;
}
// % de gordura pela fita métrica (método da Marinha americana), medidas em cm
function gorduraFita(sexo, alt, m) {
  const pesc = num(m.pescoco), q = num(m.quadril);
  if (!sexo || !alt || !pesc) return null;
  let g;
  if (sexo === 'm') { const c = num(m.abdomen) || num(m.cintura); if (!c || c <= pesc) return null; g = 495 / (1.0324 - .19077 * Math.log10(c - pesc) + .15456 * Math.log10(alt)) - 450; }
  else { const c = num(m.cintura) || num(m.abdomen); if (!c || !q || c + q <= pesc) return null; g = 495 / (1.29579 - .35004 * Math.log10(c + q - pesc) + .221 * Math.log10(alt)) - 450; }
  return g > 2 && g < 70 ? Math.round(g * 10) / 10 : null;
}
function gorduraCls(sexo, g) {
  const L = sexo === 'f' ? [14, 21, 25, 32] : [6, 14, 18, 25];
  if (g < L[0]) return ['Muito baixo', 'var(--azul)'];
  if (g < L[1]) return ['Atleta', 'var(--verde)'];
  if (g < L[2]) return ['Em forma', 'var(--verde)'];
  if (g < L[3]) return ['Média', 'var(--ambar)'];
  return ['Acima do recomendado', 'var(--rosa)'];
}
function blocoGordura(g, sexo, est) {
  if (g == null) return '';
  const [cls, cor] = sexo ? gorduraCls(sexo, g) : ['', ''];
  const L = sexo === 'f' ? '14–20% atleta · 21–24% em forma · 25–31% média' : '6–13% atleta · 14–17% em forma · 18–24% média';
  return `<div class="ideal"><div class="topo2"><div><div class="peq mut">% de gordura${est ? ' · estimado pela fita' : ''}</div><div class="grande num">${fmt(g)}%</div></div>
    ${cls ? `<b style="color:${cor};text-align:right">${cls}</b>` : ''}</div>
    <div class="peq mut" style="margin-top:6px">${sexo ? L : 'Informe o sexo em Configurar para ver a classificação.'}</div></div>`;
}
const imcDe = m => { const p = num(m.peso), a = num(m.altura || S.perfil.altura); return p && a ? p / ((a / 100) ** 2) : null; };
function telaCorpo() {
  const ord = [...S.medidas].sort((a, b) => a.data.localeCompare(b.data));
  const ult = ord[ord.length - 1], ant = ord[ord.length - 2];
  let imcCard;
  const v = ult && imcDe(ult);
  if (v) {
    const [cls, cor] = imcInfo(v); const a = num(ult.altura || S.perfil.altura) / 100;
    const pos = Math.min(100, Math.max(0, (v - 15) / (42 - 15) * 100));
    const rcq = num(ult.m?.cintura) && num(ult.m?.quadril) ? num(ult.m.cintura) / num(ult.m.quadril) : null;
    const lim = S.perfil.sexo === 'f' ? .85 : .90;
    imcCard = `<div class="card"><div class="peq mut" style="font-weight:700">Seu IMC · ${dataBR(ult.data)}</div>
      <div class="imc"><span class="v num">${fmt(v)}</span><span style="color:${cor};font-weight:800;padding-bottom:6px">${cls}</span></div>
      <div class="escala"><i style="left:${pos}%"></i></div><div class="escala-rot"><span>15</span><span>18,5</span><span>25</span><span>30</span><span>35</span><span>42</span></div>
      ${blocoIdeal(num(ult.peso), a * 100)}${blocoGordura(num(ult.gordura), S.perfil.sexo, ult.gEst)}
      ${rcq ? `<div style="margin-top:12px"><div class="peq mut">Relação cintura/quadril</div><b class="num">${fmt(rcq, 2)}</b> <span class="peq" style="color:${rcq > lim ? 'var(--ambar)' : 'var(--verde)'}">${rcq > lim ? 'acima do ideal (risco cardíaco maior)' : 'dentro do ideal'}</span></div>` : ''}
      <p class="peq mut" style="margin:12px 0 0">O IMC não separa músculo de gordura. Quem treina pesado pode dar "sobrepeso" sendo magro: acompanhe junto com a cintura e o % de gordura.</p></div>`;
  } else imcCard = `<div class="hero"><div class="rot">Comece por aqui</div><h2>Registre peso, altura e medidas</h2><p class="peq mut" style="margin:0 0 14px">O app calcula seu IMC na hora e guarda cada medição para mostrar sua evolução.</p><button class="btn" data-acao="medir">${ic('mais', 20, 2.5)} Nova medição</button></div>`;
  let medidas = '';
  if (ult) {
    const linhas = [['peso', 'Peso', 'kg', num(ult.peso), ant && num(ant.peso)], ['gordura', ult.gEst ? '% de gordura (fita)' : '% de gordura', '%', num(ult.gordura), ant && num(ant.gordura)],
      ...MEDIDAS.map(([k, n]) => [k, n, 'cm', num(ult.m?.[k]), ant && num(ant.m?.[k])])].filter(l => l[3] != null);
    medidas = `<div class="secao">Últimas medidas</div><div class="card">${linhas.map(([k, n, u, at, an]) => {
      const d = an != null ? at - an : null;
      return `<div class="medida"><span class="mut">${n}</span><span class="num"><b>${fmt(at)} ${u}</b>${d ? `<span class="delta ${d > 0 ? 'sobe' : 'desce'}">${d > 0 ? '+' : ''}${fmt(d)}</span>` : ''}</span></div>`;
    }).join('')}${ant ? `<p class="peq mut" style="margin:8px 0 0">Comparado com ${dataBR(ant.data)}.</p>` : ''}</div>`;
  }
  const hist = ord.length ? `<div class="secao">Medições</div><div class="card">${[...ord].reverse().map(m => `<div class="hist"><span class="bola">${ic('corpo', 20)}</span><span class="t"><b>${dataBR(m.data)} · ${fmt(num(m.peso))} kg</b><span>IMC ${fmt(imcDe(m))}${m.gordura ? ` · ${fmt(num(m.gordura))}% gordura` : ''} · ${Object.values(m.m || {}).filter(Boolean).length} medidas</span></span><button class="redondo" style="width:36px;height:36px;background:var(--card2)" data-editar-m="${m.id}" aria-label="Editar">${ic('seta', 18)}</button></div>`).join('')}</div>` : '';
  $('#app').innerHTML = `${topo('Peso, IMC e medidas')}${imcCard}${ult ? `<button class="btn" data-acao="medir" style="margin-bottom:12px">${ic('mais', 20, 2.5)} Nova medição</button>` : ''}${medidas}${hist}${credito()}`;
}
function folhaMedida(id) {
  const m = S.medidas.find(x => x.id === id) || { data: hojeISO(), altura: S.perfil.altura, m: {} };
  const ant = [...S.medidas].sort((a, b) => b.data.localeCompare(a.data))[0];
  abreFolha(`<h2>${id ? 'Editar medição' : 'Nova medição'}</h2>
    <form id="fmed"><label>Data<input type="date" name="data" value="${m.data}" required></label>
    <div class="linha2"><label>Peso (kg)<input name="peso" inputmode="decimal" value="${m.peso ?? ''}" placeholder="${ant?.peso ?? '75,0'}" required></label>
    <label>Altura (cm)<input name="altura" inputmode="numeric" value="${m.altura ?? ''}" placeholder="175" required></label></div>
    <div class="linha2"><label>Sexo<select name="sexo"><option value="">–</option><option value="m" ${S.perfil.sexo === 'm' ? 'selected' : ''}>Masculino</option><option value="f" ${S.perfil.sexo === 'f' ? 'selected' : ''}>Feminino</option></select></label>
    <label>% de gordura<input name="gordura" inputmode="decimal" value="${m.gEst ? '' : (m.gordura ?? '')}" placeholder="vazio = fita"></label></div>
    <p class="peq mut" style="margin:6px 2px 0">Tem o valor da bioimpedância ou do adipômetro? Digite. Se deixar vazio, o app calcula pela fita com <b style="color:var(--ink)">pescoço</b>, <b style="color:var(--ink)">abdômen</b> (homem) ou <b style="color:var(--ink)">cintura e quadril</b> (mulher).</p>
    <div id="imcv" class="peq" style="margin-top:10px"></div>
    <div class="secao" style="margin-top:16px">Medidas em cm (preencha as que quiser)</div>
    <div class="linha2">${MEDIDAS.map(([k, n]) => `<label>${n}<input name="m_${k}" inputmode="decimal" value="${m.m?.[k] ?? ''}" placeholder="${ant?.m?.[k] ?? ''}"></label>`).join('')}</div>
    <details style="margin-top:14px" class="peq mut"><summary style="cursor:pointer;font-weight:700;color:var(--ink)">Como medir certo</summary>
    <p>Meça de manhã, em jejum, antes de treinar, sempre no mesmo horário. Fita firme sem apertar. <b>Cintura:</b> parte mais fina, acima do umbigo. <b>Abdômen:</b> na linha do umbigo. <b>Quadril:</b> parte mais larga do bumbum. <b>Braço:</b> contraído, no ponto mais alto do bíceps. <b>Coxa:</b> no meio, entre o joelho e o quadril. <b>Panturrilha:</b> na parte mais grossa.</p></details>
    <button class="btn" style="margin-top:16px">Salvar medição</button>
    ${id ? `<button type="button" class="btn perigo" style="margin-top:8px" data-apagar-m="${id}">${ic('lixo', 18)} Apagar medição</button>` : ''}</form>`);
  const f = $('#fmed');
  const atual = () => { const p = num(f.peso.value), a = num(f.altura.value); const v = p && a ? p / ((a / 100) ** 2) : null; const md = {}; MEDIDAS.forEach(([k]) => md[k] = f['m_' + k].value); const dig = num(f.gordura.value); const est = dig == null ? gorduraFita(f.sexo.value, a, md) : null;
    $('#imcv').innerHTML = (v ? `IMC: <b class="num">${fmt(v)}</b> · <span style="color:${imcInfo(v)[1]}">${imcInfo(v)[0]}</span>` : '') + (a ? blocoIdeal(p, a) : '') + blocoGordura(dig ?? est, f.sexo.value, dig == null)
      + (dig == null && est == null ? `<div class="peq mut" style="margin-top:10px">Para estimar o % de gordura: preencha sexo, pescoço e ${f.sexo.value === 'f' ? 'cintura e quadril' : 'abdômen'} logo abaixo.</div>` : ''); };
  f.addEventListener('input', atual); atual();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const reg = { id: id || uid(), data: f.data.value, peso: f.peso.value.trim(), altura: f.altura.value.trim(), gordura: f.gordura.value.trim(), m: {} };
    MEDIDAS.forEach(([k]) => { const v = f['m_' + k].value.trim(); if (v) reg.m[k] = v; });
    S.perfil.altura = reg.altura; if (f.sexo.value) S.perfil.sexo = f.sexo.value;
    if (!reg.gordura) { const est = gorduraFita(f.sexo.value, num(reg.altura), reg.m); if (est != null) { reg.gordura = String(est); reg.gEst = true; } }
    S.medidas = S.medidas.filter(x => x.id !== reg.id).concat(reg);
    salva(); fechaFolha(); render(); toast('Medição salva');
  });
}

/* --- Evolução --- */
function telaEvolucao() {
  const fs = feitosSemana();
  const vol = fs.reduce((a, h) => a + h.vol, 0);
  const ord = [...S.medidas].sort((a, b) => a.data.localeCompare(b.data));
  const dp = ord.length > 1 ? num(ord[ord.length - 1].peso) - num(ord[0].peso) : null;
  // sequência de semanas batendo a meta
  let seq = 0; { const ini = inicioSemana(); for (let w = 0; w < 52; w++) { const a = new Date(ini); a.setDate(a.getDate() - 7 * w); const b = new Date(a); b.setDate(a.getDate() + 7); const n = S.hist.filter(h => { const t = new Date(h.fim); return t >= a && t < b; }).length; if (n >= S.cfg.dias) seq++; else if (w > 0 || n) break; } }
  const opts = [['peso', 'Peso (kg)'], ['imc', 'IMC'], ['gordura', '% de gordura'], ...MEDIDAS.map(([k, n]) => [k, n + ' (cm)'])];
  const exsHist = [...new Map(S.hist.flatMap(h => h.ex.filter(e => e.s.some(s => s.kg)).map(e => [e.id, e.n]))).entries()];
  const sel = `<select id="graf" aria-label="O que mostrar no gráfico"><optgroup label="Corpo">${opts.map(([k, n]) => `<option value="${k}" ${graf === k ? 'selected' : ''}>${n}</option>`).join('')}</optgroup>
    ${exsHist.length ? `<optgroup label="Carga máxima por exercício">${exsHist.map(([id, n]) => `<option value="ex:${id}" ${graf === 'ex:' + id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>` : ''}</select>`;
  let pts, uni;
  if (graf.startsWith('ex:')) {
    const id = graf.slice(3); uni = 'kg';
    pts = S.hist.map(h => { const e = h.ex.find(x => x.id === id); const k = e && Math.max(...e.s.map(s => s.kg || 0)); return k ? { x: local(h.fim), y: k } : null; }).filter(Boolean);
  } else {
    uni = { peso: 'kg', imc: '', gordura: '%' }[graf] ?? 'cm';
    pts = ord.map(m => ({ x: m.data, y: graf === 'imc' ? imcDe(m) : graf === 'peso' ? num(m.peso) : graf === 'gordura' ? num(m.gordura) : num(m.m?.[graf]) })).filter(p => p.y != null);
  }
  let comp = '';
  if (ord.length > 1) {
    const a = ord[0], b = ord[ord.length - 1];
    const ls = [['Peso', 'kg', num(a.peso), num(b.peso)], ['IMC', '', imcDe(a), imcDe(b)], ['% gordura', '%', num(a.gordura), num(b.gordura)], ...MEDIDAS.map(([k, n]) => [n, 'cm', num(a.m?.[k]), num(b.m?.[k])])].filter(l => l[2] != null && l[3] != null);
    comp = `<div class="secao">Antes e agora</div><div class="card"><div class="medida peq mut" style="border:0"><span>${dataBR(a.data)} → ${dataBR(b.data)}</span><span></span></div>${ls.map(([n, u, x, y]) => { const d = y - x; return `<div class="medida"><span class="mut">${n}</span><span class="num">${fmt(x)} → <b>${fmt(y)} ${u}</b>${d ? `<span class="delta ${d > 0 ? 'sobe' : 'desce'}">${d > 0 ? '+' : ''}${fmt(d)}</span>` : ''}</span></div>`; }).join('')}</div>`;
  }
  const hist = S.hist.length ? [...S.hist].reverse().slice(0, 40).map(h => `<button class="hist" data-hist="${h.id}"><span class="bola">${h.k}</span><span class="t"><b>${esc(h.nome)}</b><span>${h.ficha ? `Ficha ${h.ficha} · ` : ''}${dataBR(h.fim)} · ${mmss(h.dur)} · ${h.series} séries · ${fmt(h.vol, 0)} kg</span></span>${ic('seta', 18)}</button>`).join('') : `<div class="vazio">Nenhum treino registrado ainda.<br>Finalize seu primeiro treino para começar o histórico.</div>`;
  $('#app').innerHTML = `${topo('Histórico de evolução')}
    <div class="stats"><div class="stat"><b class="num">${fs.length}<span style="font-size:16px;color:var(--mut)">/${S.cfg.dias}</span></b><span>treinos nesta semana</span></div>
    <div class="stat"><b class="num">${S.hist.length}</b><span>treinos no total</span></div>
    <div class="stat"><b class="num" style="color:var(--lima)">${seq}</b><span>${seq === 1 ? 'semana' : 'semanas'} seguidas na meta</span></div>
    <div class="stat"><b class="num">${dp == null ? fmt(vol / 1000) + ' t' : (dp > 0 ? '+' : '') + fmt(dp) + ' kg'}</b><span>${dp == null ? 'levantadas nesta semana' : 'de peso desde o início'}</span></div></div>
    <div class="card grafico">${sel}<div style="margin-top:12px">${pts.length > 1 ? svgGraf(pts, uni) : `<div class="vazio">${pts.length ? 'Falta mais um registro para desenhar o gráfico.' : 'Sem dados para esse gráfico ainda.'}</div>`}</div></div>
    ${comp}<div class="secao">Treinos feitos</div><div class="card">${hist}</div>${credito()}`;
}
function svgGraf(p, uni) {
  const W = 320, H = 170, L = 8, R = 8, T = 22, B = 26;
  const ys = p.map(q => q.y); let mi = Math.min(...ys), ma = Math.max(...ys); if (mi === ma) { mi -= 1; ma += 1; } const pad = (ma - mi) * .15; mi -= pad; ma += pad;
  const X = i => L + i * (W - L - R) / (p.length - 1), Y = v => T + (1 - (v - mi) / (ma - mi)) * (H - T - B);
  const d = p.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(q.y).toFixed(1)}`).join('');
  const ult = p[p.length - 1], pri = p[0], dif = ult.y - pri.y;
  return `<div style="display:flex;justify-content:space-between;align-items:baseline"><b class="num" style="font-size:24px">${fmt(ult.y)} ${uni}</b><span class="delta ${dif > 0 ? 'sobe' : 'desce'} num" style="font-size:13px">${dif > 0 ? '+' : ''}${fmt(dif)} ${uni} no período</span></div>
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff3b47" stop-opacity=".35"/><stop offset="1" stop-color="#ff3b47" stop-opacity="0"/></linearGradient></defs>
  ${[0, .5, 1].map(f => `<line x1="${L}" x2="${W - R}" y1="${T + f * (H - T - B)}" y2="${T + f * (H - T - B)}" stroke="#232d3a" stroke-dasharray="3 4"/>`).join('')}
  <path d="${d}L${X(p.length - 1)},${H - B}L${X(0)},${H - B}Z" fill="url(#gg)"/><path d="${d}" fill="none" stroke="#ff3b47" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${p.map((q, i) => `<circle cx="${X(i)}" cy="${Y(q.y)}" r="${i === p.length - 1 ? 5 : 3}" fill="${i === p.length - 1 ? '#ff3b47' : '#0b0f14'}" stroke="#ff3b47" stroke-width="2"/>`).join('')}
  <text x="${L}" y="${H - 6}" fill="#5f6b7b" font-size="11">${dataBR(pri.x)}</text><text x="${W - R}" y="${H - 6}" fill="#5f6b7b" font-size="11" text-anchor="end">${dataBR(ult.x)}</text>
  <text x="${L}" y="13" fill="#5f6b7b" font-size="11">máx ${fmt(Math.max(...ys))} · mín ${fmt(Math.min(...ys))}</text></svg>`;
}
function folhaHist(id) {
  const h = S.hist.find(x => x.id === id);
  abreFolha(`<h2>Treino ${h.k} · ${dataBR(h.fim)}</h2><p class="mut peq" style="margin-top:-6px">${esc(h.nome)} · ${mmss(h.dur)} · ${fmt(h.vol, 0)} kg de volume</p>
    <div class="card" style="background:var(--campo)">${h.ex.map(e => `<div class="ex">${thumb(e.id)}<div class="t"><b>${esc(e.n)}</b><span class="num">${e.s.length ? e.s.map(s => `${s.kg ? fmt(s.kg) + ' kg × ' : ''}${s.reps || '–'}`).join(' · ') : 'feito'}</span></div></div>`).join('')}</div>
    <button class="btn perigo" data-apagar-h="${id}">${ic('lixo', 18)} Apagar este treino</button>`);
}

/* ===== Folha (modal) ===== */
function abreFolha(html) { $('#folha').innerHTML = `<div class="pega"></div>${html}`; $('#folha').classList.add('on'); $('#veu').classList.add('on'); $('#folha').scrollTop = 0; }
function fechaFolha() { $('#folha').classList.remove('on'); if (!$('#gaveta').classList.contains('on')) $('#veu').classList.remove('on'); }
function folhaGif(id) {
  const e = POR_ID.get(id); if (!e) return;
  abreFolha(`<span class="chip lima">${e.g}</span><h2 style="margin-top:10px">${esc(e.n)}</h2><img class="gif-grande" style="margin-top:0" src="${gif(id)}" alt="Execução: ${esc(e.n)}"><button class="btn sec" style="margin-top:14px" data-acao="fechar">Fechar</button>`);
}
function folhaTroca(atualId, aoEscolher) {
  const e = POR_ID.get(atualId); const alt = CAT.filter(x => x.g === e?.g && x.id !== atualId);
  const linha = x => `<button class="ex" style="width:100%;text-align:left" data-escolhe="${x.id}" data-nome="${esc(semAcento(x.n))}">${thumb(x.id)}<span class="t"><b>${esc(x.n)}</b></span>${ic('troca', 18)}</button>`;
  const rec = alt.filter(x => x.f), mais = alt.filter(x => !x.f);
  abreFolha(`<h2>Trocar exercício</h2><p class="mut peq" style="margin-top:-6px">${alt.length} opções para <b style="color:var(--ink)">${e?.g}</b>, mesmo músculo, mesma série e descanso. Útil quando o aparelho está ocupado.</p>
    ${alt.length > 8 ? `<div class="busca" style="margin:0 0 10px">${ic('busca', 20)}<input id="buscaTroca" placeholder="Buscar ${esc(e?.g?.toLowerCase())}" autocomplete="off"></div>` : ''}
    ${rec.length ? `<div class="mut peq" style="margin:4px 2px 6px;font-weight:700" data-tit>Recomendados</div><div class="card" style="background:var(--campo)">${rec.map(linha).join('')}</div>` : ''}
    ${mais.length ? `<div class="mut peq" style="margin:14px 2px 6px;font-weight:700" data-tit>Mais opções</div><div class="card" style="background:var(--campo)">${mais.map(linha).join('')}</div>` : ''}`);
  folhaTroca.cb = aoEscolher;
}
function folhaConfig() {
  if (S.cfg) rasc = { ...S.cfg, semana: [...S.cfg.semana] };
  const P = S.perfil;
  abreFolha(`<h2>Configurar</h2><div id="fcfg">${formTreino()}</div>
    <div class="secao">Seus dados</div>
    <label>Nome<input id="p_nome" value="${esc(P.nome)}" placeholder="Como quer ser chamado"></label>
    <div class="linha2"><label>Sexo<select id="p_sexo"><option value="">–</option><option value="m" ${P.sexo === 'm' ? 'selected' : ''}>Masculino</option><option value="f" ${P.sexo === 'f' ? 'selected' : ''}>Feminino</option></select></label>
    <label>Idade<input id="p_idade" inputmode="numeric" value="${esc(P.idade)}" placeholder="30"></label></div>
    <button class="btn" style="margin-top:16px" data-acao="salvar-cfg">Salvar</button>
    <div class="secao">Seus dados ficam só neste aparelho</div>
    <div class="linha2"><button class="btn sec" data-acao="exportar">Baixar backup</button><button class="btn sec" data-acao="importar">Restaurar backup</button></div>
    <button class="btn sec" style="margin-top:8px" data-acao="desfazer-trocas">Voltar exercícios ao padrão</button>`);
}

/* ===== Cronômetro de descanso ===== */
let crono = null, tick = null, audio;
function bip(n = 3) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < n; i++) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = i === n - 1 ? 1320 : 880; o.connect(g); g.connect(audio.destination); const t = audio.currentTime + i * .28; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.start(t); o.stop(t + .25); }
  } catch {}
  navigator.vibrate?.([250, 120, 250, 120, 400]);
}
function iniciaCrono(seg, titulo, prox, aoFim) {
  crono = { fim: Date.now() + seg * 1000, total: seg, titulo, prox, aoFim, avisou: false };
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); } catch {}
  desenhaCrono();
}
function desenhaCrono() {
  const c = $('#crono');
  if (!crono) { c.className = ''; return; }
  const rest = (crono.fim - Date.now()) / 1000;
  const fim = rest <= 0;
  const r = 32, C = 2 * Math.PI * r, frac = Math.max(0, rest) / crono.total;
  c.className = 'on' + (fim ? ' fim' : '');
  c.innerHTML = `<div class="anel"><svg width="74" height="74"><circle cx="37" cy="37" r="${r}" stroke="#2b3747" stroke-width="7" fill="none"/><circle cx="37" cy="37" r="${r}" stroke="#ff3b47" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><span class="tempo num">${fim ? '✓' : mmss(rest)}</span></div>
    <div class="info"><b>${fim ? (crono.titulo === 'Descanso' ? 'Bora! Próxima série' : 'Tempo concluído') : crono.titulo}</b><span>${esc(crono.prox || '')}</span>
    <div class="bts">${fim ? `<button class="pula" data-crono="ok">Fechar</button>` : `<button data-crono="-15">−15s</button><button data-crono="+15">+15s</button><button class="pula" data-crono="pular">Pular</button>`}</div></div>`;
  if (fim && !crono.avisou) { crono.avisou = true; bip(); crono.aoFim?.(); setTimeout(() => { if (crono?.avisou && crono.fim <= Date.now()) { crono = null; desenhaCrono(); } }, 6000); }
}
setInterval(() => {
  if (crono && !crono.avisou) desenhaCrono();
  const d = $('#decorrido'); if (d && S.sessao) d.textContent = mmss((Date.now() - S.sessao.inicio) / 1000);
}, 250);

/* ===== Ações da sessão ===== */
function comecar(k) {
  if (S.sessao) delete S.sessao.pausa;
  if (S.sessao && S.sessao.k !== k && !confirm('Já tem um treino em andamento. Descartar e começar outro?')) { sub = null; render(); return; }
  if (!S.sessao || S.sessao.k !== k) {
    const t = treinosDaDivisao().find(x => x.k === k);
    S.sessao = { k, nome: t.nome, inicio: Date.now(), itens: itensDoTreino(t), f: {}, aberto: null };
    salva();
  }
  tela = 'treino'; sub = null; render();
}
function proxTexto(i, s) {
  const it = S.sessao.itens, x = it[i];
  if (s + 1 < x.series) return `A seguir: ${x.n} · série ${s + 2} de ${x.series}`;
  const n = it[i + 1]; return n ? `A seguir: ${n.n}` : 'Último exercício: finalize o treino!';
}
function finalizar() {
  const ss = S.sessao;
  const exs = ss.itens.map((x, i) => ({ id: x.id, n: x.n, fase: x.fase, s: (ss.f[i] || []).filter(s => s.ok).map(s => ({ kg: num(s.kg), reps: num(s.reps) ?? topoReps(x.reps) })) }))
    .filter((e, i) => (ss.f[i] || []).some(s => s.ok));
  const mus = exs.filter(e => e.fase === 'mus');
  if (!exs.length) { toast('Conclua pelo menos uma série'); return; }
  const vol = mus.reduce((a, e) => a + e.s.reduce((b, s) => b + (s.kg || 0) * (s.reps || 0), 0), 0);
  const series = mus.reduce((a, e) => a + e.s.length, 0);
  const h = { id: uid(), k: ss.k, ficha: ciclo().n, nome: ss.nome, fim: new Date().toISOString(), dur: Math.round((Date.now() - ss.inicio) / 1000), vol, series, ex: exs.map(e => ({ id: e.id, n: e.n, s: e.fase === 'mus' ? e.s : [] })) };
  S.hist.push(h); S.sessao = null; crono = null; desenhaCrono(); salva();
  abreFolha(`<div style="text-align:center;padding:10px 0"><div style="font-size:54px">💪</div><h2>Treino ${h.k} concluído!</h2><p class="mut" style="margin-top:-4px">${esc(h.nome)}</p></div>
    <div class="linha3" style="text-align:center"><div class="stat" style="background:var(--campo)"><b class="num">${mmss(h.dur)}</b><span>duração</span></div><div class="stat" style="background:var(--campo)"><b class="num">${h.series}</b><span>séries</span></div><div class="stat" style="background:var(--campo)"><b class="num">${fmt(h.vol / 1000)}t</b><span>volume</span></div></div>
    <p class="peq mut" style="text-align:center;margin:14px 0">Beba água e coma uma boa fonte de proteína nas próximas horas. O músculo cresce no descanso.</p>
    <button class="btn" data-acao="fechar">Fechar</button>`);
  render();
}

/* ===== Eventos ===== */
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-acao]'); if (!b) { if (e.target.id === 'veu') { fechaMenu(); fechaFolha(); } return; }
  const d = b.dataset;
  if (d.dia != null) { const v = +d.dia; diaSel = diaSel === v ? null : v; render.manter = true; render.y = scrollY; render(); return; }
  if (d.aba) { diaSel = null; tela = d.aba; sub = null; fechaMenu(); fechaFolha(); render(); return; }
  if (d.rasc) {
    const v = d.rasc === 'obj' || d.rasc === 'nivel' ? d.v : +d.v;
    if (d.rasc === 'semana') rasc.semana = rasc.semana.includes(v) ? rasc.semana.filter(x => x !== v) : [...rasc.semana, v];
    else { rasc[d.rasc] = v; if (d.rasc === 'dias') rasc.semana = [...DIAS_PADRAO[v]]; }
    const alvo = $('#fcfg'); if (alvo) alvo.innerHTML = formTreino(); else telaInicio();
    return;
  }
  if (d.gif) { folhaGif(d.gif); return; }
  if (d.ver) { sub = d.ver; render(); return; }
  if (d.comecar) { comecar(d.comecar); return; }
  if (d.grupo) {
    // mantém a faixa de grupos onde estava e centraliza o grupo escolhido
    const x = $('.chips')?.scrollLeft || 0; filtroG = d.grupo; telaBiblioteca();
    const faixa = $('.chips'); if (faixa) { faixa.scrollLeft = x; centraChip(faixa, true); }
    return;
  }
  if (d.trocar) {
    const [k, pos] = d.trocar.split(':'); const t = treinosDaDivisao().find(x => x.k === k);
    const atual = itensDoTreino(t).find(x => x.fase === 'mus' && x.pos === +pos);
    folhaTroca(atual.id, id => { S.trocas[`${S.cfg.dias}${k}${pos}`] = id; salva(); render.manter = true; render.y = scrollY; render(); toast('Exercício trocado'); });
    return;
  }
  if (d.trocarS) {
    const i = +d.trocarS; const x = S.sessao.itens[i];
    folhaTroca(x.id, id => { const n = POR_ID.get(id); Object.assign(x, { id, n: n.n, g: n.g }); S.sessao.f[i] = []; S.trocas[`${S.cfg.dias}${S.sessao.k}${x.pos}`] = id; salva(); render.manter = true; render.y = scrollY; render(); });
    return;
  }
  if (d.escolhe) { const cb = folhaTroca.cb; fechaFolha(); cb?.(d.escolhe); return; }
  if (d.abre !== undefined) { const i = +d.abre; S.sessao.aberto = S.sessao.aberto === i ? null : i; salva(); render.manter = true; render.y = scrollY; render(); return; }
  if (d.ok) {
    const [i, s] = d.ok.split(':').map(Number); const ss = S.sessao; const x = ss.itens[i];
    const f = ss.f[i] = ss.f[i] || []; const v = f[s] = f[s] || {};
    v.ok = !v.ok;
    if (v.ok) {
      const u = ultimaVez(x.id); const us = u?.s[s] || u?.s[u.s.length - 1];
      if (v.kg == null || v.kg === '') v.kg = us?.kg ?? '';
      if (v.reps == null || v.reps === '') v.reps = String(us?.reps ?? topoReps(x.reps) ?? '');
      // próxima série herda a carga
      if (s + 1 < x.series) { const n = f[s + 1] = f[s + 1] || {}; if (!n.kg && v.kg) n.kg = v.kg; }
      const ultimo = ss.itens.every((y, j) => (ss.f[j] || []).filter(q => q.ok).length >= y.series);
      if (!ultimo && x.desc) iniciaCrono(x.desc, 'Descanso', proxTexto(i, s));
    }
    salva(); render.manter = true; render.y = scrollY; render();
    return;
  }
  if (d.exec !== undefined) {
    const i = +d.exec; const x = S.sessao.itens[i];
    if ((S.sessao.f[i] || []).some(s => s.ok)) return;
    iniciaCrono(x.tempo, x.n, proxTexto(i, 0), () => { S.sessao && (S.sessao.f[i] = [{ ok: true }]); salva(); render.manter = true; render.y = scrollY; render(); });
    return;
  }
  if (d.pular !== undefined) { S.sessao.f[+d.pular] = [{ ok: true }]; salva(); render.manter = true; render.y = scrollY; render(); return; }
  if (d.crono) {
    if (d.crono === 'pular' || d.crono === 'ok') { const cb = d.crono === 'pular' ? crono?.aoFim : null; crono = null; desenhaCrono(); cb?.(); return; }
    crono.fim += (+d.crono) * 1000; crono.total = Math.max(crono.total, (crono.fim - Date.now()) / 1000); desenhaCrono(); return;
  }
  if (d.hist) { folhaHist(d.hist); return; }
  if (d.apagarH) { if (confirm('Apagar este treino do histórico?')) { S.hist = S.hist.filter(h => h.id !== d.apagarH); salva(); fechaFolha(); render(); } return; }
  if (d.editarM) { folhaMedida(d.editarM); return; }
  if (d.apagarM) { if (confirm('Apagar esta medição?')) { S.medidas = S.medidas.filter(m => m.id !== d.apagarM); salva(); fechaFolha(); render(); } return; }
  const a = d.acao;
  if (a === 'criar' || a === 'salvar-cfg') {
    if (rasc.semana.length !== rasc.dias) { toast(`Escolha exatamente ${rasc.dias} dias da semana`); return; }
    if (a === 'salvar-cfg') {
      S.perfil.nome = $('#p_nome').value.trim(); S.perfil.sexo = $('#p_sexo').value; S.perfil.idade = $('#p_idade').value.trim();
      if (S.sessao && (rasc.dias !== S.cfg.dias || rasc.obj !== S.cfg.obj || rasc.nivel !== S.cfg.nivel)) S.sessao = null;
    }
    if (a === 'criar') S.ciclo = { n: 1, inicio: hojeISO() };
    else if (rasc.dias !== S.cfg.dias || rasc.obj !== S.cfg.obj || rasc.nivel !== S.cfg.nivel) { const n = ciclo().n; S.ciclo = { n, inicio: hojeISO() }; }
    S.cfg = { ...rasc, semana: [...rasc.semana] }; salva(); fechaFolha(); tela = 'treino'; sub = null; render(); toast(a === 'criar' ? 'Treino montado! Bom treino 💪' : 'Treino atualizado'); return;
  }
  if (a === 'menu') { abreMenu(); return; }
  if (['config', 'exportar', 'importar', 'nova-ficha'].includes(a)) fechaMenu();
  if (a === 'nova-ficha') { if (!S.cfg) return; folhaFicha(); return; }
  if (a === 'semana-leve') { ciclo().leve = somaDias(hojeISO(), 7); S.ciclo.leveFeita = true; salva(); render(); toast('Semana leve: metade das séries'); return; }
  if (a === 'confirmar-ficha') { const n = ciclo().n + 1; S.ciclo = { n, inicio: hojeISO() }; S.trocas = {}; salva(); fechaFolha(); tela = 'treino'; sub = null; render(); toast(`Ficha ${n} pronta! Bom treino 💪`); return; }
  if (a === 'config') { folhaConfig(); return; }
  if (a === 'voltar') { sub = null; render(); return; }
  if (a === 'sair-sessao') { tela = 'treino'; S.sessao.pausa = true; salva(); sub = null; renderSemSessao(); return; }
  if (a === 'cancelar') { if (confirm('Cancelar este treino? As séries marcadas não serão salvas.')) { S.sessao = null; crono = null; desenhaCrono(); salva(); render(); } return; }
  if (a === 'finalizar') {
    const ss = S.sessao; const falta = ss.itens.some((y, j) => y.fase === 'mus' && (ss.f[j] || []).filter(q => q.ok).length < y.series);
    if (falta && !confirm('Ainda tem séries sem marcar. Finalizar mesmo assim?')) return;
    finalizar(); return;
  }
  if (a === 'medir') { folhaMedida(null); return; }
  if (a === 'fechar') { fechaFolha(); return; }
  if (a === 'exportar') {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = `treino-backup-${hojeISO()}.json`; l.click(); return;
  }
  if (a === 'importar') {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
    inp.onchange = async () => { try { const d2 = JSON.parse(await inp.files[0].text()); if (!d2.cfg) throw 0; if (!confirm('Substituir os dados atuais pelo backup?')) return; S = Object.assign(novo(), d2); salva(); fechaFolha(); render(); toast('Backup restaurado'); } catch { toast('Arquivo de backup inválido'); } };
    inp.click(); return;
  }
  if (a === 'desfazer-trocas') { S.trocas = {}; salva(); fechaFolha(); render(); toast('Exercícios de volta ao padrão'); return; }
});
// "Voltar" da sessão mostra a semana, com um atalho para retomar.
function renderSemSessao() {
  telaTreino(); abas();
  $('#app').insertAdjacentHTML('afterbegin', `<button class="btn" style="margin-bottom:12px" data-acao="retomar">${ic('play', 18)} Voltar ao treino ${S.sessao.k} em andamento</button>`);
}
document.addEventListener('click', e => { if (e.target.closest('[data-acao="retomar"]')) { delete S.sessao.pausa; render(); } }, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'buscaTroca') { const q = semAcento(t.value.trim()); document.querySelectorAll('#folha [data-escolhe]').forEach(b => { b.style.display = !q || b.dataset.nome.includes(q) ? '' : 'none'; }); document.querySelectorAll('#folha .card').forEach(c => { const vis = [...c.children].some(b => b.style.display !== 'none'); c.style.display = vis ? '' : 'none'; c.previousElementSibling?.hasAttribute('data-tit') && (c.previousElementSibling.style.display = vis ? '' : 'none'); }); return; }
  if (t.id === 'busca') { busca = t.value; $('#grade').innerHTML = grade(filtraCat()); return; }
  const k = t.dataset.kg || t.dataset.reps; if (!k || !S.sessao) return;
  const [i, s] = k.split(':').map(Number); const f = S.sessao.f[i] = S.sessao.f[i] || []; const v = f[s] = f[s] || {};
  v[t.dataset.kg ? 'kg' : 'reps'] = t.value.replace(',', '.'); salva();
});
document.addEventListener('change', e => { if (e.target.id === 'graf') { graf = e.target.value; telaEvolucao(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { fechaMenu(); fechaFolha(); } });

// Abrir o app com um treino pausado: mostra a semana com o atalho de retomar.
if (S.sessao?.pausa) { renderSemSessao(); } else render();
const _render = render;
render = function () { if (S.sessao?.pausa && tela === 'treino') { renderSemSessao(); window.scrollTo(0, 0); } else _render(); };

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
