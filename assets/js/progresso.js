(() => {
 // Revisão rápida: botões para abrir ou fechar todas as respostas.
 for (const b of document.querySelectorAll('[data-abrir-todos],[data-fechar-todos]'))
  b.addEventListener('click', () => document.querySelectorAll('.cartao-revisao')
   .forEach(d => d.open = b.hasAttribute('data-abrir-todos')));
 // Imprimir: abre as respostas de revisão para que saiam no papel.
 addEventListener('beforeprint', () => document.querySelectorAll('.cartao-revisao, .cartao-revisao details').forEach(d => d.open = true));
})();
