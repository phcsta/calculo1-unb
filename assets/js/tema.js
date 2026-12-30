// Modo escuro: segue o sistema, a menos que o estudante escolha no botão do cabeçalho (guardado só neste navegador).
(() => {
  const CHAVE = 'calculo1:tema', raiz = document.documentElement, mq = matchMedia('(prefers-color-scheme: dark)');
  const lido = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  const aplica = () => { const p = lido(); raiz.dataset.tema = p === 'escuro' || (p !== 'claro' && mq.matches) ? 'escuro' : 'claro'; };
  aplica();
  mq.addEventListener('change', aplica);
  document.addEventListener('DOMContentLoaded', () => {
    const cab = document.querySelector('header');
    if (!cab) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'botao-tema';
    const rotulo = () => { const e = raiz.dataset.tema === 'escuro';
      b.textContent = e ? '☀' : '☾'; b.title = b.ariaLabel = e ? 'Usar o modo claro' : 'Usar o modo escuro'; b.setAttribute('aria-pressed', e); };
    b.addEventListener('click', () => { const novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      try { localStorage.setItem(CHAVE, novo); } catch (e) {} aplica(); rotulo(); });
    mq.addEventListener('change', rotulo);
    rotulo(); cab.appendChild(b);
  });
})();
