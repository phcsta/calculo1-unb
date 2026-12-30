// Treino com correção automática (limites, derivadas e integrais). Nada é enviado para fora; o placar fica no navegador.
(() => {
'use strict';
// ------------------------------------------------------------------ leitor de expressões do estudante
const FUN = {
  sen: Math.sin, sin: Math.sin, cos: Math.cos, tg: Math.tan, tan: Math.tan,
  sec: x => 1 / Math.cos(x), cossec: x => 1 / Math.sin(x), csc: x => 1 / Math.sin(x),
  cotg: x => 1 / Math.tan(x), cotan: x => 1 / Math.tan(x), cot: x => 1 / Math.tan(x),
  ln: Math.log, exp: Math.exp, raiz: Math.sqrt, sqrt: Math.sqrt,
  arctg: Math.atan, arctan: Math.atan, arcsen: Math.asin, arcsin: Math.asin, arccos: Math.acos, abs: Math.abs,
};
const CONST = { e: Math.E, pi: Math.PI, 'π': Math.PI };
function lexico(s) {
  s = s.toLowerCase().replace(/[·×]/g, '*').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/∞/g, 'inf').replace(/infinity/g, 'inf')
       .replace(/√\s*([a-z]|\d+\.?\d*)/g, 'raiz($1)').replace(/√/g, 'raiz').replace(/\*\*/g, '^').replace(/(\d),(\d)/g, '$1.$2')
       .replace(/\|([^|]+)\|/g, '(abs($1))');   // |x| → abs(x)
  const t = [], re = /\s*(\d+\.?\d*|\.\d+|[a-zπ]+|[-+*/^()])/y;
  let m, i = 0;
  s = s.trim();
  while (i < s.length) {
    re.lastIndex = i; m = re.exec(s);
    if (!m) throw new Error(`não entendi o símbolo “${s[i]}”`);
    const v = m[1];
    if (/^[\d.]/.test(v)) t.push({ k: 'num', v: +v });
    else if (/^[a-zπ]/.test(v)) {        // separa "xsen", "2pix" etc. em nomes conhecidos
      let r = v;
      while (r) {
        const nome = Object.keys(FUN).concat(Object.keys(CONST), ['x', 'inf', 'infinito'])
          .sort((a, b) => b.length - a.length).find(n => r.startsWith(n));
        if (!nome) throw new Error(`não conheço “${r}”. Use x, sen, cos, tg, sec, ln, e, raiz…`);
        t.push({ k: 'id', v: nome }); r = r.slice(nome.length);
      }
    } else t.push({ k: 'op', v });
    i = re.lastIndex;
  }
  return t;
}
function compilar(s) {
  const t = lexico(s); let p = 0;
  const ver = () => t[p], eh = v => t[p] && t[p].k === 'op' && t[p].v === v;
  const comeca = () => t[p] && (t[p].k !== 'op' || t[p].v === '(');
  function expr() { let a = termo();
    while (eh('+') || eh('-')) { const o = t[p++].v, b = termo(), A = a; a = o === '+' ? x => A(x) + b(x) : x => A(x) - b(x); } return a; }
  function termo() { let a = unario();
    for (;;) {
      if (eh('*') || eh('/')) { const o = t[p++].v, b = unario(), A = a; a = o === '*' ? x => A(x) * b(x) : x => A(x) / b(x); }
      else if (comeca()) { const b = potencia(), A = a; a = x => A(x) * b(x); }   // multiplicação implícita: 2x, x sen(x)
      else return a;
    } }
  function unario() { if (eh('-')) { p++; const a = unario(); return x => -a(x); } if (eh('+')) { p++; return unario(); } return potencia(); }
  function potencia() { const a = atomo(); if (eh('^')) { p++; const b = unario(); return x => Math.pow(a(x), b(x)); } return a; }
  function atomo() {
    const k = ver();
    if (!k) throw new Error('a expressão terminou antes da hora');
    if (k.k === 'num') { p++; return () => k.v; }
    if (eh('(')) { p++; const a = expr(); if (!eh(')')) throw new Error('falta fechar um parêntese'); p++; return a; }
    if (k.k === 'id') {
      p++;
      if (k.v === 'x') return x => x;
      if (k.v === 'inf' || k.v === 'infinito') return () => Infinity;
      if (k.v in CONST) return () => CONST[k.v];
      const f = FUN[k.v];
      let pot = null;
      if (eh('^')) { p++; const n = atomo(); pot = n; }          // sen^2(x)
      if (!eh('(')) throw new Error(`coloque o argumento de ${k.v} entre parênteses, por exemplo ${k.v}(x)`);
      p++; const a = expr(); if (!eh(')')) throw new Error('falta fechar um parêntese'); p++;
      return pot ? x => Math.pow(f(a(x)), pot(x)) : x => f(a(x));
    }
    throw new Error(`não esperava “${k.v}” aqui`);
  }
  const r = expr();
  if (p < t.length) throw new Error(`sobrou “${t[p].v}” no fim da expressão`);
  return r;
}

// ------------------------------------------------------------------ utilidades
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a, b) => { let v = 0; while (v === 0) v = ri(a, b); return v; };
const pick = l => l[Math.floor(Math.random() * l.length)];
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
const xn = n => n === 0 ? '1' : n === 1 ? 'x' : 'x' + sup(n);
const coef = (c, resto, primeiro) => {           // "3x²", "− x", "+ 5"
  const s = c < 0 ? (primeiro ? '−' : ' − ') : (primeiro ? '' : ' + ');
  const a = Math.abs(c);
  return s + (resto === '1' ? a : (a === 1 ? '' : a) + resto);
};
const lin = (a, b, v = 'x') => coef(a, v, true) + (b ? coef(b, '1', false) : '');  // ax + b
const par = s => /[ +−]/.test(s.trim()) ? `(${s})` : s;
const fr = (p, q) => { const g = (u, v) => v ? g(v, u % v) : Math.abs(u); const d = g(p, q) * Math.sign(q);
  return { v: p / q, txt: q / d === 1 ? String(p / d).replace('-', '−') : `${String(p / d).replace('-', '−')}/${q / d}` }; };

// ------------------------------------------------------------------ geradores de derivadas
const DER = {
  basicas: [
    () => { const a = nz(-5, 6), n = ri(2, 6), b = nz(-6, 6), m = ri(1, n - 1), c = ri(-9, 9);
      return { f: coef(a, xn(n), true) + coef(b, xn(m), false) + (c ? coef(c, '1', false) : ''),
        d: x => a * n * x ** (n - 1) + b * m * x ** (m - 1), erros: [{ f: x => a * n * x ** n + b * m * x ** m, m: 'O expoente precisa diminuir 1: (xⁿ)′ = n·xⁿ⁻¹, e não n·xⁿ.' }, { f: x => a * x ** (n - 1) + b * x ** (m - 1), m: 'Faltou multiplicar pelo expoente: (xⁿ)′ = n·xⁿ⁻¹.' }, { f: x => a * n * x ** (n - 1) + b * m * x ** (m - 1) + c, m: 'A derivada de uma constante é 0: o termo constante some.' }], dica: 'Derive termo a termo: (xⁿ)′ = n·xⁿ⁻¹ e a derivada da constante é 0.',
        res: coef(a * n, xn(n - 1), true) + coef(b * m, xn(m - 1), false), dom: [-2, 2] }; },
    () => { const a = nz(1, 5), k = pick([2, 3]);
      return { f: `${a === 1 ? '' : a}√x + ${k}/x`, d: x => a / (2 * Math.sqrt(x)) - k / x ** 2, dom: [0.5, 3],
        erros: [{ f: x => a / Math.sqrt(x) - k / x ** 2, m: 'Cuidado com o fator 1/2: (√x)′ = (x^(1/2))′ = 1/(2√x).' }, { f: x => a / (2 * Math.sqrt(x)) + k / x ** 2, m: 'Sinal: (1/x)′ = (x⁻¹)′ = −x⁻² = −1/x².' }], dica: 'Escreva √x = x^(1/2) e 1/x = x⁻¹ e use a regra da potência.', res: `${a}/(2√x) − ${k}/x²` }; },
    () => { const a = nz(-4, 4), b = nz(-4, 4);
      return { f: `${coef(a, 'sen(x)', true)}${coef(b, 'cos(x)', false)}`, d: x => a * Math.cos(x) - b * Math.sin(x), dom: [-2, 2],
        erros: [{ f: x => a * Math.cos(x) + b * Math.sin(x), m: 'Sinal: a derivada de cos x é −sen x.' }], dica: '(sen x)′ = cos x e (cos x)′ = −sen x.', res: `${coef(a, 'cos(x)', true)}${coef(-b, 'sen(x)', false)}` }; },
  ],
  produto: [
    () => { const n = ri(2, 4), g = pick([['sen(x)', Math.sin, Math.cos, 'cos(x)'], ['cos(x)', Math.cos, x => -Math.sin(x), '−sen(x)']]);
      return { f: `${xn(n)}·${g[0]}`, d: x => n * x ** (n - 1) * g[1](x) + x ** n * g[2](x), dom: [-2, 2],
        erros: [{ f: x => n * x ** (n - 1) * g[2](x), m: 'A derivada do produto não é o produto das derivadas: (f·g)′ = f′·g + f·g′.' }], dica: 'Regra do produto: (f·g)′ = f′·g + f·g′.', res: `${n === 1 ? '' : n}${xn(n - 1)}·${g[0]} + ${xn(n)}·${g[3]}` }; },
    () => { const a = nz(-4, 4), b = nz(-5, 5), c = nz(1, 4), e2 = nz(-5, 5);
      return { f: `(${lin(a, b)})(${coef(c, 'x²', true)}${coef(e2, '1', false)})`,
        d: x => a * (c * x * x + e2) + (a * x + b) * 2 * c * x, dom: [-2, 2],
        erros: [{ f: x => a * 2 * c * x, m: 'A derivada do produto não é o produto das derivadas: (f·g)′ = f′·g + f·g′.' }], dica: 'Use a regra do produto (ou expanda e derive).', res: `${a}(${coef(c, 'x²', true)}${coef(e2, '1', false)}) + (${lin(a, b)})·${2 * c}x` }; },
  ],
  quociente: [
    () => { const a = nz(-4, 4), b = nz(-5, 5), c = nz(1, 3), d0 = ri(1, 5);
      return { f: `(${lin(a, b)}) / (${coef(c, 'x²', true)} + ${d0})`,
        d: x => (a * (c * x * x + d0) - (a * x + b) * 2 * c * x) / (c * x * x + d0) ** 2, dom: [-2, 2],
        erros: [{ f: x => (a * (c * x * x + d0) + (a * x + b) * 2 * c * x) / (c * x * x + d0) ** 2, m: 'O numerador leva sinal de menos: (f/g)′ = (f′g − fg′)/g².' }, { f: x => ((a * x + b) * 2 * c * x - a * (c * x * x + d0)) / (c * x * x + d0) ** 2, m: 'A ordem do numerador está trocada: é f′g − fg′ (o sinal inverteu).' }, { f: x => a * (c * x * x + d0) - (a * x + b) * 2 * c * x, m: 'Faltou dividir por g² no final.' }, { f: x => a / (2 * c * x), m: 'A derivada do quociente não é o quociente das derivadas: (f/g)′ = (f′g − fg′)/g².' }], dica: 'Regra do quociente: (f/g)′ = (f′g − fg′)/g².', res: `[${a}(${coef(c, 'x²', true)} + ${d0}) − (${lin(a, b)})·${2 * c}x] / (${coef(c, 'x²', true)} + ${d0})²` }; },
    () => { const g = ['sen(x)', Math.sin, Math.cos], n = ri(1, 3);
      return { f: `${g[0]} / ${xn(n)}`, d: x => (g[2](x) * x ** n - g[1](x) * n * x ** (n - 1)) / x ** (2 * n), dom: [0.5, 2.5],
        erros: [{ f: x => (g[2](x) * x ** n + g[1](x) * n * x ** (n - 1)) / x ** (2 * n), m: 'O numerador leva sinal de menos: (f/g)′ = (f′g − fg′)/g².' }, { f: x => (g[1](x) * n * x ** (n - 1) - g[2](x) * x ** n) / x ** (2 * n), m: 'A ordem do numerador está trocada: é f′g − fg′ (o sinal inverteu).' }, { f: x => g[2](x) * x ** n - g[1](x) * n * x ** (n - 1), m: 'Faltou dividir por g² no final.' }, { f: x => g[2](x) / (n * x ** (n - 1)), m: 'A derivada do quociente não é o quociente das derivadas.' }], dica: 'Regra do quociente: (f/g)′ = (f′g − fg′)/g².', res: `[${g[0] === 'eˣ' ? 'eˣ' : 'cos(x)'}·${xn(n)} − ${g[0]}·${n === 1 ? '' : n}${xn(n - 1)}] / ${xn(2 * n)}` }; },
  ],
  cadeia: [
    () => { const a = nz(-4, 4), b = nz(-5, 5), n = ri(3, 7);
      return { f: `(${lin(a, b)})${sup(n)}`, d: x => n * a * (a * x + b) ** (n - 1), dom: [-1.5, 1.5],
        erros: [{ f: x => n * (a * x + b) ** (n - 1), m: 'Faltou multiplicar pela derivada de dentro: a derivada de ' + lin(a, b) + ' é ' + a + '.' }, { f: x => n * a * (a * x + b) ** n, m: 'O expoente precisa diminuir 1.' }], dica: 'Regra da cadeia: derivada de fora (potência) vezes a derivada de dentro.', res: `${n * a}(${lin(a, b)})${sup(n - 1)}` }; },
    () => { const a = nz(1, 4), b = nz(-5, 5), g = pick([['sen', Math.sin, Math.cos, 'cos'], ['cos', Math.cos, x => -Math.sin(x), '−sen']]);
      return { f: `${g[0]}(${coef(a, 'x²', true)}${coef(b, '1', false)})`, d: x => g[2](a * x * x + b) * 2 * a * x, dom: [-1.5, 1.5],
        erros: [{ f: x => g[2](a * x * x + b), m: 'Faltou multiplicar pela derivada de dentro, ' + 2 * a + 'x.' }, { f: x => g[2](2 * a * x), m: 'Derive a função de fora no ponto de dentro (sem mexer no argumento) e multiplique pela derivada de dentro: (f∘g)′ = f′(g(x))·g′(x), e não f′(g′(x)).' }], dica: 'Derive a função de fora no ponto de dentro e multiplique pela derivada de dentro.', res: `${g[3]}(${coef(a, 'x²', true)}${coef(b, '1', false)})·${2 * a}x` }; },
    () => { const k = nz(-3, 3), a = nz(1, 3);
      return { f: `e^(${coef(k, xn(a === 1 ? 1 : 2), true)})`, d: x => Math.exp(k * x ** (a === 1 ? 1 : 2)) * k * (a === 1 ? 1 : 2 * x), dom: [-1, 1],
        erros: [{ f: x => Math.exp(k * x ** (a === 1 ? 1 : 2)), m: 'Faltou multiplicar pela derivada do expoente: (e^u)′ = e^u·u′.' }], dica: '(e^u)′ = e^u · u′.', res: `${a === 1 ? k : 2 * k + 'x'}·e^(${coef(k, xn(a === 1 ? 1 : 2), true)})` }; },
    () => { const c = ri(1, 9);
      return { f: `ln(x² + ${c})`, d: x => 2 * x / (x * x + c), dom: [-2, 2], erros: [{ f: x => 1 / (x * x + c), m: 'Faltou multiplicar pela derivada de dentro: (ln u)′ = u′/u, com u′ = 2x.' }], dica: '(ln u)′ = u′/u.', res: `2x/(x² + ${c})` }; },
    () => { const a = nz(1, 4), c = ri(1, 9);
      return { f: `√(${coef(a, 'x²', true)} + ${c})`, d: x => a * x / Math.sqrt(a * x * x + c), dom: [-2, 2],
        erros: [{ f: x => 1 / (2 * Math.sqrt(a * x * x + c)), m: 'Faltou multiplicar pela derivada de dentro, ' + 2 * a + 'x.' }], dica: '(√u)′ = u′/(2√u).', res: `${a === 1 ? '' : a}x/√(${coef(a, 'x²', true)} + ${c})` }; },
    () => { const n = ri(2, 4), g = pick([['sen', Math.sin, Math.cos, 'cos'], ['cos', Math.cos, x => -Math.sin(x), '−sen']]);
      return { f: `${g[0]}${sup(n)}(x)`, d: x => n * g[1](x) ** (n - 1) * g[2](x), dom: [-1.5, 1.5],
        erros: [{ f: x => n * g[1](x) ** (n - 1), m: 'Faltou multiplicar pela derivada de dentro, (' + g[0] + ' x)′.' }, { f: x => n * g[2](x) ** (n - 1), m: g[0] + sup(n) + '(x) é (' + g[0] + ' x)' + sup(n) + ': derive a potência e depois multiplique pela derivada de ' + g[0] + ' x.' }], dica: `${g[0]}${sup(n)}(x) = (${g[0]} x)${sup(n)}: potência por fora, ${g[0]} por dentro.`, res: `${n}·${g[0]}${n - 1 === 1 ? '' : sup(n - 1)}(x)·${g[3]}(x)` }; },
  ],
};
// Semana 06: exponencial, logaritmo, tangente, secante, aˣ e arctg
DER.elementares = [
  () => { const a = nz(-4, 4), b = nz(-4, 4);
    return { f: `${coef(a, 'tg(x)', true)}${coef(b, 'sec(x)', false)}`, d: x => a / Math.cos(x) ** 2 + b * Math.sin(x) / Math.cos(x) ** 2, dom: [-1.2, 1.2],
      erros: [{ f: x => a / Math.cos(x) + b * Math.sin(x) / Math.cos(x) ** 2, m: 'A derivada de tg x é sec²x (com o quadrado).' }, { f: x => a / Math.cos(x) ** 2 + b * Math.sin(x), m: 'A derivada de sec x é sec x·tg x.' }],
      dica: '(tg x)′ = sec²x e (sec x)′ = sec x·tg x.', res: `${coef(a, 'sec²(x)', true)}${coef(b, 'sec(x)·tg(x)', false)}` }; },
  () => { const n = ri(1, 4);
    return { f: `${xn(n)}·eˣ`, d: x => n * x ** (n - 1) * Math.exp(x) + x ** n * Math.exp(x), dom: [-2, 2],
      erros: [{ f: x => n * x ** (n - 1) * Math.exp(x), m: 'A derivada do produto não é o produto das derivadas: (f·g)′ = f′·g + f·g′.' }],
      dica: '(eˣ)′ = eˣ; use a regra do produto.', res: `${n === 1 ? '' : n}${xn(n - 1)}·eˣ + ${xn(n)}·eˣ` }; },
  () => { const n = ri(1, 3);
    return { f: `eˣ / ${xn(n)}`, d: x => (Math.exp(x) * x ** n - Math.exp(x) * n * x ** (n - 1)) / x ** (2 * n), dom: [0.5, 2.5],
      erros: [{ f: x => (Math.exp(x) * x ** n + Math.exp(x) * n * x ** (n - 1)) / x ** (2 * n), m: 'O numerador leva sinal de menos: (f/g)′ = (f′g − fg′)/g².' }, { f: x => Math.exp(x) / (n * x ** (n - 1)), m: 'A derivada do quociente não é o quociente das derivadas.' }],
      dica: '(eˣ)′ = eˣ; use a regra do quociente.', res: `[eˣ·${xn(n)} − eˣ·${n === 1 ? '' : n}${xn(n - 1)}] / ${xn(2 * n)}` }; },
  () => { const a = nz(-5, 5), k = pick([2, 3, 5]);
    return { f: `${coef(a, 'ln(x)', true)} + ${k}ˣ`, d: x => a / x + k ** x * Math.log(k), dom: [0.5, 2.5],
      erros: [{ f: x => a / x + x * k ** (x - 1), m: `A regra da potência não vale para ${k}ˣ (a variável está no expoente): (aˣ)′ = aˣ·ln a.` }, { f: x => a / x + k ** x, m: `Faltou o fator ln ${k}: (aˣ)′ = aˣ·ln a; só para a base e esse fator é 1.` }],
      dica: '(ln x)′ = 1/x e (aˣ)′ = aˣ·ln a.', res: `${a}/x + ${k}ˣ·ln(${k})` }; },
  () => { const a = nz(-4, 4), b = nz(-3, 3);
    return { f: `${coef(a, 'arctg(x)', true)}${coef(b, 'x²', false)}`, d: x => a / (1 + x * x) + 2 * b * x, dom: [-2, 2],
      erros: [{ f: x => a / (1 - x * x) + 2 * b * x, m: 'A derivada de arctg x é 1/(1 + x²), com sinal de mais.' }],
      dica: '(arctg x)′ = 1/(1 + x²).', res: `${a}/(1 + x²) ${2 * b < 0 ? '−' : '+'} ${Math.abs(2 * b)}x` }; },
];
DER.tudo = [...DER.basicas, ...DER.produto, ...DER.quociente, ...DER.elementares, ...DER.cadeia];

// ------------------------------------------------------------------ geradores de limites (resposta: número, +∞ ou −∞)
const LIM = [
  () => { const a = nz(-4, 4); let b = nz(-5, 5), c = nz(-5, 5); while (b === a || c === a || b === c) { b = nz(-5, 5); c = nz(-5, 5); }
    // (x − a)(x − b) / ((x − a)(x − c)) → (a − b)/(a − c)
    const r = fr(a - b, a - c);
    return { enun: `lim<sub>x→${String(a).replace('-', '−')}</sub> (${fixTerms(a, b)}) / (${fixTerms(a, c)})`, v: r.v, res: r.txt,
      erros: [{ v: (a - c) / (a - b), m: 'Você inverteu a fração: confira qual fator sobra no numerador e qual no denominador.' }], dica: `Numerador e denominador se anulam em x = ${String(a).replace('-', '−')}: fatore e cancele o fator (x ${a < 0 ? '+' : '−'} ${Math.abs(a)}).` }; },
  () => { const p = nz(-6, 6), q = nz(1, 5), g = ri(2, 3), b = ri(-5, 5), c = nz(-5, 5);
    const r = fr(p, q);
    return { enun: `lim<sub>x→+∞</sub> (${coef(p, xn(g), true)}${b ? coef(b, 'x', false) : ''} + 1) / (${coef(q, xn(g), true)}${coef(c, '1', false)})`,
      v: r.v, res: r.txt, erros: [{ v: Infinity, m: 'Os graus do numerador e do denominador são iguais: o limite é a razão entre os coeficientes dos termos de maior grau.' }, { v: -Infinity, m: 'Os graus do numerador e do denominador são iguais: o limite é a razão entre os coeficientes dos termos de maior grau.' }, { v: 0, m: 'Os graus são iguais, então o limite não é 0: é a razão entre os coeficientes dos termos de maior grau.' }], dica: 'Divida numerador e denominador pela maior potência de x.' }; },
  () => { const p = nz(-6, 6), q = nz(1, 5), g = ri(1, 2);
    return { enun: `lim<sub>x→+∞</sub> (${coef(p, xn(g), true)} + 3) / (${coef(q, xn(g + 1), true)} − x)`, v: 0, res: '0',
      erros: [{ v: p / q, m: 'O grau do denominador é maior que o do numerador: o limite é 0.' }, { v: Infinity, m: 'O grau do denominador é maior: a fração vai a 0, não a infinito.' }, { v: -Infinity, m: 'O grau do denominador é maior: a fração vai a 0, não a infinito.' }], dica: 'O grau do denominador é maior: divida tudo pela maior potência de x.' }; },
  () => { const k = nz(-5, 5), m = nz(1, 5); const r = fr(k, m);
    return { enun: `lim<sub>x→0</sub> sen(${coef(k, 'x', true)}) / (${coef(m, 'x', true)})`, v: r.v, res: r.txt,
      erros: [{ v: 1, m: 'lim sen(u)/u = 1 só quando o denominador é o mesmo u. Escreva sen(' + coef(k, 'x', true) + ')/(' + coef(m, 'x', true) + ') = [sen(' + coef(k, 'x', true) + ')/(' + coef(k, 'x', true) + ')]·' + k + '/' + m + '.' }, { v: m / k, m: 'Você inverteu a fração: o fator que sobra é ' + k + '/' + m + '.' }, { v: 0, m: 'Substituir x = 0 dá 0/0, que é uma indeterminação, e não 0.' }], dica: 'Use lim sen(u)/u = 1 com u = ' + coef(k, 'x', true) + '.' }; },
  () => { const a = nz(-4, 4), c = nz(-6, 6), lado = pick(['+', '-']);
    const s = Math.sign(c) * (lado === '+' ? 1 : -1);
    return { enun: `lim<sub>x→${String(a).replace('-', '−')}${lado === '+' ? '⁺' : '⁻'}</sub> ${String(c).replace('-', '−')} / (x ${a < 0 ? '+' : '−'} ${Math.abs(a)})`,
      v: s * Infinity, res: s > 0 ? '+∞' : '−∞', erros: [{ v: -s * Infinity, m: 'O sinal está trocado: veja o sinal do numerador e o do denominador quando x se aproxima pelo lado indicado.' }, { v: 0, m: 'O denominador vai a 0 e o numerador não: o quociente fica ilimitado.' }], dica: 'O denominador vai a zero: descubra o sinal dele quando x se aproxima pelo lado indicado.' }; },
  () => { const a = ri(1, 9) ** 2, r = Math.sqrt(a);
    const v = fr(1, 2 * r);
    return { enun: `lim<sub>x→${a}</sub> (√x − ${r}) / (x − ${a})`, v: v.v, res: v.txt,
      erros: [{ v: 0, m: 'Substituir x = ' + a + ' dá 0/0, que é uma indeterminação, e não 0.' }, { v: 2 * r, m: 'Você inverteu a fração: depois de racionalizar sobra 1/(√x + ' + r + ').' }, { v: 1 / r, m: 'Quase: depois de racionalizar sobra 1/(√x + ' + r + '); com x = ' + a + ', o denominador é ' + 2 * r + '.' }], dica: 'Multiplique numerador e denominador por √x + ' + r + '.' }; },
];
// Regra de L'Hôpital (Semana 10)
const LH = [
  () => { const k = nz(-5, 5), m = nz(1, 5), r = fr(k, m);
    return { enun: `lim<sub>x→0</sub> (e^(${coef(k, 'x', true)}) − 1) / (${coef(m, 'x', true)})`, v: r.v, res: r.txt,
      erros: [{ v: m / k, m: 'Você inverteu a fração: derivando em cima e embaixo, sobra ' + k + 'e^(' + k + 'x)/' + m + '.' }, { v: 1 / m, m: 'Faltou a regra da cadeia: a derivada de e^(' + k + 'x) é ' + k + 'e^(' + k + 'x).' }],
      dica: 'É do tipo 0/0: derive o numerador e o denominador separadamente (não é a regra do quociente).' }; },
  () => { const k = ri(1, 4), r = fr(k * k, 2);
    return { enun: `lim<sub>x→0</sub> (1 − cos(${k === 1 ? '' : k}x)) / x²`, v: r.v, res: r.txt,
      erros: [{ v: k * k, m: 'Faltou o fator 1/2: a derivada de x² é 2x, e na segunda aplicação aparece 2.' }, { v: 0, m: 'Depois de uma aplicação ainda sobra 0/0: aplique a regra de novo.' }],
      dica: 'É do tipo 0/0. Talvez seja preciso aplicar a regra duas vezes.' }; },
  () => { const k = nz(-5, 5), m = nz(1, 5), r = fr(k, m);
    return { enun: `lim<sub>x→0</sub> ln(1 ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}x) / (${coef(m, 'x', true)})`, v: r.v, res: r.txt,
      erros: [{ v: m / k, m: 'Você inverteu a fração.' }, { v: 1 / m, m: 'Faltou a regra da cadeia: a derivada de ln(1 + kx) é k/(1 + kx).' }],
      dica: 'É do tipo 0/0: derive o numerador e o denominador.' }; },
  () => { const n = ri(1, 3);
    return { enun: `lim<sub>x→+∞</sub> ${xn(n)} / e^x`, v: 0, res: '0',
      erros: [{ v: Infinity, m: 'A exponencial cresce mais depressa que qualquer potência: aplique a regra ' + n + ' vez' + (n > 1 ? 'es' : '') + ' e o numerador vira constante.' }, { v: 1, m: '∞/∞ não vale 1: aplique a regra de L\'Hôpital.' }],
      dica: 'É do tipo ∞/∞: derive em cima e embaixo até o numerador ficar constante.' }; },
  () => { const k = ri(1, 3), r = fr(-(k ** 3), 6);
    return { enun: `lim<sub>x→0</sub> (sen(${k === 1 ? '' : k}x) − ${k === 1 ? '' : k}x) / x³`, v: r.v, res: r.txt,
      erros: [{ v: 0, m: 'Ainda é 0/0 depois da primeira (e da segunda) aplicação: continue até o denominador deixar de se anular.' }, { v: -(k ** 3), m: 'Faltou dividir por 6 = (x³)‴.' }],
      dica: 'É do tipo 0/0; serão necessárias três aplicações.' }; },
];
// Derivação implícita e taxas relacionadas (Semana 07); extremos (08); TVM (09); concavidade (10).
// Resposta numérica: q.txt é o enunciado em HTML.
const TRIPLAS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13]];
const num = n => String(n).replace('-', '−');
const APL = {
  implicita: [
    () => { const [a, b, r] = pick(TRIPLAS), p = a * pick([1, -1]), q = b * pick([1, -1]), v = fr(-p, q);
      return { txt: `Encontre dy/dx no ponto (${num(p)}, ${num(q)}) da curva ` + formula(`x² + y² = ${r * r}`), v: v.v, res: v.txt,
        erros: [{ v: -q / p, m: 'Você inverteu a fração: derivando, 2x + 2y·y′ = 0, logo y′ = −x/y.' }],
        dica: 'Derive os dois lados em relação a x, lembrando que (y²)′ = 2y·y′, e isole y′.' }; },
    () => { let p, q; do { p = nz(-3, 3); q = nz(-3, 3); } while (p + 2 * q === 0 || 2 * p + q === 0);
      const c = p * p + p * q + q * q, v = fr(-(2 * p + q), p + 2 * q);
      return { txt: `Encontre dy/dx no ponto (${num(p)}, ${num(q)}) da curva ` + formula(`x² + xy + y² = ${c}`), v: v.v, res: v.txt,
        erros: [{ v: -2 * p / (1 + 2 * q), m: 'A derivada de xy pede a regra do produto: (xy)′ = y + x·y′.' }],
        dica: 'Derive termo a termo: (xy)′ = y + x·y′ e (y²)′ = 2y·y′. Depois substitua o ponto e isole y′.' }; },
    () => { const p = nz(-2, 2), q = nz(1, 3), c = p ** 3 + q ** 3, v = fr(-(p * p), q * q);
      return { txt: `Encontre dy/dx no ponto (${num(p)}, ${q}) da curva ` + formula(`x³ + y³ = ${c}`), v: v.v, res: v.txt,
        erros: q !== Math.abs(p) ? [{ v: -(q * q) / (p * p), m: 'Você inverteu a fração: 3x² + 3y²·y′ = 0, logo y′ = −x²/y².' }] : [],
        dica: '(y³)′ = 3y²·y′; isole y′.' }; },
  ],
  taxas: [
    () => { const R = ri(1, 5), k = ri(2, 4);
      return { txt: `O raio de uma esfera cresce a ${k} cm/s. A que taxa, em cm³/s, cresce o volume quando o raio mede ${R} cm? (Use pi para π.)`,
        v: 4 * Math.PI * R * R * k, res: `${4 * R * R * k}π`, erros: [{ v: 4 * Math.PI * R * R, m: 'Faltou multiplicar por dr/dt = ' + k + ': dV/dt = 4πr²·dr/dt.' }],
        dica: 'V = (4/3)πr³; derive em relação a t: dV/dt = 4πr²·dr/dt.' }; },
    () => { const R = ri(2, 10), k = ri(2, 5);
      return { txt: `Uma mancha circular se espalha e seu raio cresce a ${k} m/min. A que taxa, em m²/min, cresce a área quando o raio mede ${R} m? (Use pi para π.)`,
        v: 2 * Math.PI * R * k, res: `${2 * R * k}π`, erros: [{ v: 2 * Math.PI * R, m: 'Faltou multiplicar por dr/dt = ' + k + ': dA/dt = 2πr·dr/dt.' }, { v: Math.PI * R * R * k, m: 'Derive A = πr² antes de substituir o raio: dA/dt = 2πr·dr/dt.' }],
        dica: 'A = πr²; derive em relação a t: dA/dt = 2πr·dr/dt.' }; },
    () => { const [x, y, L] = pick(TRIPLAS), k = ri(1, 3), v = fr(-x * k, y);
      return { txt: `Uma escada de ${L} m está apoiada numa parede. A base se afasta da parede a ${k} m/s. Qual é a taxa de variação da altura do topo (dy/dt, em m/s) quando a base está a ${x} m da parede?`,
        v: v.v, res: v.txt, erros: [{ v: -y * k / x, m: 'Você inverteu x e y: de x² + y² = ' + L * L + ' vem 2x·dx/dt + 2y·dy/dt = 0, logo dy/dt = −(x/y)·dx/dt.' }],
        dica: `x² + y² = ${L * L}. Derive em relação a t, ache y quando x = ${x} e isole dy/dt (o topo desce: o sinal é negativo).` }; },
  ],
  extremos: [
    () => { const p = ri(1, 2), a = ri(-4, -1), b = ri(1, 4), c = ri(-5, 5), qual = pick(['máximo', 'mínimo']);
      const f = x => x ** 3 - 3 * p * p * x + c, crit = [-p, p].filter(x => x > a && x < b);
      const pega = l => qual === 'máximo' ? Math.max(...l.map(f)) : Math.min(...l.map(f));
      const v = pega([a, b, ...crit]), soExt = pega([a, b]), soCrit = crit.length ? pega(crit) : v;
      return { txt: `Qual é o valor ${qual} absoluto de ` + formula(`f(x) = x³${coef(-3 * p * p, 'x', false)}${c ? coef(c, '1', false) : ''}`) + ` no intervalo [${num(a)}, ${b}]?`,
        v, res: num(v), erros: [{ v: soExt, m: 'Faltou comparar com os valores nos pontos críticos (onde f′(x) = 0).' }, { v: soCrit, m: 'Faltou comparar com os valores nas extremidades do intervalo.' }],
        dica: 'Ache os pontos críticos dentro do intervalo (f′(x) = 0) e compare f neles e nas extremidades.' }; },
  ],
  tvm: [
    () => { const a = ri(-3, 2), d = a + ri(1, 4), b = nz(-4, 4), v = fr(a + d, 2);
      return { txt: `Encontre o número c do Teorema do Valor Médio para ` + formula(`f(x) = x²${coef(b, 'x', false)}`) + ` no intervalo [${num(a)}, ${num(d)}].`, v: v.v, res: v.txt,
        dica: 'Resolva f′(c) = [f(b) − f(a)]/(b − a).' }; },
    () => { const [a, d, c] = pick([[1, 4, 2], [1, 9, 3], [2, 8, 4], [4, 9, 6], [1, 16, 4], [3, 12, 6]]);
      return { txt: `Encontre o número c do Teorema do Valor Médio para ` + formula('f(x) = 1/x') + ` no intervalo [${a}, ${d}].`, v: c, res: String(c),
        erros: [{ v: (a + d) / 2, m: 'O ponto médio do intervalo só funciona para parábolas. Resolva −1/c² = [f(b) − f(a)]/(b − a).' }],
        dica: 'Resolva f′(c) = [f(b) − f(a)]/(b − a), com f′(x) = −1/x².' }; },
    () => { const d = ri(1, 4);
      return { txt: `Encontre o número c do Teorema do Valor Médio para ` + formula('f(x) = x³') + ` no intervalo [0, ${d}].`, v: d / Math.sqrt(3), res: `${d}/√3`,
        erros: [{ v: d / 2, m: 'O ponto médio do intervalo só funciona para parábolas. Resolva 3c² = [f(b) − f(a)]/(b − a).' }, { v: -d / Math.sqrt(3), m: 'O número c precisa estar dentro do intervalo (0, ' + d + ').' }],
        dica: 'Resolva 3c² = (' + d + '³ − 0)/(' + d + ' − 0) e escolha a raiz no intervalo. Escreva, por exemplo, 2/raiz(3).' }; },
  ],
  inflexao: [
    () => { const a = nz(-2, 2), b = nz(-6, 6), c = ri(-5, 5), d0 = ri(-5, 5), v = fr(-b, 3 * a);
      return { txt: 'Qual é a abscissa do ponto de inflexão de ' + formula(`f(x) = ${coef(a, 'x³', true)}${coef(b, 'x²', false)}${c ? coef(c, 'x', false) : ''}${d0 ? coef(d0, '1', false) : ''}`) + '?',
        v: v.v, res: v.txt, erros: [{ v: -b / (2 * a), m: 'Use a segunda derivada: f″(x) = ' + 6 * a + 'x ' + (2 * b < 0 ? '−' : '+') + ' ' + Math.abs(2 * b) + ' = 0.' }],
        dica: 'O ponto de inflexão está onde f″ muda de sinal; para uma cúbica, onde f″(x) = 0.' }; },
  ],
};
function fixTerms(a, b) {   // (x − a)(x − b) expandido
  const s = -(a + b), p = a * b;
  return 'x²' + (s ? coef(s, 'x', false) : '') + (p ? coef(p, '1', false) : '');
}

// ------------------------------------------------------------------ geradores de integrais
// Indefinidas: F é uma primitiva de f; a resposta do estudante é aceita se diferir de F por uma constante.
const INT = {
  imediatas: [
    () => { const a = nz(-4, 5), n = ri(1, 5), b = nz(-6, 6), c = ri(-9, 9);
      return { f: coef(a * (n + 1), xn(n), true) + coef(2 * b, 'x', false) + (c ? coef(c, '1', false) : ''),
        F: x => a * x ** (n + 1) + b * x * x + c * x, dom: [-2, 2], erros: [{ F: x => a * (n + 1) * x ** (n + 1) + 2 * b * x * x + c * x, m: 'Faltou dividir pelo novo expoente: ∫ xⁿ dx = xⁿ⁺¹/(n + 1).' }], dica: '∫ xⁿ dx = xⁿ⁺¹/(n + 1) + C, termo a termo.',
        res: coef(a, xn(n + 1), true) + coef(b, 'x²', false) + (c ? coef(c, 'x', false) : '') }; },
    () => { const a = nz(-5, 5), b = nz(-4, 4);
      return { f: `${a}/x${coef(b, 'eˣ', false)}`, F: x => a * Math.log(Math.abs(x)) + b * Math.exp(x), dom: [0.4, 3],
        dica: '∫ 1/x dx = ln|x| + C e ∫ eˣ dx = eˣ + C.', res: `${coef(a, 'ln|x|', true)}${coef(b, 'eˣ', false)}` }; },
    () => { const a = nz(-4, 4), b = nz(-4, 4);
      return { f: `${coef(a, 'cos(x)', true)}${coef(b, 'sen(x)', false)}`, F: x => a * Math.sin(x) - b * Math.cos(x), dom: [-2, 2],
        erros: [{ F: x => a * Math.sin(x) + b * Math.cos(x), m: 'Sinal: ∫ sen x dx = −cos x, porque (cos x)′ = −sen x.' }], dica: '∫ cos x dx = sen x + C e ∫ sen x dx = −cos x + C.', res: `${coef(a, 'sen(x)', true)}${coef(-b, 'cos(x)', false)}` }; },
    () => { const a = nz(1, 5), k = ri(1, 4);
      return { f: `${3 * a}√x + ${k}/x²`, F: x => 2 * a * x ** 1.5 - k / x, dom: [0.4, 3],
        erros: [{ F: x => 2 * a * x ** 1.5 + k / x, m: 'Sinal: ∫ x⁻² dx = x⁻¹/(−1) = −1/x.' }], dica: 'Escreva √x = x^(1/2) e 1/x² = x⁻² e use a regra da potência.', res: `${2 * a}x√x − ${k}/x` }; },
    () => { const a = nz(-4, 4), b = nz(-4, 4);
      return { f: `${a}/(1 + x²)${coef(b, 'sec²(x)', false)}`, F: x => a * Math.atan(x) + b * Math.tan(x), dom: [-1.2, 1.2],
        erros: [{ F: x => a * Math.log(1 + x * x) + b * Math.tan(x), m: '1/(1 + x²) não é da forma u′/u (o numerador teria de ser 2x). A primitiva é arctg x.' }], dica: '∫ 1/(1 + x²) dx = arctg x + C e ∫ sec² x dx = tg x + C.', res: `${coef(a, 'arctg(x)', true)}${coef(b, 'tg(x)', false)}` }; },
  ],
  substituicao: [
    () => { const a = nz(1, 4), b = nz(-5, 5), n = ri(2, 5);
      return { f: `${2 * a * (n + 1)}x(${coef(a, 'x²', true)}${coef(b, '1', false)})${sup(n)}`, F: x => (a * x * x + b) ** (n + 1), dom: [-1.5, 1.5],
        erros: [{ F: x => 2 * a * x * (a * x * x + b) ** (n + 1), m: 'O fator x não fica de fora: com u = ' + coef(a, 'x²', true) + coef(b, '1', false) + ', o produto ' + 2 * a + 'x dx inteiro vira du.' }, { F: x => (a * x * x + b) ** (n + 1) * 2 * a, m: 'Confira a constante: com u = ' + coef(a, 'x²', true) + coef(b, '1', false) + ', du = ' + 2 * a + 'x dx já absorve o ' + 2 * a + 'x.' }], dica: `Faça u = ${coef(a, 'x²', true)}${coef(b, '1', false)}; então du = ${2 * a}x dx.`, res: `(${coef(a, 'x²', true)}${coef(b, '1', false)})${sup(n + 1)}` }; },
    () => { const k = nz(-3, 3);
      return { f: `${2 * k}x·e^(${coef(k, 'x²', true)})`, F: x => Math.exp(k * x * x), dom: [-1, 1],
        erros: [{ F: x => Math.exp(k * x * x) / (2 * k * x), m: 'Não se divide pela derivada de dentro quando ela depende de x: o ' + 2 * k + 'x dx vira du na substituição.' }], dica: `Faça u = ${coef(k, 'x²', true)}; então du = ${2 * k}x dx.`, res: `e^(${coef(k, 'x²', true)})` }; },
    () => { const k = nz(2, 5), b = ri(-4, 4), g = pick([['cos', 'sen', x => Math.sin(x), 1], ['sen', '−cos', x => Math.cos(x), -1]]);
      return { f: `${g[0]}(${lin(k, b)})`, F: x => g[3] * g[2](k * x + b) / k, dom: [-2, 2],
        erros: [{ F: x => g[3] * g[2](k * x + b), m: 'Faltou dividir por ' + k + ': como du = ' + k + ' dx, temos dx = du/' + k + '.' }, { F: x => g[3] * k * g[2](k * x + b), m: 'Você multiplicou por ' + k + ', mas deve dividir: dx = du/' + k + '.' }], dica: `Faça u = ${lin(k, b)}; então du = ${k} dx.`, res: `${g[1]}(${lin(k, b)})/${k}` }; },
    () => { const a = nz(1, 5), c = ri(1, 9);
      return { f: `${2 * a}x / (${coef(a, 'x²', true)} + ${c})`, F: x => Math.log(a * x * x + c), dom: [-2, 2],
        dica: 'O numerador é a derivada do denominador: faça u igual ao denominador.', res: `ln(${coef(a, 'x²', true)} + ${c})` }; },
    () => { const n = ri(2, 5), g = pick([['sen', 'cos', Math.sin], ['cos', 'sen', Math.cos]]), s = g[0] === 'sen' ? 1 : -1;
      return { f: `${g[0]}${sup(n)}(x)·${g[1]}(x)`, F: x => s * g[2](x) ** (n + 1) / (n + 1), dom: [-1.5, 1.5],
        erros: [{ F: x => s * g[2](x) ** (n + 1), m: 'Faltou dividir por ' + (n + 1) + ': ∫ uⁿ du = uⁿ⁺¹/(n + 1).' }], dica: `Faça u = ${g[0]}(x); então du = ${s > 0 ? '' : '−'}${g[1]}(x) dx.`, res: `${s > 0 ? '' : '−'}${g[0]}${sup(n + 1)}(x)/${n + 1}` }; },
    () => { const n = ri(1, 3);
      return { f: `ln${n === 1 ? '' : sup(n)}(x) / x`, F: x => Math.log(x) ** (n + 1) / (n + 1), dom: [0.5, 4],
        erros: [{ F: x => Math.log(x) ** (n + 1), m: 'Faltou dividir por ' + (n + 1) + ': ∫ uⁿ du = uⁿ⁺¹/(n + 1).' }], dica: 'Faça u = ln x; então du = dx/x.', res: `ln${sup(n + 1)}(x)/${n + 1}` }; },
  ],
  partes: [
    () => { const k = nz(-3, 3);
      return { f: `x·e^(${coef(k, 'x', true)})`, F: x => Math.exp(k * x) * (x / k - 1 / (k * k)), dom: [-1, 1],
        erros: [{ F: x => Math.exp(k * x) * (x / k + 1 / (k * k)), m: 'Sinal no segundo termo: ∫ u dv = uv − ∫ v du.' }, { F: x => x * Math.exp(k * x) / k, m: 'Faltou subtrair ∫ v du: ∫ u dv = uv − ∫ v du.' }, { F: x => x * x / 2 * Math.exp(k * x) / k, m: 'Não dá para integrar cada fator separadamente: use partes.' }], dica: `Partes com u = x e dv = e^(${coef(k, 'x', true)}) dx.`,
        res: k > 0 ? `e^(${coef(k, 'x', true)})·(x/${k} − 1/${k * k})` : `−e^(${coef(k, 'x', true)})·(x/${-k} + 1/${k * k})` }; },
    () => { const k = ri(1, 4), g = pick(['sen', 'cos']);
      const F = g === 'sen' ? x => -x * Math.cos(k * x) / k + Math.sin(k * x) / (k * k) : x => x * Math.sin(k * x) / k + Math.cos(k * x) / (k * k);
      const kx = k === 1 ? 'x' : k + 'x', d1 = k === 1 ? '' : '/' + k, d2 = k === 1 ? '' : '/' + k * k;
      return { f: `x·${g}(${kx})`, F, dom: [-2, 2], erros: g === 'sen' ? [{ F: x => -x * Math.cos(k * x) / k, m: 'Faltou subtrair ∫ v du: ∫ u dv = uv − ∫ v du.' }, { F: x => -x * Math.cos(k * x) / k - Math.sin(k * x) / (k * k), m: 'Sinal no segundo termo: ∫ u dv = uv − ∫ v du, e aqui v = −cos(' + kx + ')' + d1 + '.' }] : [{ F: x => x * Math.sin(k * x) / k, m: 'Faltou subtrair ∫ v du: ∫ u dv = uv − ∫ v du.' }, { F: x => x * Math.sin(k * x) / k - Math.cos(k * x) / (k * k), m: 'Sinal no segundo termo: ∫ sen(' + kx + ') dx = −cos(' + kx + ')' + d1 + '.' }], dica: `Partes com u = x e dv = ${g}(${kx}) dx.`,
        res: g === 'sen' ? `−x·cos(${kx})${d1} + sen(${kx})${d2}` : `x·sen(${kx})${d1} + cos(${kx})${d2}` }; },
    () => { const n = ri(0, 3);
      return n === 0 ? { f: 'ln(x)', F: x => x * Math.log(x) - x, dom: [0.5, 4], erros: [{ F: x => x * Math.log(x), m: 'Faltou subtrair ∫ v du = ∫ x·(1/x) dx = x.' }], dica: 'Partes com u = ln x e dv = dx.', res: 'x·ln(x) − x' }
        : { f: `${xn(n)}·ln(x)`, F: x => x ** (n + 1) * Math.log(x) / (n + 1) - x ** (n + 1) / (n + 1) ** 2, dom: [0.5, 3],
          erros: [{ F: x => x ** (n + 1) * Math.log(x) / (n + 1), m: 'Faltou subtrair ∫ v du = ∫ ' + xn(n + 1) + '/' + (n + 1) + '·(1/x) dx.' }], dica: `Partes com u = ln x e dv = ${xn(n)} dx.`, res: `${xn(n + 1)}·ln(x)/${n + 1} − ${xn(n + 1)}/${(n + 1) ** 2}` }; },
    () => ({ f: 'x²·eˣ', F: x => Math.exp(x) * (x * x - 2 * x + 2), dom: [-1.5, 1.5],
        erros: [{ F: x => Math.exp(x) * (x * x + 2 * x + 2), m: 'Sinal: cada aplicação de partes traz um sinal de menos (uv − ∫ v du).' }, { F: x => Math.exp(x) * (x * x - 2 * x), m: 'Falta a segunda aplicação de partes: ∫ 2x·eˣ dx ainda precisa ser feita.' }, { F: x => Math.exp(x) * x * x, m: 'Faltou subtrair ∫ v du: use partes (duas vezes).' }], dica: 'Use partes duas vezes, sempre com u = potência de x.', res: 'eˣ(x² − 2x + 2)' }),
  ],
  fracoes: [
    () => { const a = nz(-4, 4); let b = nz(-4, 4); while (b === a) b = nz(-4, 4);
      const m = Math.max(a, b) + 0.5, d = a - b;
      return { f: `${d} / ((${fx(a)})(${fx(b)}))`, F: x => Math.log(Math.abs(x - a)) - Math.log(Math.abs(x - b)), dom: [m, m + 3],
        erros: [{ F: x => Math.log(Math.abs(x - a)) + Math.log(Math.abs(x - b)), m: 'Confira o sinal de B: ' + d + '/((' + fx(a) + ')(' + fx(b) + ')) = 1/(' + fx(a) + ') − 1/(' + fx(b) + ').' }, { F: x => d * Math.log(Math.abs((x - a) * (x - b))), m: 'O integrando não é da forma u′/u: separe em frações parciais.' }], dica: `Escreva ${d}/((${fx(a)})(${fx(b)})) = A/(${fx(a)}) + B/(${fx(b)}) e encontre A e B.`, res: `ln|${fx(a)}| − ln|${fx(b)}|` }; },
    () => { const a = nz(-4, 4); let b = nz(-4, 4); while (b === a) b = nz(-4, 4);
      const A = nz(-3, 3), B = nz(-3, 3), m = Math.max(a, b) + 0.5;   // A/(x−a) + B/(x−b) = [(A+B)x − (Ab + Ba)]/((x−a)(x−b))
      return { f: `(${lin(A + B, -(A * b + B * a)) || '0'}) / (${'x²' + (-(a + b) ? coef(-(a + b), 'x', false) : '') + coef(a * b, '1', false)})`,
        F: x => A * Math.log(Math.abs(x - a)) + B * Math.log(Math.abs(x - b)), dom: [m, m + 3],
        erros: A !== B ? [{ F: x => B * Math.log(Math.abs(x - a)) + A * Math.log(Math.abs(x - b)), m: 'Os coeficientes A e B estão trocados: confira cada um substituindo x = ' + a + ' e x = ' + b + '.' }] : [], dica: `O denominador fatora como (${fx(a)})(${fx(b)}): separe em frações parciais.`, res: `${coef(A, `ln|${fx(a)}|`, true)}${coef(B, `ln|${fx(b)}|`, false)}` }; },
    () => { const k = ri(1, 4), a = nz(-3, 3);
      return { f: `${a * k} / (x² + ${k * k})`, F: x => a * Math.atan(x / k), dom: [-3, 3],
        erros: k > 1 ? [{ F: x => a * k * Math.atan(x), m: 'Coloque k² em evidência: 1/(x² + ' + k * k + ') = (1/' + k * k + ')·1/((x/' + k + ')² + 1); a primitiva é (1/' + k + ')·arctg(x/' + k + ').' }, { F: x => a * Math.atan(x), m: 'O argumento do arco tangente é x/' + k + ', e não x.' }] : [], dica: `∫ 1/(x² + k²) dx = (1/k)·arctg(x/k) + C, com k = ${k}.`, res: `${coef(a, `arctg(x${k === 1 ? '' : '/' + k})`, true)}` }; },
    () => { const a = nz(-4, 4), c = nz(-4, 4), m = a + 0.5;
      return { f: `(x${coef(c, '1', false)}) / (${fx(a)})`, F: x => x + (a + c) * Math.log(Math.abs(x - a)), dom: [m, m + 3],
        erros: [{ F: x => (a + c) * Math.log(Math.abs(x - a)), m: 'Faltou o 1 da divisão: (x' + coef(c, '1', false) + ')/(' + fx(a) + ') = 1 + ' + (a + c) + '/(' + fx(a) + ').' }], dica: `Divida: (x${coef(c, '1', false)})/(${fx(a)}) = 1 + ${a + c}/(${fx(a)}).`, res: `x${coef(a + c, `ln|${fx(a)}|`, false)}` }; },
  ],
  trigonometricas: [
    () => ({ f: 'sen²(x)', F: x => x / 2 - Math.sin(2 * x) / 4, dom: [-2, 2], erros: [{ F: x => Math.sin(x) ** 3 / 3, m: 'sen² x não é uⁿ·u′ (falta o fator cos x). Use o ângulo duplo: sen² x = (1 − cos 2x)/2.' }, { F: x => x / 2 + Math.sin(2 * x) / 4, m: 'Sinal: sen² x = (1 − cos 2x)/2.' }], dica: 'Use sen² x = (1 − cos 2x)/2.', res: 'x/2 − sen(2x)/4' }),
    () => ({ f: 'cos²(x)', F: x => x / 2 + Math.sin(2 * x) / 4, dom: [-2, 2], erros: [{ F: x => Math.cos(x) ** 3 / 3, m: 'cos² x não é uⁿ·u′ (falta o fator −sen x). Use o ângulo duplo: cos² x = (1 + cos 2x)/2.' }, { F: x => x / 2 - Math.sin(2 * x) / 4, m: 'Sinal: cos² x = (1 + cos 2x)/2.' }], dica: 'Use cos² x = (1 + cos 2x)/2.', res: 'x/2 + sen(2x)/4' }),
    () => ({ f: 'sen³(x)', F: x => -Math.cos(x) + Math.cos(x) ** 3 / 3, dom: [-2, 2],
        erros: [{ F: x => Math.sin(x) ** 4 / 4, m: 'sen³ x não é uⁿ·u′ com u = sen x (falta o cos x). Separe um sen x: sen³ x = (1 − cos² x)·sen x.' }], dica: 'Escreva sen³ x = (1 − cos² x)·sen x e faça u = cos x.', res: '−cos(x) + cos³(x)/3' }),
    () => { const k = ri(1, 4);
      return { f: `1 / √(${k * k} − x²)`, F: x => Math.asin(x / k), dom: [-0.8 * k, 0.8 * k],
        erros: k > 1 ? [{ F: x => Math.asin(x), dom: [-0.8, 0.8], m: 'O argumento é x/' + k + ': com x = ' + k + 'sen θ, θ = arcsen(x/' + k + ').' }] : [], dica: `Substitua x = ${k === 1 ? '' : k}sen θ.`, res: `arcsen(x${k === 1 ? '' : '/' + k})` }; },
    () => { const k = ri(1, 3);
      return { f: `x / √(${k * k} − x²)`, F: x => -Math.sqrt(k * k - x * x), dom: [-0.8 * k, 0.8 * k],
        erros: [{ F: x => Math.asin(x / k), m: 'Com o x no numerador, a substituição u = ' + k * k + ' − x² resolve direto: a resposta é −√(' + k * k + ' − x²).' }], dica: `Faça u = ${k * k} − x² (ou x = ${k === 1 ? '' : k}sen θ).`, res: `−√(${k * k} − x²)` }; },
  ],
};
INT.tudo = [...INT.imediatas, ...INT.substituicao, ...INT.partes, ...INT.fracoes, ...INT.trigonometricas];
function fx(a) { return `x ${a < 0 ? '+' : '−'} ${Math.abs(a)}`; }

// Definidas (Teorema Fundamental do Cálculo): resposta numérica, aceita em forma exata (ln(2), pi/4, (e-1)/2…).
const DEF = [
  () => { const a = ri(-2, 1), b = a + ri(1, 3), p = nz(-3, 3), q = ri(-4, 4);   // ∫ (3p x² + 2q x) dx
    const v = p * (b ** 3 - a ** 3) + q * (b * b - a * a);
    return { f: coef(3 * p, 'x²', true) + (q ? coef(2 * q, 'x', false) : ''), a: String(a), b: String(b), v, res: String(v).replace('-', '−'),
      erros: [{ v: p * b ** 3 + q * b * b, m: 'Faltou subtrair F(a): a integral é F(b) − F(a).' }], dica: 'Ache uma primitiva F e calcule F(b) − F(a).' }; },
  () => { const k = ri(1, 3);
    return { f: `sen(${k === 1 ? '' : k}x)`, a: '0', b: k === 1 ? 'π' : `π/${k}`, v: 2 / k, res: fr(2, k).txt,
      erros: k > 1 ? [{ v: 2, m: 'Faltou dividir por ' + k + ': uma primitiva de sen(' + k + 'x) é −cos(' + k + 'x)/' + k + '.' }] : [], dica: `Uma primitiva é −cos(${k === 1 ? '' : k}x)${k === 1 ? '' : '/' + k}.` }; },
  () => { const n = ri(2, 5);
    return { f: '1/x', a: '1', b: n === 2 ? 'e' : `e${sup(n - 1)}`.replace('e¹', 'e'), v: n - 1, res: String(n - 1), dica: 'Uma primitiva de 1/x é ln|x|.' }; },
  () => ({ f: 'x·e^(x²)', a: '0', b: '1', v: (Math.E - 1) / 2, res: '(e − 1)/2', erros: [{ v: Math.E - 1, m: 'Faltou o fator 1/2: com u = x², du = 2x dx, então x dx = du/2.' }, { v: Math.E / 2, m: 'Faltou subtrair F(0) = e⁰/2 = 1/2: lembre que e⁰ = 1, e não 0.' }], dica: 'Substitua u = x²: os limites viram 0 e 1.' }),
  () => { const k = pick([1, 3]);
    return { f: '1/(1 + x²)', a: '0', b: k === 1 ? '1' : '√3', v: k === 1 ? Math.PI / 4 : Math.PI / 3, res: k === 1 ? 'π/4' : 'π/3', dica: 'Uma primitiva é arctg x.' }; },
  () => { const b = pick([1, 2, 3]);
    return { f: '2x/(x² + 1)', a: '0', b: String(b), v: Math.log(b * b + 1), res: `ln(${b * b + 1})`, dica: 'Substitua u = x² + 1.' }; },
  () => ({ f: 'ln(x)', a: '1', b: 'e', v: 1, res: '1', erros: [{ v: Math.E, m: 'Faltou o termo −x da primitiva: ∫ ln x dx = x ln x − x.' }], dica: 'Por partes, uma primitiva é x ln x − x.' }),
  () => { const a = ri(1, 3), b = a + ri(1, 3);
    const v = Math.log(b / a); const r = b % a === 0 ? `ln(${b / a})` : `ln(${b}/${a})`;
    return { f: '1/x', a: String(a), b: String(b), v, res: r, erros: [{ v: Math.log(b), m: 'Faltou subtrair ln ' + a + ': a integral é ln ' + b + ' − ln ' + a + '.' }], dica: 'Uma primitiva de 1/x é ln|x|; ln b − ln a = ln(b/a).' }; },
];

// ------------------------------------------------------------------ fórmulas em MathML
// Converte o texto dos exercícios (ex.: "(−2x − 1)⁴", "e^(3x)", "√(x² + 3)", "[a] / (b)²") em MathML.
const SUPR = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '−', 'ⁿ': 'n', 'ˣ': 'x', '⁺': '+' };
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function mathml(src) {
  const s = src.replace(/-/g, '−').replace(/\s+/g, ' ').trim()
    .replace(/(^|[\[(\s−+=])1(?=[(\[a-z√])/g, '$1')   // 1·(…) → (…), −1(…) → −(…)
    .replace(/·−([^ ·]+)/g, '·(−$1)'); let i = 0;
  const ws = () => { while (s[i] === ' ') i++; };
  const ve = () => { ws(); return s[i]; };
  const supRun = () => { let t = ''; while (i < s.length && SUPR[s[i]] !== undefined) t += SUPR[s[i++]]; return t; };
  const supM = t => /^[0-9]+$/.test(t) ? `<mn>${t}</mn>` : /^−[0-9]+$/.test(t) ? `<mrow><mo>−</mo><mn>${t.slice(1)}</mn></mrow>` : t === '+' || t === '−' ? `<mo>${t}</mo>` : `<mi>${t}</mi>`;
  const comSup = b => { const t = supRun(); return t ? `<msup>${b}${supM(t)}</msup>` : b; };
  const tira = m => m.replace(/^<mrow><mo(?: [^>]*)?>[(\[]<\/mo>(.*)<mo(?: [^>]*)?>[)\]]<\/mo><\/mrow>$/, '<mrow>$1</mrow>');
  function expr(fim) {
    let out = ''; ws();
    while (i < s.length && !fim.includes(s[i])) {
      const c = s[i];
      if (c === '+' || c === '−' || c === '=') { const pre = c !== '=' && (out === '' || out.endsWith('=</mo>'));
        out += pre ? `<mo form="prefix">${c}</mo>` : `<mo>${c}</mo>`; i++; ws(); continue; }
      out += termo(fim); ws();
    }
    return `<mrow>${out}</mrow>`;
  }
  function termo(fim) {
    let a = produto(fim);
    for (;;) { ws(); if (s[i] !== '/') break; i++; ws(); const b = produto(fim); a = `<mfrac>${tira(a)}${tira(b)}</mfrac>`; }
    return a;
  }
  function produto(fim) {
    let out = '', n = 0;
    for (;;) {
      ws(); const c = s[i];
      if (i >= s.length || fim.includes(c) || '+−=/'.includes(c)) break;
      if (c === '·') { out += '<mo lspace="0.15em" rspace="0.15em">·</mo>'; i++; continue; }
      out += fator(); n++;
    }
    return n === 1 && !out.includes('·</mo>') ? out : `<mrow>${out}</mrow>`;
  }
  function grupo(a, f) { i++; const e = expr(f); if (s[i] === f) i++; return `<mrow><mo stretchy="false" lspace="0" rspace="0">${a}</mo>${e}<mo stretchy="false" lspace="0" rspace="0">${f}</mo></mrow>`; }
  function fator() {
    const c = s[i];
    if (/[0-9]/.test(c)) { let t = ''; while (/[0-9.,]/.test(s[i] || '')) t += s[i++]; return comSup(`<mn>${t}</mn>`); }
    if (c === '(') return comSup(grupo('(', ')'));
    if (c === '[') return comSup(grupo('[', ']'));
    if (c === '√') { i++; if (s[i] === '(') { i++; const e = expr(')'); i++; return comSup(`<msqrt>${e}</msqrt>`); }
      return comSup(`<msqrt>${fator()}</msqrt>`); }
    if (c === '∞') { i++; return '<mi mathvariant="normal">∞</mi>'; }
    const m = /^(arcsen|arccos|arctg|sen|cos|sec|tg|tan|ln|lim)/.exec(s.slice(i));
    if (m) { i += m[1].length; const t = supRun(); let nome = `<mi>${m[1]}</mi>`; if (t) nome = `<msup>${nome}${supM(t)}</msup>`;
      ws(); const arg = s[i] === '(' ? grupo('(', ')') : fator(); return `<mrow>${nome}<mo>&#x2061;</mo>${arg}</mrow>`; }
    if (c === 'e' && s[i + 1] === '^') { i += 2; let ex; if (s[i] === '(') { i++; ex = expr(')'); i++; } else ex = fator(); return `<msup><mi>e</mi>${ex}</msup>`; }
    if (c === '|') { i++; const e = expr('|'); if (s[i] === '|') i++; return `<mrow><mo stretchy="false">|</mo>${e}<mo stretchy="false">|</mo></mrow>`; }
    if (/[a-zA-Zπ]/.test(c)) { i++; return comSup(`<mi>${c}</mi>`); }
    if (SUPR[c] !== undefined) return comSup('<mrow></mrow>');
    i++; return `<mo>${esc(c)}</mo>`;
  }
  return expr('');
}
// Integral: ∫ f(x) dx ou, com limites, ∫ₐᵇ f(x) dx.
function formulaInt(f, a, b) {
  try {
    const sinal = a === undefined ? '<mo>∫</mo>' : `<msubsup><mo>∫</mo>${mathml(a)}${mathml(b)}</msubsup>`;
    let nivel = 0, soma = false;   // integrando com soma no nível de fora vai entre parênteses
    [...f].forEach((c, i) => { if ('([{'.includes(c)) nivel++; else if (')]}'.includes(c)) nivel--; else if (nivel === 0 && i > 0 && /[+−-]/.test(c) && f[i - 1] === ' ') soma = true; });
    if (soma) f = `(${f})`;
    return `<math displaystyle="true">${sinal}${mathml(f)}<mspace width="0.17em"/><mi mathvariant="normal">d</mi><mi>x</mi></math>`;
  } catch (e) { return `<b>∫ ${f} dx</b>`; }
}
// "lim<sub>x→a</sub> resto": o limite vira lim com o índice embaixo.
function formula(txt) {
  try {
    const m = /^lim<sub>(.*?)<\/sub>\s*(.*)$/.exec(txt);
    if (m) {
      const [, ind, resto] = m, v = ind.split('→');
      let alvo = v[1]; const lado = /[⁺⁻]$/.test(alvo) ? alvo.slice(-1) : '';
      if (lado) alvo = alvo.slice(0, -1);
      const idx = `<mrow><mi>${v[0]}</mi><mo>→</mo>${lado ? `<msup>${mathml(alvo)}<mo>${lado === '⁺' ? '+' : '−'}</mo></msup>` : mathml(alvo)}</mrow>`;
      return `<math displaystyle="true"><munder><mo movablelimits="false">lim</mo>${idx}</munder><mspace width="0.2em"/>${mathml(resto)}</math>`;
    }
    return `<math displaystyle="true">${mathml(txt)}</math>`;
  } catch (e) { return `<b>${txt}</b>`; }
}

// ------------------------------------------------------------------ interface
const P = 'calculo1-m1:treino:';
const placar = (k, d) => { try { const v = JSON.parse(localStorage.getItem(P + k) || '[0,0]'); if (d) { v[0] += d[0]; v[1] += d[1];
  localStorage.setItem(P + k, JSON.stringify(v)); } return v; } catch (e) { return [0, 0]; } };
const el = (tag, attrs = {}, pai) => { const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'text' ? e.textContent = v : k === 'html' ? e.innerHTML = v : e.setAttribute(k, v);
  if (pai) pai.appendChild(e); return e; };

// ------------------------------------------------------------------ diagnóstico de erros comuns
// Converte o texto exibido (com ², eˣ, ·) para a sintaxe do leitor, para comparar com a função do enunciado.
const SUPC = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const paraCalc = t => t.replace(/eˣ/g, 'e^x').replace(/(\d)ˣ/g, '$1^x').replace(/([a-z]+)([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)\(/g, (m, f, e) => `${f}^${[...e].map(c => SUPC[c]).join('')}(`)
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, e => '^(' + [...e].map(c => SUPC[c]).join('') + ')');
// g coincide com h no intervalo? (a menos de constante, se pedido)
function coincide(g, h, [u, v], ateConstante) {
  let c = null, n = 0;
  for (let i = 0; i < 10; i++) {
    const x = u + (v - u) * (i + 0.41) / 10, a = h(x), b = g(x);
    if (!isFinite(a)) continue;
    if (!isFinite(b)) return false;
    const d = b - a;
    if (ateConstante) { if (c === null) c = d; else if (!(Math.abs(d - c) <= 1e-5 * (1 + Math.abs(a) + Math.abs(b)))) return false; }
    else if (!(Math.abs(d) <= 1e-5 * (1 + Math.abs(a)))) return false;
    n++;
  }
  return n >= 4;
}
const igual = (b, v) => !isFinite(v) ? b === v : Math.abs(b - v) <= 1e-6 * (1 + Math.abs(v));
// Devolve uma explicação quando a resposta errada coincide com um erro conhecido.
function diagnostico(q, g, tipo) {
  if (tipo === 'lim' || tipo === 'def' || tipo === 'val') {
    const b = g(0);
    for (const e of q.erros || []) if (igual(b, e.v)) return e.m;
    if (isFinite(q.v) && q.v !== 0 && igual(b, -q.v)) return tipo === 'def' ? 'O sinal está trocado: a integral é F(b) − F(a), e não F(a) − F(b).' : 'O valor está certo, mas o sinal não.';
    return null;
  }
  const dom = q.dom;
  if (tipo === 'der') {
    for (const e of q.erros || []) if (coincide(g, e.f, dom)) return e.m;
    if (coincide(g, x => -q.d(x), dom)) return 'O sinal está trocado em toda a expressão.';
    try { const f = compilar(paraCalc(q.f)); if (coincide(g, f, dom)) return 'Você reescreveu f(x): falta derivar.'; } catch (e) {}
    return null;
  }
  for (const e of q.erros || []) if (coincide(g, e.F, e.dom || dom, true)) return e.m;
  if (coincide(g, x => -q.F(x), dom, true)) return 'O sinal está trocado: derive a sua resposta e compare com o integrando.';
  try {
    const f = compilar(paraCalc(q.f)), h = 1e-4, df = x => (f(x + h) - f(x - h)) / (2 * h);
    if (coincide(g, f, dom)) return 'Você escreveu o próprio integrando. Procure uma função cuja derivada seja ele.';
    if (coincideFolga(g, df, dom)) return 'Você derivou o integrando, mas aqui é para integrar: a derivada da resposta deve ser o integrando.';
  } catch (e) {}
  return null;
}
function coincideFolga(g, h, [u, v]) {   // comparação mais tolerante, para derivadas numéricas
  for (let i = 0; i < 8; i++) { const x = u + (v - u) * (i + 0.41) / 8, a = h(x), b = g(x);
    if (!isFinite(a)) continue; if (!(Math.abs(a - b) <= 1e-3 * (1 + Math.abs(a)))) return false; }
  return true;
}

// A primitiva do estudante, G, é aceita se G − F for constante no intervalo de teste.
function confereInt(q, g) {
  const [u, v] = q.dom; let c = null, n = 0;
  for (let i = 0; i < 12; i++) {
    const x = u + (v - u) * (i + 0.37) / 12, a = q.F(x), b = g(x);
    if (!isFinite(a)) continue;
    if (!isFinite(b)) return false;
    n++; const d = b - a;
    if (c === null) c = d; else if (!(Math.abs(d - c) <= 1e-6 * (1 + Math.abs(a) + Math.abs(b)))) return false;
  }
  return n >= 4;
}
// ------------------------------------------------------------------ revisão mista (intercalada e espaçada)
// Cada assunto tem uma caixa de 1 a 5 (sistema de Leitner). Acertar sobe uma caixa e adia a próxima revisão;
// errar volta para a caixa 1. Tudo fica no navegador.
const ASSUNTOS = [
  { id: 'lim-fator', sem: 2, nome: 'limites com fatoração', tipo: 'lim', ger: () => LIM[0] },
  { id: 'lim-trig', sem: 2, nome: 'limite trigonométrico fundamental', tipo: 'lim', ger: () => LIM[3] },
  { id: 'lim-raiz', sem: 2, nome: 'limites com racionalização', tipo: 'lim', ger: () => LIM[5] },
  { id: 'lim-lateral', sem: 2, nome: 'limites laterais infinitos', tipo: 'lim', ger: () => LIM[4] },
  { id: 'lim-inf', sem: 3, nome: 'limites no infinito', tipo: 'lim', ger: () => pick([LIM[1], LIM[2]]) },
  { id: 'der-basicas', sem: 5, nome: 'regras básicas de derivação', tipo: 'der', ger: () => pick(DER.basicas) },
  { id: 'der-produto', sem: 5, nome: 'regra do produto', tipo: 'der', ger: () => pick(DER.produto) },
  { id: 'der-quociente', sem: 5, nome: 'regra do quociente', tipo: 'der', ger: () => pick(DER.quociente) },
  { id: 'der-elementares', sem: 6, nome: 'derivadas de exponencial, logaritmo e trigonométricas', tipo: 'der', ger: () => pick(DER.elementares) },
  { id: 'der-cadeia', sem: 6, nome: 'regra da cadeia', tipo: 'der', ger: () => pick(DER.cadeia) },
  { id: 'implicita', sem: 7, nome: 'derivação implícita', tipo: 'val', ger: () => pick(APL.implicita) },
  { id: 'taxas', sem: 7, nome: 'taxas relacionadas', tipo: 'val', ger: () => pick(APL.taxas) },
  { id: 'extremos', sem: 8, nome: 'extremos em intervalo fechado', tipo: 'val', ger: () => pick(APL.extremos) },
  { id: 'tvm', sem: 9, nome: 'Teorema do Valor Médio', tipo: 'val', ger: () => pick(APL.tvm) },
  { id: 'inflexao', sem: 10, nome: 'concavidade e inflexão', tipo: 'val', ger: () => pick(APL.inflexao) },
  { id: 'lhopital', sem: 10, nome: "Regra de L'Hôpital", tipo: 'lim', ger: () => pick(LH) },
  { id: 'def', sem: 11, nome: 'integral definida pelo TFC', tipo: 'def', ger: () => pick(DEF) },
  { id: 'int-imediatas', sem: 12, nome: 'primitivas imediatas', tipo: 'int', ger: () => pick(INT.imediatas) },
  { id: 'int-subst', sem: 12, nome: 'integração por substituição', tipo: 'int', ger: () => pick(INT.substituicao) },
  { id: 'int-partes', sem: 13, nome: 'integração por partes', tipo: 'int', ger: () => pick(INT.partes) },
  { id: 'int-fracoes', sem: 14, nome: 'frações parciais', tipo: 'int', ger: () => pick(INT.fracoes) },
  { id: 'int-trig', sem: 15, nome: 'integrais trigonométricas', tipo: 'int', ger: () => pick(INT.trigonometricas) },
];
const MIN = 60e3, DIA = 864e5, PRAZO = [0, 3 * MIN, DIA, 3 * DIA, 7 * DIA, 16 * DIA];   // prazo após chegar à caixa k
const agenda = {
  ler() { try { return JSON.parse(localStorage.getItem(P + 'revisao') || '{}'); } catch (e) { return {}; } },
  gravar(a) { try { localStorage.setItem(P + 'revisao', JSON.stringify(a)); } catch (e) {} },
  registrar(id, ok, agora = Date.now()) {
    const a = this.ler(), e = a[id] || { c: 0, p: 0 };
    if (e.c === 0 || e.p <= agora || !ok) { e.c = ok ? Math.min(5, Math.max(1, e.c) + 1) : 1; e.p = agora + PRAZO[e.c]; }
    a[id] = e; this.gravar(a); return e;
  },
  // escolhe o próximo assunto: primeiro os vencidos e os nunca vistos, com mais peso para as caixas baixas
  proximo(ate, anterior, agora = Date.now(), de = 1) {
    const a = this.ler(), lista = ASSUNTOS.filter(t => t.sem >= de && t.sem <= ate);
    let cand = lista.filter(t => !a[t.id] || a[t.id].p <= agora);
    const vencidos = cand.length > 0;
    if (!vencidos) cand = lista;
    if (cand.length > 1) cand = cand.filter(t => t.id !== anterior);
    const peso = t => !a[t.id] ? 3 : 6 - a[t.id].c;
    let r = Math.random() * cand.reduce((s, t) => s + peso(t), 0);
    for (const t of cand) { r -= peso(t); if (r <= 0) return { t, vencidos }; }
    return { t: cand[cand.length - 1], vencidos };
  },
  resumo(ate, agora = Date.now(), de = 1) {
    const a = this.ler(), lista = ASSUNTOS.filter(t => t.sem >= de && t.sem <= ate);
    const novos = lista.filter(t => !a[t.id]).length, hoje = lista.filter(t => a[t.id] && (a[t.id].p <= agora || a[t.id].c === 1)).length;
    return { novos, hoje, emDia: lista.length - novos - hoje, lista: lista.map(t => ({ ...t, e: a[t.id] })) };
  },
};
const quando = (p, agora = Date.now()) => { const d = p - agora; if (d <= 0) return 'revisar agora';
  if (d < 60 * MIN) return 'volta em alguns minutos'; if (d < DIA) return 'volta hoje'; const n = Math.round(d / DIA); return `volta em ${n} dia${n > 1 ? 's' : ''}`; };

function painel(raiz, modo) {
  // modo 'assunto': um só assunto da revisão (data-assunto), usado no teste rápido do mapa de conhecimentos
  const fixo = modo === 'assunto' ? ASSUNTOS.find(t => t.id === raiz.dataset.assunto) : null;
  if (modo === 'assunto' && !fixo) return;
  let tipo = modo === 'mix' || modo === 'lh' ? 'lim' : modo === 'apl' ? 'val' : fixo ? fixo.tipo : modo, assunto = null, extra = false;
  // faixa de semanas do módulo da página: o treino só mostra assuntos dessas semanas
  const de = +(raiz.dataset.de || 1), ateMax = +(raiz.dataset.ate || 15);
  const cab = el('div', { class: 'tr-cab' }, raiz);
  let nivel = 'tudo';
  const NIVEIS = {
    der: [['tudo', 'misturado'], ['basicas', 'regras básicas (Semana 05)'], ['produto', 'regra do produto (Semana 05)'], ['quociente', 'regra do quociente (Semana 05)'],
      ['elementares', 'exponencial, logaritmo e trigonométricas (Semana 06)'], ['cadeia', 'regra da cadeia (Semana 06)']],
    apl: [['tudo', 'misturado'], ['implicita', 'derivação implícita (Semana 07)'], ['taxas', 'taxas relacionadas (Semana 07)'], ['extremos', 'extremos em intervalo fechado (Semana 08)'],
      ['tvm', 'Teorema do Valor Médio (Semana 09)'], ['inflexao', 'concavidade e inflexão (Semana 10)']],
    int: [['tudo', 'misturado'], ['imediatas', 'imediatas (Semana 12)'], ['substituicao', 'substituição (Semana 12)'], ['partes', 'por partes (Semana 13)'],
      ['fracoes', 'frações parciais (Semana 14)'], ['trigonometricas', 'trigonométricas (Semana 15)']],
  };
  let ate = ateMax, sit = null, lst = null;
  const CHATE = P + 'ate:' + de;
  if (modo === 'mix') {
    const sems = [...new Set(ASSUNTOS.map(t => t.sem).filter(n => n >= de && n <= ateMax))].sort((a, b) => a - b);
    try { ate = +(localStorage.getItem(CHATE) || ateMax); } catch (e) { ate = ateMax; }
    const s = el('select', { 'aria-label': 'conteúdo até a semana' }, el('label', { text: 'Conteúdo até a ' }, cab));
    for (const n of sems) el('option', { value: n, text: 'Semana ' + String(n).padStart(2, '0') }, s);
    s.value = String(sems.filter(n => n <= ate).pop() || sems[0]); ate = +s.value;
    s.addEventListener('change', () => { ate = +s.value; try { localStorage.setItem(CHATE, s.value); } catch (e) {} novo(true); });
  }
  // níveis permitidos nesta página (data-niveis); "misturado" junta só esses
  const FONTE = modo === 'der' ? DER : modo === 'int' ? INT : APL;
  const permitidos = NIVEIS[modo] ? (raiz.dataset.niveis ? raiz.dataset.niveis.split(/\s+/) : NIVEIS[modo].map(n => n[0]).filter(k => k !== 'tudo')) : [];
  const gens = () => nivel === 'tudo' ? permitidos.flatMap(k => FONTE[k]) : FONTE[nivel];
  if (NIVEIS[modo] && !fixo) {
    const opcoes = NIVEIS[modo].filter(([v]) => v === 'tudo' || permitidos.includes(v));
    if (opcoes.length > 2) {
      const rotS = modo === 'der' ? 'Tipo: ' : modo === 'int' ? 'Técnica: ' : 'Assunto: ';
      const s = el('select', { 'aria-label': modo === 'der' ? 'tipo de derivada' : modo === 'int' ? 'técnica de integração' : 'assunto' }, el('label', { text: rotS }, cab));
      for (const [v, t] of opcoes) el('option', { value: v, text: t }, s);
      s.addEventListener('change', () => { nivel = s.value; novo(true); });
    } else nivel = permitidos[0];
  }
  const ROT = { der: ['f′(x) = ', 'ex.: 2x*cos(x^2)'], lim: ['limite = ', 'ex.: 3/2, -inf'], int: ['F(x) = ', 'ex.: x^3/3 + ln|x|'], def: ['integral = ', 'ex.: 3/2, ln(2), pi/4'], val: ['resposta = ', 'ex.: 3/2, 16pi, 2/raiz(3)'] };
  const pl = el('span', { class: 'tr-placar' }, cab);
  const enun = el('p', { class: 'tr-enun' }, raiz);
  const form = el('form', { class: 'tr-form' }, raiz);
  const rot = el('label', {}, form), rotTxt = document.createTextNode(ROT[tipo][0]); rot.append(rotTxt);
  const inp = el('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'sua resposta',
    placeholder: ROT[tipo][1] }, rot);
  el('button', { type: 'submit', text: 'Conferir' }, form);
  const prev = el('p', { class: 'tr-prev' }, raiz);
  const acoes = el('div', { class: 'tr-acoes' }, raiz);
  const fb = el('p', { class: 'tr-fb', 'aria-live': 'polite' }, raiz);
  if (modo === 'mix') {
    sit = el('p', { class: 'tr-agenda' }, raiz);
    const det = el('details', { class: 'tr-assuntos' }, raiz);
    el('summary', { text: 'ver o calendário por assunto' }, det);
    lst = el('ul', {}, det);
  }
  let q, tentou = false;
  const chaveP = modo + (raiz.dataset.niveis ? ':' + raiz.dataset.niveis : '');   // placar próprio de cada painel
  // registra a primeira tentativa: placar e, na revisão mista, o calendário do assunto
  const conta = ok => { if (tentou) return; tentou = true; placar(chaveP, [ok ? 1 : 0, 1]);
    if ((modo === 'mix' || fixo) && assunto && !extra) { const e = agenda.registrar(assunto.id, ok); assunto.depois = e;
      try { window.dispatchEvent(new CustomEvent('calculo1:progresso', { detail: { assunto: assunto.id, ok } })); } catch (e2) {} } mostra(); };
  const rotulo = () => fixo ? (assunto && assunto.depois ? ` Seu nível neste assunto: ${assunto.depois.c} de 5 · ${quando(assunto.depois.p)}.` : '') : modo === 'mix' && assunto ? ` Assunto: ${assunto.nome} (Semana ${String(assunto.sem).padStart(2, '0')})${assunto.depois ? ' · ' + quando(assunto.depois.p) : ''}.` : '';
  const bDica = el('button', { type: 'button', text: 'Dica', class: 'sec' }, acoes);
  const bRes = el('button', { type: 'button', text: 'Ver resposta', class: 'sec' }, acoes);
  const bNovo = el('button', { type: 'button', text: 'Novo exercício →' }, acoes);
  bDica.onclick = () => { fb.className = 'tr-fb'; fb.textContent = 'Dica: ' + q.dica; };
  bRes.onclick = () => { conta(false);
    fb.className = 'tr-fb'; fb.innerHTML = 'Uma resposta possível:' + formula((tipo === 'der' ? 'f′(x) = ' : tipo === 'int' ? 'F(x) = ' : '') + q.res + (tipo === 'int' ? ' + C' : ''));
    if (rotulo()) el('span', { class: 'tr-assunto', text: rotulo() }, fb); };
  bNovo.onclick = () => novo(true);
  inp.addEventListener('input', () => { prev.textContent = ''; });
  const mostra = () => { const [c, t] = placar(chaveP); pl.textContent = `acertos: ${c} de ${t}`;
    if (modo !== 'mix') return;
    const r = agenda.resumo(ate, undefined, de);
    sit.textContent = `Para revisar hoje: ${r.hoje} · ainda não praticados: ${r.novos} · em dia: ${r.emDia}` + (extra ? ' · tudo em dia: este é um exercício extra, que não muda o calendário.' : '');
    lst.textContent = '';
    for (const t of r.lista) { const li = el('li', {}, lst);
      el('span', { class: 'tr-caixas', text: '●'.repeat(t.e ? t.e.c : 0) + '○'.repeat(5 - (t.e ? t.e.c : 0)), 'aria-label': `nível ${t.e ? t.e.c : 0} de 5` }, li);
      li.append(` ${t.nome} (Semana ${String(t.sem).padStart(2, '0')}): ${t.e ? quando(t.e.p) : 'ainda não praticado'}`); }
  };
  function novo(foco) {
    if (modo === 'mix') {
      const r = agenda.proximo(ate, assunto && assunto.id, undefined, de); assunto = { ...r.t }; extra = !r.vencidos; tipo = r.t.tipo;
      q = r.t.ger()(); rotTxt.textContent = ROT[tipo][0]; inp.placeholder = ROT[tipo][1];
    } else if (fixo) { assunto = { ...fixo }; q = fixo.ger()(); }
    else q = NIVEIS[modo] ? pick(gens())() : modo === 'def' ? pick(DEF)() : modo === 'lh' ? pick(LH)() : pick(LIM)();
    enun.innerHTML = tipo === 'val' ? q.txt : tipo === 'der' ? 'Derive' + formula('f(x) = ' + q.f) : tipo === 'int' ? 'Encontre uma primitiva:' + formulaInt(q.f)
      : tipo === 'def' ? 'Calcule' + formulaInt(q.f, q.a, q.b) : 'Calcule' + formula(q.enun);
    inp.value = ''; fb.textContent = ''; fb.className = 'tr-fb'; tentou = false; mostra(); if (foco) inp.focus({ preventScroll: true });
  }
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    let ok, g;
    try {
      g = compilar((tipo === 'int' ? inp.value.replace(/\+\s*[ck]\s*$/i, '') : inp.value) || ' ');
      if (tipo === 'int') ok = confereInt(q, g);
      else if (tipo === 'der') {
        const [u, v] = q.dom; let n = 0; ok = true;
        for (let i = 0; i < 12 && n < 6; i++) {
          const x = u + (v - u) * (i + 0.37) / 12, a = q.d(x), b = g(x);
          if (!isFinite(a)) continue; n++;
          if (!(Math.abs(a - b) <= 1e-6 * (1 + Math.abs(a)))) { ok = false; break; }
        }
      } else {
        const b = g(0);
        ok = !isFinite(q.v) ? b === q.v : Math.abs(b - q.v) <= 1e-9 * (1 + Math.abs(q.v));
      }
    } catch (e) { fb.className = 'tr-fb aviso'; fb.textContent = 'Não consegui ler a expressão: ' + e.message + '.'; return; }
    conta(ok);
    const porque = ok ? null : diagnostico(q, g, tipo);
    const semC = ok && tipo === 'int' && !/\+\s*[ck]\s*$/i.test(inp.value);
    fb.className = 'tr-fb ' + (ok ? 'certo' : 'errado');
    fb.textContent = ok ? 'Correto! ' + (tipo === 'der' ? 'Sua expressão coincide com f′(x) (mesmo que escrita de outro jeito).' : tipo === 'int' ? 'Sua primitiva difere da esperada só por uma constante.' + (semC ? ' Na prova, não esqueça o + C: a primitiva é uma família de funções.' : '') : '')
      : porque ? 'Ainda não. ' + porque
      : 'Ainda não. Revise as contas ou peça uma dica.' + (tipo === 'lim' ? ' (Para infinito, escreva +inf ou -inf.)' : tipo === 'int' ? ' (Derive a sua resposta: ela deve dar o integrando.)' : '');
    if (rotulo()) el('span', { class: 'tr-assunto', text: rotulo() }, fb);
  });
  novo();
}
// ------------------------------------------------------------------ qual técnica? (Módulo 3)
// Treina a decisão que vem antes da primeira conta. Onde dois caminhos são bons, os dois são aceitos.
const TECNICAS = [['imediata', 'Primitiva imediata (tabela)'], ['subst', 'Substituição u = g(x)'], ['partes', 'Por partes'],
  ['fracoes', 'Frações parciais'], ['trigid', 'Identidade trigonométrica'], ['trigsub', 'Substituição trigonométrica']];
const SINAL = {
  imediata: 'a primitiva imediata serve quando cada termo já está na tabela (potências, 1/x, eˣ, sen, cos, sec², 1/(1 + x²)…)',
  subst: 'a substituição serve quando há uma função composta e a derivada da função de dentro aparece multiplicando, a menos de constante',
  partes: 'partes serve para produtos de tipos diferentes (polinômio vezes exponencial, seno, cosseno ou logaritmo) em que um fator não é a derivada do outro, e para ln x sozinho',
  fracoes: 'frações parciais servem para funções racionais cujo denominador fatora em fatores lineares',
  trigid: 'uma identidade trigonométrica serve para potências de seno e cosseno, como sen² x = (1 − cos 2x)/2',
  trigsub: 'a substituição trigonométrica serve quando aparece √(a² − x²), √(a² + x²) ou √(x² − a²)',
};
const POR = {
  imediata: 'Cada termo está na tabela de primitivas; não é preciso trocar de variável.',
  subst: 'Há uma função composta e a derivada da função de dentro aparece multiplicando (a menos de constante).',
  partes: 'É um produto de tipos diferentes em que nenhum fator é a derivada do outro (ou um logaritmo sozinho).',
  fracoes: 'É uma função racional cujo denominador fatora em fatores lineares.',
  trigid: 'É uma potência de seno ou cosseno: uma identidade reduz a potência ou separa um fator para substituir.',
  trigsub: 'Aparece √(a² − x²): com x = a·sen θ a raiz vira a·cos θ.',
};
const TEC_ITENS = [
  ...INT.imediatas.map(g => ({ g, ok: ['imediata'] })),
  ...INT.substituicao.map((g, i) => i === 2
    ? { g, ok: ['subst', 'imediata'], extra: 'Com a função de dentro linear, u = kx + b, a substituição é tão simples que muita gente a faz de cabeça, como se fosse imediata.' }
    : { g, ok: ['subst'] }),
  ...INT.partes.map(g => ({ g, ok: ['partes'] })),
  { g: INT.fracoes[0], ok: ['fracoes'] }, { g: INT.fracoes[1], ok: ['fracoes'] },
  { g: INT.fracoes[2], ok: ['imediata', 'subst'], extra: 'O denominador x² + k² não fatora nos reais, então não há frações parciais: é a forma do arco tangente.' },
  { g: INT.trigonometricas[0], ok: ['trigid'] }, { g: INT.trigonometricas[1], ok: ['trigid'] },
  { g: INT.trigonometricas[2], ok: ['trigid', 'subst'], extra: 'Separando sen³ x = (1 − cos² x)·sen x, o resto é uma substituição u = cos x.' },
  { g: INT.trigonometricas[3], ok: ['trigsub', 'imediata'], extra: 'Também é a forma do arco seno, que está na tabela.' },
  { g: INT.trigonometricas[4], ok: ['subst', 'trigsub'], extra: 'O fator x é, a menos de constante, a derivada de k² − x²: u = k² − x² é o caminho mais curto.' },
];
// pares parecidos: em qual deles a técnica funciona?
const TEC_PARES = [
  { a: 'x·e^(x²)', b: 'x·eˣ', perg: 'Em qual delas a substituição u = x² resolve?', ok: 0,
    exp: 'Na primeira, du = 2x dx e o fator x dx já está lá. Na segunda, o expoente é x: não há o que substituir, e o caminho é por partes (u = x, dv = eˣ dx).' },
  { a: 'x / (x² + 1)', b: '1 / (x² + 1)', perg: 'Em qual delas a substituição u = x² + 1 resolve?', ok: 0,
    exp: 'Na primeira, o numerador é metade de du = 2x dx e a resposta é ln(x² + 1)/2. Na segunda não há o fator x: é a primitiva imediata arctg x.' },
  { a: 'x·cos(x²)', b: 'x·cos(x)', perg: 'Em qual delas você integraria por partes?', ok: 1,
    exp: 'Na primeira, x dx é metade de d(x²): substituição. Na segunda, x vezes cos x não tem essa relação: partes com u = x e dv = cos x dx.' },
  { a: 'ln(x) / x', b: 'ln(x)', perg: 'Em qual delas a substituição u = ln x resolve?', ok: 0,
    exp: 'Na primeira, du = dx/x aparece inteiro e a resposta é (ln x)²/2. Na segunda falta o 1/x: por partes, com u = ln x e dv = dx, dá x ln x − x.' },
  { a: '1 / (x² − 1)', b: '1 / (x² + 1)', perg: 'Em qual delas frações parciais é o caminho?', ok: 0,
    exp: 'x² − 1 = (x − 1)(x + 1) fatora: frações parciais. x² + 1 não fatora nos reais: é a primitiva imediata arctg x.' },
  { a: 'x / √(4 − x²)', b: '1 / √(4 − x²)', perg: 'Em qual delas a substituição u = 4 − x² resolve?', ok: 0,
    exp: 'Na primeira, x dx é −du/2 e a resposta é −√(4 − x²). Na segunda falta o fator x: é o arco seno, arcsen(x/2), da tabela ou com x = 2 sen θ.' },
];
function painelTecnica(raiz) {
  const cab = el('div', { class: 'tr-cab' }, raiz);
  el('span', { text: 'Escolha o caminho; não precisa fazer a conta.' }, cab);
  const pl = el('span', { class: 'tr-placar' }, cab);
  const enun = el('p', { class: 'tr-enun' }, raiz);
  const ops = el('div', { class: 'tr-acoes tr-opcoes', role: 'group', 'aria-label': 'técnicas' }, raiz);
  const fb = el('p', { class: 'tr-fb', 'aria-live': 'polite' }, raiz);
  const acoes = el('div', { class: 'tr-acoes' }, raiz);
  el('button', { type: 'button', text: 'Novo exercício →' }, acoes).onclick = () => novo(true);
  let item, tentou, n = 0;
  const mostra = () => { const [c, t] = placar('tecnica'); pl.textContent = `acertos: ${c} de ${t}`; };
  function responde(v, bt) {
    const ok = item.par ? v === item.ok : item.ok.includes(v);
    if (!tentou) { tentou = true; placar('tecnica', [ok ? 1 : 0, 1]); mostra(); }
    for (const b of ops.children) b.classList.remove('certa', 'errada');
    bt.classList.add(ok ? 'certa' : 'errada');
    fb.className = 'tr-fb ' + (ok ? 'certo' : 'errado');
    if (item.par) fb.textContent = (ok ? 'Isso. ' : 'Ainda não. ') + item.exp;
    else {
      const certa = item.ok[0];
      fb.textContent = ok ? 'Isso. ' + POR[v] + (item.extra ? ' ' + item.extra : '') + ' ' + item.q.dica
        : `Ainda não: ${SINAL[v]}. Aqui: ${POR[certa][0].toLowerCase() + POR[certa].slice(1)}${item.extra ? ' ' + item.extra : ''}`;
    }
  }
  function novo(foco) {
    n++; tentou = false; fb.textContent = ''; fb.className = 'tr-fb'; ops.textContent = '';
    if (n % 4 === 0) {   // a cada quatro, um par para comparar
      const p = pick(TEC_PARES); item = { par: true, ...p };
      enun.innerHTML = '(1)' + formulaInt(p.a) + '&emsp;(2)' + formulaInt(p.b) + `<br><span class="tr-perg">${p.perg}</span>`;
      ['na (1)', 'na (2)', 'nas duas', 'em nenhuma'].forEach((t, i) => { const b = el('button', { type: 'button', class: 'sec', text: t }, ops); b.onclick = () => responde(i, b); });
    } else {
      const it = pick(TEC_ITENS); item = { ...it, q: it.g() };
      enun.innerHTML = 'Qual técnica você usaria para' + formulaInt(item.q.f) + '?';
      for (const [v, t] of TECNICAS) { const b = el('button', { type: 'button', class: 'sec', text: t }, ops); b.onclick = () => responde(v, b); }
    }
    mostra(); if (foco) ops.firstChild.focus({ preventScroll: true });
  }
  novo();
}
for (const r of document.querySelectorAll('[data-treino]')) r.dataset.treino === 'tecnica' ? painelTecnica(r) : painel(r, r.dataset.treino);
window.montarTreino = (raiz, modo) => painel(raiz, modo);   // o mapa monta o teste rápido com isto
// link com âncora para um exemplo guiado (ex.: treino.html#guiado-partes) abre o quadro correspondente
const abrirAncora = () => { let d = null; try { d = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'start' }); } };
if (typeof addEventListener === 'function' && typeof location !== 'undefined') { addEventListener('hashchange', abrirAncora); abrirAncora(); }
window.__compilarTreino = compilar;   // usado só nos testes automáticos
window.__geradoresTreino = { DER, LIM, INT, DEF, LH, APL };
window.__tecnicaTreino = { TEC_ITENS, TEC_PARES, TECNICAS };
window.__confereInt = confereInt;
window.__diagnosticoTreino = diagnostico;
window.__agendaTreino = { agenda, ASSUNTOS, PRAZO };
window.__paraCalc = paraCalc;
window.__formulaIntTreino = formulaInt;
window.__formulaTreino = formula;
})();

