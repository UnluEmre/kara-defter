// Önce internetteki yeni sürüm; 3 saniyede gelmezse ya da internet yoksa kayıtlı kopya.
const DEPO = "kara-defter-1", DOSYA = ["./", "manifest.webmanifest", "simge-192.png", "simge-512.png"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(DEPO).then((c) => c.addAll(DOSYA.map((d) => new Request(d, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url), kok = new URL("./", location).href;
  // Lichess, Chess.com ve aynı adresteki başka sayfalar olduğu gibi geçer.
  const ad = u.origin + u.pathname === kok + "index.html" ? kok : u.origin + u.pathname;
  if (r.method !== "GET" || !DOSYA.some((d) => new URL(d, kok).href === ad)) return;
  const ag = fetch(r).then(async (y) => {
    if (y.ok) await (await caches.open(DEPO)).put(ad, y.clone());
    return y;
  });
  e.waitUntil(ag.catch(() => {}));
  const kayit = () => caches.match(ad);
  const sure = new Promise((ok) => setTimeout(ok, 3000)).then(kayit);
  e.respondWith(Promise.race([ag, sure.then((y) => y || ag)]).catch(async () => (await kayit()) || Response.error()));
});
