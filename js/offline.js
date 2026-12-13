/* CAKRA TIRTA v1.0 — IndexedDB: cache baca + antrean kirim */
(function () {
  var dbp;
  function db() {
    return dbp || (dbp = new Promise(function (ok, no) {
      var r = indexedDB.open('cakra', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('cache'); r.result.createObjectStore('antre', { keyPath: 'client_id' }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    }));
  }
  function tx(store, mode, fn) {
    return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = function () { ok(q && q.result); }; t.onerror = function () { no(t.error); }; }); });
  }
  window.Lokal = {
    ambil: function (k) { return tx('cache', 'readonly', function (s) { return s.get(k); }).catch(function () {}); },
    taruh: function (k, v) { return tx('cache', 'readwrite', function (s) { return s.put(v, k); }).catch(function () {}); },
    bersihkanCache: function () { return tx('cache', 'readwrite', function (s) { return s.clear(); }).catch(function () {}); },
    antre: function (item) { return tx('antre', 'readwrite', function (s) { return s.put(item); }); },
    daftar: function () { return tx('antre', 'readonly', function (s) { return s.getAll(); }).then(function (a) { return (a || []).sort(function (x, y) { return x.waktu - y.waktu; }); }).catch(function () { return []; }); },
    hapus: function (id) { return tx('antre', 'readwrite', function (s) { return s.delete(id); }); }
  };
})();
