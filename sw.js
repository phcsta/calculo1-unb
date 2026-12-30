// Uso sem internet. Páginas: rede primeiro, cópia guardada se não houver conexão. Arquivos de apoio: cópia guardada,
// atualizada em segundo plano. O botão "Salvar o curso neste aparelho" pede para guardar a lista de offline.json.
const VERSAO = 'calculo1-v1';   // troque ao mudar a lista BASE ou a estratégia de cache
const BASE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'assets/css/curso.css', 'assets/js/tema.js', 'assets/js/navegacao.js',
  'assets/js/progresso.js', 'assets/js/treino.js', 'assets/js/laboratorios.js', 'assets/fontes/latinmodern-math.woff',
  'assets/img/logo-unb.jpg', 'assets/img/favicon.svg', 'assets/img/icone-192.png'];

self.addEventListener('install', ev => { ev.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const guarda = (req, resp) => { if (resp && resp.ok && resp.type === 'basic') { const c = resp.clone(); caches.open(VERSAO).then(k => k.put(req, c)); } return resp; };

self.addEventListener('fetch', ev => {
  const req = ev.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    ev.respondWith(fetch(req).then(r => guarda(req, r))
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || Response.redirect(new URL('offline.html', self.registration.scope), 302))));
    return;
  }
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then(guardada => {
    const rede = fetch(req).then(r => guarda(req, r)).catch(() => guardada);
    return guardada || rede;
  }));
});

// Guardar o curso inteiro, com progresso enviado à página que pediu.
self.addEventListener('message', ev => {
  if (!ev.data || ev.data.tipo !== 'baixar-tudo') return;
  const porta = ev.ports[0];
  ev.waitUntil((async () => {
    try {
      const lista = await (await fetch('offline.json', { cache: 'no-store' })).json();
      const c = await caches.open(VERSAO); let feitos = 0, falhas = 0;
      const fila = [...lista.arquivos];
      const trabalhador = async () => { while (fila.length) { const f = fila.shift();
        try { const r = await fetch(f, { cache: 'no-cache' }); if (r.ok) await c.put(f, r); else falhas++; } catch (e) { falhas++; }
        feitos++; if (feitos % 5 === 0 || feitos === lista.arquivos.length) porta.postMessage({ feitos, total: lista.arquivos.length }); } };
      await Promise.all([1, 2, 3, 4].map(trabalhador));
      porta.postMessage({ fim: true, falhas, total: lista.arquivos.length });
    } catch (e) { porta.postMessage({ erro: String(e) }); }
  })());
});
