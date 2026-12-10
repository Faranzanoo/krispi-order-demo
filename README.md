# Krispi Demo — Web Pemesanan Makanan (Demo)

Website pemesanan makanan berbasis HTML, CSS, dan JavaScript statis. Pelanggan memilih menu, lalu pesanan dikirim ke WhatsApp. Ada juga panel admin sederhana untuk mengelola konten.

> **Tentang repositori ini:** ini adalah **versi demo** dari proyek HKI milik saya, dibuat untuk portofolio dan bahan belajar. Seluruh nama brand, logo, kontak, alamat, dan data di dalamnya **fiktif**. Bukan sistem produksi.

## Screenshot

| Beranda | Pemesanan |
|---|---|
| ![Beranda](docs/screenshots/beranda.png) | ![Pemesanan](docs/screenshots/pemesanan.png) |

| Catering | Panel Admin |
|---|---|
| ![Catering](docs/screenshots/catering.png) | ![Admin](docs/screenshots/admin.png) |


## Fitur
- Halaman beranda (`home.html`), pemesanan menu (`index.html`), paket catering (`catering.html`)
- Keranjang belanja, pesanan dikirim ke WhatsApp
- Panel admin (`admin.html`): kelola menu, harga, stok/status, jam operasional, pengumuman, paket dan area catering, serta kontak
- Status buka/tutup otomatis berdasarkan jam operasional

## Menjalankan
Tanpa server dan tanpa instalasi: buka `home.html` atau `index.html` di browser.
Panel admin ada di halaman terpisah (`admin.html`, tidak ditautkan dari halaman publik). Password demo: `DemoAdmin#2026`.

Untuk mengubah gaya Tailwind (opsional): `npm install` lalu `npm run build:css`. Satu-satunya dependency adalah Tailwind sebagai alat build; tidak ada dependency runtime.

## Struktur
```
├── index.html / home.html / catering.html / admin.html
├── assets/ (css, js, img, fonts, vendor/fontawesome)
├── src/tailwind.input.css, tailwind.config.js, package.json
└── docs/screenshots/
```

## Keamanan: yang sudah dilakukan
- Semua teks dinamis yang masuk ke `innerHTML` di-escape (`esc()` di `assets/js/data.js`), sehingga nama menu atau deskripsi berisi tag HTML tidak dijalankan.
- Tautan kontak (Instagram, YouTube, marketplace, peta) hanya menerima `http(s)`, sedangkan nomor WhatsApp hanya angka. URL gambar dibatasi ke `http(s)` atau `data:image/...`.
- Input pelanggan di pesan WhatsApp di-encode agar karakter seperti `&` dan `#` tidak merusak pesan.
- Password admin di-hash dengan PBKDF2-SHA256 + salt acak (210.000 iterasi), dibandingkan dengan waktu konstan; panjang minimal 8 karakter.
- Sesi admin disimpan di `sessionStorage` (hilang saat tab ditutup), memakai token acak dan kedaluwarsa 8 jam.
- Ada pembatasan percobaan login (5 kali gagal, tunggu 1 menit).
- Tidak ada CDN eksternal: Tailwind di-build lokal, Font Awesome dan font (Nunito, Fredoka) di-host sendiri.

## Keterbatasan (harap dibaca)
- **Login admin tetap hanya di sisi klien.** Hash dan sesi ada di browser, sehingga siapa pun yang membuka DevTools bisa melewatinya (misalnya dengan menulis data sesi sendiri, atau menghapus `localStorage` untuk kembali ke password demo). Pembatasan percobaan login juga bisa dihapus dari DevTools. Ini **bukan** keamanan sungguhan; untuk produksi, autentikasi harus di server.
- Semua data (menu, harga, pengaturan) tersimpan di `localStorage` per browser, tanpa database, sehingga tidak tersinkron antarperangkat dan perubahan admin tidak terlihat oleh pengunjung lain.
- Tombol "Reset ke Default" ada di dalam dashboard admin (hanya bisa dipakai setelah login) dan mengembalikan password ke password demo.
- Tidak ada Content-Security-Policy karena kode masih memakai atribut `onclick` inline.
- Nomor WhatsApp di `assets/js/data.js` adalah placeholder; ganti sebelum dipakai sungguhan.

## Hak cipta
© 2026 Titan Faranzano. All rights reserved. Lihat `LICENSE`.
