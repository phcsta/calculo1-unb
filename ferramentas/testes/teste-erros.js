// Uso: node ferramentas/testes/teste-erros.js assets/js/treino.js
// Confere o catálogo de erros comuns do treino: cada erro cadastrado precisa ser diferente da resposta certa
// e, quando digitado, precisa ser reconhecido; os erros gerais também são testados.
const fs = require('fs');
global.window = {}; global.document = { querySelectorAll: () => [] }; global.localStorage = { getItem: () => null, setItem() {} };
eval(fs.readFileSync(process.argv[2], 'utf8'));
const { DER, LIM, INT, DEF, LH, APL } = window.__geradoresTreino, diag = window.__diagnosticoTreino, C = window.__compilarTreino, PC = window.__paraCalc;
let falhas = 0, testes = 0, degenerados = 0; const erro = (...a) => { falhas++; if (falhas <= 15) console.log('FALHA', ...a); };
const pontos = ([u, v]) => Array.from({ length: 9 }, (_, i) => u + (v - u) * (i + 0.3) / 9);
const mesmaFuncao = (f, g, dom, cte) => { const xs = pontos(dom).filter(x => isFinite(f(x)) && isFinite(g(x))); if (xs.length < 4) return false;
  const d0 = g(xs[0]) - f(xs[0]); return xs.every(x => Math.abs((g(x) - f(x)) - (cte ? d0 : 0)) < 1e-7 * (1 + Math.abs(f(x)))); };
function roda(nome, lista, tipo, N) {
  lista.forEach((ger, k) => { for (let t = 0; t < N; t++) {
    const q = ger();
    if (tipo === 'der') { try { C(PC(q.f)); } catch (e) { erro(nome, k, 'enunciado ilegível', q.f); } }
    for (const e of q.erros || []) {
      testes++;
      if (tipo === 'lim' || tipo === 'def' || tipo === 'val') {
        if (e.v === q.v || Math.abs(e.v - q.v) < 1e-9) { degenerados++; continue; }
        const m = diag(q, () => e.v, tipo); if (!m) erro(nome, k, 'valor errado não reconhecido', e.v, q.v);
      } else {
        const certo = tipo === 'der' ? q.d : q.F, f = tipo === 'der' ? e.f : e.F;
        if (mesmaFuncao(certo, f, e.dom || q.dom, tipo === 'int')) { degenerados++; continue; }
        const m = diag(q, f, tipo); if (!m) erro(nome, k, 'erro não reconhecido', q.f, e.m);
      }
    }
    // a resposta mostrada em "Ver resposta" precisa ser a resposta certa
    if (q.res !== undefined && !/∞/.test(q.res)) { testes++;
      try { const r = C(PC(q.res.replace(/\[/g, '(').replace(/\]/g, ')')));
        if (tipo === 'der') { if (!mesmaFuncao(q.d, r, q.dom)) erro(nome, k, 'resposta mostrada não confere', q.f, q.res); }
        else if (tipo !== 'int' && !(Math.abs(r(0) - q.v) < 1e-9 * (1 + Math.abs(q.v)))) erro(nome, k, 'resposta mostrada não confere', q.res, q.v);
      } catch (e) { erro(nome, k, 'resposta mostrada ilegível', q.res, e.message); } }
    // erros gerais
    if (tipo === 'der') { const f = C(PC(q.f)); if (!mesmaFuncao(q.d, f, q.dom) && !diag(q, f, tipo)) erro(nome, k, 'não reconheceu f sem derivar', q.f); }
    if (tipo === 'int') { testes += 2;
      const f = C(PC(q.f)), h = 1e-4, df = x => (f(x + h) - f(x - h)) / (2 * h);
      if (!diag(q, f, tipo)) erro(nome, k, 'não reconheceu o integrando repetido', q.f);
      if (!mesmaFuncao(q.F, df, q.dom, true) && !diag(q, df, tipo)) erro(nome, k, 'não reconheceu a derivada do integrando', q.f);
      // uma resposta errada qualquer não deve receber explicação específica
      if (diag(q, x => q.F(x) * 1.37 + x * x * 0.11, tipo)) erro(nome, k, 'explicou um erro aleatório', q.f);
    }
  } });
}
for (const [n, l] of Object.entries(DER)) if (n !== 'tudo') roda('DER.' + n, l, 'der', 200);
for (const [n, l] of Object.entries(INT)) if (n !== 'tudo') roda('INT.' + n, l, 'int', 200);
roda('LIM', LIM, 'lim', 300); roda('DEF', DEF, 'def', 300); roda('LH', LH, 'lim', 300);
for (const [n, l] of Object.entries(APL)) roda('APL.' + n, l, 'val', 300);
console.log(`${testes} erros testados, ${degenerados} coincidiram com a resposta certa em casos particulares, ${falhas} falhas`);
