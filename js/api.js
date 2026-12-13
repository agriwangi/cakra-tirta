/* CAKRA TIRTA v1.0 — klien API, sesi, sinkronisasi */
(function () {
  var Sesi = window.Sesi = {
    baca: function () { try { return JSON.parse(localStorage.getItem('cakra_sesi') || 'null'); } catch (e) { return null; } },
    simpan: function (s) { try { localStorage.setItem('cakra_sesi', JSON.stringify(s)); } catch (e) {} },
    hapus: function () { try { localStorage.removeItem('cakra_sesi'); } catch (e) {} Lokal.bersihkanCache(); } // antrean tidak dihapus
  };
  window.uid = function () { return crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); };

  /* Setelah ada tulisan, cache lama tidak ditampilkan lagi; hanya dipakai bila offline. */
  var BACA = /^(dashboard|proyekList|proyekGet|admtData|katalog|rabList|garansiList|pengaturan|userList|berkas|landing|me|hitungPompa)$/, basi = 0;
  window.api = function (action, data, clientId) {
    var s = Sesi.baca(), ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ctl.signal,
      body: JSON.stringify({ action: action, session_token: s && s.session_token, client_id: clientId, data: data || {} }) })
      .then(function (r) { return r.json(); })
      .catch(function () { var e = new Error(navigator.onLine ? 'Server tidak terjangkau. Coba lagi.' : 'Tidak ada koneksi internet.'); e.kode = 'JARINGAN'; throw e; })
      .then(function (j) {
        if (j.ok) { if (!BACA.test(action)) basi = Date.now(); return j.data; }
        var e = new Error(j.pesan); e.kode = j.kode;
        if (j.kode === 'LOGIN' && action !== 'login') { Sesi.hapus(); location.hash = '#/masuk'; }
        if (j.kode === 'GANTI_PIN') location.hash = '#/ganti-pin';
        throw e;
      }).finally(function () { clearTimeout(t); });
  };

  /* Tampilkan dari cache dulu, lalu perbarui bila berbeda. */
  window.muat = function (action, data, gambar) {
    var s = Sesi.baca(), kunci = (s ? s.user.id_user : '') + '|' + action + '|' + JSON.stringify(data || {}), lama = null, segar = false;
    Lokal.ambil(kunci).then(function (c) { if (c && !segar && c.waktu > basi) { lama = JSON.stringify(c.v); gambar(c.v, true); } });
    return api(action, data).then(function (v) { segar = true; Lokal.taruh(kunci, { v: v, waktu: Date.now() }); if (JSON.stringify(v) !== lama) gambar(v, false); return v; })
      .catch(function (e) { if (e.kode === 'JARINGAN') return Lokal.ambil(kunci).then(function (c) { if (!c) throw e; if (lama === null) gambar(c.v, true); return c.v; }); throw e; });
  };

  /* Simpan ke antrean dulu, baru kirim. client_id mencegah data ganda. */
  window.kirimAtauAntre = function (action, data, label) {
    var s = Sesi.baca(), item = { client_id: uid(), action: action, data: data, label: label, waktu: Date.now(), user: s.user.id_user };
    return Lokal.antre(item).then(sinkron).then(function () { return Lokal.daftar(); }).then(function (q) {
      var sisa = q.filter(function (x) { return x.client_id === item.client_id; })[0];
      if (!sisa) return { terkirim: true };
      if (sisa.galat) { return Lokal.hapus(sisa.client_id).then(tandaAntrean).then(function () { throw new Error(sisa.galat); }); }
      return { terkirim: false };
    });
  };
  var jalan = null;
  window.sinkron = function sinkron() {
    if (jalan) return jalan.then(function () { return sinkron(); });
    var s = Sesi.baca();
    if (!s || !navigator.onLine) return tandaAntrean();
    jalan = Lokal.daftar().then(function (q) {
      return q.filter(function (x) { return x.user === s.user.id_user; }).reduce(function (p, it) {
        return p.then(function (stop) {
          if (stop) return true;
          return api(it.action, it.data, it.client_id).then(function () { return Lokal.hapus(it.client_id); }).then(function () { return false; })
            .catch(function (e) { if (e.kode === 'JARINGAN' || e.kode === 'LOGIN' || e.kode === 'SERVER') return true; it.galat = e.message; return Lokal.antre(it).then(function () { return false; }); });
        });
      }, Promise.resolve(false));
    }).then(function () { jalan = null; return tandaAntrean(); }, function () { jalan = null; });
    return jalan;
  };
  window.tandaAntrean = function () {
    return Lokal.daftar().then(function (q) {
      var el = document.getElementById('pil');
      if (el) { el.className = 'pil ' + (!navigator.onLine || q.length ? 'kuning' : 'hijau'); el.textContent = (navigator.onLine ? 'Online' : 'Offline') + ' • ' + q.length + ' antrean'; }
    });
  };
  window.addEventListener('online', function () { sinkron(); });
  window.addEventListener('offline', tandaAntrean);
})();
