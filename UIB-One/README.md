# UIB-One Mobile App

Prototype MVP aplikasi mobile UIB-One berdasarkan abstract team LANTAMAGEDDON.

## Modul

- Dashboard akademik
- Pengingat pembayaran dan tugas
- Chat akademik dosen
- Pemesanan jadwal konsultasi
- Pelacakan pembayaran
- Hub tautan portal UIB
- Alur login demo
- Pengiriman pesan menggunakan tombol kirim atau Enter
- Jadwal konsultasi yang muncul pada agenda dashboard
- Pembatalan jadwal konsultasi
- Menu keluar untuk kembali ke halaman login
- Popup profil mahasiswa berisi identitas, program studi, semester, dan email dummy
- Popup profil dosen berisi mata kuliah, ruang, dan jam konsultasi dummy
- Halaman chat terpisah dan riwayat pesan berbeda untuk setiap dosen
- Login dapat dilanjutkan dengan tombol Enter
- Agenda akademik memiliki popup detail berdasarkan kategori
- Tombol Lihat semua menampilkan seluruh agenda yang dikelompokkan
- Pengaturan dapat diakses dari tombol gear di sebelah kiri profil
- Pilihan bahasa tersedia untuk Indonesia, Inggris, Mandarin, Jepang, dan Korea
- Konsultasi dapat dibuat lebih dari satu dengan tanggal dan waktu khusus
- Profil dosen menampilkan jam konsultasi hanya untuk jadwal yang sudah dibooking
- Tata letak chat desktop dikembalikan ke versi sederhana dan responsif
- Pilihan bahasa diterapkan pada login, dashboard, profil, chat, pembayaran, konsultasi, dan portal
- Keterangan semester, rincian tagihan, dan deskripsi portal UIB berubah mengikuti bahasa
- Pengingat demo untuk tugas, pembayaran, KRS, dan konsultasi
- Pengingat dapat dibuat dengan tanggal/waktu, ditandai selesai, dihapus, dan tersimpan lokal
- Kalender bulanan menampilkan pengingat dan booking konsultasi, dengan detail agenda berdasarkan tanggal
- Agenda dashboard, hitung mundur tagihan, serta jumlah pesan belum dibaca dihitung dari data prototype
- Chat demo tersimpan terpisah per dosen; booking konsultasi dapat dibuat berulang dengan tanggal dan waktu sendiri
- Status pembayaran dan jumlah/tanggal tagihan dapat diedit untuk demonstrasi, lalu tersimpan lokal
- Tautan menuju My Portal, E-learning, Library, dan situs resmi UIB dapat dibuka dari perangkat

## Demo Pengingat

1. Masuk ke aplikasi lalu buka tab **Pengingat** (ikon jam) atau ketuk kartu tugas di dashboard.
2. Tekan **Tambah Pengingat**, lalu isi judul, kategori, tanggal (`YYYY-MM-DD`), dan waktu (`HH:MM`).
3. Tekan ikon kalender untuk menelusuri bulan, melihat penanda kategori, memilih tanggal, dan membuka detail pengingat atau booking konsultasi pada tanggal tersebut.
4. Tandai item selesai atau hapus. Data pengingat tersimpan secara lokal pada perangkat.

Semua data dan interaksi aplikasi ini adalah demo lokal. Login tidak memverifikasi akun kampus; chat tidak dikirim ke dosen; booking hanya muncul di kalender aplikasi; pembayaran tidak diproses; dan pengingat hanya ditampilkan di aplikasi tanpa notifikasi perangkat. Data pengingat, chat, booking, status baca, dan pembayaran disimpan di perangkat melalui AsyncStorage, tetapi tidak tersinkron ke perangkat lain, Microsoft Teams, atau sistem kampus. Tautan portal membuka situs eksternal dan bukan integrasi dengan portal.

## Dokumen Desain

- [Architecture & System Flow](./Architecture_System_Flow.pdf)
- [User Flow & Wireframes](./User_Flow_Wireframes.pdf)

Dokumen desain tersebut menjelaskan implementasi Expo di `App.tsx`. Implementasi Flutter di `flutter_app/` adalah pendamping terpisah.

## Teknologi yang digunakan

- **Prototype Expo yang sudah ada:** React Native, Expo SDK, TypeScript, React, React Native StyleSheet, dan AsyncStorage.
- **Prototype pendamping yang baru:** Flutter dan Dart; source ada di [`flutter_app/`](./flutter_app/), dengan `shared_preferences` untuk penyimpanan lokal dan `url_launcher` untuk tautan portal.

Kedua implementasi adalah aplikasi demo lokal yang terpisah. Penyimpanan data pada Flutter tidak dibagikan dengan aplikasi Expo. Flutter SDK belum tersedia pada mesin pengembangan saat folder Flutter dibuat, sehingga implementasi pendamping belum dapat dijalankan atau dianalisis di lingkungan ini.

Prototype ini belum terhubung ke Firebase, layanan backend, API kalender native, atau basis data resmi UIB. Integrasi tersebut memerlukan layanan dan kredensial resmi sebelum dapat digunakan pada produksi.

## Jalankan

### Expo / React Native

```powershell
cd UIB-One
npm.cmd start
```

Tekan `w` untuk Web, atau gunakan `a` untuk Android jika emulator tersedia.

### Flutter / Dart

Lihat [`flutter_app/README.md`](./flutter_app/README.md) untuk persyaratan SDK dan langkah menjalankan prototype Flutter.


### Jika mendapat error "disabled"
```powershell
npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled on this system.
```

Cara Fix:
1. Buka aplikasi powershell (tidak perlu run as administrator, cukup buka seperti biasa)
2. Jalankan perintah berikut:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```
3. Jika muncul pertanyaan konfirmasi (Do you want to change the execution policy?), ketik Y lalu tekan Enter.
4. Tutup terminal lama (termasuk terminal di VS Code), buka kembali, dan coba jalankan 
```powershell
npm -v 
```
untuk memastikan error sudah hilang.

