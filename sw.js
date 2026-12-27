// Service worker sederhana: hanya menyimpan "cangkang" (halaman pembungkus dan ikon) supaya cepat terbuka.
// Data aplikasi tidak pernah disimpan di sini; semuanya tetap diambil langsung dari server.
var NAMA = 'kokom-cangkang-v1';
var BERKAS = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAMA).then(function (c) { return c.addAll(BERKAS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== NAMA; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  // Jaringan dulu, supaya pembaruan halaman pembungkus langsung terpakai; cadangan dari simpanan kalau offline.
  e.respondWith(fetch(e.request).then(function (r) {
    var salinan = r.clone();
    caches.open(NAMA).then(function (c) { c.put(e.request, salinan); });
    return r;
  }).catch(function () { return caches.match(e.request); }));
});
