(() => {
 const P = 'calculo1-m1:';
 const ler = k => { try { return localStorage.getItem(P + k) === '1'; } catch (e) { return false; } };
 const gravar = (k, v) => { try { v ? localStorage.setItem(P + k, '1') : localStorage.removeItem(P + k); } catch (e) {} };
 const caixas = [...document.querySelectorAll('input.feito')];
 function atualizar() {
  for (const el of document.querySelectorAll('[data-progresso]')) {
   const ch = JSON.parse(el.dataset.progresso), f = ch.filter(ler).length;
   el.querySelector('.barra i').style.width = (100 * f / ch.length) + '%';
   el.querySelector('.conta').textContent = f + ' de ' + ch.length;
   el.hidden = false;
  }
 }
 for (const c of caixas) {
  c.checked = ler(c.dataset.chave);
  c.addEventListener('change', () => {
   gravar(c.dataset.chave, c.checked);
   for (const o of caixas) if (o.dataset.chave === c.dataset.chave) o.checked = c.checked;
   atualizar();
  });
 }
 for (const b of document.querySelectorAll('[data-abrir-todos],[data-fechar-todos]'))
  b.addEventListener('click', () => document.querySelectorAll('.cartao-revisao')
   .forEach(d => d.open = b.hasAttribute('data-abrir-todos')));
 // Imprimir: abre as respostas de revisão para que saiam no papel.
 addEventListener('beforeprint', () => document.querySelectorAll('.cartao-revisao').forEach(d => d.open = true));
 atualizar();
})();
