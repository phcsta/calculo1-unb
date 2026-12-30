// Mapa de conhecimentos do Cálculo 1.
// Camada 1: navegação (zoom, arraste, busca, filtro por módulo, ligações sob demanda, minimapa, teclado).
// Camada 2: domínio com evidência (treino com revisão espaçada e diagnóstico do Módulo 0), além da marcação do próprio aluno.
// Camada 3: orientação (próximo passo, meta com trilha mínima, revisões do dia, resumo por módulo, impressão).
// Tudo fica neste navegador (localStorage); nada é enviado para fora.
(() => {
'use strict';
const D = JSON.parse(document.getElementById('dados-mapa').textContent);
const IDS = Object.keys(D), ORDEM = new Map(IDS.map((id, i) => [id, i]));
const svg = document.querySelector('svg.mapa'), caixa = svg.closest('.mapa-caixa'), painel = document.getElementById('painel');
const guia = document.getElementById('guia'), barra = document.querySelector('.mapa-barra');
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const s2 = n => String(n).padStart(2, '0');
const ler = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const gravar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const CH = { ok: 'calculo1:mapa:domino', meta: 'calculo1:mapa:meta', setas: 'calculo1:mapa:setas',
  rev: 'calculo1-m1:treino:revisao', diag: 'calculo1:m0:diagnostico' };
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ de onde vem a evidência de cada conceito
// assuntos do treino (revisão espaçada) que medem o conceito
const TREINO = {
  'indeterminacao-zero-sobre-zero': ['lim-fator', 'lim-raiz'], 'limite-trigonometrico-fundamental': ['lim-trig'],
  'limites-infinitos-e-assintotas-verticais': ['lim-lateral'], 'limites-no-infinito-e-assintotas-horizontais': ['lim-inf'],
  'indeterminacoes-no-infinito': ['lim-inf'], 'funcao-derivada-e-regras-basicas': ['der-basicas'],
  'regras-produto-e-quociente': ['der-produto', 'der-quociente'], 'regra-da-cadeia': ['der-cadeia'],
  'teorema-fundamental-do-calculo-parte-2': ['def'], 'integral-indefinida-e-primitivas': ['int-imediatas'],
  'integracao-por-substituicao': ['int-subst'], 'integracao-por-partes': ['int-partes'], 'fracoes-parciais-fatores-lineares': ['int-fracoes'],
  'derivada-da-exponencial': ['der-elementares'], 'derivada-do-logaritmo': ['der-elementares'], 'derivacao-implicita': ['implicita'],
  'taxas-relacionadas': ['taxas'], 'extremos-absolutos': ['extremos'], 'otimizacao-em-intervalo-fechado': ['extremos'],
  'teorema-do-valor-medio': ['tvm'], 'concavidade': ['inflexao'], 'regra-de-lhopital': ['lhopital'],
};
// habilidades do diagnóstico do Módulo 0 que sustentam os conceitos da Semana 01
const DIAG = {
  'modulo-e-desigualdades': ['intervalos-desigualdades-propriedades', 'estudo-sinal-inequacoes-racionais', 'modulo-definicao-equacoes-inequacoes'],
  'funcoes-e-composicao': ['avaliacao-notacao-funcional-raizes', 'dominio-imagem-restricoes', 'funcoes-definidas-por-partes', 'algebra-composicao-funcoes',
    'graficos-funcoes-elementares', 'transformacoes-graficos'],
  'equacoes-de-retas': ['coeficiente-angular-taxa-variacao', 'equacao-reta-formas-ponto-inclinacao', 'paralelismo-perpendicularismo-intersecoes'],
  'funcoes-trigonometricas': ['radianos-arcos-triangulo-retangulo', 'ciclo-trigonometrico-valores-sinais', 'funcoes-trig-secundarias-dominios',
    'identidades-trigonometricas-adicao', 'equacoes-funcoes-trig-inversas'],
  'exponencial-e-logaritmo': ['propriedades-exponencial-graficos', 'logaritmos-dominio-propriedades', 'inversao-mudanca-base-potencias-variaveis',
    'equacoes-inequacoes-exponenciais-logaritmicas'],
};
const GUIADO = {
  'indeterminacao-zero-sobre-zero': ['Modulo-1', 'fatoracao'], 'regras-produto-e-quociente': ['Modulo-1', 'quociente'],
  'regra-da-cadeia': ['Modulo-2', 'cadeia'], 'derivacao-implicita': ['Modulo-2', 'implicita'],
  'integracao-por-substituicao': ['Modulo-3', 'substituicao'], 'integracao-por-partes': ['Modulo-3', 'partes'],
  'fracoes-parciais-fatores-lineares': ['Modulo-3', 'fracoes'],
};
const LAB = {
  'limite-no-ponto': [['Modulo-1/semana-02/limite.html#lab-epsilondelta', 'a definição ε-δ do limite'], ['Modulo-1/semana-02/limite.html#lab-aproxime', 'aproxime-se de x = 1']],
  'limites-infinitos-e-assintotas-verticais': [['Modulo-1/semana-03/volume-pistao.html#lab-aproxime', 'perto da assíntota x = 1']],
  'teorema-do-confronto': [['Modulo-1/semana-03/limite-propriedades-solucao.html#lab-confronto', 'a função limitada e o fator que vai a zero']],
  'continuidade-no-ponto': [['Modulo-1/semana-04/imposto-renda.html#lab-imposto', 'a dedução que elimina o salto']],
  'teorema-do-valor-intermediario': [['Modulo-1/semana-04/tvi.html#lab-bisseccao', 'caçando a raiz pela metade']],
  'reta-tangente-e-secante': [['Modulo-1/semana-05/derivada.html#lab-secante', 'a secante vira tangente'], ['Modulo-1/semana-05/derivada.html#lab-tangente', 'a reta tangente acompanha o ponto']],
  'derivada-no-ponto': [['Modulo-1/semana-05/derivada.html#lab-secante', 'a secante vira tangente'], ['Modulo-1/semana-05/semana_05ap.html#lab-aviao', 'acerte o alvo']],
  'regra-da-cadeia': [['Modulo-2/semana-06/cadeia.html#lab-barraca', 'a barraca de volume máximo']],
  'soma-de-riemann-e-integral-definida': [['Modulo-3/semana-11/area-entre-curvas.html#lab-riemann', 'somas de Riemann']],
  'teorema-fundamental-do-calculo-parte-1': [['Modulo-3/semana-11/tfc2.html#lab-acumulacao', 'a área acumulada g(x)']],
};
const TR = window.__agendaTreino || { ASSUNTOS: [] };
const ASSUNTO = Object.fromEntries(TR.ASSUNTOS.map(t => [t.id, t]));
const DIA = 864e5, MIN = 6e4;
const quando = p => { const d = p - Date.now(); if (d <= 0) return 'revisar hoje'; if (d < 60 * MIN) return 'volta em alguns minutos';
  if (d < DIA) return 'volta hoje'; const n = Math.round(d / DIA); return `volta em ${n} dia${n > 1 ? 's' : ''}`; };
const bolas = c => '●'.repeat(c) + '○'.repeat(5 - c);

// ------------------------------------------------------------------ estado de cada conceito
let ok = new Set(ler(CH.ok, []).filter(id => D[id])), meta = D[ler(CH.meta, '')] ? ler(CH.meta, '') : null, E = {};
const sobe = (id, s = new Set()) => { for (const p of D[id].pre) if (!s.has(p)) { s.add(p); sobe(p, s); } return s; };
const desce = (id, s = new Set()) => { for (const f of D[id].pos) if (!s.has(f)) { s.add(f); desce(f, s); } return s; };
const NDESC = Object.fromEntries(IDS.map(id => [id, desce(id).size]));
// ordem de estudo: pré-requisitos antes, e, entre os livres, a ordem do curso
function ordemDeEstudo(conj) {
  const falta = new Map([...conj].map(id => [id, D[id].pre.filter(p => conj.has(p)).length])), r = [];
  while (falta.size) {
    const livres = [...falta].filter(([, n]) => n === 0).map(([id]) => id).sort((a, b) => ORDEM.get(a) - ORDEM.get(b));
    const id = livres[0] || [...falta.keys()][0]; r.push(id); falta.delete(id);
    for (const f of D[id].pos) if (falta.has(f)) falta.set(f, falta.get(f) - 1);
  }
  return r;
}
function calcular() {
  const rev = ler(CH.rev, {}), diag = ler(CH.diag, null), agora = Date.now();
  E = {};
  for (const id of IDS) {
    const e = { n: 0, fontes: [], caixas: [], hoje: false, revisar: false, dec: ok.has(id) };
    for (const a of TREINO[id] || []) {
      const r = rev[a]; e.caixas.push({ a, nome: ASSUNTO[a] ? ASSUNTO[a].nome : a, c: r ? r.c : 0, p: r ? r.p : 0 });
      if (r && r.p <= agora) e.hoje = true;
    }
    if (e.caixas.length) {
      if (e.caixas.every(x => x.c >= 3)) { e.n = 2; e.fontes.push('treino'); }
      else if (e.caixas.some(x => x.c > 0)) { e.n = 1; e.fontes.push('treino'); }
    }
    if (diag && DIAG[id]) {
      const hs = DIAG[id].filter(h => h in diag), certas = hs.filter(h => diag[h]).length;
      // só conta como dominado se todas as habilidades do conceito foram respondidas (as em branco não entram no diagnóstico)
      if (hs.length === DIAG[id].length && certas === hs.length) { e.n = 2; e.fontes.push('diagnóstico'); }
      else if (certas > 0) { e.n = Math.max(e.n, 1); e.fontes.push('diagnóstico'); }
      else if (hs.length && e.n === 0) e.revisar = true;
      e.diag = { certas, total: hs.length };
    }
    e.sabe = e.n === 2 || e.dec;
    E[id] = e;
  }
  for (const id of IDS) E[id].pronto = !E[id].sabe && D[id].pre.every(p => E[p].sabe);
}
const estadoTexto = id => { const e = E[id];
  if (e.n === 2) return `dominado (evidência: ${e.fontes.join(' e ')})`;
  if (e.n === 1) return e.dec ? 'você marcou que domina; no treino, ainda consolidando' : 'praticando: ainda consolidando';
  if (e.dec) return 'você marcou que domina (sem exercício registrado)';
  if (e.revisar) return 'o diagnóstico sugere revisar';
  if (e.pronto) return 'pronto para estudar';
  return 'ainda não estudado'; };
const estadoClasse = id => { const e = E[id]; return e.n === 2 ? 'dom' : e.n === 1 ? 'prat' : e.dec ? 'dec' : e.revisar ? 'rev' : e.pronto ? 'pronto' : 'novo'; };

// ------------------------------------------------------------------ nós do desenho
const NO = {};
for (const g of $$('.no', svg)) {
  const id = g.dataset.id, r = g.querySelector('rect'), b = { x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') };
  NO[id] = { g, b, cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
  if (TREINO[id]) {
    const ns = 'http://www.w3.org/2000/svg', f = document.createElementNS(ns, 'rect'), v = document.createElementNS(ns, 'rect');
    for (const [k, val] of Object.entries({ x: b.x + 9, y: b.y + b.h - 7, width: b.w - 18, height: 3, rx: 1.5 })) { f.setAttribute(k, val); v.setAttribute(k, val); }
    f.setAttribute('class', 'nivel-fundo'); v.setAttribute('class', 'nivel'); v.setAttribute('width', 0); g.append(f, v); NO[id].nivel = v;
  }
}
const ARESTAS = $$('.aresta', svg);
function pintar() {
  for (const id of IDS) {
    const { g, nivel, b } = NO[id], e = E[id];
    g.classList.remove('ok', 'dom', 'prat', 'dec', 'rev', 'pronto', 'novo', 'hoje');
    g.classList.add(estadoClasse(id)); if (e.hoje) g.classList.add('hoje');
    g.setAttribute('aria-label', `${D[id].nome}, semana ${s2(D[id].semana)}: ${estadoTexto(id)}${meta === id ? '; é a sua meta' : ''}`);
    g.classList.toggle('meta', meta === id);
    if (nivel) { const m = e.caixas.reduce((s, x) => s + x.c, 0) / e.caixas.length / 5; nivel.setAttribute('width', ((b.w - 18) * m).toFixed(1)); }
  }
  for (const li of $$('.lista-conceitos li')) {
    const a = li.querySelector('a'), id = a && a.dataset.id; if (!id) continue;
    let t = li.querySelector('.est'); if (!t) { t = document.createElement('span'); a.after(t); }
    t.className = 'est est-' + estadoClasse(id); t.textContent = estadoTexto(id);
  }
}
for (const a of $$('.lista-conceitos li a')) { const id = IDS.find(i => D[i].nome === a.textContent.trim()); if (id) a.dataset.id = id; }

// ------------------------------------------------------------------ camada 1: zoom e arraste (o desenho original continua sem JavaScript)
const V0 = svg.viewBox.baseVal, X0 = V0.x, Y0 = V0.y, W0 = V0.width, H0 = V0.height;
caixa.classList.add('interativo'); barra.hidden = false;
svg.removeAttribute('width'); svg.removeAttribute('height'); svg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
const vb = { x: X0, y: Y0, w: W0, h: H0 };
const tela = () => caixa.getBoundingClientRect();
const wMax = () => { const r = tela(); return Math.max(W0, H0 * r.width / Math.max(1, r.height)) * 1.04; };
function limitar() {
  const r = tela(); vb.w = Math.min(Math.max(vb.w, 150), wMax()); vb.h = vb.w * r.height / Math.max(1, r.width);
  vb.x = vb.w >= W0 ? X0 + (W0 - vb.w) / 2 : Math.min(Math.max(vb.x, X0 - 20), X0 + W0 - vb.w + 20);
  vb.y = vb.h >= H0 ? Y0 + (H0 - vb.h) / 2 : Math.min(Math.max(vb.y, Y0 - 20), Y0 + H0 - vb.h + 20);
}
function aplicar() { limitar(); svg.setAttribute('viewBox', `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`); mini.atualizar(); }
const ponto = ev => { const r = tela(); return { x: vb.x + (ev.clientX - r.left) * vb.w / r.width, y: vb.y + (ev.clientY - r.top) * vb.h / r.height }; };
function zoom(f, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) {
  const w = Math.min(Math.max(vb.w * f, 150), wMax()), k = w / vb.w;
  vb.x = cx - (cx - vb.x) * k; vb.y = cy - (cy - vb.y) * k; vb.w = w; aplicar();
}
let anim = 0;
function irPara(alvo, dur = 380) {
  cancelAnimationFrame(anim);
  const r = tela(), de = { ...vb }, w = Math.min(Math.max(alvo.w ?? vb.w, 150), wMax()), h = w * r.height / r.width;
  const para = { w, x: alvo.cx != null ? alvo.cx - w / 2 : alvo.x, y: alvo.cy != null ? alvo.cy - h / 2 : alvo.y };
  if (reduzido || dur === 0) { Object.assign(vb, para); aplicar(); return; }
  const t0 = performance.now();
  const passo = t => { const u = Math.min(1, (t - t0) / dur), s = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    vb.x = de.x + (para.x - de.x) * s; vb.y = de.y + (para.y - de.y) * s; vb.w = de.w + (para.w - de.w) * s; aplicar();
    if (u < 1) anim = requestAnimationFrame(passo); };
  anim = requestAnimationFrame(passo);
}
function centrar(id) { const n = NO[id]; irPara({ cx: n.cx, cy: n.cy, w: vb.w > W0 * 1.02 ? W0 : vb.w }); }
function garantirVisivel(id) {
  const { b } = NO[id], m = 12;
  if (b.x < vb.x + m || b.y < vb.y + m || b.x + b.w > vb.x + vb.w - m || b.y + b.h > vb.y + vb.h - m) centrar(id);
}
caixa.addEventListener('wheel', ev => {
  const r = tela(), u = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? r.height : 1;
  if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); const p = ponto(ev); zoom(Math.exp(ev.deltaY * u * 0.0025), p.x, p.y); return; }
  const k = vb.w / r.width, x = vb.x, y = vb.y;
  vb.x += (ev.shiftKey ? ev.deltaY : ev.deltaX) * u * k; if (!ev.shiftKey) vb.y += ev.deltaY * u * k; aplicar();
  if (Math.abs(vb.x - x) + Math.abs(vb.y - y) > 0.01) ev.preventDefault();   // na borda do mapa, a página rola normalmente
}, { passive: false });
const toques = new Map(); let base = null, moveu = false;
const inicio = () => { const p = [...toques.values()];
  base = p.length === 1 ? { vb: { ...vb }, x: p[0].x, y: p[0].y }
    : { vb: { ...vb }, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2 }; };
caixa.addEventListener('pointerdown', ev => {
  if ((ev.pointerType === 'mouse' && ev.button !== 0) || ev.target.closest('.minimapa')) return;
  toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); if (toques.size === 1) moveu = false; inicio();
});
caixa.addEventListener('pointermove', ev => {
  if (!toques.has(ev.pointerId) || !base) return;
  toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  const r = tela(), k = base.vb.w / r.width, p = [...toques.values()];
  if (p.length === 1) {
    const dx = p[0].x - base.x, dy = p[0].y - base.y;
    if (!moveu && Math.hypot(dx, dy) < 6) return;
    if (!moveu) { moveu = true; caixa.classList.add('arrastando'); try { caixa.setPointerCapture(ev.pointerId); } catch (e) {} }
    cancelAnimationFrame(anim); vb.x = base.vb.x - dx * k; vb.y = base.vb.y - dy * k; vb.w = base.vb.w; aplicar();
  } else if (p.length === 2) {
    moveu = true; cancelAnimationFrame(anim);
    const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
    const w = Math.min(Math.max(base.vb.w * base.d / Math.max(d, 1), 150), wMax()), kk = w / r.width;
    const sx = base.vb.x + (base.mx - r.left) * base.vb.w / r.width, sy = base.vb.y + (base.my - r.top) * base.vb.w / r.width;
    vb.w = w; vb.x = sx - (mx - r.left) * kk; vb.y = sy - (my - r.top) * kk; aplicar();
  }
});
const fim = ev => { toques.delete(ev.pointerId); if (toques.size) inicio(); else { base = null; caixa.classList.remove('arrastando'); } };
caixa.addEventListener('pointerup', fim); caixa.addEventListener('pointercancel', fim);
caixa.addEventListener('click', ev => { if (moveu) { ev.stopPropagation(); ev.preventDefault(); moveu = false; } }, true);
addEventListener('resize', () => aplicar());

// minimapa: onde estou no mapa inteiro
const mini = (() => {
  const ns = 'http://www.w3.org/2000/svg', m = document.createElementNS(ns, 'svg');
  m.setAttribute('class', 'minimapa'); m.setAttribute('viewBox', `${X0} ${Y0} ${W0} ${H0}`); m.setAttribute('aria-hidden', 'true');
  for (const f of $$('.faixa', svg)) m.append(f.cloneNode());
  const pts = {};
  for (const id of IDS) { const r = document.createElementNS(ns, 'rect'), b = NO[id].b;
    for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.w, height: b.h, rx: 6 })) r.setAttribute(k, v); m.append(r); pts[id] = r; }
  const jan = document.createElementNS(ns, 'rect'); jan.setAttribute('class', 'janela'); m.append(jan);
  caixa.append(m);
  const ir = ev => { const r = m.getBoundingClientRect(); irPara({ cx: X0 + (ev.clientX - r.left) * W0 / r.width, cy: Y0 + (ev.clientY - r.top) * H0 / r.height }, 0); };
  let ativo = false;
  m.addEventListener('pointerdown', ev => { ativo = true; m.setPointerCapture(ev.pointerId); ir(ev); ev.stopPropagation(); });
  m.addEventListener('pointermove', ev => { if (ativo) ir(ev); });
  m.addEventListener('pointerup', () => { ativo = false; });
  return {
    atualizar() { jan.setAttribute('x', vb.x); jan.setAttribute('y', vb.y); jan.setAttribute('width', vb.w); jan.setAttribute('height', vb.h);
      m.classList.toggle('inutil', vb.h >= H0 * 0.98); },
    pintar() { for (const id of IDS) pts[id].setAttribute('class', 'm-' + estadoClasse(id) + (selecionado === id ? ' m-atual' : '')); },
  };
})();

// barra: zoom, módulos, ligações
for (const b of $$('[data-z]', barra)) b.addEventListener('click', () => {
  const z = b.dataset.z;
  if (z === '+') zoom(1 / 1.35); else if (z === '-') zoom(1.35);
  else if (z === 'ajustar') irPara({ x: X0, y: vb.w > W0 * 1.02 ? Y0 : vb.y + (vb.h - vb.h * W0 / vb.w) / 2, w: W0 });
  else irPara({ x: X0, y: Y0, w: wMax() });
});
const FAIXA = Object.fromEntries($$('.faixa', svg).map(f => [f.getAttribute('class').match(/m(\d)/)[1], { y: +f.getAttribute('y'), h: +f.getAttribute('height') }]));
let filtro = 0;
for (const b of $$('[data-mod]', barra)) b.addEventListener('click', () => {
  filtro = +b.dataset.mod;
  for (const x of $$('[data-mod]', barra)) x.setAttribute('aria-pressed', String(x === b));
  for (const id of IDS) NO[id].g.classList.toggle('fora', filtro > 0 && D[id].modulo !== filtro);
  for (const e of ARESTAS) e.classList.toggle('fora', filtro > 0 && (D[e.dataset.de].modulo !== filtro || D[e.dataset.para].modulo !== filtro));
  if (filtro) irPara({ x: X0, y: FAIXA[filtro].y - 8, w: W0 });
});
const cxSetas = document.getElementById('todas-setas');
cxSetas.checked = !!ler(CH.setas, false); svg.classList.toggle('todas', cxSetas.checked);
cxSetas.addEventListener('change', () => { svg.classList.toggle('todas', cxSetas.checked); gravar(CH.setas, cxSetas.checked || null); });
// ligações do conceito sob o mouse ou o foco
const foco = (id, on) => { for (const e of ARESTAS) if (e.dataset.de === id || e.dataset.para === id) e.classList.toggle('foco', on); };

// busca com sugestões (sem acento e sem maiúsculas)
const busca = document.getElementById('busca'), lista = document.getElementById('busca-lista');
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').toLowerCase();
let achados = [], ativo = -1;
function sugerir() {
  const q = norm(busca.value.trim());
  achados = !q ? [] : IDS.map(id => { const n = norm(D[id].nome), d = norm(D[id].desc);
    const p = n.startsWith(q) ? 0 : n.split(/\s+/).some(w => w.startsWith(q)) ? 1 : n.includes(q) ? 2 : d.includes(q) ? 3 : 9; return [p, id]; })
    .filter(([p]) => p < 9).sort((a, b) => a[0] - b[0] || ORDEM.get(a[1]) - ORDEM.get(b[1])).slice(0, 8).map(([, id]) => id);
  ativo = achados.length ? 0 : -1;
  lista.innerHTML = achados.map((id, i) => `<li role="option" id="busca-op-${i}" data-id="${id}"${i === ativo ? ' aria-selected="true"' : ''}>${esc(D[id].nome)} <small>Semana ${s2(D[id].semana)} · ${esc(estadoTexto(id))}</small></li>`).join('')
    || (q ? '<li class="nada">Nenhum conceito com esse nome.</li>' : '');
  lista.hidden = !q; busca.setAttribute('aria-expanded', String(!!q));
  if (ativo >= 0) busca.setAttribute('aria-activedescendant', 'busca-op-0'); else busca.removeAttribute('aria-activedescendant');
}
const marcar = i => { ativo = i; $$('li[role=option]', lista).forEach((li, k) => li.toggleAttribute('aria-selected', k === i));
  busca.setAttribute('aria-activedescendant', 'busca-op-' + i); };
const escolher = id => { busca.value = D[id].nome; lista.hidden = true; busca.setAttribute('aria-expanded', 'false'); seleciona(id, true); NO[id].g.focus({ preventScroll: true }); };
busca.addEventListener('input', sugerir);
busca.addEventListener('keydown', ev => {
  if (ev.key === 'ArrowDown' && achados.length) { ev.preventDefault(); marcar((ativo + 1) % achados.length); }
  else if (ev.key === 'ArrowUp' && achados.length) { ev.preventDefault(); marcar((ativo - 1 + achados.length) % achados.length); }
  else if (ev.key === 'Enter') { ev.preventDefault(); if (achados[ativo]) escolher(achados[ativo]); }
  else if (ev.key === 'Escape') { busca.value = ''; sugerir(); }
});
lista.addEventListener('mousedown', ev => { const li = ev.target.closest('[data-id]'); if (li) { ev.preventDefault(); escolher(li.dataset.id); } });
busca.addEventListener('blur', () => setTimeout(() => { lista.hidden = true; busca.setAttribute('aria-expanded', 'false'); }, 120));
document.addEventListener('keydown', ev => {
  if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); busca.focus(); busca.select(); }
});

// teclado no desenho: setas andam entre conceitos vizinhos; + e − dão zoom; Esc fecha
svg.addEventListener('keydown', ev => {
  const g = ev.target.closest('.no'); if (!g) return;
  const id = g.dataset.id, dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); seleciona(id); return; }
  if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); zoom(1 / 1.35, NO[id].cx, NO[id].cy); return; }
  if (ev.key === '-') { ev.preventDefault(); zoom(1.35, NO[id].cx, NO[id].cy); return; }
  if (ev.key === 'Escape') { limpar(); return; }
  if (!dir) return; ev.preventDefault();
  let melhor = null, nota = Infinity;
  for (const j of IDS) { if (j === id) continue;
    const dx = NO[j].cx - NO[id].cx, dy = NO[j].cy - NO[id].cy, ao = dx * dir[0] + dy * dir[1], lado = Math.abs(dx * dir[1] - dy * dir[0]);
    if (ao <= 4) continue; const n = ao + 2.2 * lado; if (n < nota) { nota = n; melhor = j; } }
  if (melhor) NO[melhor].g.focus({ preventScroll: true });
});
for (const id of IDS) { const g = NO[id].g;
  g.addEventListener('click', () => seleciona(id));
  g.addEventListener('mouseenter', () => foco(id, true)); g.addEventListener('mouseleave', () => foco(id, false));
  g.addEventListener('focus', () => { foco(id, true); garantirVisivel(id); }); g.addEventListener('blur', () => foco(id, false));
}

// ------------------------------------------------------------------ painel do conceito
let selecionado = null;
const chip = (id, cls) => `<button type="button" class="${cls} c-${estadoClasse(id)}" data-ir="${id}" title="${esc(estadoTexto(id))}">${esc(D[id].nome)}</button>`;
function niveisHTML(id) {
  const e = E[id]; if (!e.caixas.length) return '';
  return '<ul class="pc-niveis">' + e.caixas.map(x => `<li><span class="tr-caixas" aria-label="nível ${x.c} de 5">${bolas(x.c)}</span> ${esc(x.nome)} · ${x.c ? quando(x.p) : 'ainda não praticado'}</li>`).join('') + '</ul>';
}
function ondeHTML(id) {
  const c = D[id], itens = c.onde.map(o => `<li><a href="${o.href}">${esc(o.txt)}</a> <small>${esc(o.papel)}</small></li>`);
  for (const [h, t] of LAB[id] || []) itens.push(`<li><a href="${h}">Laboratório · ${esc(t)}</a> <small>manipule</small></li>`);
  if (GUIADO[id]) itens.push(`<li><a href="${GUIADO[id][0]}/treino.html#guiado-${GUIADO[id][1]}">Exemplos guiados (que vão sumindo)</a> <small>passo a passo</small></li>`);
  if (TREINO[id]) itens.push(`<li><a href="Modulo-${c.modulo}/treino.html">Treino com correção automática</a> <small>pratique</small></li>`);
  return '<ul>' + itens.join('') + '</ul>';
}
function seleciona(id, rolar) {
  selecionado = id;
  const A = sobe(id), B = desce(id), c = D[id], e = E[id];
  svg.classList.add('sel');
  for (const j of IDS) { const g = NO[j].g; g.classList.toggle('atual', j === id); g.classList.toggle('anc', A.has(j)); g.classList.toggle('des', B.has(j)); }
  for (const a of ARESTAS) { const de = a.dataset.de, para = a.dataset.para;
    a.classList.toggle('anc', (para === id || A.has(para)) && A.has(de));
    a.classList.toggle('des', (de === id || B.has(de)) && B.has(para)); }
  const trilha = ordemDeEstudo(A), faltam = trilha.filter(j => !E[j].sabe);
  painel.classList.add('aberto'); document.body.classList.add('com-painel');
  painel.innerHTML = `<button type="button" class="fechar">Fechar ✕</button><div class="rot">Módulo ${c.modulo} · Semana ${s2(c.semana)}</div><h2>${esc(c.nome)}</h2>`
    + `<p class="pc-estado est est-${estadoClasse(id)}">${esc(estadoTexto(id))}</p><p>${esc(c.desc)}</p>`
    + (TREINO[id] ? `<div class="rot">Teste rápido</div><div class="pc-teste">${niveisHTML(id)}<button type="button" class="pc-fazer">Fazer um exercício agora</button><div class="pc-treino"></div></div>` : '')
    + (e.diag ? `<p class="pc-diag">Diagnóstico do Módulo 0: ${e.diag.certas} de ${e.diag.total} questões ligadas a este conceito corretas. <a href="Modulo-0/diagnostico.html">Refazer</a></p>` : '')
    + `<div class="rot">Precisa antes</div>` + (c.pre.length ? `<div class="chips">${c.pre.map(p => chip(p, 'ant')).join('')}</div>` : '<p class="vazio">Ponto de partida: não depende de outro conceito do curso.</p>')
    + (trilha.length > c.pre.length ? `<details class="pc-trilha"><summary>Caminho completo até aqui: ${trilha.length} conceitos${faltam.length ? `, faltam ${faltam.length}` : ', todos em dia'}</summary><ol>${trilha.map(j => `<li class="c-${estadoClasse(j)}"><button type="button" data-ir="${j}">${esc(D[j].nome)}</button> <small>Semana ${s2(D[j].semana)}</small></li>`).join('')}</ol></details>` : '')
    + `<div class="rot">Abre caminho para</div>` + (c.pos.length ? `<div class="chips">${c.pos.map(p => chip(p, 'pos')).join('')}</div>` : '<p class="vazio">Nenhum conceito do curso depende diretamente deste.</p>')
    + `<div class="rot">Onde estudar</div>${ondeHTML(id)}`
    + (TREINO[id] ? '' : '<p class="vazio pc-semtreino">Este conceito ainda não tem exercício com correção automática: use a lista de exercícios acima e, quando estiver seguro, marque abaixo.</p>')
    + `<div class="pc-acoes"><label><input type="checkbox" id="domino" ${ok.has(id) ? 'checked' : ''}> Já domino este conceito</label>`
    + `<button type="button" class="pc-meta">${meta === id ? 'É a sua meta ✓ · remover' : 'Definir como meta'}</button></div>`;
  painel.querySelector('#domino').onchange = ev => { ev.target.checked ? ok.add(id) : ok.delete(id); gravar(CH.ok, [...ok]); atualizar(); };
  painel.querySelector('.pc-meta').onclick = () => { meta = meta === id ? null : id; gravar(CH.meta, meta); atualizar(); seleciona(id); };
  for (const b of painel.querySelectorAll('[data-ir]')) b.onclick = () => seleciona(b.dataset.ir, true);
  painel.querySelector('.fechar').onclick = limpar;
  const fazer = painel.querySelector('.pc-fazer');
  if (fazer) fazer.onclick = () => abrirTeste(id);
  history.replaceState(null, '', '#' + id);
  mini.pintar();
  if (rolar) centrar(id);
}
function abrirTeste(id) {
  if (selecionado !== id) seleciona(id, true);
  const alvo = painel.querySelector('.pc-treino'), fazer = painel.querySelector('.pc-fazer');
  if (!alvo || typeof window.montarTreino !== 'function') return;
  // assunto mais fraco primeiro (menor nível; empate: o que vence antes)
  const x = [...E[id].caixas].sort((a, b) => a.c - b.c || a.p - b.p)[0];
  alvo.innerHTML = ''; const d = document.createElement('div'); d.className = 'treino mini'; d.dataset.assunto = x.a; alvo.append(d);
  window.montarTreino(d, 'assunto'); if (fazer) fazer.hidden = true;
  const inp = d.querySelector('input'); if (inp) inp.focus({ preventScroll: true });
  if (innerWidth > 930) d.scrollIntoView({ block: 'nearest' });
}
function limpar() {
  selecionado = null; svg.classList.remove('sel'); painel.classList.remove('aberto'); document.body.classList.remove('com-painel');
  for (const id of IDS) NO[id].g.classList.remove('atual', 'anc', 'des');
  for (const a of ARESTAS) a.classList.remove('anc', 'des');
  painel.innerHTML = '<p class="vazio">Clique em um conceito do mapa ou use a busca.</p>'; history.replaceState(null, '', location.pathname);
  mini.pintar();
}

// ------------------------------------------------------------------ camada 3: próximo passo, meta, revisões e resumo
function recomendar(n = 3) {
  const naMeta = meta ? new Set([...sobe(meta), meta]) : new Set();
  return IDS.filter(id => E[id].pronto).sort((a, b) =>
    (naMeta.has(b) - naMeta.has(a)) || (E[b].n - E[a].n) || (D[a].semana - D[b].semana) || (NDESC[b] - NDESC[a]) || (ORDEM.get(a) - ORDEM.get(b)))
    .slice(0, n).map(id => ({ id, naMeta: naMeta.has(id) }));
}
const estudar = id => (D[id].onde.find(o => o.papel === 'apresenta') || D[id].onde[0] || {}).href;
function renderGuia() {
  const temDados = IDS.some(id => E[id].n || E[id].dec || E[id].revisar);
  const rec = recomendar();
  const cartoes = rec.map(({ id, naMeta }) => {
    const e = E[id], h = estudar(id);
    const por = naMeta ? 'No caminho da sua meta.' : e.n === 1 ? 'Você já começou: falta consolidar.' : D[id].pre.length ? 'Todos os pré-requisitos em dia.' : 'Ponto de partida do curso.';
    return `<li class="c-${estadoClasse(id)}"><div class="rot">Módulo ${D[id].modulo} · Semana ${s2(D[id].semana)}</div><b>${esc(D[id].nome)}</b>`
      + `<p>${por}${NDESC[id] ? ` Abre caminho para ${NDESC[id]} conceito${NDESC[id] > 1 ? 's' : ''}.` : ''}</p><div class="g-acoes">`
      + (h ? `<a class="g-bt" href="${h}">Estudar</a>` : '') + (TREINO[id] ? `<button type="button" class="g-bt sec" data-teste="${id}">Teste rápido</button>` : '')
      + `<button type="button" class="g-bt sec" data-ir="${id}">Ver no mapa</button></div></li>`;
  }).join('');
  // revisões que vencem hoje (assuntos do treino), agrupadas por conceito
  const hoje = IDS.filter(id => E[id].hoje);
  // meta
  let metaHTML;
  if (meta) {
    const cam = ordemDeEstudo(new Set([...sobe(meta), meta])), feitos = cam.filter(j => E[j].sabe).length, prox = cam.find(j => E[j].pronto);
    metaHTML = `<h3>Sua meta</h3><p><button type="button" class="lnk" data-ir="${meta}">${esc(D[meta].nome)}</button></p>`
      + `<div class="g-barra" role="img" aria-label="${feitos} de ${cam.length} conceitos do caminho"><i style="width:${(100 * feitos / cam.length).toFixed(1)}%"></i></div>`
      + (E[meta].sabe ? '<p class="g-ok">Meta alcançada. Escolha outra no mapa.</p>'
        : `<p>${feitos} de ${cam.length} conceitos do caminho em dia.${prox ? ` Próximo: <button type="button" class="lnk" data-ir="${prox}">${esc(D[prox].nome)}</button>.` : ''}</p>`)
      + '<button type="button" class="g-bt sec g-sem-meta">Remover a meta</button>';
  } else metaHTML = '<h3>Sua meta</h3><p class="g-sub">Escolha um conceito que você precisa dominar (para a prova, por exemplo): clique nele no mapa e use “Definir como meta”. O mapa monta o caminho mínimo a partir do que você já sabe.</p>';
  const mods = [1, 2, 3].map(m => {
    const ids = IDS.filter(id => D[id].modulo === m), n = ids.length;
    const dom = ids.filter(id => E[id].n === 2).length, dec = ids.filter(id => E[id].n < 2 && E[id].dec).length, prat = ids.filter(id => E[id].n === 1 && !E[id].dec).length;
    const pc = k => (100 * k / n).toFixed(1) + '%';
    return `<li><span>Módulo ${m}</span><div class="g-barra" role="img" aria-label="Módulo ${m}: ${dom} dominados, ${dec} marcados, ${prat} praticando, de ${n}"><i class="b-dom" style="width:${pc(dom)}"></i><i class="b-dec" style="width:${pc(dec)}"></i><i class="b-prat" style="width:${pc(prat)}"></i></div><small>${dom + dec} de ${n}</small></li>`;
  }).join('');
  guia.innerHTML = `<div class="g-prox"><h2>Próximo passo</h2>`
    + `<p class="g-sub">${temDados ? 'Conceitos cujos pré-requisitos você já domina, em ordem de prioridade.' : 'Ainda não há registros neste navegador. Faça o <a href="Modulo-0/diagnostico.html">diagnóstico do Módulo 0</a>, pratique no treino ou marque no mapa o que já domina; as sugestões se ajustam sozinhas. Para começar:'}</p>`
    + (cartoes ? `<ol class="g-cartoes">${cartoes}</ol>` : '<p class="g-ok">Você está em dia com todo o mapa. Use a revisão mista do treino para manter.</p>') + '</div>'
    + `<div class="g-lado"><div class="g-bloco">${metaHTML}</div>`
    + `<div class="g-bloco"><h3>Para revisar hoje</h3>` + (hoje.length ? `<ul class="g-hoje">${hoje.map(id => `<li><button type="button" class="lnk" data-teste="${id}">${esc(D[id].nome)}</button></li>`).join('')}</ul>` : '<p class="g-sub">Nada vence hoje no treino.</p>') + '</div>'
    + `<div class="g-bloco"><h3>Seu progresso</h3><ul class="g-mods">${mods}</ul><p class="g-leg"><i class="b-dom"></i>dominado <i class="b-dec"></i>marcado por você <i class="b-prat"></i>praticando</p>`
    + `<button type="button" class="g-bt sec g-imprimir">Imprimir meu mapa</button></div></div>`;
  for (const b of guia.querySelectorAll('[data-ir]')) b.onclick = () => { seleciona(b.dataset.ir, true); caixa.scrollIntoView({ block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' }); };
  for (const b of guia.querySelectorAll('[data-teste]')) b.onclick = () => { abrirTeste(b.dataset.teste); };
  const sm = guia.querySelector('.g-sem-meta'); if (sm) sm.onclick = () => { meta = null; gravar(CH.meta, null); atualizar(); if (selecionado) seleciona(selecionado); };
  guia.querySelector('.g-imprimir').onclick = () => print();
  guia.hidden = false;
  const n = IDS.length, sab = IDS.filter(id => E[id].sabe).length;
  document.getElementById('progresso-mapa').textContent = `${sab} de ${n} conceitos dominados ou marcados por você.`;
}
function atualizar() { ok = new Set(ler(CH.ok, []).filter(id => D[id])); calcular(); pintar(); mini.pintar(); renderGuia(); }
// depois de um exercício: atualiza tudo sem fechar o teste aberto
addEventListener('calculo1:progresso', () => {
  atualizar();
  if (!selecionado) return;
  const est = painel.querySelector('.pc-estado'), niv = painel.querySelector('.pc-niveis');
  if (est) { est.className = `pc-estado est est-${estadoClasse(selecionado)}`; est.textContent = estadoTexto(selecionado); }
  if (niv) niv.outerHTML = niveisHTML(selecionado);
});
addEventListener('storage', ev => { if (!ev.key || /^calculo1/.test(ev.key)) { meta = D[ler(CH.meta, '')] ? ler(CH.meta, '') : null; atualizar(); } });
document.getElementById('limpar').onclick = () => {
  if (!confirm('Apagar as marcações “já domino” e a meta deste mapa? O histórico do treino e o diagnóstico não são apagados.')) return;
  ok = new Set(); meta = null; gravar(CH.ok, null); gravar(CH.meta, null); atualizar(); if (selecionado) seleciona(selecionado);
};
addEventListener('beforeprint', () => { const d = document.querySelector('.lista-conceitos'); if (d) { d.dataset.antes = d.open ? '1' : ''; d.open = true; } });
addEventListener('afterprint', () => { const d = document.querySelector('.lista-conceitos'); if (d && !d.dataset.antes) d.open = false; });

atualizar();
{ const r = tela(); if (r.width < 700) vb.w = Math.min(W0, Math.max(380, r.width * 1.2)); }   // no celular, começa legível
aplicar();
const h = decodeURIComponent(location.hash.slice(1));
if (D[h]) seleciona(h, true); else limpar();
addEventListener('hashchange', () => { const k = decodeURIComponent(location.hash.slice(1)); if (D[k] && k !== selecionado) seleciona(k, true); });
window.__mapa = { E: () => E, recomendar, ordemDeEstudo, sobe, vb, D };   // usado só nos testes automáticos
})();
