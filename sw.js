/* CAKRA TIRTA v1.0 — naikkan nama cache setiap rilis */
var CACHE = 'cakra-v1.0';
var ASET = ['./', './index.html', './css/style.css', './js/config.js', './js/offline.js', './js/api.js', './js/chart.js', './js/app.js', './manifest.json', './icons/icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(caches.match(r).then(function (c) {
    return c || fetch(r).then(function (res) { if (res.ok) { var s = res.clone(); caches.open(CACHE).then(function (k) { k.put(r, s); }); } return res; });
  }));
});
