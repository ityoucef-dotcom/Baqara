/* offline cache for the Baqarah companion: app shell precached (bypassing the HTTP cache), recitations cached on demand or by "download all" */
const SHELL = "shell-de3cae98", AUDIO = "audio-v1", LIB = "lib-v1";
const QURAN = "data/quran-9894c6d4.js"; // Quran text, kept apart from the page so updates stay small
const SHELL_FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "adhan/madinah.mp3"];

self.addEventListener("install", e => {
  e.waitUntil(Promise.all([caches.open(SHELL).then(c => c.addAll(SHELL_FILES.map(u => new Request(u, {cache: "reload"})))),
    caches.open(LIB).then(async c => { if (!(await c.match(QURAN))) await c.add(QURAN); })]).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL && k !== AUDIO && k !== LIB).map(k => caches.delete(k))))
    .then(() => caches.open(LIB)).then(c => c.keys().then(rs => Promise.all(rs.filter(r => /\/data\/quran-/.test(r.url) && !r.url.endsWith(QURAN)).map(r => c.delete(r)))))
    .then(() => self.clients.claim()));
});

// Safari's <audio> asks for byte ranges; answer them from the cached full file
async function ranged(req, res){
  const range = req.headers.get("range");
  if (!range) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]){ start = size - +m[2]; end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  const remote = url.hostname === "raw.githubusercontent.com" && /\/content-everyayah\/main\/data\/[A-Za-z_0-9-]+\/\d{6}\.mp3$/.test(url.pathname);
  if (req.method !== "GET" || (url.origin !== location.origin && !remote)) return;
  if (/\.ics$/.test(url.pathname)){ e.respondWith(caches.match(url.origin + url.pathname).then(r => r || fetch(req))); return; }
  const isMedia = /\.mp3$/.test(url.pathname);
  if (isMedia){
    e.respondWith((async () => {
      const key = url.origin + url.pathname;
      let hit = await caches.match(key);
      if (!hit){
        const net = await fetch(key, remote ? {mode:"cors"} : undefined);
        if (!net.ok) return net;
        if (remote || /\/(audio|adhan|tafsir)\//.test(url.pathname)){ const c = await caches.open(AUDIO); await c.put(key, net.clone()); }
        hit = net;
      }
      return ranged(req, hit);
    })());
    return;
  }
  // library books and hadith collections: kept once downloaded (page asks via the "lib-v1" cache too)
  if (/\/data\/(library|hadith|riwayat)\//.test(url.pathname) || /\/fahm\/\d{3}\.json$/.test(url.pathname) || /\/data\/quran-[0-9a-f]+\.js$/.test(url.pathname)){
    e.respondWith(caches.open(LIB).then(async c => (await c.match(url.pathname, {ignoreSearch:true})) || fetch(req).then(r => { if (r.ok) c.put(url.pathname, r.clone()); return r; })));
    return;
  }
  // app shell: cached copy first, refresh it in the background
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    const key = req.mode === "navigate" ? "index.html" : req;
    const hit = await c.match(key, { ignoreSearch: true });
    // skip the browser's HTTP cache (GitHub Pages lets it keep files 10 minutes) so the stored copy is the newest
    const net = fetch(req.mode === "navigate" ? new Request(req.url, {cache: "no-cache"}) : new Request(req, {cache: "no-cache"})).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response("", { status: 504 });
  })());
});
