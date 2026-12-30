// Laboratórios interativos do curso (sem dependências; tudo roda no navegador do estudante).
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const fmt = (v, d = 4) => !isFinite(v) ? (v > 0 ? '+∞' : v < 0 ? '−∞' : '—')
  : Number(v.toFixed(d)).toLocaleString('pt-BR', { maximumFractionDigits: d }).replace('-', '−');
const lerNum = s => { const t = String(s).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.');
  return t === '' || isNaN(+t) ? NaN : +t; };
function el(tag, attrs = {}, pai) {
  const e = tag === 'svg' || ['line', 'path', 'circle', 'text', 'g', 'rect', 'polygon'].includes(tag)
    ? document.createElementNS(NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'text' ? e.textContent = v : e.setAttribute(k, v);
  if (pai) pai.appendChild(e);
  return e;
}

// ------------------------------------------------------------------ gráfico
function Grafico(svg, o) {
  const W = o.W || 460, H = o.H || 320, p = { l: 44, r: 16, t: 14, b: 34 };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('class', 'lab-svg');
  const g = { o, W, H };
  g.set = (x0, x1, y0, y1) => Object.assign(o, { x0, x1, y0, y1 });
  g.sx = x => p.l + (x - o.x0) / (o.x1 - o.x0) * (W - p.l - p.r);
  g.sy = y => H - p.b - (y - o.y0) / (o.y1 - o.y0) * (H - p.t - p.b);
  g.ix = X => o.x0 + (X - p.l) / (W - p.l - p.r) * (o.x1 - o.x0);
  g.limpar = () => { svg.textContent = ''; };
  g.eixos = (xt = [], yt = [], xl = 'x', yl = 'y') => {
    const ax = el('g', { class: 'lab-eixos' }, svg);
    const y0 = Math.min(Math.max(0, o.y0), o.y1), x0 = Math.min(Math.max(0, o.x0), o.x1);
    for (const t of xt) { el('line', { x1: g.sx(t), x2: g.sx(t), y1: p.t, y2: H - p.b, class: 'lab-grade' }, ax);
      el('text', { x: g.sx(t), y: H - p.b + 16, 'text-anchor': 'middle', text: fmt(t, 8) }, ax); }
    for (const t of yt) { el('line', { x1: p.l, x2: W - p.r, y1: g.sy(t), y2: g.sy(t), class: 'lab-grade' }, ax);
      el('text', { x: p.l - 6, y: g.sy(t) + 4, 'text-anchor': 'end', text: fmt(t, 8) }, ax); }
    el('line', { x1: p.l, x2: W - p.r, y1: g.sy(y0), y2: g.sy(y0), class: 'lab-eixo' }, ax);
    el('line', { x1: g.sx(x0), x2: g.sx(x0), y1: p.t, y2: H - p.b, class: 'lab-eixo' }, ax);
    el('text', { x: W - p.r, y: g.sy(y0) - 6, 'text-anchor': 'end', class: 'lab-rot', text: xl }, ax);
    el('text', { x: g.sx(x0) + 6, y: p.t + 10, class: 'lab-rot', text: yl }, ax);
  };
  g.curva = (f, a = o.x0, b = o.x1, cls = 'lab-curva', n = 600) => {
    let d = '', antes = null;
    const lim = (o.y1 - o.y0) * 4;
    for (let i = 0; i <= n; i++) {
      const x = a + (b - a) * i / n, y = f(x);
      const ok = isFinite(y) && y > o.y0 - lim && y < o.y1 + lim;
      if (ok && antes !== null && Math.abs(y - antes) < (o.y1 - o.y0) * 1.5) d += `L${g.sx(x).toFixed(2)} ${g.sy(y).toFixed(2)}`;
      else if (ok) d += `M${g.sx(x).toFixed(2)} ${g.sy(y).toFixed(2)}`;
      antes = ok ? y : null;
    }
    return el('path', { d, class: cls }, svg);
  };
  g.reta = (x1, y1, x2, y2, cls) => el('line', { x1: g.sx(x1), y1: g.sy(y1), x2: g.sx(x2), y2: g.sy(y2), class: cls }, svg);
  g.ponto = (x, y, cls = 'lab-ponto', r = 5) => el('circle', { cx: g.sx(x), cy: g.sy(y), r, class: cls }, svg);
  g.texto = (x, y, t, attrs = {}) => el('text', { x: g.sx(x), y: g.sy(y), class: 'lab-rot', text: t, ...attrs }, svg);
  // recorte da área do gráfico
  const id = 'lab-clip-' + Math.random().toString(36).slice(2);
  g.clip = () => { const def = el('clipPath', { id }, svg); el('rect', { x: p.l, y: p.t, width: W - p.l - p.r, height: H - p.t - p.b }, def);
    return el('g', { 'clip-path': `url(#${id})` }, svg); };
  g.arrastar = (cb) => {           // arrastar no gráfico com mouse, toque ou caneta
    let ativo = false;
    const mover = ev => { if (!ativo) return; const r = svg.getBoundingClientRect();
      cb(g.ix((ev.clientX - r.left) * W / r.width)); ev.preventDefault(); };
    svg.addEventListener('pointerdown', ev => { ativo = true; svg.setPointerCapture(ev.pointerId); mover(ev); });
    svg.addEventListener('pointermove', mover);
    svg.addEventListener('pointerup', () => { ativo = false; });
    svg.style.touchAction = 'none';
  };
  return g;
}

function moldura(raiz, titulo, instrucao) {
  raiz.textContent = '';
  el('div', { class: 'lab-cab', text: 'Laboratório · ' + titulo }, raiz);
  if (instrucao) el('p', { class: 'lab-instr', text: instrucao }, raiz);
  const corpo = el('div', { class: 'lab-corpo' }, raiz);
  const svg = el('svg', { role: 'img', 'aria-label': titulo }, corpo);
  const ctrl = el('div', { class: 'lab-ctrl' }, corpo);
  const nota = el('p', { class: 'lab-nota', 'aria-live': 'polite' }, raiz);
  return { svg, ctrl, nota };
}
function deslizante(pai, rotulo, min, max, passo, valor, cb) {
  const w = el('label', { class: 'lab-desl' }, pai);
  const t = el('span', {}, w);
  const r = el('input', { type: 'range', min, max, step: passo, value: valor }, w);
  const atual = () => { t.innerHTML = rotulo(+r.value); cb(+r.value); };
  r.addEventListener('input', atual);
  return { r, atual, set: v => { r.value = v; atual(); } };
}
function botao(pai, texto, cb, cls = '') { const b = el('button', { type: 'button', class: cls, text: texto }, pai);
  b.addEventListener('click', cb); return b; }
function leitura(pai) { return el('div', { class: 'lab-leitura' }, pai); }

// ------------------------------------------------------------------ funções usadas nos laboratórios
const F = {
  's02-ex2': x => (x ** 3 + x ** 2 - 2 * x) / (x ** 2 - 1),
  's03-ex3': x => (x ** 2 + x - 3) / (1 - x),
};

// ------------------------------------------------------------------ 1. aproxime-se (tabela)
function aproxime(raiz, P) {
  const f = F[P.f], a = P.a;
  const { svg, ctrl, nota } = moldura(raiz, P.titulo,
    `Escolha valores de x cada vez mais próximos de ${fmt(a)}, pela esquerda e pela direita, e observe f(x).`);
  const g = Grafico(svg, { x0: P.janela[0], x1: P.janela[1], y0: P.janela[2], y1: P.janela[3] });
  const linhas = [];
  const form = el('form', { class: 'lab-linha' }, ctrl);
  const lab = el('label', { text: 'x = ' }, form);
  const inp = el('input', { type: 'text', inputmode: 'decimal', size: 9, 'aria-label': 'valor de x' }, lab);
  el('button', { type: 'submit', text: 'Calcular f(x)' }, form);
  const atalhos = el('div', { class: 'lab-linha' }, ctrl);
  let ke = 0, kd = 0;
  botao(atalhos, '← mais perto pela esquerda', () => { ke++; add(a - 10 ** -ke); });
  botao(atalhos, 'mais perto pela direita →', () => { kd++; add(a + 10 ** -kd); });
  const tab = el('table', { class: 'lab-tab' }, ctrl);
  const corpo = el('tbody', {}, tab);
  el('thead', {}, tab).innerHTML = '<tr><th>x</th><th>f(x)</th></tr>';
  botao(ctrl, 'Limpar tabela', () => { linhas.length = 0; ke = kd = 0; desenhar(); }, 'lab-sec');
  // pergunta final
  const q = el('div', { class: 'lab-pergunta' }, ctrl);
  if (P.pergunta.tipo === 'numero') {
    el('span', { text: 'Para qual valor f(x) parece se aproximar? ' }, q);
    const r = el('input', { type: 'text', inputmode: 'decimal', size: 6, 'aria-label': 'sua estimativa do limite' }, q);
    botao(q, 'Conferir', () => { const v = lerNum(r.value);
      nota.textContent = isNaN(v) ? 'Digite um número (use vírgula ou ponto).'
        : Math.abs(v - P.pergunta.valor) < 1e-3 ? `Isso mesmo: o limite é ${fmt(P.pergunta.valor)}. Logo abaixo, o texto confirma isso fatorando numerador e denominador.`
        : 'Ainda não. Aproxime x mais de ' + fmt(a) + ' pelos dois lados e veja os dígitos que se estabilizam.'; });
  } else {
    const ops = [['', '—'], ['+inf', '+∞'], ['-inf', '−∞'], ['fin', 'um número']];
    const sel = lado => { const s = el('select', { 'aria-label': 'limite pela ' + lado }, q);
      for (const [v, t] of ops) el('option', { value: v, text: t }, s); return s; };
    el('span', { text: 'Pela esquerda f(x) → ' }, q); const se = sel('esquerda');
    el('span', { text: ' · pela direita f(x) → ' }, q); const sd = sel('direita');
    botao(q, 'Conferir', () => {
      const ok = se.value === P.pergunta.esquerda && sd.value === P.pergunta.direita;
      nota.textContent = ok ? `Isso mesmo. Os dois limites laterais são infinitos, logo x = ${fmt(a)} é assíntota vertical.`
        : 'Ainda não. Olhe o sinal e o tamanho de f(x) quando x se aproxima de ' + fmt(a) + ' por cada lado.'; });
  }
  function add(x) {
    if (!isFinite(x)) { nota.textContent = 'Digite um número (use vírgula ou ponto).'; return; }
    if (x === a) { nota.textContent = `f não está definida em x = ${fmt(a)} — e o limite não depende desse valor. Tente um x próximo.`; return; }
    if (Math.abs(x - a) < 1e-9) { nota.textContent = 'Tão perto assim, o computador perde precisão. Fique com |x − a| ≥ 0,000000001.'; return; }
    linhas.push(x); nota.textContent = ''; desenhar();
  }
  form.addEventListener('submit', ev => { ev.preventDefault(); add(lerNum(inp.value)); inp.select(); });
  function desenhar() {
    corpo.textContent = '';
    for (const x of [...linhas].sort((u, v) => u - v)) {
      const tr = el('tr', { class: x < a ? 'esq' : 'dir' }, corpo);
      el('td', { text: fmt(x, 9) }, tr); el('td', { text: fmt(f(x), 6) }, tr);
    }
    g.limpar(); g.eixos(P.xt, P.yt);
    const c = g.clip();
    const path = g.curva(f); c.appendChild(path);
    c.appendChild(g.reta(a, g.o.y0, a, g.o.y1, 'lab-guia'));
    if (P.buraco !== undefined) c.appendChild(g.ponto(a, P.buraco, 'lab-aberto'));
    for (const x of linhas) { const y = f(x); if (isFinite(y)) c.appendChild(g.ponto(x, Math.max(g.o.y0, Math.min(g.o.y1, y)), x < a ? 'lab-esq' : 'lab-dir', 4)); }
  }
  desenhar();
}

// ------------------------------------------------------------------ 2. confronto |x|^r sen(1/x)
function confronto(raiz) {
  const { svg, ctrl, nota } = moldura(raiz, 'a função limitada e o fator que vai a zero',
    'Escolha r > 0 e aproxime a janela de x = 0. O gráfico de |x|ʳ·sen(1/x) oscila cada vez mais, mas fica preso entre −|x|ʳ e |x|ʳ.');
  const g = Grafico(svg, { x0: -1, x1: 1, y0: -1, y1: 1 });
  const ler = leitura(ctrl);
  let r = 2, w = 1;
  const f = x => Math.abs(x) ** r * Math.sin(1 / x);
  const dr = deslizante(ctrl, v => `expoente r = <b>${fmt(v, 2)}</b>`, 0.2, 3, 0.1, 2, v => { r = v; desenhar(); });
  const dw = deslizante(ctrl, v => `janela: |x| ≤ <b>${fmt(10 ** -v, 4)}</b>`, 0, 3, 0.05, 0, v => { w = 10 ** -v; desenhar(); });
  function desenhar() {
    const h = Math.max(w ** r, 1e-12) * 1.15;
    g.set(-w, w, -h, h); g.limpar(); g.eixos([-w, 0, w], [-(w ** r), w ** r], 'x', 'y');
    const c = g.clip();
    c.appendChild(g.curva(x => Math.abs(x) ** r, -w, w, 'lab-limite', 200));
    c.appendChild(g.curva(x => -(Math.abs(x) ** r), -w, w, 'lab-limite', 200));
    c.appendChild(g.curva(f, -w, w, 'lab-curva fina', 4000));
    ler.innerHTML = `Na janela, |f(x)| ≤ |x|<sup>r</sup> ≤ ${fmt(w, 4)}<sup>${fmt(r, 2)}</sup> = <b>${fmt(w ** r, 8)}</b>`;
    nota.textContent = w < 0.01 ? 'Quanto menor a janela, menor a faixa entre −|x|ʳ e |x|ʳ: por isso o limite em 0 é 0, para qualquer r > 0.' : '';
  }
  dr.atual(); dw.atual();
}

// ------------------------------------------------------------------ 3. imposto de renda com dedução c
function imposto(raiz) {
  const { svg, ctrl, nota } = moldura(raiz, 'a dedução que elimina o salto',
    'Mova a dedução c e observe o gráfico de I₁ perto de r = 10 e as rendas líquidas de quem ganha 10 e 11 mil cruzetas.');
  const g = Grafico(svg, { x0: 0, x1: 26, y0: -0.6, y1: 5.4 });
  const ler = leitura(ctrl);
  let c = 0;
  const I = r => r <= 10 ? 0 : r <= 20 ? 0.1 * r - c : 0.2 * r;
  const d = deslizante(ctrl, v => `dedução c = <b>${fmt(v, 2)}</b> mil cruzetas`, 0, 1.5, 0.05, 0, v => { c = v; desenhar(); });
  botao(ctrl, 'Voltar para c = 0', () => d.set(0), 'lab-sec');
  function desenhar() {
    g.limpar(); g.eixos([5, 10, 15, 20, 25], [1, 2, 3, 4, 5], 'r (mil)', 'I₁(r)');
    const k = g.clip();
    k.appendChild(g.reta(0, 0, 10, 0, 'lab-curva'));
    k.appendChild(g.reta(10, 1 - c, 20, 2 - c, 'lab-curva'));
    k.appendChild(g.reta(20, 4, 26, 5.2, 'lab-curva'));
    k.appendChild(g.ponto(10, 0, 'lab-fechado'));
    if (Math.abs(1 - c) > 1e-9) k.appendChild(g.ponto(10, 1 - c, 'lab-aberto'));
    k.appendChild(g.ponto(20, 2 - c, 'lab-fechado')); k.appendChild(g.ponto(20, 4, 'lab-aberto'));
    const salto = 1 - c;
    const liq10 = 10, liq11 = 11 - I(11);
    ler.innerHTML = `<table class="lab-tab"><tr><th></th><th>valor</th></tr>
      <tr><td>lim<sub>r→10⁻</sub> I₁(r)</td><td>0</td></tr>
      <tr><td>lim<sub>r→10⁺</sub> I₁(r) = 1 − c</td><td>${fmt(salto, 2)}</td></tr>
      <tr><td>renda líquida com 10 mil</td><td>${fmt(liq10, 2)}</td></tr>
      <tr><td>renda líquida com 11 mil</td><td>${fmt(liq11, 2)}</td></tr></table>`;
    nota.textContent = Math.abs(salto) < 1e-9
      ? 'Sem salto em r = 10: os limites laterais coincidem com I₁(10) = 0, como no texto (c = 1). Quem ganha 11 mil já não fica com menos do que quem ganha 10 mil. Repare que em r = 20 ainda há um salto: esse é o assunto da tarefa.'
      : liq11 < liq10 ? 'Ainda há injustiça: quem ganha 11 mil fica com menos dinheiro do que quem ganha 10 mil.'
      : salto < 0 ? 'Agora o gráfico salta para baixo: a dedução ficou grande demais.'
      : 'O salto diminuiu, mas ainda existe.';
  }
  d.atual();
}

// ------------------------------------------------------------------ 4. bissecção (Exemplo 1 do TVI)
function bisseccao(raiz) {
  const f = x => x ** 3 - 2 * x ** 2 - 4 * x - 2;
  const { svg, ctrl, nota } = moldura(raiz, 'caçando a raiz pela metade',
    'Comece em [2, 6], onde f muda de sinal. A cada clique, o ponto médio vira a aproximação e ficamos com a metade em que o sinal ainda muda.');
  const g = Grafico(svg, { x0: 1.5, x1: 6.3, y0: -20, y1: 125 });
  let a = 2, b = 6, passos = [];
  const lin = el('div', { class: 'lab-linha' }, ctrl);
  botao(lin, 'Dividir ao meio', passo);
  botao(lin, 'Recomeçar', () => { a = 2; b = 6; passos = []; desenhar(); }, 'lab-sec');
  const zoom = el('label', { class: 'lab-check' }, ctrl);
  const zc = el('input', { type: 'checkbox' }, zoom); zoom.append(' ampliar o gráfico no intervalo atual');
  zc.addEventListener('change', desenhar);
  const tab = el('table', { class: 'lab-tab' }, ctrl);
  el('thead', {}, tab).innerHTML = '<tr><th>intervalo</th><th>ponto médio m</th><th>f(m)</th><th>erro máx.</th></tr>';
  const corpo = el('tbody', {}, tab);
  function passo() {
    if (passos.length >= 20) { nota.textContent = 'Depois de 20 passos o erro já é menor que 0,000004. Pode parar!'; return; }
    const m = (a + b) / 2, fm = f(m);
    passos.push({ a, b, m, fm });
    if (f(a) * fm < 0) b = m; else a = m;
    desenhar();
  }
  function desenhar() {
    corpo.textContent = '';
    for (const s of passos) { const tr = el('tr', {}, corpo);
      el('td', { text: `[${fmt(s.a, 6)}, ${fmt(s.b, 6)}]` }, tr); el('td', { text: fmt(s.m, 6) }, tr);
      el('td', { text: fmt(s.fm, 4), class: s.fm < 0 ? 'neg' : 'pos' }, tr); el('td', { text: fmt((s.b - s.a) / 2, 6) }, tr); }
    if (zc.checked) { const w = (b - a) * 0.6, ys = [f(a), f(b)]; const h = Math.max(...ys.map(Math.abs)) * 1.4 + 1e-9;
      g.set(a - w, b + w, -h, h); } else g.set(1.5, 6.3, -20, 125);
    g.limpar(); const o = g.o;
    const tk = (u, v, n) => Array.from({ length: n + 1 }, (_, i) => +(u + (v - u) * i / n).toPrecision(4));
    g.eixos(zc.checked ? tk(a, b, 2) : [2, 3, 4, 5, 6], zc.checked ? [] : [-10, 0, 50, 100], 'x', 'f(x)');
    const k = g.clip();
    const faixa = el('rect', { x: g.sx(a), y: g.sy(o.y1), width: g.sx(b) - g.sx(a), height: g.sy(o.y0) - g.sy(o.y1), class: 'lab-faixa' });
    k.appendChild(faixa);
    k.appendChild(g.curva(f));
    k.appendChild(g.ponto(a, f(a), f(a) < 0 ? 'lab-esq' : 'lab-dir'));
    k.appendChild(g.ponto(b, f(b), f(b) < 0 ? 'lab-esq' : 'lab-dir'));
    const n = passos.length;
    nota.textContent = n === 0 ? 'f(2) = −10 < 0 < 118 = f(6): pelo TVI há uma raiz em [2, 6].'
      : `Passo ${n}: a aproximação é m = ${fmt(passos[n - 1].m, 6)}, com erro de no máximo ${fmt((passos[n - 1].b - passos[n - 1].a) / 2, 6)}. Como f(m) ${passos[n - 1].fm < 0 ? '< 0' : '> 0'}, a raiz está em [${fmt(a, 6)}, ${fmt(b, 6)}].`;
  }
  desenhar();
}

// ------------------------------------------------------------------ 5. tangente a y = x²
function tangente(raiz) {
  const f = x => x * x;
  const { svg, ctrl, nota } = moldura(raiz, 'a reta tangente acompanha o ponto',
    'Arraste no gráfico (ou use o controle) para mudar a. A inclinação da tangente em (a, a²) é f′(a) = 2a.');
  const g = Grafico(svg, { x0: -3.5, x1: 3.5, y0: -3, y1: 10 });
  const ler = leitura(ctrl);
  let a = 2;
  const d = deslizante(ctrl, v => `a = <b>${fmt(v, 2)}</b>`, -3, 3, 0.05, 2, v => { a = v; desenhar(); });
  g.arrastar(x => d.set(Math.max(-3, Math.min(3, Math.round(x * 20) / 20))));
  function desenhar() {
    g.limpar(); g.eixos([-3, -2, -1, 1, 2, 3], [2, 4, 6, 8], 'x', 'y'); const k = g.clip();
    k.appendChild(g.curva(f));
    k.appendChild(g.curva(x => 2 * a * x - a * a, -3.5, 3.5, 'lab-tangente', 2));
    k.appendChild(g.ponto(a, a * a));
    const m = 2 * a, b = -a * a;
    ler.innerHTML = `f′(a) = 2a = <b>${fmt(m, 2)}</b><br>tangente: y = ${fmt(m, 2)}x ${b <= 0 ? '−' : '+'} ${fmt(Math.abs(b), 4)}`;
    nota.textContent = a === 0 ? 'Em a = 0 a tangente é horizontal: f′(0) = 0.'
      : a > 0 ? 'Para a > 0 a inclinação é positiva e cresce com a.' : 'Para a < 0 a inclinação é negativa.';
  }
  d.atual();
}

// ------------------------------------------------------------------ 6. disparo do avião, f(x) = 1 + 1/x
function aviao(raiz) {
  const f = x => 1 + 1 / x;
  const { svg, ctrl, nota } = moldura(raiz, 'acerte o alvo',
    'Escolha o ponto de disparo sobre a trajetória. O disparo segue a reta tangente até o eixo Ox. Tente atingir o alvo em (8, 0) e depois confirme com a derivada.');
  const g = Grafico(svg, { x0: 0, x1: 10, y0: -0.4, y1: 4.2 });
  const ler = leitura(ctrl);
  let x0 = 1;
  const d = deslizante(ctrl, v => `disparo em x₀ = <b>${fmt(v, 2)}</b>`, 0.4, 3.5, 0.01, 1, v => { x0 = v; desenhar(); });
  g.arrastar(x => d.set(Math.max(0.4, Math.min(3.5, Math.round(x * 100) / 100))));
  function desenhar() {
    const y0 = f(x0), m = -1 / (x0 * x0), alvo = x0 - y0 / m;
    g.limpar(); g.eixos([2, 4, 6, 8, 10], [1, 2, 3, 4], 'x', 'y'); const k = g.clip();
    k.appendChild(g.curva(f, 0.24, 10));
    k.appendChild(g.reta(x0, y0, alvo, 0, 'lab-tangente'));
    const alvoG = el('g', { class: 'lab-alvo' }); alvoG.appendChild(g.ponto(8, 0, 'lab-alvo-ext', 9)); alvoG.appendChild(g.ponto(8, 0, 'lab-alvo-int', 3.5)); k.appendChild(alvoG);
    k.appendChild(g.ponto(x0, y0));
    k.appendChild(g.ponto(alvo, 0, 'lab-dir', 4));
    ler.innerHTML = `ponto de disparo: (${fmt(x0, 2)}; ${fmt(y0, 3)})<br>o disparo atinge Ox em x = <b>${fmt(alvo, 3)}</b>`;
    nota.textContent = Math.abs(alvo - 8) < 0.03 ? 'Acertou! Agora justifique no item (c): escreva a tangente em (a, f(a)), faça y = 0 e resolva para x = 8.'
      : alvo < 8 ? 'O disparo caiu antes do alvo.' : 'O disparo passou do alvo.';
  }
  d.atual();
}

// ------------------------------------------------------------------ 7. barraca de volume máximo
function barraca(raiz) {
  const V = h => 3 * h * Math.sqrt(9 - h * h), dV = h => 3 * Math.sqrt(9 - h * h) - 3 * h * h / Math.sqrt(9 - h * h);
  raiz.textContent = '';
  el('div', { class: 'lab-cab', text: 'Laboratório · a barraca de volume máximo' }, raiz);
  el('p', { class: 'lab-instr', text: 'Mude a altura h. Os lados da frente medem sempre 3 m, então a base é b = 2√(9 − h²). À direita, o ponto percorre o gráfico de V(h) com sua reta tangente.' }, raiz);
  const corpo = el('div', { class: 'lab-corpo duplo' }, raiz);
  const s1 = el('svg', { role: 'img', 'aria-label': 'vista frontal da barraca' }, corpo);
  const s2 = el('svg', { role: 'img', 'aria-label': 'gráfico do volume' }, corpo);
  const ctrl = el('div', { class: 'lab-ctrl largo' }, raiz);
  const nota = el('p', { class: 'lab-nota', 'aria-live': 'polite' }, raiz);
  const gF = Grafico(s1, { x0: -3.4, x1: 3.4, y0: -0.4, y1: 3.4, W: 300, H: 230 });
  const gV = Grafico(s2, { x0: 0, x1: 3.1, y0: -1, y1: 15.5, W: 300, H: 230 });
  const ler = leitura(ctrl);
  let h = 1;
  const d = deslizante(ctrl, v => `altura h = <b>${fmt(v, 2)}</b> m`, 0.05, 2.95, 0.01, 1, v => { h = v; desenhar(); });
  gV.arrastar(x => d.set(Math.max(0.05, Math.min(2.95, Math.round(x * 100) / 100))));
  function desenhar() {
    const b = 2 * Math.sqrt(9 - h * h), v = V(h), m = dV(h);
    gF.limpar(); gF.eixos([], [], '', '');
    el('polygon', { points: `${gF.sx(-b / 2)},${gF.sy(0)} ${gF.sx(b / 2)},${gF.sy(0)} ${gF.sx(0)},${gF.sy(h)}`, class: 'lab-tenda' }, s1);
    gF.reta(0, 0, 0, h, 'lab-guia');
    gF.texto(0.1, h / 2, 'h'); gF.texto(0, -0.32, 'b = ' + fmt(b, 2), { 'text-anchor': 'middle' });
    gF.texto(-b / 4 - 0.45, h / 2 + 0.15, '3', { 'text-anchor': 'end' });
    gV.limpar(); gV.eixos([1, 2, 3], [5, 10, 13.5], 'h', 'V'); const k = gV.clip();
    k.appendChild(gV.curva(V, 0, 3));
    k.appendChild(gV.curva(x => v + m * (x - h), h - 0.6, h + 0.6, 'lab-tangente', 2));
    k.appendChild(gV.ponto(h, v));
    ler.innerHTML = `base b = ${fmt(b, 3)} m · volume V(h) = (3/2)·b·h = <b>${fmt(v, 3)}</b> m³ · V′(h) = <b>${fmt(m, 3)}</b>`;
    nota.textContent = Math.abs(m) < 0.15 ? 'A tangente está praticamente horizontal: estamos perto do máximo, onde V′(h₀) = 0.'
      : m > 0 ? 'V′(h) > 0: aumentar a altura ainda aumenta o volume.' : 'V′(h) < 0: a barraca ficou alta e estreita demais, o volume diminui.';
  }
  d.atual();
}

// ------------------------------------------------------------------ 8. a definição ε-δ (Semana 02)
function epsilondelta(raiz) {
  const CASOS = {
    quad: { nome: 'f(x) = x², perto de a = 2 (L = 4)', f: x => x * x, a: 2, L: 4, jan: [0.4, 3.6, -0.5, 8.5], xt: [1, 2, 3], yt: [2, 4, 6, 8] },
    raiz: { nome: 'f(x) = √x, perto de a = 4 (L = 2)', f: x => Math.sqrt(x), a: 4, L: 2, jan: [0, 8, -0.3, 3.3], xt: [2, 4, 6], yt: [1, 2, 3] },
    salto: { nome: 'f com salto em a = 0 (candidato L = 1)', f: x => x < 0 ? 0.3 * x : 1 + 0.3 * x, a: 0, L: 1, jan: [-2, 2, -1, 2.2], xt: [-1, 1], yt: [1, 2] },
  };
  const { svg, ctrl, nota } = moldura(raiz, 'a definição ε-δ do limite',
    'Escolha a tolerância ε em torno de L. Depois procure um δ: o limite vale L se, para todo ε > 0, existir δ > 0 tal que 0 < |x − a| < δ garante |f(x) − L| < ε. O trecho do gráfico com 0 < |x − a| < δ fica verde quando cabe na faixa e vermelho quando escapa.');
  const g = Grafico(svg, { x0: 0, x1: 1, y0: 0, y1: 1 });
  const sel = el('select', { 'aria-label': 'função' }, ctrl);
  for (const [k, c] of Object.entries(CASOS)) el('option', { value: k, text: c.nome }, sel);
  const ler = leitura(ctrl);
  let c = CASOS.quad, eps = 0.8, del = 0.5;
  const dE = deslizante(ctrl, v => `ε = <b>${fmt(v, 3)}</b>`, 0.02, 1.5, 0.01, eps, v => { eps = v; desenhar(); });
  const dD = deslizante(ctrl, v => `δ = <b>${fmt(v, 3)}</b>`, 0.005, 1.5, 0.005, del, v => { del = v; desenhar(); });
  const lin = el('div', { class: 'lab-linha' }, ctrl);
  botao(lin, 'Procurar um δ', () => { const d = maiorDelta(); if (d) dD.set(Math.floor(d * 0.95 * 1000) / 1000 || 0.005); else { desenhar(); nota.textContent = `Nenhum δ funciona para ε = ${fmt(eps, 3)}: perto de a, f(x) sempre escapa da faixa. Logo o limite não é ${fmt(c.L, 2)}.`; } });
  botao(lin, 'Diminuir ε', () => dE.set(Math.max(0.02, Math.round(eps / 2 * 100) / 100)), 'lab-sec');
  sel.addEventListener('change', () => { c = CASOS[sel.value]; g.set(...c.jan); desenhar(); });
  // maior desvio |f(x) − L| em 0 < |x − a| < d (por amostragem). O intervalo é aberto: x = a ± d fica de fora,
  // então a última amostra fica logo antes da ponta (com δ = 0,2 e ε = 0,84 em x², o δ serve).
  const desvio = d => { let m = 0; for (let i = 1; i <= 400; i++) { const t = d * (i / 400) * (1 - 1e-9); for (const x of [c.a - t, c.a + t]) { const y = c.f(x); if (isFinite(y)) m = Math.max(m, Math.abs(y - c.L)); } } return m; };
  function maiorDelta() { if (desvio(1e-4) >= eps) return 0; let lo = 1e-4, hi = 1.5; if (desvio(hi) < eps) return hi;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (desvio(m) < eps) lo = m; else hi = m; } return lo; }
  function desenhar() {
    const { a, L, f } = c, o = g.o;
    g.limpar(); g.eixos(c.xt, c.yt, 'x', 'y'); const k = g.clip();
    el('rect', { x: g.sx(o.x0), width: g.sx(o.x1) - g.sx(o.x0), y: g.sy(L + eps), height: g.sy(L - eps) - g.sy(L + eps), class: 'lab-faixa-eps' }, k);
    el('rect', { x: g.sx(a - del), width: g.sx(a + del) - g.sx(a - del), y: g.sy(o.y1), height: g.sy(o.y0) - g.sy(o.y1), class: 'lab-faixa-delta' }, k);
    k.appendChild(g.reta(o.x0, L, o.x1, L, 'lab-guia')); k.appendChild(g.reta(a, o.y0, a, o.y1, 'lab-guia'));
    k.appendChild(g.curva(f, o.x0, o.x1, 'lab-curva fina'));
    const dev = desvio(del), ok = dev < eps;
    for (const [u, v] of [[a - del, a - del * 1e-3], [a + del * 1e-3, a + del]]) k.appendChild(g.curva(f, u, v, ok ? 'lab-trecho-ok' : 'lab-trecho-falha', 200));
    k.appendChild(g.ponto(a, L, 'lab-aberto', 4.5));
    g.texto(o.x0 + (o.x1 - o.x0) * 0.02, L + eps, 'L + ε', { dy: '-4' }); g.texto(o.x0 + (o.x1 - o.x0) * 0.02, L - eps, 'L − ε', { dy: '13' });
    const ponta = ok && eps - dev < 1e-6;   // o desvio se aproxima de ε só nas pontas, que não entram
    ler.innerHTML = `a = ${fmt(a, 2)} · L = ${fmt(L, 2)}<br>maior |f(x) − L| com 0 &lt; |x − a| &lt; δ: <b>${ponta ? 'menor que ' + fmt(eps, 3) : fmt(dev, 4)}</b> ${ponta ? '' : (ok ? '&lt;' : '≥') + ' ε = ' + fmt(eps, 3)}`
      + (ponta ? `<br><small>|f(x) − L| = ε só em x = a ± δ, que ficam de fora: a desigualdade 0 &lt; |x − a| &lt; δ é estrita.</small>` : '');
    nota.textContent = ok ? `Este δ serve para este ε. Diminua ε e veja se ainda dá para achar δ.` : 'Este δ não serve: algum x perto de a leva f(x) para fora da faixa. Diminua δ.';
  }
  g.set(...c.jan); dD.atual(); dE.atual();
}

// ------------------------------------------------------------------ 9. a secante vira tangente (Semana 05)
function secante(raiz) {
  const FS = {
    quad: { nome: 'f(x) = x²', f: x => x * x, d: x => 2 * x, jan: [-3, 3, -1.5, 9], xt: [-2, -1, 1, 2], yt: [2, 4, 6, 8] },
    cub: { nome: 'f(x) = x³ − 3x', f: x => x ** 3 - 3 * x, d: x => 3 * x * x - 3, jan: [-2.6, 2.6, -4.5, 4.5], xt: [-2, -1, 1, 2], yt: [-4, -2, 2, 4] },
    sen: { nome: 'f(x) = sen x', f: Math.sin, d: Math.cos, jan: [-3.3, 3.3, -1.8, 1.8], xt: [-3, -2, -1, 1, 2, 3], yt: [-1, 1] },
  };
  const { svg, ctrl, nota } = moldura(raiz, 'a secante vira tangente',
    'Pₐ = (a, f(a)) fica fixo e Pₓ = (x, f(x)) se move. Aproxime x de a (arrastando no gráfico, pelo controle ou com o botão) e compare a inclinação da secante com f′(a).');
  const g = Grafico(svg, { x0: 0, x1: 1, y0: 0, y1: 1 });
  const sel = el('select', { 'aria-label': 'função' }, ctrl);
  for (const [k, c] of Object.entries(FS)) el('option', { value: k, text: c.nome }, sel);
  const ler = leitura(ctrl);
  let c = FS.quad, a = 1, x = 2.5, mostrarTg = false, anim = null;
  const dA = deslizante(ctrl, v => `a = <b>${fmt(v, 2)}</b>`, -2, 2, 0.05, a, v => { a = v; desenhar(); });
  const dX = deslizante(ctrl, v => `x = <b>${fmt(v, 4)}</b>`, -2.5, 2.5, 0.0001, x, v => { x = v; desenhar(); });
  const lin = el('div', { class: 'lab-linha' }, ctrl);
  botao(lin, 'Aproximar x de a', () => { clearInterval(anim); anim = setInterval(() => { const h = x - a; if (Math.abs(h) < 1e-3) { clearInterval(anim); return; } dX.set(a + h * 0.6); }, 180); });
  const bTg = botao(lin, 'Mostrar a tangente', () => { mostrarTg = !mostrarTg; bTg.textContent = mostrarTg ? 'Esconder a tangente' : 'Mostrar a tangente'; desenhar(); }, 'lab-sec');
  g.arrastar(v => { clearInterval(anim); dX.set(Math.max(-2.5, Math.min(2.5, v))); });
  sel.addEventListener('change', () => { c = FS[sel.value]; g.set(...c.jan); desenhar(); });
  function desenhar() {
    const { f } = c, o = g.o, h = x - a, fa = f(a);
    g.limpar(); g.eixos(c.xt, c.yt, 'x', 'y'); const k = g.clip();
    k.appendChild(g.curva(f));
    if (mostrarTg) k.appendChild(g.curva(t => fa + c.d(a) * (t - a), o.x0, o.x1, 'lab-tangente', 2));
    if (Math.abs(h) > 1e-9) { const m = (f(x) - fa) / h; k.appendChild(g.curva(t => fa + m * (t - a), o.x0, o.x1, 'lab-secante', 2));
      k.appendChild(g.reta(x, fa, x, f(x), 'lab-guia')); k.appendChild(g.reta(a, fa, x, fa, 'lab-guia')); }
    k.appendChild(g.ponto(x, f(x), 'lab-esq', 4.5)); k.appendChild(g.ponto(a, fa));
    g.texto(a, fa, 'Pₐ', { dx: '-18', dy: '-8' }); g.texto(x, f(x), 'Pₓ', { dx: '7', dy: '-8' });
    const m = Math.abs(h) > 1e-9 ? (f(x) - fa) / h : NaN;
    ler.innerHTML = `x − a = ${fmt(h, 4)}<br>inclinação da secante: (f(x) − f(a))/(x − a) = <b>${fmt(m, 4)}</b><br>f′(a) = <b>${fmt(c.d(a), 4)}</b> · diferença: ${fmt(Math.abs(m - c.d(a)), 4)}`;
    nota.textContent = !isFinite(m) ? 'Com x = a não há secante: a fração vira 0/0. Por isso a derivada é um limite.'
      : Math.abs(h) < 0.01 ? 'Com x muito perto de a, a secante já é quase a tangente.' : 'Quanto mais perto x fica de a, mais a secante se parece com a tangente.';
  }
  g.set(...c.jan); dX.atual(); dA.atual();
}

// ------------------------------------------------------------------ 10. somas de Riemann (Semana 11)
function riemann(raiz) {
  const FS = {
    quad: { nome: 'f(x) = x² em [0, 1]', f: x => x * x, a: 0, b: 1, I: 1 / 3, Itxt: '1/3', jan: [-0.1, 1.1, -0.1, 1.15], xt: [0.5, 1], yt: [0.5, 1] },
    sen: { nome: 'f(x) = sen x em [0, π]', f: Math.sin, a: 0, b: Math.PI, I: 2, Itxt: '2', jan: [-0.2, 3.4, -0.15, 1.2], xt: [1, 2, 3], yt: [0.5, 1] },
    exp: { nome: 'f(x) = eˣ em [0, 1]', f: Math.exp, a: 0, b: 1, I: Math.E - 1, Itxt: 'e − 1', jan: [-0.1, 1.1, -0.2, 3], xt: [0.5, 1], yt: [1, 2] },
    cub: { nome: 'f(x) = x³ − x em [−1, 1,5]', f: x => x ** 3 - x, a: -1, b: 1.5, I: (1.5 ** 4 / 4 - 1.5 ** 2 / 2) - (1 / 4 - 1 / 2), Itxt: '25/64', jan: [-1.2, 1.7, -0.8, 2], xt: [-1, 1], yt: [-0.5, 1] },
  };
  const { svg, ctrl, nota } = moldura(raiz, 'somas de Riemann',
    'Divida [a, b] em n partes iguais e use um retângulo em cada uma, com altura f(xₖ*). Retângulos abaixo do eixo contam com sinal negativo. Aumente n e veja a soma se aproximar da integral.');
  const g = Grafico(svg, { x0: 0, x1: 1, y0: 0, y1: 1 });
  const sel = el('select', { 'aria-label': 'função' }, ctrl);
  for (const [k, c] of Object.entries(FS)) el('option', { value: k, text: c.nome }, sel);
  const pt = el('select', { 'aria-label': 'ponto escolhido em cada subintervalo' }, ctrl);
  for (const [v, t] of [['esq', 'xₖ* na extremidade esquerda'], ['dir', 'xₖ* na extremidade direita'], ['med', 'xₖ* no ponto médio']]) el('option', { value: v, text: t }, pt);
  const ler = leitura(ctrl);
  let c = FS.quad, n = 4;
  const dN = deslizante(ctrl, v => `n = <b>${v}</b> subintervalos`, 1, 100, 1, n, v => { n = v; desenhar(); });
  const lin = el('div', { class: 'lab-linha' }, ctrl);
  botao(lin, 'Dobrar n', () => dN.set(Math.min(100, n * 2)));
  botao(lin, 'n = 1', () => dN.set(1), 'lab-sec');
  sel.addEventListener('change', () => { c = FS[sel.value]; g.set(...c.jan); desenhar(); });
  pt.addEventListener('change', () => desenhar());
  function desenhar() {
    const { f, a, b } = c, dx = (b - a) / n, s = { esq: 0, dir: 1, med: 0.5 }[pt.value];
    g.limpar(); g.eixos(c.xt, c.yt, 'x', 'y'); const k = g.clip();
    let S = 0;
    for (let i = 0; i < n; i++) {
      const x0 = a + i * dx, xs = x0 + s * dx, y = f(xs); S += y * dx;
      el('rect', { x: g.sx(x0), width: Math.max(0.5, g.sx(x0 + dx) - g.sx(x0)), y: g.sy(Math.max(y, 0)), height: Math.abs(g.sy(y) - g.sy(0)), class: y >= 0 ? 'lab-ret' : 'lab-ret neg' }, k);
      if (n <= 30) k.appendChild(g.ponto(xs, y, 'lab-fechado', 2.5));
    }
    k.appendChild(g.curva(f));
    ler.innerHTML = `Δx = (b − a)/n = ${fmt(dx, 4)}<br>soma de Riemann: <b>${fmt(S, 6)}</b><br>integral exata: ${c.Itxt} ≈ ${fmt(c.I, 6)} · erro: ${fmt(Math.abs(S - c.I), 6)}`;
    nota.textContent = n === 1 ? 'Um único retângulo: uma aproximação grosseira.' : n >= 64 ? 'Com muitos retângulos, a soma fica muito perto da integral: é o limite quando n → +∞.' : 'Dobre n algumas vezes e observe o erro diminuir.';
  }
  g.set(...c.jan); dN.atual();
}

// ------------------------------------------------------------------ 11. a função acumulação (Semana 11, TFC)
function acumulacao(raiz) {
  const FS = {
    cos: { nome: 'f(t) = cos t, a partir de a = 0', f: Math.cos, a: 0, x1: 2 * Math.PI, F: x => Math.sin(x), j1: [-1.3, 1.3], j2: [-1.3, 1.3], xt: [1, 2, 3, 4, 5, 6] },
    lin: { nome: 'f(t) = t − 1, a partir de a = 0', f: t => t - 1, a: 0, x1: 3, F: x => x * x / 2 - x, j1: [-1.3, 2.3], j2: [-0.8, 1.8], xt: [1, 2, 3] },
    par: { nome: 'f(t) = 4 − t², a partir de a = 0', f: t => 4 - t * t, a: 0, x1: 3, F: x => 4 * x - x ** 3 / 3, j1: [-5.5, 4.5], j2: [-1, 6], xt: [1, 2, 3] },
  };
  raiz.textContent = '';
  el('div', { class: 'lab-cab', text: 'Laboratório · a área acumulada g(x) = ∫ₐˣ f(t) dt' }, raiz);
  el('p', { class: 'lab-instr', text: 'Mova x. À esquerda, a área entre o gráfico de f e o eixo, de a até x (verde quando f > 0, vermelha quando f < 0, que conta negativamente). À direita, o gráfico de g: a inclinação da sua tangente em x é exatamente f(x).' }, raiz);
  const corpo = el('div', { class: 'lab-corpo duplo' }, raiz);
  const s1 = el('svg', { role: 'img', 'aria-label': 'gráfico de f com a área acumulada' }, corpo);
  const s2 = el('svg', { role: 'img', 'aria-label': 'gráfico da função acumulação g' }, corpo);
  const ctrl = el('div', { class: 'lab-ctrl largo' }, raiz);
  const nota = el('p', { class: 'lab-nota', 'aria-live': 'polite' }, raiz);
  const g1 = Grafico(s1, { x0: 0, x1: 1, y0: 0, y1: 1, W: 300, H: 230 }), g2 = Grafico(s2, { x0: 0, x1: 1, y0: 0, y1: 1, W: 300, H: 230 });
  const sel = el('select', { 'aria-label': 'função' }, ctrl);
  for (const [k, c] of Object.entries(FS)) el('option', { value: k, text: c.nome }, sel);
  const ler = leitura(ctrl);
  let c = FS.cos, x = 1, d;
  const montar = () => { const lo = c.a - 0.15, hi = c.x1 + 0.15; g1.set(lo, hi, ...c.j1); g2.set(lo, hi, ...c.j2);
    if (d) d.r.parentNode.remove();
    d = deslizante(ctrl, v => `x = <b>${fmt(v, 2)}</b>`, c.a, c.x1, 0.01, Math.min(x, c.x1), v => { x = v; desenhar(); }); ctrl.insertBefore(d.r.parentNode, ler); d.atual(); };
  for (const gg of [g1, g2]) gg.arrastar(v => d.set(Math.max(c.a, Math.min(c.x1, Math.round(v * 100) / 100))));
  sel.addEventListener('change', () => { c = FS[sel.value]; montar(); });
  function area(gr, f, u, v, cls, k) {   // região entre o gráfico e o eixo, separada por sinal
    const n = 160; let pts = [];
    const fecha = () => { if (pts.length > 1) { const p0 = pts[0][0], p1 = pts[pts.length - 1][0];
      el('polygon', { points: `${gr.sx(p0)},${gr.sy(0)} ` + pts.map(([a, b]) => `${gr.sx(a)},${gr.sy(b)}`).join(' ') + ` ${gr.sx(p1)},${gr.sy(0)}`, class: cls(pts[Math.floor(pts.length / 2)][1]) }, k); } pts = []; };
    for (let i = 0; i <= n; i++) { const t = u + (v - u) * i / n, y = f(t);
      if (pts.length && Math.sign(y) !== Math.sign(pts[pts.length - 1][1]) && y !== 0) { const t0 = pts[pts.length - 1][0]; pts.push([t0, 0]); fecha(); pts.push([t0, 0]); }
      pts.push([t, y]); }
    fecha();
  }
  function desenhar() {
    const { f, a, F } = c, G = t => F(t) - F(a), gx = G(x), m = f(x);
    g1.limpar(); g1.eixos(c.xt, [], 't', 'y'); const k1 = g1.clip();
    if (x > a) area(g1, f, a, x, y => y >= 0 ? 'lab-area-pos' : 'lab-area-neg', k1);
    k1.appendChild(g1.curva(f)); k1.appendChild(g1.reta(x, 0, x, m, 'lab-guia')); k1.appendChild(g1.ponto(x, m, 'lab-fechado', 3.5));
    g2.limpar(); g2.eixos(c.xt, [], 'x', 'g'); const k2 = g2.clip();
    k2.appendChild(g2.curva(G, a, c.x1, 'lab-curva fina')); k2.appendChild(g2.curva(G, a, x));
    k2.appendChild(g2.curva(t => gx + m * (t - x), x - 0.7, x + 0.7, 'lab-tangente', 2)); k2.appendChild(g2.ponto(x, gx));
    ler.innerHTML = `g(x) = área com sinal = <b>${fmt(gx, 4)}</b> · f(x) = <b>${fmt(m, 4)}</b> = inclinação da tangente a g em x`;
    nota.textContent = Math.abs(m) < 0.05 ? 'f(x) ≈ 0: a área quase não muda e g tem tangente horizontal.'
      : m > 0 ? 'f(x) > 0: avançar x acrescenta área positiva, e g cresce.' : 'f(x) < 0: avançar x acrescenta área negativa, e g decresce.';
  }
  montar();
}

// ------------------------------------------------------------------ prever antes de mexer
// Cada laboratório começa com uma pergunta: o estudante registra o que espera, testa e só então confere.
// "ok" é o índice da alternativa correta.
const PREV = {
  'aproxime:s02-ex2': { q: 'Em x = 1 a fórmula dá 0/0, então f(1) não existe. O que você espera de f(x) quando x se aproxima de 1?',
    op: ['f(x) fica perto de um número', 'f(x) cresce sem limite', 'não dá para dizer nada, porque f(1) não existe'], ok: 0,
    exp: 'O limite olha os valores de f perto de 1, e não em 1. Para x ≠ 1, a fração simplifica para x(x + 2)/(x + 1), que se aproxima de 3/2.' },
  'aproxime:s03-ex3': { q: 'Perto de x = 1, o numerador de f se aproxima de −1 e o denominador 1 − x se aproxima de 0. O que você espera?',
    op: ['f(x) → +∞ pelos dois lados', 'f(x) → −∞ pela esquerda e +∞ pela direita', 'f(x) → +∞ pela esquerda e −∞ pela direita', 'f(x) fica perto de um número'], ok: 1,
    exp: 'Pela esquerda (x < 1), 1 − x é positivo e pequeno: −1 dividido por um positivo pequeno vai a −∞. Pela direita, 1 − x é negativo e o quociente vai a +∞.' },
  confronto: { q: 'Com r pequeno, como r = 0,3, o gráfico de |x|ʳ·sen(1/x) oscila muito perto de 0. O que acontece com o limite em x = 0?',
    op: ['é 0', 'não existe, porque sen(1/x) oscila', 'só é 0 quando r ≥ 1'], ok: 0,
    exp: 'Como |sen(1/x)| ≤ 1, vale −|x|ʳ ≤ f(x) ≤ |x|ʳ, e |x|ʳ → 0 para qualquer r > 0. Pelo Teorema do Confronto, o limite é 0: a oscilação fica espremida.' },
  imposto: { q: 'Qual dedução c elimina o salto do imposto em r = 10 mil?',
    op: ['c = 0,5', 'c = 1', 'c = 1,5', 'nenhuma dedução elimina o salto'], ok: 1,
    exp: 'O limite pela esquerda é 0 e o limite pela direita é 0,1·10 − c = 1 − c. Eles coincidem quando c = 1.' },
  bisseccao: { q: 'A cada clique em "Dividir ao meio", o que acontece com o erro máximo da aproximação?',
    op: ['cai pela metade', 'cai para um décimo', 'diminui 1 unidade'], ok: 0,
    exp: 'O intervalo que contém a raiz fica com a metade do tamanho, e o erro máximo cai junto. São precisos cerca de 3,3 cliques para ganhar uma casa decimal, pois 2³·³ ≈ 10.' },
  tangente: { q: 'Em f(x) = x², quando a passa de valores negativos para positivos, o que acontece com a inclinação da tangente?',
    op: ['é sempre positiva', 'passa de negativa para positiva, valendo 0 em a = 0', 'é a mesma para todo a'], ok: 1,
    exp: 'A inclinação é f′(a) = 2a: negativa para a < 0, nula no vértice e positiva para a > 0.' },
  aviao: { q: 'Se o ponto de disparo x₀ andar para a direita, onde o tiro atinge o eixo Ox?',
    op: ['mais longe', 'mais perto', 'no mesmo lugar'], ok: 0,
    exp: 'A tangente em (x₀, 1 + 1/x₀) atinge o eixo em x = x₀² + 2x₀, que cresce com x₀. O alvo em 8 pede x₀² + 2x₀ = 8, ou seja, x₀ = 2.' },
  barraca: { q: 'Os lados da frente medem 3 m. Qual altura h dá a barraca de maior volume?',
    op: ['a maior possível, perto de 3 m', 'uma altura intermediária, perto de 2,1 m', 'uma altura pequena, perto de 1 m'], ok: 1,
    exp: 'Alta demais, a barraca fica estreita; baixa demais, fica achatada. V′(h) = 0 quando 9 − h² = h², isto é, h = 3/√2 ≈ 2,12 m.' },
  epsilondelta: { q: 'Você encontrou um δ que funciona para um certo ε. Se diminuir ε, o que acontece com o δ?',
    op: ['em geral, precisa diminuir também', 'o mesmo δ sempre continua servindo', 'precisa aumentar'], ok: 0,
    exp: 'Uma faixa mais estreita em torno de L exige x mais perto de a. O δ depende de ε. O limite existe quando, para todo ε > 0, algum δ funciona.' },
  secante: { q: 'Quando x se aproxima de a, o que acontece com a inclinação (f(x) − f(a))/(x − a) da secante?',
    op: ['se aproxima de f′(a)', 'vai a infinito, porque x − a → 0', 'vai a 0, porque f(x) − f(a) → 0'], ok: 0,
    exp: 'Numerador e denominador vão juntos a zero (0/0), e o quociente se aproxima de um número: a inclinação da tangente, f′(a).' },
  riemann: { q: 'Com f(x) = x² e xₖ* na extremidade esquerda, o que acontece com o erro da soma quando n dobra?',
    op: ['cai mais ou menos pela metade', 'cai para cerca de um quarto', 'praticamente não muda'], ok: 0,
    exp: 'Com as extremidades, o erro é proporcional a 1/n: dobrar n corta o erro pela metade. Teste também o ponto médio: lá o erro é proporcional a 1/n² e cai para um quarto.' },
  acumulacao: { q: 'Com f(t) = cos t, onde g(x) = ∫₀ˣ cos t dt atinge o maior valor em [0, 2π]?',
    op: ['em x = 0, onde cos t é máximo', 'em x = π/2, onde cos t deixa de ser positivo', 'em x = 2π, no fim do intervalo'], ok: 1,
    exp: 'Como g′(x) = f(x), g cresce enquanto cos t > 0 (área positiva) e decresce depois de π/2, quando a área passa a ser negativa. O máximo é g(π/2) = 1.' },
};
function prever(raiz, chave) {
  const P = PREV[chave]; if (!P) return;
  const alvo = [...raiz.children].filter(e => e.matches('.lab-corpo, .lab-ctrl'));
  const trava = t => { raiz.classList.toggle('prever', t); for (const e of alvo) t ? e.setAttribute('inert', '') : e.removeAttribute('inert'); };
  const caixa = el('div', { class: 'lab-prever' });
  (raiz.querySelector(':scope > .lab-instr') || raiz.querySelector(':scope > .lab-cab')).after(caixa);
  el('p', { class: 'lab-prever-q', text: 'Antes de mexer: ' + P.q }, caixa);
  const ops = el('div', { class: 'lab-linha', role: 'group', 'aria-label': 'sua previsão' }, caixa);
  const fim = el('div', { class: 'lab-prever-fim', 'aria-live': 'polite' }, caixa);
  let escolha = null;
  const bs = P.op.map((t, i) => botao(ops, t, () => {
    escolha = i; bs.forEach((b, j) => { b.classList.toggle('escolhida', j === i); b.disabled = true; });
    trava(false); fim.textContent = ''; pular.remove();
    el('span', { text: 'Agora teste no laboratório. ' }, fim);
    botao(fim, 'Conferir a previsão', () => {
      fim.textContent = '';
      el('b', { text: escolha === P.ok ? 'Sua previsão estava certa. ' : `Não era bem isso: a resposta é “${P.op[P.ok]}”. ` }, fim);
      fim.append(P.exp);
      bs[P.ok].classList.add('certa');
    }, 'lab-sec');
  }, 'lab-sec'));
  const pular = botao(caixa, 'pular a previsão', () => { trava(false); caixa.remove(); }, 'lab-pular');
  trava(true);
}

const LABS = { aproxime, confronto, imposto, bisseccao, tangente, aviao, barraca, epsilondelta, secante, riemann, acumulacao };
for (const raiz of document.querySelectorAll('.lab[data-lab]')) {
  const fn = LABS[raiz.dataset.lab];
  if (!fn) continue;
  try { const P = raiz.dataset.params ? JSON.parse(raiz.dataset.params) : {};
    fn(raiz, P); raiz.classList.add('pronto'); prever(raiz, PREV[raiz.dataset.lab + ':' + P.f] ? raiz.dataset.lab + ':' + P.f : raiz.dataset.lab); }
  catch (e) { console.error(e); }
}
})();

