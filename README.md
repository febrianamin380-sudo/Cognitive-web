# Uji Kognitif & Motorik

Publikasikan isi ergonomi-pwa.zip ke hosting statis HTTPS. Untuk pratinjau di komputer dengan Python, jalankan `python -m http.server 8080 --bind 127.0.0.1` lalu buka http://127.0.0.1:8080/. Membuka HTML melalui file lokal tidak mengaktifkan service worker.

- Android Chrome — buka menu browser dan pilih Instal aplikasi atau Tambahkan ke layar utama.
- iPhone Safari — ketuk Bagikan lalu Tambahkan ke Layar Utama.
- Tunggu cache awal selesai sebelum penggunaan offline. Naikkan versi cache di sw.js untuk setiap rilis.
- Konfigurasi proyek Supabase mengikuti dua konstanta di awal script.js. Untuk database baru, jalankan supabase.sql sekali di SQL Editor dan sesuaikan URL serta publishable key. Untuk tabel yang sudah ada, cocokkan kolom dan izin INSERT terlebih dahulu. Jangan gunakan service role di browser. Formulir menerima pengiriman anonim. Batasi akses sesuai kebutuhan laboratorium.
- Saat offline, unduh PDF lalu biarkan layar hasil terbuka hingga koneksi kembali dan tekan Coba Kirim Ulang. Memuat ulang halaman menghapus sesi.
- HA mencatat waktu menjawab setelah hafalan. HB dan LP dimulai ketika soal muncul. MP menghitung waktu tempuh sejak START, dengan batas soal sejak tampilan muncul. Jika tidak mulai, waktu sebesar batas soal. Setiap perpindahan dari dalam ke luar dihitung sekali. Mencapai END mendapat status 1 meski pernah keluar jalur. Melepas sebelum END atau kehabisan waktu mendapat 0.
- Data mentah tersimpan di detail_percobaan.raw_trials_per_modul[].trials. Untuk pengujian lokal gunakan npm ci dan node verify.cjs dengan Microsoft Edge. Pengujian memakai waktu simulasi dan respons Supabase tiruan.
