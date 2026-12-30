// Uso: node ferramentas/testes/teste-integrais.js assets/js/treino.js
// Testa os geradores de integrais do treino: enunciado, primitiva, resposta exibida e MathML.
const fs = require('fs');
global.window = {}; global.document = { querySelectorAll: () => [] }; global.localStorage = { getItem: () => null, setItem() {} };
eval(fs.readFileSync(process.argv[2], 'utf8'));
const { INT, DEF } = window.__geradoresTreino, C = window.__compilarTreino, conf = window.__confereInt, FI = window.__formulaIntTreino;
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const calc = t => t.replace(/eˣ/g, 'e^x').replace(/([a-z]+)([⁰-⁹¹²³⁻]+)\(/g, (m, f, e) => `${f}^${[...e].map(c => SUP[c]).join('')}(`)
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, e => '^(' + [...e].map(c => SUP[c]).join('') + ')');
let falhas = 0, n = 0; const erro = (...a) => { falhas++; if (falhas < 15) console.log('FALHA', ...a); };
for (const [nome, lista] of Object.entries(INT)) { if (nome === 'tudo') continue;
  lista.forEach((g, k) => { for (let t = 0; t < 300; t++) { n++;
    const q = g(); let f, r;
    try { f = C(calc(q.f)); } catch (e) { erro(nome, k, 'enunciado', q.f, calc(q.f), e.message); continue; }
    const [u, v] = q.dom;
    for (let i = 0; i < 9; i++) { const x = u + (v - u) * (i + 0.3) / 9, h = 1e-5, d = (q.F(x + h) - q.F(x - h)) / (2 * h);
      if (!(Math.abs(d - f(x)) <= 1e-4 * (1 + Math.abs(d)))) { erro(nome, k, 'F′ ≠ f', q.f, x, d, f(x)); break; } }
    try { r = C(calc(q.res)); } catch (e) { erro(nome, k, 'resposta ilegível', q.res, e.message); continue; }
    if (!conf(q, r)) erro(nome, k, 'resposta exibida não confere', q.f, q.res);
    if (!conf(q, x => q.F(x) + 7)) erro(nome, k, 'F + 7 recusada');
    if (conf(q, x => q.F(x) * 1.01 + x)) erro(nome, k, 'aceitou primitiva errada');
    if (FI(q.f).startsWith('<b>')) erro(nome, k, 'MathML', q.f);
  } }); }
const num = t => C(calc(t.replace(/√(\d+)/g, 'raiz($1)')))(0);
DEF.forEach((g, k) => { for (let t = 0; t < 200; t++) { n++;
  const q = g(), f = C(calc(q.f)), a = num(q.a), b = num(q.b), N = 2000, h = (b - a) / N;
  let S = f(a) + f(b); for (let i = 1; i < N; i++) S += (i % 2 ? 4 : 2) * f(a + i * h);
  const I = S * h / 3;
  if (Math.abs(I - q.v) > 1e-7 * (1 + Math.abs(q.v))) erro('DEF', k, q.f, q.a, q.b, I, q.v);
  if (Math.abs(num(q.res) - q.v) > 1e-9 * (1 + Math.abs(q.v))) erro('DEF', k, 'res', q.res, q.v);
  if (FI(q.f, q.a, q.b).startsWith('<b>')) erro('DEF', k, 'MathML', q.f);
} });
// entradas típicas de estudante
const q0 = { F: x => Math.log(Math.abs(x)), dom: [0.5, 3] };
for (const s of ['ln|x|', 'ln(x)', 'ln|x| + 3', 'ln(abs(x))']) if (!conf(q0, C(s))) erro('entrada', s);
console.log(`${n} exercícios sorteados, ${falhas} falhas`);
