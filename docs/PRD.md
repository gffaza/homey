# PRD: Homey

Aplikasi web mobile-first untuk keuangan dan keseharian rumah tangga.

**Status:** Draft MVP  
**Bahasa UI:** Bahasa Indonesia  
**Pengguna utama:** Anggota rumah tangga (individu atau pasangan)

---

## 1. Masalah

Keluarga sering mencatat uang, tagihan, dan belanja di catatan terpisah, chat, atau spreadsheet. Data tidak rapi, sulit dibagikan ke pasangan, dan tagihan rutin mudah terlewat. Homey menyatukan catatan keuangan rumah tangga dan daftar belanja dalam satu aplikasi yang nyaman dipakai di HP.

## 2. Tujuan produk

- Satu orang atau satu rumah tangga bisa mencatat pemasukan dan pengeluaran setiap hari, tanpa spreadsheet.
- Pasangan bisa melihat dan mengelola data yang sama setelah diundang.
- Tagihan dan pengeluaran rutin terlihat jelas, dengan pengingat sebelum jatuh tempo.
- Daftar belanja bersama mengurangi belanja yang terlupakan.
- Dashboard bulanan menjawab: “Bulan ini masuk berapa, keluar berapa, dan ke mana?”
- Data bisa diekspor ke CSV untuk arsip atau olahan di luar aplikasi.

## 3. Pengguna dan konteks pakai

- **Pemilik rumah tangga:** membuat rumah tangga, mengundang pasangan, mengatur kategori.
- **Anggota (pasangan):** bergabung lewat undangan, mencatat transaksi, belanja, dan tagihan yang sama.
- **Perangkat:** HP sebagai perangkat utama (lebar desain mulai 375px). Desktop adalah tambahan.
- **Konteks:** catat belanja di toko, cek ringkasan bulan ini, tandai barang belanja, ingatkan tagihan.

## 4. Ruang lingkup MVP

### 4.1 Login

Pengguna dapat masuk dan keluar dari akun.

**Harus ada**

- Daftar / masuk dengan email.
- Sesi tetap aktif di HP sampai pengguna keluar.
- Setelah masuk, pengguna diarahkan ke rumah tangga miliknya. Jika belum punya rumah tangga, pengguna membuat atau bergabung lewat undangan.

**Tidak termasuk MVP:** login sosial, magic link, dan multi-perangkat manajemen sesi.

### 4.2 Rumah tangga bersama

Satu akun terhubung ke satu rumah tangga. Anggota melihat data keuangan dan daftar belanja yang sama.

**Harus ada**

- Buat rumah tangga (nama rumah tangga).
- Undang pasangan lewat kode atau tautan undangan.
- Penerima undangan bergabung ke rumah tangga yang sama.
- Anggota melihat siapa saja yang ada di rumah tangga.
- Data pemasukan, pengeluaran, kategori, tagihan, reminder, dan daftar belanja milik rumah tangga, bukan milik satu orang saja.

**Tidak termasuk MVP:** lebih dari dua anggota dengan peran rumit, rumah tangga ganda per akun, transfer kepemilikan.

### 4.3 Pemasukan

**Harus ada**

- Catat pemasukan: jumlah, tanggal, kategori, catatan (opsional).
- Ubah dan hapus pemasukan.
- Daftar pemasukan rumah tangga, terbaru di atas.
- Jumlah dalam rupiah utuh.

### 4.4 Pengeluaran

**Harus ada**

- Catat pengeluaran: jumlah, tanggal, kategori, catatan (opsional).
- Ubah dan hapus pengeluaran.
- Daftar pengeluaran rumah tangga, terbaru di atas.
- Pengeluaran dari tagihan rutin tercatat sebagai pengeluaran biasa setelah ditandai lunas (lihat 4.6).

### 4.5 Kategori

**Harus ada**

- Kategori terpisah untuk pemasukan dan pengeluaran.
- Kategori bawaan saat rumah tangga dibuat (contoh: Gaji, Makanan, Transportasi, Rumah, Kesehatan).
- Tambah, ubah nama, dan nonaktifkan kategori.
- Transaksi wajib punya kategori.

**Tidak termasuk MVP:** kategori bertingkat (subkategori), ikon kustom, anggaran per kategori.

### 4.6 Tagihan / pengeluaran rutin

Tagihan bulanan atau pengeluaran yang berulang.

**Harus ada**

- Buat item rutin: nama, jumlah, kategori, siklus (bulanan), tanggal jatuh tempo.
- Daftar tagihan bulan berjalan: belum lunas / sudah lunas.
- Tandai lunas: mencatat pengeluaran sesuai jumlah tagihan pada tanggal pembayaran.
- Ubah dan nonaktifkan item rutin. Riwayat yang sudah tercatat tetap ada.

**Tidak termasuk MVP:** siklus harian/mingguan/tahunan, tagihan dengan jumlah berubah-ubah otomatis, denda keterlambatan.

### 4.7 Reminder

**Harus ada**

- Pengingat untuk tagihan yang akan jatuh tempo.
- Daftar pengingat di aplikasi: jatuh tempo hari ini, besok, atau dalam beberapa hari ke depan.
- Pengguna bisa menandai tagihan lunas dari daftar pengingat.

**Tidak termasuk MVP:** notifikasi push, email, atau WhatsApp. Reminder MVP tampil di dalam aplikasi saat dibuka.

### 4.8 Daftar belanja

**Harus ada**

- Satu daftar belanja aktif per rumah tangga.
- Tambah item: nama, jumlah (opsional), catatan (opsional).
- Centang item sebagai sudah dibeli.
- Hapus item, dan bersihkan item yang sudah dibeli.
- Perubahan terlihat oleh anggota rumah tangga lain setelah halaman dimuat ulang. Sinkronisasi realtime bukan syarat MVP.

### 4.9 Dashboard bulanan

**Harus ada**

- Pilih bulan (default: bulan berjalan, zona waktu Asia/Jakarta).
- Ringkasan: total pemasukan, total pengeluaran, selisih (pemasukan − pengeluaran).
- Pengeluaran per kategori untuk bulan itu.
- Daftar tagihan bulan itu yang belum lunas.
- Akses cepat ke catat pemasukan, catat pengeluaran, dan daftar belanja.

**Tidak termasuk MVP:** grafik tren multi-bulan, anggaran vs realisasi, perbandingan antar bulan.

### 4.10 Export CSV

**Harus ada**

- Unduh transaksi (pemasukan dan pengeluaran) rumah tangga untuk rentang bulan yang dipilih.
- Kolom minimal: tanggal, jenis, kategori, jumlah, catatan, dicatat oleh.
- File CSV memakai pemisah dan encoding yang bisa dibuka di spreadsheet umum.

## 5. Di luar MVP

Sengaja ditunda agar rilis pertama tetap sederhana:

| Fitur | Alasan ditunda |
| --- | --- |
| Integrasi bank | Butuh agregator, keamanan rekening, dan rekonsiliasi otomatis |
| OCR struk | Butuh pipeline gambar, akurasi, dan koreksi manual |
| Multi mata uang | MVP hanya rupiah; konversi dan kurs menambah kompleksitas |

Fitur lain yang juga di luar MVP: notifikasi push, anggaran per kategori, lampiran struk, laporan tahunan, aplikasi native.

## 6. Aturan data dan pengalaman

- Semua teks yang dilihat pengguna dalam Bahasa Indonesia.
- Uang disimpan sebagai bilangan bulat rupiah (contoh: `15000`, bukan `15000.50`). Tampilan memakai format Indonesia, misalnya `Rp15.000`.
- Tanggal dan “bulan ini” memakai zona waktu Asia/Jakarta.
- Alur utama harus selesai di layar HP tanpa zoom: catat transaksi, centang belanja, cek dashboard.
- Tombol dan kontrol interaktif punya area sentuh minimal 44px.
- Setiap rumah tangga hanya melihat datanya sendiri. Anggota A tidak boleh melihat data rumah tangga B.

## 7. Alur pengguna utama

1. Pengguna daftar dan masuk.
2. Pengguna membuat rumah tangga, lalu mengundang pasangan.
3. Pasangan masuk dan bergabung lewat undangan.
4. Keduanya mencatat pemasukan dan pengeluaran harian.
5. Pemilik menambahkan tagihan rutin (listrik, internet, cicilan).
6. Sebelum jatuh tempo, pengingat muncul di aplikasi; salah satu anggota menandai lunas.
7. Daftar belanja diisi bersama; item dicentang saat dibeli.
8. Di akhir atau selama bulan berjalan, dashboard menunjukkan ringkasan.
9. Transaksi diekspor ke CSV jika perlu arsip.

## 8. Kriteria selesai MVP

MVP dianggap selesai jika:

- Dua akun berbeda bisa berbagi satu rumah tangga lewat undangan.
- Pemasukan, pengeluaran, dan kategori bisa dicatat, diubah, dan dihapus.
- Tagihan rutin bisa dibuat, diingatkan di aplikasi, dan ditandai lunas menjadi pengeluaran.
- Daftar belanja bisa diisi, dicentang, dan dibersihkan.
- Dashboard menampilkan total bulan berjalan dan pengeluaran per kategori.
- Export CSV menghasilkan file transaksi yang bisa dibuka.
- Data satu rumah tangga tidak terlihat oleh akun di rumah tangga lain.
- Alur di atas bisa diselesaikan di lebar layar 375px dengan teks Bahasa Indonesia.

## 9. Non-tujuan rilis pertama

Homey MVP bukan aplikasi akuntansi, bukan aplikasi investasi, dan bukan pengganti internet banking. Fokusnya pencatatan harian rumah tangga yang sederhana dan bisa dipakai bersama.
