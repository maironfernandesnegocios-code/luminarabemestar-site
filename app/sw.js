/* Offline: guarda o app (telas, textos e imagens). Os áudios vêm da internet e o navegador os mantém em cache. */
const CACHE = "ud-1796003937061";
const SHELL = ["./", "index.html", "app.css", "app.js", "conteudo.js", "config.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "img/ultimo-desejo.webp", "img/guia-de-aceleracao.webp", "img/ancora-da-abundancia.webp",
  "img/ultimo-desejo-thumb.webp", "img/guia-de-aceleracao-thumb.webp", "img/ancora-da-abundancia-thumb.webp"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/audio/")) return; // áudio: deixa o navegador cuidar (suporta avançar/voltar)
  // config.js e conteudo.js: tenta a rede primeiro para pegar mudanças; cai no cache se offline
  const fresh = /(config|conteudo)\.js$/.test(url.pathname) || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  if (fresh) {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
    if (res.ok) { const c = res.clone(); caches.open(CACHE).then((k) => k.put(e.request, c)); }
    return res;
  })));
});
