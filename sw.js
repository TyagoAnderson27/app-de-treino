// Guarda os arquivos do app (e os GIFs já vistos) para abrir mesmo sem internet.
const CACHE = 'treino-tf-v14';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './img/icon.svg', './img/logo-tf.webp', './style.css', './exercicios.js', './dados.js', './banco.js', './app.js','./voltar.js', './abertura.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // GIFs: cache primeiro (não mudam). Resto: rede primeiro.
  if (url.pathname.includes('/img/gifs/')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
      const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); return res;
    })));
    return;
  }
  e.respondWith(
    fetch(req).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(req, copia));
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
