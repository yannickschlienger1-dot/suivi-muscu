// Garde l'app en mémoire sur le téléphone : elle s'ouvre sans réseau.
// Changer V à chaque mise à jour des fichiers pour que le téléphone la recharge.
const V = 'muscu-v21', FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  // La page : réseau d'abord (mises à jour visibles tout de suite), mémoire si hors ligne
  if (q.mode === 'navigate') {
    e.respondWith(fetch(q.url, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(V).then(x => x.put('./', c)); return r; })
      .catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(q, {ignoreSearch: true}).then(r => r || fetch(q)));
});
