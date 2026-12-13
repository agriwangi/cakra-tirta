/* CAKRA TIRTA v1.0 — kontur 2D dan kurva vertikal (canvas) */
(function () {
  var W = [[29, 78, 216], [6, 182, 212], [22, 163, 74], [234, 179, 8], [220, 38, 38]];
  function warna(f) { f = Math.max(0, Math.min(1, f)) * 4; var i = Math.min(3, Math.floor(f)), t = f - i; return [0, 1, 2].map(function (k) { return Math.round(W[i][k] + (W[i + 1][k] - W[i][k]) * t); }); }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  /* Kontur Perkiraan: E / median per kedalaman, lalu rata-rata bergerak */
  function perkiraan(x, xs, ys) {
    var n = x.m.map(function (r) { var md = median(r) || 1; return r.map(function (v) { return v / md; }); });
    return n.map(function (r, i) { return r.map(function (_, j) { var s = 0, c = 0; for (var a = -ys; a <= ys; a++) for (var b = -xs; b <= xs; b++) if (n[i + a] && n[i + a][j + b] !== undefined) { s += n[i + a][j + b]; c++; } return s / c; }); });
  }
  window.matriksTampil = function (data, mode) {
    if (mode === 'alat') return data.smooth;
    if (mode === 'perkiraan') return { titik: data.e.titik, depth: data.e.depth, m: perkiraan(data.e, 1, 2) };
    return data.e;
  };
  function indeks(arr, v) { for (var i = 1; i < arr.length; i++) if (v <= arr[i]) return [i - 1, i, (v - arr[i - 1]) / (arr[i] - arr[i - 1])]; return [arr.length - 1, arr.length - 1, 0]; }
  window.gambarKontur = function (cv, x, opsi) {
    var log = opsi.log, f = function (v) { return log ? Math.log10(Math.max(v, 1e-6)) : v; };
    var semua = [].concat.apply([], x.m), min = opsi.min !== undefined ? opsi.min : Math.min.apply(null, semua), max = opsi.max !== undefined ? opsi.max : Math.max.apply(null, semua);
    var fmin = f(min), rent = (f(max) - fmin) || 1;
    var Wc = 800, Hc = 480, L = 56, T = 28, R = 12, B = 52, pw = Wc - L - R, ph = Hc - T - B;
    cv.width = Wc; cv.height = Hc; var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, Wc, Hc);
    var sw = 280, sh = 200, off = document.createElement('canvas'); off.width = sw; off.height = sh;
    var og = off.getContext('2d'), img = og.createImageData(sw, sh), nx = x.titik.length, d0 = x.depth[0], d1 = x.depth[x.depth.length - 1];
    for (var py = 0; py < sh; py++) {
      var di = indeks(x.depth, d0 + (d1 - d0) * py / (sh - 1));
      for (var px = 0; px < sw; px++) {
        var fx = (nx - 1) * px / (sw - 1), j0 = Math.floor(fx), j1 = Math.min(nx - 1, j0 + 1), tx = fx - j0;
        var a = x.m[di[0]][j0] * (1 - tx) + x.m[di[0]][j1] * tx, b = x.m[di[1]][j0] * (1 - tx) + x.m[di[1]][j1] * tx;
        var c = warna((f(a + (b - a) * di[2]) - fmin) / rent), k = (py * sw + px) * 4;
        img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
      }
    }
    og.putImageData(img, 0, 0); g.drawImage(off, L, T, pw, ph);
    g.fillStyle = '#0F172A'; g.font = '13px sans-serif'; g.textAlign = 'right';
    for (var t = 0; t <= 4; t++) g.fillText('-' + Math.round(d0 + (d1 - d0) * t / 4) + ' m', L - 6, T + ph * t / 4 + 4);
    g.textAlign = 'center';
    x.titik.forEach(function (n, j) { g.fillText(n, L + (nx > 1 ? pw * j / (nx - 1) : 0), T + ph + 16); });
    g.fillText(opsi.label || '', Wc / 2, 16);
    for (var i = 0; i < 200; i++) { var cc = warna(i / 199); g.fillStyle = 'rgb(' + cc + ')'; g.fillRect(L + i * 2, Hc - 24, 2, 10); }
    g.fillStyle = '#0F172A'; g.textAlign = 'left'; g.fillText(fmt(min), L, Hc - 2); g.textAlign = 'right'; g.fillText(fmt(max), L + 400, Hc - 2);
    function fmt(v) { return Number(v.toPrecision(3)).toString(); }
    cv.onclick = cv.onmousemove = function (ev) {
      var r = cv.getBoundingClientRect(), mx = (ev.clientX - r.left) * Wc / r.width - L, my = (ev.clientY - r.top) * Hc / r.height - T;
      if (mx < -10 || mx > pw + 10 || my < 0 || my > ph || !opsi.info) return;
      var j = Math.max(0, Math.min(nx - 1, Math.round(mx / pw * (nx - 1)))), dep = d0 + (d1 - d0) * my / ph, ii = indeks(x.depth, dep), i = ii[2] > 0.5 ? ii[1] : ii[0];
      opsi.info('Titik ' + x.titik[j] + ' • -' + x.depth[i] + ' m • ' + fmt(x.m[i][j]));
    };
  };
  window.gambarKurva = function (cv, x, pilih) {
    var Wc = 800, Hc = 520, L = 56, T = 20, R = 16, B = 36; cv.width = Wc; cv.height = Hc; var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, Wc, Hc);
    var cols = ['#0B4F6C', '#0E7C86', '#B45309', '#B91C1C', '#15803D'], max = 0, d1 = x.depth[x.depth.length - 1];
    pilih.forEach(function (j) { x.m.forEach(function (r) { max = Math.max(max, r[j]); }); }); max = max || 1;
    g.font = '13px sans-serif'; g.strokeStyle = '#E2E8F0'; g.fillStyle = '#475569';
    for (var t = 0; t <= 4; t++) { var y = T + (Hc - T - B) * t / 4, px = L + (Wc - L - R) * t / 4; g.beginPath(); g.moveTo(L, y); g.lineTo(Wc - R, y); g.stroke(); g.textAlign = 'right'; g.fillText('-' + Math.round(d1 * t / 4) + ' m', L - 6, y + 4); g.textAlign = 'center'; g.fillText(Number((max * t / 4).toPrecision(3)), px, Hc - 18); }
    g.fillText('Nilai E', Wc / 2, Hc - 3);
    pilih.forEach(function (j, n) {
      g.strokeStyle = g.fillStyle = cols[n % cols.length]; g.lineWidth = 2.5; g.beginPath();
      x.depth.forEach(function (d, i) { var X = L + (Wc - L - R) * x.m[i][j] / max, Y = T + (Hc - T - B) * d / d1; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); });
      g.stroke(); g.textAlign = 'left'; g.fillText('Titik ' + x.titik[j], Wc - 110, T + 16 + n * 18);
    });
  };
})();
