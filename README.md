# SakuKos

Prototipe SakuKos, dompet digital untuk mahasiswa yang kos, membantu mengelola kiriman bulanan dari orang tua, dari tukar mata uang sampai membaginya ke kantong kebutuhan sehari-hari.

Prototipe ini dibuat untuk tugas Financial Technology, UAS business plan. Ini prototipe tampilan dan alur, bukan aplikasi keuangan sungguhan. Saldo, kurs, dan transaksi di dalamnya adalah contoh untuk demo.

## Struktur

```text
sakukos/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    └── js/
        └── script.js
```

- `index.html` — struktur halaman dan semua layar prototipe
- `assets/css/style.css` — semua gaya tampilan
- `assets/js/script.js` — semua logika prototipe: state, kantong, tukar mata uang, top up, QRIS, patungan, tabungan

Tidak ada build step. Buka `index.html` lewat server lokal atau GitHub Pages. Font dimuat dari Google Fonts.

## Cara mencoba

Masuk lewat layar login. PIN apa saja 6 digit bisa dipakai, atau tahan tombol sidik jari.

Contoh alur: kiriman ฿6.100 pada 1 Desember masih dalam Baht, tukar ke Rupiah, lalu bagi ke kantong Kos, Makan, Transport, Tugas & Print, dan Jajan sesuai persen yang kamu atur.

## Fitur

- Beranda dengan saldo Rupiah dan sisa mata uang asing terpisah
- Kantong kebutuhan dengan indikator melingkar dan kunci kantong Kos
- Tukar Mata Uang, sumber dan tujuan dinamis
- Top Up Kantong dengan kode pembayaran
- QRIS
- Patungan, dibuat manual oleh pengguna
- Tabungan, target dibuat manual oleh pengguna
- Login PIN 6 digit dan sidik jari
