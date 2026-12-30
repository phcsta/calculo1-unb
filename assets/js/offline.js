// Botão "Salvar o curso neste aparelho" da página inicial: pede ao serviço sem internet que guarde todas as páginas.
(() => {
  const caixa = document.querySelector('.offline-caixa');
  if (!caixa || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const b = caixa.querySelector('button'), est = caixa.querySelector('.offline-estado'), CHAVE = 'calculo1:offline';
  caixa.hidden = false;
  const data = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  if (data()) est.textContent = `Curso salvo neste aparelho em ${data()}. As páginas abertas com internet são atualizadas sozinhas.`;
  fetch('offline.json').then(r => r.json()).then(l => { caixa.querySelector('.offline-tam').textContent = `Ocupa cerca de ${Math.ceil(l.bytes / 1e6)} MB no aparelho. `; }).catch(() => {});
  b.addEventListener('click', async () => {
    b.disabled = true; est.textContent = 'Preparando…';
    const reg = await navigator.serviceWorker.ready, canal = new MessageChannel();
    canal.port1.onmessage = ({ data: m }) => {
      if (m.erro) { est.textContent = 'Não foi possível salvar agora. Tente de novo com a conexão estável.'; b.disabled = false; return; }
      if (!m.fim) { est.textContent = `Salvando: ${m.feitos} de ${m.total} arquivos…`; return; }
      const hoje = new Date().toLocaleDateString('pt-BR');
      try { localStorage.setItem(CHAVE, hoje); } catch (e) {}
      est.textContent = m.falhas ? `Salvo, mas ${m.falhas} arquivo(s) falharam. Tente de novo mais tarde.` : `Pronto: o curso inteiro está salvo neste aparelho (${hoje}) e abre sem internet.`;
      b.disabled = false;
    };
    reg.active.postMessage({ tipo: 'baixar-tudo' }, [canal.port2]);
  });
})();
