# Panduan Pasang CAKRA TIRTA v1.0

PT. Bima Sahabat Bumi · Arsitektur Metode 3 (PWA di Cloudflare Pages + GitHub Pages, backend Google Apps Script)
CAKRA TIRTA © A Mustopa F · 085956686001

## Isi paket

| Berkas | Untuk |
|---|---|
| `Config.gs`, `Kode.gs`, `Auth.gs`, `Data.gs`, `AdmtEngine.gs`, `Pompa.gs`, `Dokumen.gs`, `Reminder.gs`, `Testing.gs`, `appsscript.json` | **UNTUK APPS SCRIPT** (disalin tempel ke editor, tidak masuk GitHub) |
| `CAKRA_TIRTA_v1.0_frontend.zip` (`index.html` di akar, `css/`, `js/`, `icons/`, `manifest.json`, `sw.js`, `_headers`, `.nojekyll`, `robots.txt`) | **MANDIRI / FRONTEND** (diunggah ke GitHub, tampil di Cloudflare Pages dan GitHub Pages) |

## A. Backend (dikerjakan di editor Apps Script)

1. Buka https://script.google.com → **Proyek baru**, beri nama `CAKRA TIRTA`.
2. **Setelan project** (ikon roda gigi) → centang **Tampilkan file manifes "appsscript.json"**. Ganti isinya dengan `appsscript.json` dari paket.
3. Buat berkas skrip satu per satu (ikon **+** → **Skrip**) dengan nama dan isi persis seperti di paket. `Kode.gs` bawaan diganti isinya.
4. (Opsional) **Setelan project → Properti skrip**: tambah `EMAIL_DIREKTUR` bila akun Direktur memakai email lain dari akun Google Anda.
5. Pilih fungsi `setupAwal` → **Jalankan** → setujui izin. Di **Log eksekusi** catat email dan **PIN sementara** Direktur (hanya tampil sekali).
6. (Opsional) jalankan `jalankanSemuaUji`; semua baris harus `LULUS`.
7. **Terapkan → Deployment baru → Aplikasi web**. Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Salin URL yang berakhiran `/exec`.

Pembaruan backend berikutnya (URL tetap): **Terapkan → Kelola deployment → ikon pensil → Versi: Versi baru → Terapkan**.

Kunci opsional di Properti skrip: `WA_TOKEN` (token Fonnte), `GEMINI_API_KEY`, `GEMINI_MODEL`. Jangan pernah menaruhnya di sheet atau kode.

## B. Frontend lewat PowerShell

```powershell
# 1. Cadangan & folder kerja
New-Item -ItemType Directory -Force "$HOME\Documents\CAKRA-TIRTA\v1.0\frontend" | Out-Null
Expand-Archive "$HOME\Downloads\CAKRA_TIRTA_v1.0_frontend.zip" "$HOME\Documents\CAKRA-TIRTA\v1.0\frontend" -Force
cd "$HOME\Documents\CAKRA-TIRTA\v1.0\frontend"
dir   # harus terlihat index.html di sini

# 2. Isi URL /exec (ganti dengan URL Anda)
$url = "https://script.google.com/macros/s/XXXX/exec"
Set-Content js\config.js "window.CFG = { GAS_URL: '$url', VERSI: '1.0' };" -Encoding UTF8

# 3. Unggah ke GitHub (buat dulu repository kosong cakra-tirta)
git init -b main
git add .
git commit -m "v1.0"
git remote add origin https://github.com/<akun>/cakra-tirta.git
git push -u origin main
```

4. GitHub: **Settings → Pages → Deploy from a branch → main / (root) → Save** (alamat cadangan).
5. Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** → pilih repository → framework **None**, build command dan output dikosongkan → **Save and Deploy** (alamat utama).
6. Periksa (hasil benar: 200):

```powershell
(Invoke-WebRequest "https://<proyek>.pages.dev/sw.js" -UseBasicParsing).StatusCode
(Invoke-WebRequest "https://<akun>.github.io/cakra-tirta/sw.js" -UseBasicParsing).StatusCode
```

Rilis berikutnya: salin berkas baru ke folder yang sama, naikkan `CACHE = 'cakra-v1.x'` di `sw.js`, lalu `git add .`, `git commit -m "v1.x"`, `git push`.

**Kembali ke versi lama bila gagal:** `git revert HEAD` lalu `git push` (atau pilih deployment lama di dashboard Cloudflare), dan di Apps Script pilih versi deployment sebelumnya lewat **Kelola deployment**.

## C. Masuk pertama

1. Buka `https://<proyek>.pages.dev/#/masuk`, isi email dan PIN sementara → aplikasi meminta PIN baru 6 angka.
2. **Pengaturan**: isi penanda tangan, rekening, NPWP, `url_aplikasi` (alamat Cloudflare), biaya servis.
3. **Pompa → Harga Bor & Material**: isi harga. Tab Pompa (kurva 3–5 pasang) dan Kabel & Panel.
4. **Pengguna**: buat akun Survei, Bor, Keuangan.

## D. Uji satu putaran (centang semua)

- [ ] Halaman depan tampil di HP dan laptop, tombol WhatsApp membuka nomor marketing.
- [ ] Login Direktur, ganti PIN, salah PIN 5× mengunci akun 15 menit.
- [ ] Tambah proyek, ambil GPS, unggah foto lokasi.
- [ ] Unggah berkas ADMT asli (CSV + DAT + `smooth_`), kontur tiga mode tampil, warna Kontur Alat dicocokkan dengan layar alat.
- [ ] Hitung rekomendasi, ubah dengan alasan, narasi.
- [ ] Cek lapangan titik + foto, kartu patok, LAP-01 PDF dan Google Docs.
- [ ] Kalkulator pompa → Masukkan ke RAB → isi harga → PDF penawaran → Disetujui → invoice termin → PDF invoice.
- [ ] Jadwal 6 tahap, log bor dengan HP mode pesawat, lalu online: data masuk sekali.
- [ ] BA-01, BA-02, BA-03 bertanda tangan; BA-03 membuat garansi dan sertifikat.
- [ ] Login sebagai Survei: harga modal tidak tampil, menu RAB tidak ada.
- [ ] Garansi: Kirim WhatsApp, Buat Penawaran & SPK, Selesaikan SPK.
- [ ] Pasang aplikasi di HP (Android: Pasang Aplikasi; iPhone: Bagikan → Tambah ke Layar Utama).

## E. Arsip versi

```powershell
$v = "$HOME\Documents\CAKRA-TIRTA\v1.0"
New-Item -ItemType Directory -Force "$v\prd","$v\uiux","$v\source" | Out-Null
Expand-Archive "$HOME\Downloads\ARSIP_CAKRA_TIRTA_v1.0.zip" $v -Force
```
Untuk upgrade di chat baru, bawa PRD terakhir, gambar UI/UX, dan source code dari folder ini.
