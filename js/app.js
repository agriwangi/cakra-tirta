/* CAKRA TIRTA v1.0 — aplikasi (SPA hash-router) */
(function () {
  var APP = document.getElementById('app'), HAK = 'A Mustopa F · 085956686001';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var esc = function (v) { return String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rp = function (n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); };
  var num = function (n, d) { return n === null || n === undefined || n === '' ? '-' : Number(n).toLocaleString('id-ID', { maximumFractionDigits: d === undefined ? 2 : d }); };
  var hariIni = function () { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); };
  var U = function () { var s = Sesi.baca(); return s && s.user; };
  var bisa = function (p) { var u = U(); return !!u && (u.perms.indexOf('*') >= 0 || u.perms.indexOf(p) >= 0); };
  var rute = 0;

  function toast(pesan, galat) { var t = $('#toast'); t.textContent = pesan; t.className = galat ? 'galat' : ''; t.style.display = 'block'; clearTimeout(t._t); t._t = setTimeout(function () { t.style.display = 'none'; }, galat ? 7000 : 3000); }
  /* Jalankan aksi tombol: kunci tombol, tampilkan galat apa adanya. */
  function jalankan(btn, fn) { if (btn) btn.disabled = true; return Promise.resolve().then(fn).catch(function (e) { toast(e.message, true); }).finally(function () { if (btn) btn.disabled = false; }); }
  function klik(sel, fn, root) { $$(sel, root).forEach(function (b) { b.addEventListener('click', function (ev) { ev.preventDefault(); jalankan(b, function () { return fn(b, ev); }); }); }); }
  function kirim(sel, fn, root) { $$(sel, root).forEach(function (f) { f.addEventListener('submit', function (ev) { ev.preventDefault(); jalankan($('button[type=submit]', f), function () { return fn(Object.fromEntries(new FormData(f)), f); }); }); }); }

  /* kolom: [nama, label, tipe, opsi, wajib] */
  function fields(def, val) {
    val = val || {};
    return def.map(function (d) {
      var n = d[0], l = d[1], t = d[2] || 'text', v = val[n] === undefined ? '' : val[n], w = d[4] ? ' required' : '';
      var el;
      if (t === 'select') el = '<select name="' + n + '"' + w + '>' + d[3].map(function (o) { var a = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(a[0]) + '"' + (String(a[0]) === String(v) ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join('') + '</select>';
      else if (t === 'area') el = '<textarea name="' + n + '" rows="3"' + w + '>' + esc(v) + '</textarea>';
      else el = '<input name="' + n + '" type="' + t + '" value="' + esc(v) + '"' + (t === 'number' ? ' step="any" inputmode="decimal"' : '') + w + '>';
      return '<label>' + esc(l) + (d[4] ? ' *' : '') + el + '</label>';
    }).join('');
  }
  function tabel(head, rows) { return rows.length ? '<div class="gulir"><table><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="kosong">Belum ada data.</p>'; }
  function lencana(s) { var m = { Selesai: 'hijau', Lunas: 'hijau', Disetujui: 'hijau', Direkomendasikan: 'hijau', Terlambat: 'merah', Ditolak: 'merah', Batal: 'merah', 'Tidak': 'merah', 'Mendekati Deadline': 'kuning', Sebagian: 'kuning', 'Belum Bayar': 'kuning' }; return '<span class="lencana ' + (m[s] || '') + '">' + esc(s) + '</span>'; }

  /* ---------- berkas ---------- */
  function kompres(file) {
    if (!file) return Promise.resolve('');
    return createImageBitmap(file).then(function (b) { var s = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * s); c.height = Math.round(b.height * s); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.72); });
  }
  function dataUrl(file) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; r.readAsDataURL(file); }); }
  function bukaBerkas(id) {
    return api('berkas', { id: id }).then(function (f) {
      var bin = atob(f.base64), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
      var link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([a], { type: f.mime })); link.download = f.nama; document.body.appendChild(link); link.click(); link.remove();
      toast('Berkas diunduh: ' + f.nama);
    });
  }
  function tombolBerkas(id, label) { return id ? '<button class="garis" data-file="' + esc(id) + '">' + esc(label) + '</button>' : ''; }
  function pasangBerkas(root) { klik('[data-file]', function (b) { return bukaBerkas(b.dataset.file); }, root); }
  function ttdPad(cv) {
    cv.width = 600; cv.height = 250; var g = cv.getContext('2d'), on = false; g.lineWidth = 3; g.lineCap = 'round';
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 250 / r.height]; };
    cv.onpointerdown = function (e) { on = true; cv.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo.apply(g, pos(e)); };
    cv.onpointermove = function (e) { if (!on) return; g.lineTo.apply(g, pos(e)); g.stroke(); cv.dataset.isi = '1'; };
    cv.onpointerup = cv.onpointercancel = function () { on = false; };
  }

  /* ---------- kerangka ---------- */
  var IKON = { beranda: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', proyek: 'M3 6h6l2 2h10v11H3z', pompa: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z', rab: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', lapangan: 'M5 21V4l13 4-13 4', ba: 'M6 3h9l4 4v14H6zM9 13l2 2 4-4', garansi: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', pengaturan: 'M4 7h16M4 17h16M9 4v6M15 14v6', pengguna: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6', lainnya: 'M5 12h.01M12 12h.01M19 12h.01' };
  function ikon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + IKON[k] + '"/></svg>'; }
  function menu() {
    var m = [['beranda', 'Beranda'], ['proyek', 'Proyek'], ['pompa', 'Pompa']];
    if (bisa('rab')) m.push(['rab', 'RAB & Invoice']);
    if (bisa('lapangan.r')) m.push(['lapangan', 'Lapangan']);
    m.push(['ba', 'Berita Acara']);
    if (bisa('garansi.r')) m.push(['garansi', 'Garansi & Servis']);
    if (bisa('admin')) m.push(['pengaturan', 'Pengaturan'], ['pengguna', 'Pengguna']);
    return m;
  }
  function kerangka(judul, sub, aktif, isi) {
    var m = menu(), u = U();
    var urut = { Direktur: ['beranda', 'proyek', 'rab', 'lapangan'], Keuangan: ['beranda', 'proyek', 'rab', 'garansi'], Bor: ['beranda', 'proyek', 'lapangan', 'ba'], Survei: ['beranda', 'proyek', 'ba', 'pompa'] }[u.role];
    var bawah = urut.map(function (k) { return m.filter(function (x) { return x[0] === k; })[0]; }).concat([['lainnya', 'Lainnya']]);
    var link = function (x) { return '<a href="#/' + x[0] + '" class="' + (x[0] === aktif ? 'on' : '') + '">' + ikon(x[0]) + '<span>' + esc(x[0] === 'rab' ? 'RAB' : x[1]) + '</span></a>'; };
    APP.innerHTML = '<aside class="side"><div style="padding:8px"><h2>CAKRA TIRTA</h2><div class="sub">PT. Bima Sahabat Bumi</div></div>' + m.map(link).join('') +
      '<div class="sub" style="margin-top:auto;padding:8px">' + esc(u.nama) + ' • ' + esc(u.role) + '</div><a href="#" data-keluar>Keluar</a><div class="hak">© ' + HAK + '</div></aside>' +
      '<div class="isi">' + (/github\.io$/.test(location.hostname) ? '<div class="pita">Alamat cadangan: antrean di sini tidak bisa dikirim dari alamat utama.</div>' : '') +
      '<header class="top"><div><h1>' + esc(judul) + '</h1><div class="sub">' + esc(sub) + '</div></div><button class="garis pil" id="pil" style="min-height:32px">Online</button></header><main id="isi">' + isi + '</main></div>' +
      '<nav class="nav">' + bawah.map(link).join('') + '</nav>';
    klik('[data-keluar]', keluar); klik('#pil', lihatAntrean); tandaAntrean();
  }
  function keluar() { return Lokal.daftar().then(function (q) { if (q.length && !confirm(q.length + ' data belum terkirim tetap tersimpan di HP ini. Tetap keluar?')) return; return api('logout').catch(function () {}).then(function () { Sesi.hapus(); location.hash = '#/masuk'; }); }); }
  function lihatAntrean() {
    return Lokal.daftar().then(function (q) {
      kerangka('Antrean Kirim', q.length + ' data belum terkirim', '', q.length ? '<div class="pita">Jangan bersihkan data browser sebelum antrean kosong.</div>' + q.map(function (x) { return '<div class="kartu"><b>' + esc(x.label) + '</b><span class="sub">' + new Date(x.waktu).toLocaleString('id-ID') + '</span>' + (x.galat ? '<span class="lencana merah">' + esc(x.galat) + '</span><button class="bahaya" data-buang="' + esc(x.client_id) + '">Buang data ini</button>' : '') + '</div>'; }).join('') + '<button id="sink">Sinkronkan</button>' : '<p class="kosong">Semua data sudah terkirim.</p>');
      klik('#sink', function () { return sinkron().then(lihatAntrean); });
      klik('[data-buang]', function (b) { if (confirm('Hapus data ini dari antrean? Tidak bisa dikembalikan.')) return Lokal.hapus(b.dataset.buang).then(lihatAntrean); });
    });
  }
  var skel = '<div class="skel"></div><div class="skel"></div><div class="skel"></div>';
  /* Halaman berdata: kerangka, lalu isi dari cache/server. */
  function halaman(judul, sub, aktif, action, data, isi, pasang) {
    kerangka(judul, sub, aktif, skel); var no = rute, el = $('#isi');
    var kotor = false, tandai = function (ev) { if (ev.target.closest('form,table,canvas')) kotor = true; };
    ['input', 'change', 'pointerdown'].forEach(function (n) { el.addEventListener(n, tandai, true); });
    var gambar = function (v) { if (no !== rute || kotor) return; el.innerHTML = isi(v); pasangBerkas(el); if (pasang) pasang(v, el); };
    return muat(action, data, gambar).catch(function (e) { if (no !== rute) return; el.innerHTML = '<div class="kartu"><p>' + esc(e.message) + '</p><button id="ulang">Coba Lagi</button></div>'; klik('#ulang', arahkan); });
  }
  function ulang() { return arahkan(); }

  /* ---------- halaman publik ---------- */
  function landing() {
    var layanan = [['Geotagging', 'Penandaan koordinat GPS dan elevasi titik survei.'], ['Topografi', 'Pemetaan permukaan dan akses mobilisasi alat bor.'], ['Geolistrik', 'Pengukuran resistivitas lapisan batuan.'], ['Deteksi Titik Mata Air', 'Penentuan titik beserta kedalaman TAA, TAB, dan TAL.'], ['Deteksi ADMT-HT300-D16', 'Pemindaian elektromagnetik dengan kontur 2D.'], ['Pengeboran Sumur', 'Sumur dangkal, menengah, dan dalam.'], ['Pengurusan Izin Air Tanah', 'Pendampingan administrasi perizinan.'], ['Pengadaan', 'Peralatan dan suku cadang pompa, panel, kabel.']];
    var alat = [['ADMT-HT300-D16', 'Deteksi medan elektromagnetik untuk profil 2D dan kurva vertikal.'], ['AWUG', 'Observasi lapangan di titik yang diperiksa.'], ['Geolistrik', 'Tahanan jenis batuan.'], ['Geodetik', 'Koordinat presisi dan elevasi.']];
    var alur = ['Survei', 'Laporan', 'Penawaran', 'Pengeboran', 'Uji Pompa', 'Serah Terima', 'Servis'];
    var kartu = function (a) { return '<div class="kartu"><h3>' + a[0] + '</h3><p class="sub">' + a[1] + '</p></div>'; };
    APP.innerHTML = '<div class="lp"><header><div><b>CAKRA TIRTA</b><div class="sub">PT. Bima Sahabat Bumi • ADMT &amp; Sumur Bor</div></div><nav>' + ['tentang', 'layanan', 'peralatan', 'alur', 'pengalaman', 'legalitas'].map(function (x) { return '<a href="#" data-ke="' + x + '">' + x.charAt(0).toUpperCase() + x.slice(1).replace('Alur', 'Alur Kerja') + '</a>'; }).join('') + '</nav><a class="btn" href="#/' + (U() ? 'beranda' : 'masuk') + '">' + (U() ? 'Buka' : 'Masuk') + '</a></header>' +
      '<section class="putih"><div><span class="lencana">Best solution for partner, 24 hours on call</span><h1>Deteksi Titik Mata Air &amp; Pengeboran Sumur Bor</h1><p>Survei geofisika bawah permukaan, pemetaan titik potensi akuifer, hingga konstruksi sumur bor dangkal, menengah, dan dalam secara terukur dan terdokumentasi.</p><div class="aksi"><a class="btn" data-wa target="_blank" rel="noopener" href="https://wa.me/628119891891">Hubungi via WhatsApp • Antonius BR (0811-9891-891)</a><a class="btn garis" href="#" data-ke="layanan">Lihat 8 Layanan</a></div></div></section>' +
      '<section id="tentang"><div><h2>Tentang PT. Bima Sahabat Bumi</h2><div class="kolom">' + [['Visi', 'Berkontribusi dan memberi solusi teknik di semua bidang industri dalam dan luar negeri melalui produk dan jasa engineering, procurement, construction, commissioning, machining, dan fabrikasi.'], ['Misi divisi air tanah', 'Menjadi pemimpin di bidang jasa deteksi dan pengeboran mata air, serta melestarikan alam.'], ['Motto', '“Lakukan apa yang orang lain tidak lakukan, kita lakukan. Kita akan mendapatkan hasil yang lebih.”']].map(kartu).join('') + '</div></div></section>' +
      '<section id="layanan" class="putih"><div><h2>Layanan</h2><div class="kolom">' + layanan.map(kartu).join('') + '</div></div></section>' +
      '<section id="peralatan"><div><h2>Peralatan</h2><div class="kolom">' + alat.map(kartu).join('') + '</div></div></section>' +
      '<section id="alur" class="putih"><div><h2>Alur Kerja</h2><div class="kolom">' + alur.map(function (a, i) { return kartu(['Tahap ' + (i + 1), a]); }).join('') + '</div></div></section>' +
      '<section id="pengalaman"><div><h2>Pengalaman &amp; Wilayah</h2><div class="aksi">' + ['Kalimantan Tengah', 'Majalengka', 'Patuha Ciwidey', 'Bombana', 'Lampung', 'Muara Enim', 'Cikarang', 'Pondok Gede', 'Banjarnegara', 'Pemalang', 'Tangerang', 'Tuban', 'Batam', 'Bandung'].map(function (w) { return '<span class="lencana">' + w + '</span>'; }).join('') + '</div></div></section>' +
      '<section id="legalitas" class="putih"><div><h2>Legalitas</h2><div class="kolom">' + [['Nomor Induk Berusaha (NIB)', '2402220050012'], ['SBU Konstruksi', 'KBLI 42207, sumur air tanah']].map(kartu).join('') + '</div></div></section>' +
      '<footer><b data-nama>PT. Bima Sahabat Bumi</b><p data-alamat>Jl. Kalimalang Km.19, Setiadarma, Tambun Selatan, Bekasi 17510</p><p data-kontak>www.bimasahabatbumi.com • antoniusbr@bimasahabatbumi.com</p><p style="margin-top:12px;font-size:12px">© CAKRA TIRTA • Dibuat oleh ' + HAK + '</p></footer></div>';
    klik('[data-ke]', function (a) { $('#' + a.dataset.ke).scrollIntoView({ behavior: 'smooth' }); });
    api('landing').then(function (s) {
      if (!$('.lp')) return;
      if (s.wa_marketing) { var no = s.wa_marketing.replace(/\D/g, '').replace(/^0/, '62'); $('[data-wa]').href = 'https://wa.me/' + no; $('[data-wa]').textContent = 'Hubungi via WhatsApp • ' + s.nama_marketing + ' (' + s.wa_marketing + ')'; }
      if (s.nama_perusahaan) { $('[data-nama]').textContent = s.nama_perusahaan; $('[data-alamat]').textContent = s.alamat; $('[data-kontak]').textContent = s.situs + ' • ' + s.email; }
    }).catch(function () {});
  }
  function pusat(isi) { APP.innerHTML = '<div class="pusat"><div style="text-align:center"><h1>CAKRA TIRTA</h1><div class="sub">PT. Bima Sahabat Bumi</div></div>' + isi + '<div class="hak">© ' + HAK + '</div></div>'; }
  function masuk() {
    pusat('<form class="kartu" id="f"><h2>Masuk ke Sistem</h2><p class="sub">Masukkan email kerja dan 6 digit PIN Anda.</p>' + fields([['email', 'Email', 'email', 0, 1]]) + '<label>PIN 6 Digit *<input name="pin" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="current-password" required></label><button type="submit">Masuk</button><a href="#/">Kembali ke halaman depan</a></form>');
    kirim('#f', function (d) { return api('login', d).then(function (r) { Sesi.simpan(r); location.hash = r.user.wajib_ganti_pin ? '#/ganti-pin' : '#/beranda'; sinkron(); }); });
  }
  function gantiPin() {
    var pin = function (n, l) { return '<label>' + l + '<input name="' + n + '" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" required></label>'; };
    pusat('<form class="kartu" id="f"><h2>Ganti PIN</h2><p class="sub">Demi keamanan, ganti PIN sementara sebelum melanjutkan.</p>' + pin('pin_lama', 'PIN Lama') + pin('pin_baru', 'PIN Baru (6 digit)') + pin('ulang', 'Ulangi PIN Baru') + '<button type="submit">Simpan PIN Baru</button></form>');
    kirim('#f', function (d) { if (d.pin_baru !== d.ulang) throw new Error('PIN baru tidak sama.'); return api('gantiPin', d).then(function (r) { Sesi.simpan(r); location.hash = '#/beranda'; toast('PIN diperbarui.'); }); });
  }
  function konfirmasi(token) {
    pusat('<div class="kartu" id="k">' + skel + '</div>');
    var gambar = function (i) {
      $('#k').innerHTML = '<h2>Jadwal Servis Berkala ' + esc(i.jenis) + ' Bulan</h2>' + tabel(['', ''], [['Klien', esc(i.nama_klien)], ['Kode proyek', esc(i.kode_proyek)], ['Tanggal', esc(i.tanggal)], ['Status', lencana(i.status)]]) + (i.status === 'Terjadwal' ? '<button data-j="setuju">Konfirmasi</button><button class="garis" data-j="ubah">Minta Jadwal Lain</button>' : '<p>Terima kasih, jawaban Anda sudah tercatat.</p>') + '<p class="sub">Bantuan: ' + esc(i.marketing) + '</p>';
      klik('[data-j]', function (b) { return api('konfirmasiJadwal', { token: token, jawaban: b.dataset.j }).then(gambar); });
    };
    api('konfirmasiJadwal', { token: token }).then(gambar).catch(function (e) { $('#k').innerHTML = '<p>' + esc(e.message) + '</p>'; });
  }

  /* ---------- beranda & proyek ---------- */
  function beranda() {
    return halaman('Beranda', 'CAKRA TIRTA • Ringkasan Operasional', 'beranda', 'dashboard', {}, function (d) {
      var s = ['Survei', 'Penawaran', 'Berjalan', 'Mendekati Deadline', 'Terlambat', 'Selesai'];
      return '<div class="grid">' + s.map(function (k) { return '<div class="kartu"><span class="sub">' + k + '</span><span class="angka">' + (d.jumlah[k] || 0) + '</span></div>'; }).join('') + (d.belum_lunas !== undefined ? '<div class="kartu"><span class="sub">Invoice belum lunas</span><b>' + rp(d.belum_lunas) + '</b></div><div class="kartu"><span class="sub">Nilai penawaran</span><b>' + rp(d.nilai_penawaran) + '</b></div>' : '') + '</div>' +
        '<h2>Peringatan Deadline</h2>' + (d.deadline.length ? d.deadline.map(kartuProyek).join('') : '<p class="kosong">Tidak ada proyek mendekati deadline.</p>') +
        (bisa('garansi.r') ? '<h2>Servis 30 Hari</h2><div class="kartu"><span class="sub">Potensi pendapatan</span><b>' + rp(d.potensi_servis) + '</b>' + tabel(['Klien', 'Servis', 'Tanggal', 'H'], d.servis.map(function (x) { return [esc(x.nama_klien), x.jenis, x.tanggal, x.hari < 0 ? lencana('Terlambat') : 'H-' + x.hari]; })) + '</div>' : '') +
        (d.izin.length ? '<h2>Izin Segera Berakhir</h2>' + d.izin.map(function (p) { return '<a class="kartu" href="#/p/' + p.id_proyek + '/ringkasan"><b>' + esc(p.nama_klien) + '</b><span class="sub">' + esc(p.kode_proyek) + ' • berlaku sampai ' + esc(p.berlaku) + '</span></a>'; }).join('') : '');
    });
  }
  function kartuProyek(p, tab) { return '<a class="kartu" href="#/p/' + p.id_proyek + '/' + (typeof tab === 'string' ? tab : 'ringkasan') + '"><div class="baris"><b>' + esc(p.kode_proyek) + '</b>' + lencana(p.status) + '</div><b>' + esc(p.nama_klien) + '</b><span class="sub">' + esc([p.zona_wilayah, p.jenis_layanan, p.target && 'Target ' + p.target].filter(Boolean).join(' • ')) + '</span></a>'; }
  var fProyek = { q: '', status: '', page: 1 };
  function daftarProyek(judul, aktif, tab) {
    var atas = '<form id="cari" class="kartu"><input name="q" placeholder="Cari kode PRY atau nama klien..." aria-label="Cari" value="' + esc(fProyek.q) + '">' + fields([['status', 'Status', 'select', [['', 'Semua'], 'Survei', 'Penawaran', 'Berjalan', 'Mendekati Deadline', 'Terlambat', 'Selesai', 'Batal']]], fProyek) + '<button type="submit">Cari</button></form>' + (bisa('proyek.w') && aktif === 'proyek' ? '<a class="btn" href="#/proyek-baru">+ Tambah Proyek</a>' : '');
    return halaman(judul, 'Pilih proyek', aktif, 'proyekList', fProyek, function (d) {
      return atas + '<div class="sub">' + d.total + ' proyek</div>' + (d.rows.length ? d.rows.map(function (p) { return kartuProyek(p, tab); }).join('') : '<p class="kosong">Belum ada proyek.</p>') + (d.total > d.pageSize ? '<div class="baris"><button class="garis" data-h="-1"' + (d.page <= 1 ? ' disabled' : '') + '>Sebelumnya</button><span>Hal ' + d.page + '</span><button class="garis" data-h="1"' + (d.page * d.pageSize >= d.total ? ' disabled' : '') + '>Berikutnya</button></div>' : '');
    }, function (d, el) {
      kirim('#cari', function (v) { fProyek = { q: v.q, status: v.status, page: 1 }; return ulang(); }, el);
      klik('[data-h]', function (b) { fProyek.page = d.page + Number(b.dataset.h); return ulang(); }, el);
    });
  }
  var ZONA = ['', 'Bekasi', 'Bandung', 'Majalengka', 'Lampung', 'Kalimantan Tengah', 'Batam', 'Pesisir/Dataran Rendah', 'Lainnya'];
  var LAYANAN = ['geotagging', 'topografi', 'geolistrik', 'deteksi titik mata air', 'ADMT', 'pengeboran', 'pengurusan izin', 'pengadaan'];
  var DEF_PROYEK = [['nama_klien', 'Nama Klien', 'text', 0, 1], ['no_wa_klien', 'WhatsApp Klien', 'tel', 0, 1], ['pic_klien', 'PIC Lapangan'], ['hp_pic_klien', 'HP PIC', 'tel'], ['alamat_lokasi', 'Alamat Lokasi', 'area'], ['koordinat_gps', 'Titik Koordinat GPS (lat, lon)'], ['zona_wilayah', 'Zona Wilayah', 'select', ZONA], ['diameter_casing', 'Diameter Casing (inci)', 'select', ['', '4', '6', '8']], ['kebutuhan_air_m3_hari', 'Kebutuhan Air (m³/hari)', 'number'], ['jam_pompa_hari', 'Jam Pompa per Hari', 'number'], ['surveyor', 'Surveyor'], ['tanggal_survei', 'Tanggal Survei', 'date'], ['jenis_izin', 'Jenis Izin', 'select', ['', 'Persetujuan Penggunaan Air Tanah', 'Izin Pengusahaan Air Tanah']], ['no_izin', 'Nomor Izin'], ['status_izin', 'Status Izin', 'select', ['Belum', 'Diajukan', 'Terbit', 'Berakhir']], ['izin_berlaku_sampai', 'Izin Berlaku Sampai', 'date']];
  function formProyek(p) {
    var pilih = String(p.jenis_layanan || '').split(', ');
    return '<form id="fp" class="kartu">' + fields(DEF_PROYEK, p) + '<button type="button" class="garis" data-gps>Ambil GPS</button><div><b>Jenis Layanan</b>' + LAYANAN.map(function (l) { return '<label class="cek"><input type="checkbox" data-lay value="' + l + '"' + (pilih.indexOf(l) >= 0 ? ' checked' : '') + '>' + l + '</label>'; }).join('') + '</div><p class="sub">Rujukan: Permen ESDM 4/2026. Kewajiban izin ditentukan penanggung jawab perizinan, bukan aplikasi.</p><button type="submit">Simpan Proyek</button></form>';
  }
  function gps(f, lat, lon) { if (!navigator.geolocation) return Promise.reject(new Error('GPS tidak didukung.')); return new Promise(function (ok, no) { navigator.geolocation.getCurrentPosition(function (p) { if (lon) { f.elements[lat].value = p.coords.latitude.toFixed(6); f.elements[lon].value = p.coords.longitude.toFixed(6); } else f.elements[lat].value = p.coords.latitude.toFixed(6) + ', ' + p.coords.longitude.toFixed(6); ok(); }, function () { no(new Error('Izin lokasi ditolak atau GPS tidak tersedia.')); }, { enableHighAccuracy: true, timeout: 15000 }); }); }
  function pasangFormProyek(el, id) {
    klik('[data-gps]', function () { return gps($('#fp', el), 'koordinat_gps'); }, el);
    kirim('#fp', function (v, f) {
      v.jenis_layanan = $$('[data-lay]:checked', f).map(function (x) { return x.value; }).join(', ');
      if (id) v.id_proyek = id;
      return api('proyekSimpan', v, id ? undefined : (f.dataset.cid = f.dataset.cid || uid())).then(function (r) { toast('Proyek disimpan.'); if (id) return ulang(); location.hash = '#/p/' + r.id_proyek + '/ringkasan'; });
    }, el);
  }

  function detail(id, tab) {
    var el, data;
    return halaman('Detail Proyek', 'Memuat...', 'proyek', 'proyekGet', { id_proyek: id }, function (d) {
      var p = d.proyek, tabs = [['ringkasan', 'Ringkasan'], ['admt', 'Data ADMT'], ['titik', 'Titik Mata Air'], ['pompa', 'Pompa']];
      if (bisa('rab')) tabs.push(['rab', 'RAB']);
      tabs.push(['jadwal', 'Jadwal'], ['log', 'Log Bor'], ['ba', 'Berita Acara']);
      $('.top h1').textContent = p.kode_proyek; $('.top .sub').textContent = p.nama_klien;
      return '<div class="baris"><span>' + lencana(d.status) + '</span><span class="sub">' + esc([p.diameter_casing && 'Casing ' + p.diameter_casing + '"', p.alamat_lokasi].filter(Boolean).join(' • ')) + '</span></div><div class="tab">' + tabs.map(function (t) { return '<a href="#/p/' + id + '/' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="tabisi">' + '</div>';
    }, function (d, root) { var box = $('#tabisi', root); box.style.cssText = 'display:flex;flex-direction:column;gap:16px'; (TAB[tab] || TAB.ringkasan)(box, d, id); pasangBerkas(box); });
  }
  var TAB = {};
  TAB.ringkasan = function (box, d, id) {
    var p = d.proyek;
    box.innerHTML = (bisa('proyek.w') ? formProyek(p) : '<div class="kartu">' + tabel(['Data', 'Isi'], DEF_PROYEK.map(function (f) { return [esc(f[1]), esc(p[f[0]] || '-')]; })) + '</div>') +
      '<div class="kartu"><h3>Foto Lokasi</h3>' + tombolBerkas(p.foto_lokasi_url, 'Unduh foto') + (bisa('proyek.w') ? '<input type="file" accept="image/*" capture="environment" id="foto" aria-label="Foto lokasi">' : '') + '</div>' +
      (bisa('proyek.w') && d.status !== 'Batal' ? '<button class="bahaya" data-batal>Batalkan Proyek</button>' : '');
    if (bisa('proyek.w')) {
      pasangFormProyek(box, id);
      $('#foto', box).onchange = function () { var f = this.files[0]; jalankan(this, function () { return kompres(f).then(function (x) { return api('proyekFoto', { id_proyek: id, foto: x }); }).then(function () { toast('Foto tersimpan.'); return ulang(); }); }); };
      klik('[data-batal]', function () { var a = prompt('Alasan pembatalan proyek:'); if (a) return api('proyekSimpan', { id_proyek: id, status_proyek: 'Batal', alasan: a }).then(ulang); }, box);
    }
  };

  /* ---------- ADMT ---------- */
  var konturAktif = null;
  TAB.admt = function (box, d, id) {
    var an = d.analisis, z = an ? JSON.parse(an.klasifikasi_batuan) : null;
    box.innerHTML = (bisa('admt.w') ? '<form id="fu" class="kartu"><h3>Unggah Data ADMT</h3><p class="sub">CSV, DAT, TSV, TEMP, smooth_, dan processing_fix_config*.txt. Pilih beberapa berkas sekaligus.</p><input type="file" name="berkas" multiple accept=".csv,.dat,.tsv,.temp,.txt,.json" required aria-label="Berkas ADMT"><button type="submit">Proses Berkas</button></form>' : '') +
      (d.admt.length ? '<div class="kartu"><h3>Kontur 2D</h3>' + fields([['id_data', 'Pengukuran', 'select', d.admt.map(function (a) { return [a.id_data, a.nama_file + ' (' + a.jumlah_titik + ' titik, ' + a.kedalaman_maks + ' m)']; }).reverse()], ['mode', 'Mode', 'select', [['perkiraan', 'Kontur Perkiraan (Mode Aplikasi)'], ['alat', 'Kontur Alat (berkas smooth_)'], ['mentah', 'Nilai E Mentah (logaritmik)']]]]) + '<div class="grid"><label>Skala min<input id="smin" type="number" step="any" placeholder="otomatis"></label><label>Skala maks<input id="smax" type="number" step="any" placeholder="otomatis"></label></div><span class="lencana" id="info">Sentuh kontur untuk melihat nilai</span><div class="gulir"><canvas id="kontur"></canvas></div><button class="garis" data-png="kontur">Ekspor PNG</button></div><div class="kartu"><h3>Kurva Vertikal</h3><div class="aksi" id="pilih"></div><canvas id="kurva"></canvas><button class="garis" data-png="kurva">Ekspor PNG</button></div>' +
        (bisa('admt.w') ? '<button id="hit">Hitung Rekomendasi Zona Bor</button>' : '') : '<p class="kosong">Belum ada data ADMT.</p>') +
      (an ? '<div class="dua">' + ['a', 'b'].map(function (k) { var x = z[k]; return '<div class="kartu"><h3>Rekomendasi ' + k.toUpperCase() + (k === 'a' ? ' (20–80 m)' : ' (&gt; 80 m)') + '</h3>' + (x ? '<div class="baris"><b>Titik ' + esc(x.titik) + '</b><span class="lencana">' + (x.manual ? 'Diubah surveyor' : 'Skor ' + x.skor + '/100') + '</span></div>' + tabel(['Kedalaman', 'Screen', 'Grouting'], [[x.bawah + ' m', x.atas + '–' + x.bawah + ' m', '0–' + x.grouting + ' m']]) + (x.tds ? '<span class="lencana kuning">Perlu Verifikasi TDS</span>' : '') + '<span class="sub">Saran kekerasan batuan: ' + esc(x.batuan) + '</span>' : '<p>Tidak ada zona yang memenuhi kriteria.</p>') + (bisa('admt.w') ? '<button class="garis" data-ubah="' + k.toUpperCase() + '">Ubah dengan alasan</button>' : '') + '</div>'; }).join('') + '</div><div id="fubah"></div>' +
        '<div class="kartu"><h3>Narasi Interpretasi</h3><textarea id="narasi" rows="5"' + (bisa('admt.w') ? '' : ' readonly') + '>' + esc(an.narasi_ai) + '</textarea>' + (bisa('admt.w') ? '<div class="aksi"><button class="garis" data-ai>Buat draf dengan AI</button><button data-nsimpan>Simpan Narasi</button></div>' : '') + '<p class="sub">Skor adalah hasil interpretasi, bukan jaminan volume atau debit air.</p></div>' : '');
    kirim('#fu', function (v, f) {
      return Promise.all(Array.from(f.elements.berkas.files).map(function (x) { return x.text().then(function (t) { return { name: x.name, text: t }; }); }))
        .then(function (files) { return api('admtUnggah', { id_proyek: id, files: files }); }).then(function (r) { toast(r.titik ? r.titik + ' titik, ' + r.kedalaman + ' m terbaca.' : 'Berkas tersimpan.'); return ulang(); });
    }, box);
    if (!d.admt.length) return;
    var raw, sel = $('[name=id_data]', box), mode = $('[name=mode]', box), pilih = [];
    function gambar() {
      var m = matriksTampil(raw, mode.value), cv = $('#kontur', box);
      if (!m) { cv.width = 800; cv.height = 80; var g = cv.getContext('2d'); g.font = '16px sans-serif'; g.fillText('Unggah berkas smooth_ untuk Kontur Alat.', 20, 45); konturAktif = null; return; }
      var o = { log: mode.value === 'mentah', label: mode.options[mode.selectedIndex].text, info: function (t) { $('#info', box).textContent = t; } };
      if ($('#smin', box).value !== '') o.min = Number($('#smin', box).value);
      if ($('#smax', box).value !== '') o.max = Number($('#smax', box).value);
      gambarKontur(cv, m, o); konturAktif = { id: id, png: cv.toDataURL('image/png'), label: o.label };
      try { localStorage.setItem('kontur_' + id, JSON.stringify(konturAktif)); } catch (e) {}
    }
    function kurva() { gambarKurva($('#kurva', box), raw.e, pilih); }
    function ambil() {
      return muat('admtData', { id_proyek: id, id_data: sel.value }, function (r) {
        raw = r; if (!r.smooth && mode.value === 'alat') mode.value = 'perkiraan'; else if (r.smooth) mode.value = 'alat';
        pilih = z ? [z.a, z.b].filter(Boolean).map(function (x) { return r.e.titik.indexOf(x.titik); }).filter(function (i) { return i >= 0; }) : []; if (!pilih.length) pilih = [0];
        $('#pilih', box).innerHTML = r.e.titik.map(function (t, i) { return '<label class="cek"><input type="checkbox" value="' + i + '"' + (pilih.indexOf(i) >= 0 ? ' checked' : '') + '>' + esc(t) + '</label>'; }).join('');
        $$('#pilih input', box).forEach(function (c) { c.onchange = function () { pilih = $$('#pilih input:checked', box).map(function (x) { return +x.value; }); kurva(); }; });
        gambar(); kurva();
      }).catch(function (e) { toast(e.message, true); });
    }
    sel.onchange = ambil; [mode, $('#smin', box), $('#smax', box)].forEach(function (x) { x.onchange = function () { if (raw) gambar(); }; }); ambil();
    klik('[data-png]', function (b) { var a = document.createElement('a'); a.href = $('#' + b.dataset.png, box).toDataURL('image/png'); a.download = d.proyek.kode_proyek + '_' + b.dataset.png + '.png'; a.click(); }, box);
    klik('#hit', function () { return api('analisisHitung', { id_proyek: id, id_data: sel.value }).then(function () { toast('Rekomendasi dihitung.'); return ulang(); }); }, box);
    klik('[data-ubah]', function (b) {
      var k = b.dataset.ubah, x = z[k.toLowerCase()] || {};
      $('#fubah', box).innerHTML = '<form class="kartu" id="fu2"><h3>Ubah Rekomendasi ' + k + '</h3>' + fields([['titik', 'Titik', 'text', 0, 1], ['atas', 'Screen atas (m)', 'number', 0, 1], ['bawah', 'Screen bawah / kedalaman (m)', 'number', 0, 1], ['grouting', 'Grouting (m)', 'number', 0, 1], ['alasan', 'Alasan (dicatat di audit)', 'area', 0, 1]], { titik: x.titik, atas: x.atas, bawah: x.bawah, grouting: x.grouting || 20 }) + '<button type="submit">Simpan Perubahan</button></form>';
      kirim('#fu2', function (v) { v.id_analisis = an.id_analisis; v.opsi = k; return api('analisisUbah', v).then(ulang); }, box);
    }, box);
    klik('[data-ai]', function () { return api('narasiAi', { id_analisis: an.id_analisis }).then(function (r) { $('#narasi', box).value = r.narasi; toast('Draf AI. Tinjau dulu, lalu simpan.'); }); }, box);
    klik('[data-nsimpan]', function () { return api('narasiAi', { id_analisis: an.id_analisis, narasi: $('#narasi', box).value }).then(function () { toast('Narasi disimpan.'); }); }, box);
  };
  function konturSimpanan(id) { if (konturAktif && konturAktif.id === id) return konturAktif; try { return JSON.parse(localStorage.getItem('kontur_' + id)); } catch (e) { return null; } }

  /* ---------- titik mata air & LAP-01 ---------- */
  var DEF_TITIK = [['nama_titik', 'Nama Titik', 'text', 0, 1], ['lokasi', 'Lokasi'], ['latitude', 'Lintang'], ['longitude', 'Bujur'], ['amsl_m', 'AMSL (m)', 'number'], ['jarak_utara_m', 'Ukuran Utara (m)', 'number'], ['jarak_selatan_m', 'Ukuran Selatan (m)', 'number'], ['jarak_timur_m', 'Ukuran Timur (m)', 'number'], ['jarak_barat_m', 'Ukuran Barat (m)', 'number'], ['radius_m', 'Radius rata-rata (m)', 'number'], ['taa_m', 'TAA (m)', 'number'], ['tab_m', 'TAB (m)', 'number'], ['tal_m', 'TAL (m)', 'number'], ['respon_awug', 'Catatan AWUG', 'area'], ['status_rekomendasi', 'Status', 'select', ['Direkomendasikan', 'Cadangan', 'Tidak']], ['alasan', 'Alasan status', 'area']];
  TAB.titik = function (box, d, id) {
    var p = d.proyek, w = bisa('proyek.w');
    box.innerHTML = (d.titik.length ? d.titik.map(function (t) { return '<div class="kartu"><div class="baris"><b>' + t.no_urut + '. ' + esc(t.nama_titik) + '</b>' + lencana(t.status_rekomendasi) + '</div>' + tabel(['TAA', 'TAB', 'TAL'], [[num(t.taa_m), num(t.tab_m), num(t.tal_m)]]) + '<span class="sub">' + esc(t.latitude + ', ' + t.longitude) + '</span><div class="aksi">' + (w ? '<button class="garis" data-edit="' + t.id_titik + '">Ubah</button><button class="garis" data-patok="' + t.id_titik + '">Cetak Kartu Patok</button>' : '') + JSON.parse(t.foto_json || '[]').map(function (f, i) { return tombolBerkas(f, 'Foto ' + (i + 1)); }).join('') + tombolBerkas(t.hasil_lab_url, 'Hasil lab') + '</div></div>'; }).join('') : '<p class="kosong">Belum ada titik.</p>') +
      (w ? '<div id="ft"></div><button id="tambah">+ Cek Lapangan Titik</button><div class="kartu"><h3>Laporan LAP-01</h3><p class="sub">Kontur diambil dari tampilan terakhir di tab Data ADMT.</p><button id="lap">Buat PDF LAP-01</button><div id="hasil" class="aksi"></div></div>' : '');
    function form(t) {
      $('#ft', box).innerHTML = '<form class="kartu" id="ftf"><h3>Cek Lapangan Titik</h3><button type="button" class="garis" data-gps>Ambil GPS</button>' + fields(DEF_TITIK, t) + '<label>Foto titik (maks. 4)<input type="file" name="foto_in" accept="image/*" multiple></label><label>Hasil uji laboratorium (PDF, opsional, butuh online)<input type="file" name="lab_in" accept="application/pdf"></label><button type="submit">Simpan Cek Lapangan</button></form>';
      klik('[data-gps]', function () { return gps($('#ftf', box), 'latitude', 'longitude'); }, box);
      kirim('#ftf', function (v, f) {
        var foto = Array.from(f.elements.foto_in.files).slice(0, 4), lab = f.elements.lab_in.files[0];
        delete v.foto_in; delete v.lab_in; v.id_proyek = id; if (t.id_titik) v.id_titik = t.id_titik;
        return Promise.all(foto.map(kompres)).then(function (a) { v.foto = a; return lab ? dataUrl(lab) : ''; }).then(function (x) { if (x) v.hasil_lab = x; return kirimAtauAntre('titikSimpan', v, 'Titik ' + v.nama_titik + ' • ' + p.kode_proyek); }).then(selesaiKirim);
      }, box);
      $('#ft', box).scrollIntoView();
    }
    klik('#tambah', function () { form({ status_rekomendasi: 'Direkomendasikan' }); }, box);
    klik('[data-edit]', function (b) { form(d.titik.filter(function (t) { return t.id_titik === b.dataset.edit; })[0]); }, box);
    klik('[data-patok]', function (b) {
      var t = d.titik.filter(function (x) { return x.id_titik === b.dataset.patok; })[0], w = window.open('', '_blank');
      if (!w) throw new Error('Izinkan jendela baru untuk mencetak.');
      w.document.write('<style>@page{size:A5}body{font:20px sans-serif;text-align:center}h1{font-size:44px}</style><h1>TITIK ' + esc(t.no_urut) + '</h1><p>LU/LS ' + esc(t.latitude) + '<br>BT ' + esc(t.longitude) + '</p><p>R ' + esc(t.radius_m || '-') + ' m<br>LAA ' + esc(t.taa_m || '-') + ' m • LAB ' + esc(t.tab_m || '-') + ' m</p><p>' + esc(t.tanggal_cek) + '<br>' + esc(t.lokasi) + '<br>AMSL ' + esc(t.amsl_m || '-') + ' m</p><h2>' + esc(p.nama_klien) + '</h2>'); w.document.close(); w.print();
    }, box);
    klik('#lap', function () {
      var k = konturSimpanan(id) || {}, req = { id_proyek: id, kontur: k.png, kontur_label: k.label };
      var buat = function () { return api('lapBuat', req).then(function (r) { $('#hasil', box).innerHTML = tombolBerkas(r.id, 'Unduh PDF') + '<a class="btn garis" target="_blank" rel="noopener" href="' + esc(r.doc_url) + '">Buka Google Docs</a>'; pasangBerkas($('#hasil', box)); toast('LAP-01 selesai.'); }); };
      return buat().catch(function (e) { if (e.kode === 'BEDA_KEDALAMAN' && confirm(e.message + '\n\nTetap terbitkan?')) { req.abaikan_beda = true; return buat(); } throw e; });
    }, box);
  };
  function selesaiKirim(r) { toast(r.terkirim ? 'Tersimpan di server.' : 'Disimpan di HP. Terkirim otomatis saat online.'); return ulang(); }

  /* ---------- pompa ---------- */
  var DEF_HITUNG = [['debit_lpm', 'Debit Target (L/menit)', 'number', 0, 1], ['posisi_m', 'Posisi Pompa (m)', 'number', 0, 1], ['elevasi_m', 'Elevasi Tandon (m)', 'number'], ['dwl_m', 'DWL hasil ukur (m, kosong = 85% posisi)', 'number'], ['casing_inch', 'Diameter Casing', 'select', ['4', '6', '8']], ['fase', 'Fase Listrik', 'select', [['1', '1 Phase (220V)'], ['3', '3 Phase (380V)']]], ['jarak_panel_m', 'Jarak Panel (m)', 'number'], ['pipa_inch', 'Pipa dorong untuk TDH acuan (inci)', 'select', ['1.5', '1', '1.25', '2', '2.5', '3']]];
  function kalkulator(box, awal, id) {
    box.innerHTML = '<form class="kartu" id="fk"><h3>Kalkulator TDH &amp; Kabel</h3>' + fields(DEF_HITUNG, awal) + '<button type="submit">Hitung</button></form><div id="hk" style="display:flex;flex-direction:column;gap:12px"></div>';
    kirim('#fk', function (v) {
      return api('hitungPompa', v).then(function (r) {
        $('#hk', box).innerHTML = '<div class="grid"><div class="kartu"><span class="sub">TDH</span><span class="angka">' + num(r.tdh, 1) + ' m</span></div><div class="kartu"><span class="sub">Daya hidraulik + faktor</span><span class="angka">' + num(r.daya_kw) + ' kW</span></div><div class="kartu"><span class="sub">DWL dipakai</span><b>' + num(r.dwl_m, 1) + ' m</b></div><div class="kartu"><span class="sub">Panjang kabel</span><b>' + num(r.panjang_kabel_m, 0) + ' m</b></div></div><h2>3 Rekomendasi Pompa</h2>' +
          (r.rekomendasi.length ? r.rekomendasi.map(function (x) { return '<div class="kartu"><b>' + esc(x.merek_tipe) + '</b><span class="sub">TDH ' + num(x.tdh, 1) + ' m • debit ' + num(x.debit_lpm, 1) + ' L/menit • ' + esc(x.daya_pk) + ' PK • ' + num(x.arus, 1) + ' A</span>' + (x.kabel ? '<span>Kabel ' + esc(x.kabel.spesifikasi) + ' (drop ' + num(x.kabel.drop_persen) + '%)</span>' + (x.kabel.peringatan ? '<span class="lencana kuning">' + esc(x.kabel.peringatan) + '</span>' : '') : '<span class="lencana merah">Tidak ada kabel di katalog yang memenuhi KHA dan drop ≤ 3%</span>') + (x.harga_jual ? '<b>' + rp(x.harga_jual) + '</b>' : '') + (id && bisa('rab') ? '<button data-rab="' + esc(x.kode_pompa) + '" data-kabel="' + esc(x.kabel ? x.kabel.kode_item : '') + '">Masukkan ke RAB</button>' : '') + '</div>'; }).join('') : '<p class="kosong">Tidak ada pompa di katalog yang lolos kurva, casing, dan fase.</p>');
        klik('[data-rab]', function (b) { return api('rabBuat', { id_proyek: id, opsi: awal.opsi || 'A', kode_pompa: b.dataset.rab, kode_kabel: b.dataset.kabel, posisi_m: v.posisi_m, jarak_panel_m: v.jarak_panel_m }).then(function () { location.hash = '#/p/' + id + '/rab'; }); }, box);
      });
    }, box);
  }
  TAB.pompa = function (box, d, id) {
    if (!bisa('hitung')) { box.innerHTML = '<p class="kosong">Peran Anda hanya melihat katalog di menu Pompa.</p>'; return; }
    var p = d.proyek, z = d.analisis ? JSON.parse(d.analisis.klasifikasi_batuan) : {}, x = z.a || z.b;
    var debit = p.kebutuhan_air_m3_hari ? Math.round(p.kebutuhan_air_m3_hari * 1000 / ((p.jam_pompa_hari || 8) * 60) * 10) / 10 : '';
    kalkulator(box, { debit_lpm: debit, posisi_m: x ? Math.max(1, x.bawah - 10) : '', elevasi_m: 5, casing_inch: p.diameter_casing || '6', fase: '1', jarak_panel_m: 10, opsi: z.a ? 'A' : 'B' }, id);
  };
  var JENIS_KAT = {
    pompa: ['Pompa', 'kode_pompa', ['kode_pompa', 'merek_tipe', 'diameter_pompa_inch', 'daya_pk', 'daya_kw', 'fase_listrik', 'arus_ampere', 'head_min_m', 'head_max_m', 'debit_lpm', 'pipa_dorong_inch', 'kurva_json', 'harga_modal', 'harga_jual']],
    kabel: ['Kabel & Panel', 'kode_item', ['kode_item', 'kategori', 'jenis_kabel', 'spesifikasi', 'jumlah_inti', 'penampang_mm2', 'kha_ampere', 'resistansi_ohm_km', 'layak_terendam', 'harga_modal', 'harga_jual']],
    harga: ['Harga Bor & Material', 'kode_item', ['kode_item', 'kategori', 'nama_item', 'diameter_inch', 'kekerasan_batuan', 'satuan', 'harga_modal', 'harga_jual']]
  };
  var jenisKat = 'pompa';
  function halPompa() {
    var w = bisa('katalog.w'), j = JENIS_KAT[jenisKat];
    return halaman('Pompa & Katalog', 'Kalkulator dan master harga', 'pompa', 'katalog', { jenis: jenisKat }, function (rows) {
      var cols = j[2].filter(function (c) { return lihatModal() || c !== 'harga_modal'; });
      return (bisa('hitung') ? '<div id="kalk" style="display:flex;flex-direction:column;gap:12px"></div>' : '') + '<div class="tab">' + Object.keys(JENIS_KAT).map(function (k) { return '<a href="#" data-j="' + k + '" class="' + (k === jenisKat ? 'on' : '') + '">' + JENIS_KAT[k][0] + '</a>'; }).join('') + '</div>' +
        (w ? '<div class="aksi"><button data-item="">+ Tambah Item</button><label class="btn garis">Impor CSV<input type="file" id="csv" accept=".csv" hidden></label></div><p class="sub">Judul kolom CSV: ' + j[2].join(', ') + '.' + (jenisKat === 'pompa' ? ' kurva_json: [[head,debit_lpm],...] 3–5 pasang.' : '') + '</p><div id="fi"></div>' : '') +
        (rows.length ? rows.map(function (r) { return '<div class="kartu"><div class="baris"><b>' + esc(r.merek_tipe || r.nama_item || (r.jenis_kabel + ' ' + r.spesifikasi)) + '</b><span class="lencana">' + esc(r[j[1]]) + '</span></div><span class="sub">' + (jenisKat === 'pompa' ? esc(r.daya_pk + ' PK • fase ' + r.fase_listrik + ' • head ' + r.head_min_m + '–' + r.head_max_m + ' m') : esc(r.kategori + (r.penampang_mm2 ? ' • ' + r.penampang_mm2 + ' mm²' : r.satuan ? ' • per ' + r.satuan : ''))) + '</span><b>' + (Number(r.harga_jual) ? rp(r.harga_jual) : 'Harga jual belum diisi') + '</b>' + (w ? '<button class="garis" data-item="' + esc(r[j[1]]) + '">Ubah</button>' : '') + '</div>'; }).join('') : '<p class="kosong">Katalog masih kosong.</p>');
    }, function (rows, el) {
      if (bisa('hitung')) kalkulator($('#kalk', el), { casing_inch: '6', fase: '1', elevasi_m: 5, jarak_panel_m: 10 });
      klik('[data-j]', function (a) { jenisKat = a.dataset.j; return ulang(); }, el);
      klik('[data-item]', function (b) {
        var r = rows.filter(function (x) { return x[j[1]] === b.dataset.item; })[0] || {};
        $('#fi', el).innerHTML = '<form class="kartu" id="fif">' + fields(j[2].map(function (c) { return [c, c.replace(/_/g, ' ')]; }), r) + '<button type="submit">Simpan Item</button></form>';
        kirim('#fif', function (v) { return api('katalogSimpan', { jenis: jenisKat, item: v }).then(function () { toast('Tersimpan.'); return ulang(); }); }, el); $('#fi', el).scrollIntoView();
      }, el);
      var csv = $('#csv', el);
      if (csv) csv.onchange = function () { var f = this.files[0]; jalankan(null, function () { return f.text().then(function (t) { var a = bacaCsv(t), h = a.shift().map(function (x) { return x.trim(); }); return api('katalogImpor', { jenis: jenisKat, rows: a.map(function (r) { var o = {}; h.forEach(function (k, i) { o[k] = r[i] || ''; }); return o; }) }); }).then(function (r) { if (r.gagal.length) alert(r.masuk + ' baris masuk.\n' + r.gagal.join('\n')); else toast(r.masuk + ' baris masuk.'); return ulang(); }); }); };
    });
  }
  function lihatModal() { return U().role === 'Direktur' || U().role === 'Keuangan'; }
  function bacaCsv(t) {
    var sep = t.split('\n')[0].indexOf(';') >= 0 ? ';' : ',', out = [], row = [], cur = '', q = false;
    t = t.replace(/^﻿/, '');
    for (var i = 0; i < t.length; i++) { var c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"') q = true; else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n') { row.push(cur.replace(/\r$/, '')); out.push(row); row = []; cur = ''; } else cur += c; }
    if (cur || row.length) { row.push(cur); out.push(row); }
    return out.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  }

  /* ---------- RAB & invoice ---------- */
  TAB.rab = function (box, d, id) {
    if (!bisa('rab')) { box.innerHTML = '<p class="kosong">Tidak tersedia untuk peran Anda.</p>'; return; }
    var list = d.rab.slice().reverse();
    box.innerHTML = '<form class="kartu" id="fr"><h3>Buat RAB dari Rekomendasi</h3>' + fields([['opsi', 'Sumber kedalaman', 'select', [['A', 'Rekomendasi A'], ['B', 'Rekomendasi B']]], ['kekerasan', 'Kekerasan batuan (tarif)', 'select', [['', 'Ikuti saran analisis'], 'Lunak', 'Sedang', 'Keras']]]) + '<button type="submit">Buat RAB</button><p class="sub">Untuk menyertakan pompa dan kabel, pakai tombol Masukkan ke RAB di tab Pompa.</p></form>' +
      list.map(function (r) {
        var kunci = r.status_penawaran === 'Direvisi', items = JSON.parse(r.item_json), inv = d.invoice.filter(function (i) { return i.id_rab === r.id_rab; });
        return '<div class="kartu" data-rab="' + r.id_rab + '"><div class="baris"><b>' + esc(r.no_penawaran) + ' • Rek. ' + esc(r.opsi_rekomendasi) + '</b>' + lencana(r.status_penawaran) + '</div><div class="gulir"><table><thead><tr><th>Uraian</th><th>Qty</th><th>Satuan</th><th>Harga jual</th><th>Jumlah</th></tr></thead><tbody>' + items.map(function (i) { return '<tr data-kode="' + esc(i.kode) + '" data-modal="' + esc(i.harga_modal) + '"><td><input data-k="uraian" value="' + esc(i.uraian) + '" style="min-width:180px" aria-label="Uraian"></td><td><input data-k="qty" type="number" step="any" value="' + i.qty + '" aria-label="Qty"></td><td><input data-k="satuan" value="' + esc(i.satuan) + '" aria-label="Satuan"></td><td><input data-k="harga_jual" type="number" step="any" value="' + i.harga_jual + '" aria-label="Harga jual"></td><td>' + rp(i.jumlah) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<label>PPN %<input data-ppn type="number" step="any" value="' + r.ppn_persen + '"></label><div class="baris"><span>Total ' + rp(r.total_jual) + ' • Margin ' + num(r.margin_persen) + '%</span><b class="angka">' + rp(r.grand_total) + '</b></div>' +
          (kunci ? '' : '<div class="aksi"><button class="garis" data-baris>+ Baris</button><button data-simpan>Simpan Perubahan</button></div>' + fields([['status', 'Status penawaran', 'select', ['Draf', 'Terkirim', 'Disetujui', 'Ditolak']]], { status: r.status_penawaran })) +
          '<div class="aksi"><button class="garis" data-pdf>Buat PDF Penawaran</button>' + tombolBerkas(r.pdf_penawaran_url, 'Unduh PDF') + '<a class="btn garis" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(d.proyek.no_wa_klien).replace(/\D/g, '').replace(/^0/, '62')) + '?text=' + encodeURIComponent('Yth. ' + d.proyek.nama_klien + ', penawaran ' + r.no_penawaran + ' senilai ' + rp(r.grand_total) + '.') + '">Kirim WhatsApp</a>' + (r.status_penawaran === 'Disetujui' && !inv.length ? '<button data-inv>Buat Invoice Termin</button>' : '') + '</div>' +
          inv.map(kartuInvoice).join('') + '</div>';
      }).join('');
    kirim('#fr', function (v) { return api('rabBuat', { id_proyek: id, opsi: v.opsi, kekerasan: v.kekerasan }).then(ulang); }, box);
    $$('[data-rab]', box).forEach(function (k) {
      var rid = k.dataset.rab;
      klik('[data-baris]', function () { var tr = document.createElement('tr'); tr.dataset.kode = ''; tr.dataset.modal = '0'; tr.innerHTML = ['uraian', 'qty', 'satuan', 'harga_jual'].map(function (n) { return '<td><input data-k="' + n + '" aria-label="' + n + '"></td>'; }).join('') + '<td>-</td>'; $('tbody', k).appendChild(tr); }, k);
      klik('[data-simpan]', function () { var items = $$('tbody tr', k).map(function (tr) { var o = { kode: tr.dataset.kode, harga_modal: tr.dataset.modal }; $$('[data-k]', tr).forEach(function (i) { o[i.dataset.k] = i.value; }); return o; }); return api('rabSimpan', { id_rab: rid, items: items, ppn_persen: $('[data-ppn]', k).value }).then(function () { toast('RAB disimpan.'); return ulang(); }); }, k);
      var st = $('[name=status]', k); if (st) st.onchange = function () { jalankan(st, function () { return api('rabStatus', { id_rab: rid, status: st.value }).then(function () { st.blur(); return ulang(); }); }); };
      klik('[data-pdf]', function () { return api('rabPdf', { id_rab: rid }).then(function (r) { return bukaBerkas(r.id).then(ulang); }); }, k);
      klik('[data-inv]', function () { return api('invoiceBuat', { id_rab: rid }).then(ulang); }, k);
    });
    pasangInvoice(box);
  };
  function kartuInvoice(i) { return '<div class="kartu"><div class="baris"><b>' + esc(i.no_invoice) + ' (' + i.persen + '%)</b>' + lencana(i.status) + '</div><span>' + rp(i.nilai) + ' • jatuh tempo ' + esc(i.jatuh_tempo) + '</span>' + fields([['inv', 'Status pembayaran', 'select', ['Belum Bayar', 'Sebagian', 'Lunas', 'Batal']]], { inv: i.status }).replace('name="inv"', 'data-bayar="' + i.id_invoice + '"') + '<div class="aksi"><button class="garis" data-ipdf="' + i.id_invoice + '">Buat PDF Invoice</button>' + tombolBerkas(i.pdf_url, 'Unduh') + '</div></div>'; }
  function pasangInvoice(box) {
    $$('[data-bayar]', box).forEach(function (s) { s.onchange = function () { jalankan(s, function () { return api('invoiceBayar', { id_invoice: s.dataset.bayar, status: s.value }).then(function () { s.blur(); return ulang(); }); }); }; });
    klik('[data-ipdf]', function (b) { return api('invoicePdf', { id_invoice: b.dataset.ipdf }).then(function (r) { return bukaBerkas(r.id).then(ulang); }); }, box);
  }
  function halRab() {
    return halaman('RAB & Invoice', 'Penawaran dan termin', 'rab', 'rabList', {}, function (d) {
      return '<h2>Penawaran</h2>' + (d.rab.length ? d.rab.map(function (r) { return '<a class="kartu" href="#/p/' + r.id_proyek + '/rab"><div class="baris"><b>' + esc(r.no_penawaran) + '</b>' + lencana(r.status_penawaran) + '</div><span class="sub">' + esc(r.proyek) + '</span><b>' + rp(r.grand_total) + '</b></a>'; }).join('') : '<p class="kosong">Belum ada penawaran. Buat dari tab RAB di detail proyek.</p>') +
        '<h2>Invoice</h2><div class="kartu">' + tabel(['No', 'Proyek', 'Nilai', 'Status'], d.invoice.map(function (i) { return ['<a href="#/p/' + i.id_proyek + '/rab">' + esc(i.no_invoice) + '</a>', esc(i.proyek), rp(i.nilai), lencana(i.status)]; })) + '</div>';
    });
  }

  /* ---------- lapangan ---------- */
  TAB.jadwal = function (box, d, id) {
    var w = bisa('lapangan.w'), z = d.analisis ? JSON.parse(d.analisis.klasifikasi_batuan) : {}, x = z.a || z.b;
    if (!d.jadwal.length) {
      box.innerHTML = w ? '<form class="kartu" id="fj"><h3>Buat Rencana Kerja (6 Tahap)</h3>' + fields([['target_kedalaman', 'Target kedalaman (m)', 'number', 0, 1], ['tgl_mulai', 'Tanggal mulai', 'date', 0, 1], ['pic_lapangan', 'PIC Lapangan']], { target_kedalaman: x ? x.bawah : '', tgl_mulai: hariIni() }) + '<button type="submit">Buat Jadwal</button></form>' : '<p class="kosong">Belum ada jadwal.</p>';
      kirim('#fj', function (v) { v.id_proyek = id; return api('jadwalBuat', v).then(ulang); }, box); return;
    }
    box.innerHTML = d.jadwal.map(function (j, i) { return '<form class="kartu" data-j="' + j.id_jadwal + '"><div class="baris"><b>' + (i + 1) + '. ' + esc(j.tahapan) + '</b>' + lencana(j.status_tahap) + '</div><span class="sub">' + esc(j.tgl_mulai + ' s/d ' + j.tgl_deadline + ' • PIC ' + j.pic_lapangan) + '</span>' + (w ? fields([['progres_persen', 'Progres (%)', 'number'], ['tgl_deadline', 'Deadline', 'date'], ['pic_lapangan', 'PIC']], j) + '<button type="submit" class="garis">Simpan</button>' : '<span>Progres ' + j.progres_persen + '%</span>') + '</form>'; }).join('');
    kirim('[data-j]', function (v, f) { v.id_jadwal = f.dataset.j; return api('jadwalSimpan', v).then(function () { toast('Jadwal disimpan.'); return ulang(); }); }, box);
  };
  var DEF_LOG = [['tanggal', 'Tanggal', 'date', 0, 1], ['hari_ke', 'Hari Ke-', 'number'], ['kedalaman_awal', 'Kedalaman Awal (m)', 'number', 0, 1], ['kedalaman_akhir', 'Kedalaman Akhir (m)', 'number', 0, 1], ['formasi_batuan', 'Formasi Batuan'], ['kekerasan_batuan', 'Kekerasan', 'select', ['Lunak', 'Sedang', 'Keras']], ['swl_m', 'SWL (m)', 'number'], ['dwl_m', 'DWL (m)', 'number'], ['debit_lps', 'Debit (L/detik)', 'number'], ['tds_ppm', 'TDS (ppm)', 'number'], ['ph_air', 'pH', 'number'], ['catatan', 'Catatan', 'area']];
  TAB.log = function (box, d, id) {
    var akhir = d.log[d.log.length - 1];
    box.innerHTML = (bisa('lapangan.w') ? '<form class="kartu" id="fl"><h3>Log Bor Harian</h3>' + fields(DEF_LOG, { tanggal: hariIni(), hari_ke: d.log.length + 1, kedalaman_awal: akhir ? akhir.kedalaman_akhir : 0 }) + '<label>Foto sampel cutting<input type="file" name="foto_in" accept="image/*" capture="environment"></label><button type="submit">Simpan Log Harian</button></form>' : '') +
      d.log.slice().reverse().map(function (l) { return '<div class="kartu"><div class="baris"><b>Hari ' + esc(l.hari_ke) + ' • ' + esc(l.tanggal) + '</b><span class="lencana">' + esc(l.kedalaman_awal + '–' + l.kedalaman_akhir + ' m') + '</span></div><span class="sub">' + esc([l.formasi_batuan, l.kekerasan_batuan, l.swl_m && 'SWL ' + l.swl_m, l.dwl_m && 'DWL ' + l.dwl_m, l.debit_lps && l.debit_lps + ' L/dtk', l.tds_ppm && 'TDS ' + l.tds_ppm, l.ph_air && 'pH ' + l.ph_air].filter(Boolean).join(' • ')) + '</span><span>' + esc(l.catatan) + '</span>' + tombolBerkas(l.foto_url, 'Foto') + '</div>'; }).join('');
    kirim('#fl', function (v, f) { var foto = f.elements.foto_in.files[0]; delete v.foto_in; v.id_proyek = id; return kompres(foto).then(function (x) { v.foto = x; return kirimAtauAntre('logSimpan', v, 'Log bor ' + v.tanggal + ' • ' + d.proyek.kode_proyek); }).then(selesaiKirim); }, box);
  };
  TAB.ba = function (box, d, id) {
    var boleh = ['BA-01', 'BA-02', 'BA-03'].filter(function (j) { return bisa({ 'BA-01': 'ba01', 'BA-02': 'ba02', 'BA-03': 'ba03' }[j]); });
    var z = d.analisis ? JSON.parse(d.analisis.klasifikasi_batuan) : {}, x = z.a || z.b || {}, l = d.log[d.log.length - 1] || {};
    box.innerHTML = d.ba.map(function (b) { return '<div class="kartu"><div class="baris"><b>' + esc(b.jenis_ba) + ' • ' + esc(b.nomor_surat) + '</b><span class="sub">' + esc(b.tanggal_ba) + '</span></div>' + tombolBerkas(b.pdf_url, 'Unduh PDF') + '</div>'; }).join('') +
      (boleh.length ? '<div class="kartu">' + fields([['jenis', 'Buat berita acara', 'select', boleh]]) + '<form id="fb"></form></div>' : '') +
      (d.garansi ? '<div class="kartu"><h3>Sertifikat Garansi</h3><span>Berlaku sampai ' + esc(d.garansi.tgl_akhir_garansi) + '</span>' + tombolBerkas(d.garansi.sertifikat_pdf_url, 'Unduh Sertifikat') + '</div>' : '');
    if (!boleh.length) return;
    var sel = $('[name=jenis]', box), f = $('#fb', box);
    function isi() {
      var j = sel.value, def = { 'BA-01': [['catatan', 'Catatan', 'area']], 'BA-02': [['kedalaman_aktual', 'Kedalaman aktual (m)', 'number', 0, 1], ['screen', 'Posisi screen'], ['swl', 'SWL (m)', 'number'], ['dwl', 'DWL (m)', 'number'], ['debit', 'Debit uji (L/detik)', 'number'], ['tds', 'TDS (ppm)', 'number'], ['ph', 'pH', 'number'], ['catatan', 'Catatan', 'area']], 'BA-03': [['pekerjaan', 'Pekerjaan selesai', 'area', 0, 1], ['pompa', 'Pompa terpasang', 'area']] }[j];
      f.innerHTML = fields(def, { kedalaman_aktual: l.kedalaman_akhir, screen: x.atas !== undefined ? x.atas + '–' + x.bawah + ' m' : '', swl: l.swl_m, dwl: l.dwl_m, debit: l.debit_lps, tds: l.tds_ppm, ph: l.ph_air }) + (j === 'BA-01' ? '<p class="sub">Skor potensi akuifer dan grafik kontur ADMT merupakan hasil interpretasi geofisika, bukan jaminan mutlak atas volume atau debit air.</p>' : '') +
        ['perusahaan', 'klien'].map(function (w) { return '<div><b>Tanda Tangan ' + (w === 'klien' ? 'Klien (PIC)' : 'Perusahaan') + '</b><canvas class="ttd" data-ttd="' + w + '"></canvas><button type="button" class="garis" data-hapus="' + w + '">Bersihkan</button></div>'; }).join('') + '<button type="submit">Sahkan ' + j + '</button>';
      $$('[data-ttd]', f).forEach(ttdPad);
      klik('[data-hapus]', function (b) { var c = $('[data-ttd=' + b.dataset.hapus + ']', f); c.width = c.width; ttdPad(c); delete c.dataset.isi; }, f);
    }
    sel.onchange = isi; isi();
    f.onsubmit = function (ev) {
      ev.preventDefault();
      jalankan($('button[type=submit]', f), function () {
        var a = $('[data-ttd=perusahaan]', f), b = $('[data-ttd=klien]', f);
        if (!a.dataset.isi || !b.dataset.isi) throw new Error('Kedua tanda tangan wajib diisi.');
        var k = sel.value === 'BA-01' ? konturSimpanan(id) || {} : {};
        return kirimAtauAntre('baSimpan', { id_proyek: id, jenis_ba: sel.value, tanggal_ba: hariIni(), data: Object.fromEntries(new FormData(f)), ttd_perusahaan: a.toDataURL('image/png'), ttd_klien: b.toDataURL('image/png'), kontur: k.png, kontur_label: k.label }, sel.value + ' • ' + d.proyek.kode_proyek).then(selesaiKirim);
      });
    };
  };

  /* ---------- garansi, pengaturan, pengguna, lainnya ---------- */
  function halGaransi() {
    return halaman('Garansi & Servis', 'Jadwal pemeliharaan berkala', 'garansi', 'garansiList', {}, function (list) {
      return list.length ? list.map(function (g) {
        return '<div class="kartu"><div class="baris"><b>' + esc(g.kode_proyek) + ' • ' + esc(g.nama_klien) + '</b><span class="sub">Garansi s/d ' + esc(g.tgl_akhir_garansi) + '</span></div>' + tombolBerkas(g.sertifikat_pdf_url, 'Sertifikat') +
          ['6', '12'].map(function (j) { return '<div class="baris"><span>Servis ' + j + ' bulan: ' + esc(g['jadwal_servis_' + j + 'bln']) + '</span>' + lencana(g['status_' + j + 'bln']) + '</div><div class="aksi"><a class="btn garis" target="_blank" rel="noopener" href="' + esc(g.wa[j]) + '">Kirim WhatsApp</a>' + (bisa('garansi.w') && g['status_' + j + 'bln'] !== 'Selesai' ? '<button data-spk="' + g.id_garansi + '" data-j="' + j + '">Buat Penawaran &amp; SPK</button>' : '') + '</div>'; }).join('') +
          (g.pengingat.length ? '<span class="sub">Pengingat: ' + g.pengingat.map(function (p) { return p.jenis + ' bln H-' + p.h + ' ' + p.status; }).join(', ') + '</span>' : '') +
          g.spk.map(function (s) { var h = JSON.parse(s.hasil_json || '{}'); return '<div class="kartu"><div class="baris"><b>' + esc(s.no_spk) + '</b>' + lencana(s.status) + '</div><span class="sub">' + esc(s.jenis_servis + ' • ' + s.tanggal + ' ' + s.teknisi) + '</span>' + (s.status === 'Terbuka' && bisa('spk') ? '<form data-sel="' + s.id_spk + '">' + ['Panel kontrol & kontaktor', 'Arus pompa', 'Debit aktual', 'TDS air', 'Flushing pipa'].map(function (c) { return '<label class="cek"><input type="checkbox" value="' + esc(c) + '">' + esc(c) + '</label>'; }).join('') + '<label>Catatan hasil<textarea name="catatan" required></textarea></label><button type="submit">Selesaikan SPK</button></form>' : '<span>' + esc(h.catatan || '') + '</span>') + '</div>'; }).join('') + '</div>';
      }).join('') : '<p class="kosong">Garansi dibuat otomatis setelah BA-03 disahkan.</p>';
    }, function (list, el) {
      klik('[data-spk]', function (b) { var t = prompt('Nama teknisi:'); if (t === null) return; return api('spkBuat', { id_garansi: b.dataset.spk, jenis: b.dataset.j, teknisi: t }).then(ulang); }, el);
      kirim('[data-sel]', function (v, f) { return api('spkSelesai', { id_spk: f.dataset.sel, catatan: v.catatan, checklist: $$('input:checked', f).map(function (x) { return x.value; }) }).then(ulang); }, el);
    });
  }
  function halPengaturan() {
    return halaman('Pengaturan', 'Perusahaan, dokumen, keuangan, teknis', 'pengaturan', 'pengaturan', {}, function (rows) {
      return ['Perusahaan', 'Dokumen', 'Keuangan', 'Teknis', 'Operasional'].map(function (k) { return '<form class="kartu" data-set><h2>' + k + '</h2>' + fields(rows.filter(function (r) { return r.kategori === k; }).map(function (r) { return [r.key, r.key.replace(/_/g, ' ') + (r.keterangan ? ' — ' + r.keterangan : ''), /templat|catatan|ketentuan|rekening|alamat|diameter/.test(r.key) ? 'area' : 'text']; }), Object.fromEntries(rows.map(function (r) { return [r.key, r.value]; }))) + '<button type="submit">Simpan ' + k + '</button></form>'; }).join('');
    }, function (r, el) { kirim('[data-set]', function (v) { return api('pengaturanSimpan', { isi: v }).then(function () { toast('Pengaturan disimpan.'); }); }, el); });
  }
  function halPengguna() {
    return halaman('Pengguna & Peran', 'Kelola akun', 'pengguna', 'userList', {}, function (list) {
      return '<button data-u="">Tambah Pengguna</button><div id="fu"></div>' + list.map(function (u) { return '<div class="kartu"><div class="baris"><b>' + esc(u.nama) + '</b><span class="lencana">' + esc(u.role) + '</span></div><span class="sub">' + esc(u.email + ' • ' + u.status) + '</span><div class="aksi"><button class="garis" data-u="' + u.id_user + '">Ubah</button><button class="garis" data-reset="' + u.id_user + '">Reset PIN</button></div></div>'; }).join('');
    }, function (list, el) {
      var pin = function (p) { alert('PIN sementara: ' + p + '\nCatat dan sampaikan ke pengguna. PIN ini hanya tampil sekali.'); };
      klik('[data-u]', function (b) {
        var u = list.filter(function (x) { return x.id_user === b.dataset.u; })[0] || { role: 'Survei', status: 'Aktif' };
        $('#fu', el).innerHTML = '<form class="kartu" id="fuf">' + fields([['nama', 'Nama', 'text', 0, 1], ['email', 'Email', 'email', 0, 1], ['no_wa', 'WhatsApp', 'tel'], ['role', 'Peran', 'select', ['Direktur', 'Survei', 'Bor', 'Keuangan']], ['status', 'Status', 'select', ['Aktif', 'Nonaktif']]], u) + '<button type="submit">Simpan</button></form>';
        kirim('#fuf', function (v) { if (u.id_user) v.id_user = u.id_user; return api('userSimpan', v).then(function (r) { if (r.pin_sementara) pin(r.pin_sementara); return ulang(); }); }, el);
      }, el);
      klik('[data-reset]', function (b) { if (confirm('Reset PIN? Semua sesi pengguna ini berakhir.')) return api('userResetPin', { id_user: b.dataset.reset }).then(function (r) { pin(r.pin_sementara); }); }, el);
    });
  }
  function lainnya() {
    kerangka('Lainnya', 'Menu tambahan & akun', 'lainnya', menu().map(function (m) { return '<a class="kartu" href="#/' + m[0] + '">' + m[1] + '</a>'; }).join('') +
      '<button class="garis" id="antre">Antrean kirim</button><a class="kartu" href="#/">Halaman depan</a><a class="kartu" href="#/ganti-pin">Ganti PIN</a><button class="garis" id="pasang">Pasang Aplikasi</button><button class="bahaya" data-keluar>Keluar</button><div class="hak">CAKRA TIRTA v' + CFG.VERSI + ' • © ' + HAK + '</div>');
    klik('[data-keluar]', keluar, $('#isi')); klik('#antre', lihatAntrean);
    klik('#pasang', function () {
      if (window._pasang) { window._pasang.prompt(); return; }
      alert(/iphone|ipad/i.test(navigator.userAgent) ? '1. Ketuk ikon Bagikan di Safari.\n2. Pilih "Tambah ke Layar Utama".\n3. Ketuk "Tambah".' : 'Buka menu browser (⋮), lalu pilih "Pasang aplikasi" atau "Tambahkan ke layar utama". Bila dibuka dari WhatsApp/Instagram, buka dulu di Chrome.');
    });
  }

  /* ---------- router ---------- */
  function arahkan() {
    rute++; var h = location.hash.replace(/^#\/?/, '').split('/'), r = h[0];
    window.scrollTo(0, 0);
    if (r === 'konfirmasi') return konfirmasi(h[1]);
    if (r === '') return landing();
    if (r === 'masuk') return masuk();
    var u = U(); if (!u) { location.hash = '#/masuk'; return; }
    if (r === 'ganti-pin' || u.wajib_ganti_pin) return gantiPin();
    if (r === 'p') return detail(h[1], h[2] || 'ringkasan');
    var boleh = menu().map(function (m) { return m[0]; });
    if (r === 'lainnya') return lainnya();
    if (r === 'proyek-baru' && bisa('proyek.w')) { kerangka('Tambah Proyek', 'Data klien dan lokasi', 'proyek', formProyek({ status_izin: 'Belum', jam_pompa_hari: 8, surveyor: u.nama, tanggal_survei: hariIni() })); return pasangFormProyek($('#isi')); }
    if (boleh.indexOf(r) < 0) { location.hash = '#/beranda'; return; }
    return ({ beranda: beranda, proyek: function () { return daftarProyek('Daftar Proyek', 'proyek', 'ringkasan'); }, pompa: halPompa, rab: halRab, lapangan: function () { return daftarProyek('Lapangan', 'lapangan', 'jadwal'); }, ba: function () { return daftarProyek('Berita Acara', 'ba', 'ba'); }, garansi: halGaransi, pengaturan: halPengaturan, pengguna: halPengguna })[r]();
  }
  window.addEventListener('hashchange', arahkan);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window._pasang = e; });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(function () {});
  arahkan(); sinkron();
})();
