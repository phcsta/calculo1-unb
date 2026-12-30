// Uso: node ferramentas/testes/teste-revisao.js assets/js/treino.js
// Testa o calendário da revisão mista (caixas de Leitner) e o sorteio intercalado.
const fs = require('fs'); const mem = {};
global.window = {}; global.document = { querySelectorAll: () => [] };
global.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
eval(fs.readFileSync(process.argv[2], 'utf8'));
const { agenda, ASSUNTOS, PRAZO } = window.__agendaTreino; let falhas = 0;
const ok = (c, m) => { if (!c) { falhas++; console.log('FALHA', m); } };
const T0 = Date.UTC(2027, 2, 1), DIA = 864e5;
// todos os assuntos geram exercícios válidos
for (const t of ASSUNTOS) for (let i = 0; i < 50; i++) { const q = t.ger()(); ok(q && (q.f || q.enun || q.txt), 'gerador ' + t.id); }
// subir de caixa ao acertar, voltar à 1 ao errar
let e = agenda.registrar('der-cadeia', true, T0); ok(e.c === 2 && e.p === T0 + PRAZO[2], 'primeiro acerto vai para a caixa 2 (1 dia)');
e = agenda.registrar('der-cadeia', true, T0 + 1000); ok(e.c === 2, 'acerto antes do prazo não sobe de caixa');
e = agenda.registrar('der-cadeia', true, T0 + DIA + 1); ok(e.c === 3, 'acerto no prazo sobe para a caixa 3');
e = agenda.registrar('der-cadeia', false, T0 + DIA + 2); ok(e.c === 1 && e.p === T0 + DIA + 2 + PRAZO[1], 'erro volta para a caixa 1');
for (let k = 0, t = T0 + 10 * DIA; k < 8; k++, t += 20 * DIA) e = agenda.registrar('der-cadeia', true, t);
ok(e.c === 5, 'caixa máxima é 5');
// sorteio: respeita a semana, não repete o anterior, prioriza vencidos
for (let i = 0; i < 500; i++) { const r = agenda.proximo(3, 'lim-fator', T0); ok(r.t.sem <= 3 && r.t.id !== 'lim-fator', 'sorteio fora da semana ou repetido'); }
for (const t of ASSUNTOS) if (t.sem <= 5) mem['calculo1-m1:treino:revisao'] = JSON.stringify(Object.fromEntries(ASSUNTOS.filter(u => u.sem <= 5).map(u => [u.id, { c: 4, p: T0 + 5 * DIA }])));
let r = agenda.proximo(5, null, T0); ok(!r.vencidos, 'tudo em dia deve dar exercício extra');
const a = JSON.parse(mem['calculo1-m1:treino:revisao']); a['der-produto'].p = T0 - 1; mem['calculo1-m1:treino:revisao'] = JSON.stringify(a);
for (let i = 0; i < 50; i++) { r = agenda.proximo(5, null, T0); ok(r.vencidos && r.t.id === 'der-produto', 'vencido deve ser escolhido'); }
const s = agenda.resumo(5, T0); ok(s.hoje === 1 && s.novos === 0 && s.emDia === s.lista.length - 1, 'resumo');
// faixa de semanas por módulo: o M2 (Semanas 06 a 10) não sorteia assuntos do M1 nem do M3
mem['calculo1-m1:treino:revisao'] = '{}';
for (let i = 0; i < 500; i++) { const r2 = agenda.proximo(10, null, T0, 6); ok(r2.t.sem >= 6 && r2.t.sem <= 10, 'M2 sorteou fora das Semanas 06 a 10: ' + r2.t.id); }
for (let i = 0; i < 500; i++) { const r2 = agenda.proximo(15, null, T0, 11); ok(r2.t.sem >= 11, 'M3 sorteou fora: ' + r2.t.id); }
for (let i = 0; i < 500; i++) { const r2 = agenda.proximo(5, null, T0, 1); ok(r2.t.sem <= 5, 'M1 sorteou fora: ' + r2.t.id); }
ok(agenda.resumo(10, T0, 6).lista.every(t => t.sem >= 6 && t.sem <= 10), 'resumo do M2 com assunto de fora');
console.log(`revisão mista: ${falhas} falhas`);
