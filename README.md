# Wedding Cinematic Invitation — Concept 02

Undangan pernikahan single-page dengan pengalaman cinematic scrolling. Terinspirasi dari referensi: progress segment di atas, profil pasangan, tipografi serif besar, foto floral gelap, tombol prev/next, scroll hint, floating like/share, dan navigation bar di bawah.

## Menjalankan di Windows

1. Extract ZIP.
2. Double-click `run.bat` (membutuhkan Python 3).
3. Buka `http://localhost:8000` bila browser tidak terbuka otomatis.

Alternatif: buka terminal di folder ini lalu jalankan `python -m http.server 8000`.

## Mengganti data acara

Edit `config.js`:
- `coupleOne`, `coupleTwo`
- `dateLabel`, `dateISO`
- tanggal dan jam akad/resepsi di konten `index.html`
- `venue`, `address`, `mapsUrl`

Ganti foto hero di `assets/hero-bouquet.png` dengan foto pilihan sendiri (gunakan nama file yang sama), atau ubah path CSS/HTML.

## Interaksi

- Scroll atau gunakan tombol NEXT/PREV untuk berpindah bagian.
- Klik navigasi bawah atau menu titik tiga untuk lompat ke bagian tertentu.
- Keyboard: panah kiri/kanan atau Page Up/Page Down.
- Tombol hati untuk like, panah untuk share.
- RSVP dan ucapan disimpan di `localStorage` browser lokal. Belum ada backend/database bersama, sehingga data tidak otomatis terkirim ke pemilik undangan.
- Foto latar dibuat khusus sebagai aset demo untuk konsep ini.

## Teknologi

HTML5, CSS3, JavaScript murni. Tidak ada dependency npm/build step. Google Fonts dimuat dari internet; jika offline, browser memakai fallback serif/sans-serif.
