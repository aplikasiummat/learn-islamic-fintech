# AI Check-Up: dokumen SDLC

Game interaktif untuk Apel Pagi Universitas Tazkia, 30 November 2026, pembuka materi "Profesi yang Bertahan di Tengah Gempuran AI" oleh Dr. Yaser Taufik Syamlan.
Lokasi: `simulasi/aicheckup/` di situs learnislamicfintech.tazkia.ac.id.

## 1. Kebutuhan

| No | Kebutuhan | Sumber | Status |
|----|-----------|--------|--------|
| K1 | Semua peserta mendaftar dari HP (QR atau kode), lalu menjawab 15 pertanyaan kebiasaan memakai AI | Pak Yaser, 28 Nov | Selesai |
| K2 | Setelah satu pertanyaan dijawab, langsung lanjut ke pertanyaan berikutnya | 28 Nov | Selesai |
| K3 | Papan peringkat langsung (paling bergantung dan paling cuek) | 28 Nov | Selesai |
| K4 | Duel acak: pemenang melawan pemenang sampai final "tergantung AI", yang kalah melawan yang kalah sampai final "cuek AI" | 28 Nov | Selesai |
| K5 | Soal duel tidak itu-itu saja | 28 Nov | Selesai: bank 48 soal, tiap babak set baru, tidak berulang |
| K6 | Tampilan mewah | 28 Nov | Selesai: navy-emas, Cinzel, pola geometris Islami |
| K7 | Interaktif, memberi rasa senang (dopamin) | 29 Nov | Selesai: bunyi, getar, konfeti, meter AI, layar VS, hitung mundur, animasi hasil |
| K8 | Skor duel terlihat langsung di layar dan HP | 29 Nov | Selesai: skor berjalan, bar tarik-tambang, label UNGGUL/TERTINGGAL |
| K9 | Seluruh permainan selesai dalam 10 menit | 29 Nov | Selesai: 4,4 menit untuk 40 peserta (uji) |
| K10 | Diuji untuk 40 orang | 29 Nov | Selesai: 31/31 lulus |
| K11 | Aplikasi aman | 29 Nov | Selesai, lihat bagian 4 |
| K12 | Kesimpulan organisasi: sangat bergantung atau tidak | 29 Nov | Selesai |

## 2. Rancangan

**Komponen**

| Berkas | Peran |
|--------|-------|
| `index.html` | Halaman pengantar di situs (dua bahasa lewat `assets/site.js`) |
| `main.html` | Aplikasi peserta (HP): daftar, check-up, hasil, duel |
| `dosen.html` | Dashboard pemateri di proyektor; sekaligus wasit turnamen |
| `data.js` | 15 soal check-up, 48 soal duel, kategori, rumus indeks, kesimpulan organisasi |
| `turnamen.js` | Mesin turnamen (`AiTur`): pemasangan acak, bye, dua jalur, final bersamaan, rencana waktu |
| `kelas.js` | Transport MQTT publik terenkripsi AES-GCM (kunci dari kode sesi), topik di-hash |
| `aman.js` | Tanda tangan ECDSA P-256 untuk semua pesan (lihat bagian 4) |
| `efek.js` | Bunyi WebAudio (tanpa berkas), getar, konfeti |
| `ac.css` | Gaya bersama |

**Alur**
1. Pemateri membuka `dosen.html`, klik **Buka sesi**. Jam 10 menit mulai berjalan.
2. Peserta memindai QR, mengisi nama, menjawab 15 soal. Indeks 0-100 = jumlah nilai / 45 x 100.
3. Duel mulai otomatis 15 detik setelah semua selesai, paling lambat 3,5 menit setelah peserta pertama bergabung (bisa diubah atau dimulai manual).
4. Babak 1 mengacak pasangan. Skor duel lebih tinggi masuk **Jalur Tergantung AI**, lebih rendah masuk **Jalur Cuek AI**. Di jalur AI yang lebih tinggi lanjut; di jalur cuek yang lebih rendah lanjut. Seri: indeks check-up, lalu waktu menjawab.
5. Jumlah ganjil: bye untuk indeks tertinggi (jalur AI) atau terendah (jalur cuek) yang belum pernah bye. Jalur yang lebih pendek menunggu, sehingga dua final berlangsung bersamaan.
6. Soal per duel dipilih otomatis agar muat 10 menit: 3 soal untuk 10-300 peserta, 10 detik per soal.
7. **Umumkan juara**: drum, fanfare, konfeti, lalu kesimpulan organisasi tampil di layar dan semua HP.

**Kesimpulan organisasi** (rata-rata indeks): 65 ke atas sangat bergantung; 45-64 cukup bergantung; 25-44 seimbang dan sadar; di bawah 25 belum memanfaatkan AI. Ditambah porsi peserta per kategori, rata-rata per kelompok (mahasiswa, dosen, tendik), tiga kebiasaan paling bergantung, dua yang paling mandiri, dan saran.

## 3. Pengujian

Skrip: `D:\UI Ngajar\PLKI\qa-bursa-syariah\run16-aicheckup.mjs <base> <outdir> <peserta> <jeda ms>` (Chrome headless, satu konteks browser per peserta, broker publik sungguhan).

| Uji | Peserta | Jeda jawab | Hasil | Waktu total |
|-----|---------|-----------|-------|-------------|
| 1 | 10 | 0,3 dtk | 22/22 | 1,7 menit |
| 2 | 16 | 1,2 dtk | 23/23 | 2,3 menit |
| 3 | 20 | 4 dtk (kecepatan manusia) | 22/23* | 4,1 menit |
| Keamanan | 12 | 0,6 dtk | 31/31 | 2,9 menit |
| 40 orang | 40 | 2 dtk | 31/31 | 4,4 menit |
| Live, dummy di Chrome pemateri | 40 | 2,5 dtk acak | Menemukan cacat ketukan berlebih (di bawah) | - |
| Regresi 40 orang + ketukan berulang | 40 | 1,5 dtk | 33/33 | 4,1 menit |
| Live kedua, dummy di Chrome pemateri | 40 | 2,5 dtk acak | Menemukan jeda pesan 23 detik (di bawah) | - |
| Regresi akhir 40 orang | 40 | 1,5 dtk | 33/33 | 4,8 menit |
| Investigasi koneksi (dashboard di Chrome pemateri) | 10-40 | 1,2-2,5 dtk | 10 dummy lancar; 40 dummy dari satu laptop memicu pembatasan broker | - |
| Regresi v1.17.3 | 12 | 1,2 dtk | 33/33 | - |

*Satu label hitung mundur hilang sesaat ketika layar digambar ulang; sudah diperbaiki dan lulus di uji berikutnya.

Cek yang dijalankan: halaman pengantar dan menu, sesi terbuka, QR, semua peserta sampai soal 1, hasil dan peringkat di HP, papan peringkat terurut, hitung mundur di dashboard dan HP, duel mulai otomatis, layar VS di setiap HP, skor langsung di HP dan dashboard, dua juara, soal duel tidak berulang, babak 1 membagi dua jalur, total di bawah 10 menit, pengumuman juara, layar juara di HP, perjalanan duel setiap peserta, kesimpulan organisasi di dashboard dan HP, enam uji keamanan, dan nol galat JavaScript.

Cacat yang ditemukan dan diperbaiki selama pengujian:
- Pernyataan `T.st = 'main'` tertelan komentar sehingga babak 2 tidak pernah mulai (uji 1).
- Duel mulai seketika saat semua selesai sehingga peserta tidak sempat melihat hasil; ditambah jeda 15 detik dengan hitung mundur (uji 2).
- Panggung dashboard digambar ulang setiap ada jawaban sehingga berkedip; kini hanya digambar ulang saat babak berganti, skor diperbarui di tempat.
- Ketukan berulang setelah soal duel terakhir menambah jawaban (satu HP dummy mengirim 19 jawaban untuk 4 soal); dashboard lalu menolak seluruh pesan sehingga babak tercatat tanpa skor. Kini HP langsung pindah ke layar menunggu, jawaban berlebih diabaikan di HP, dan dashboard memakai jawaban pertama saja. Ditambah uji regresi ketukan berulang.
- Bila dashboard hanya tersambung ke satu broker, HP yang hanya mencapai broker lain menyimpulkan "sesi tidak ditemukan". Kini dashboard terus mencoba broker yang gagal dan menerbitkan ulang sesi di sana, dan HP hanya menyimpulkan "tidak ditemukan" bila kedua broker tersambung.
- Pesan kontrol besar (seluruh bagan + peringkat + skor berjalan) dikirim ulang tiap 1,5-2,5 detik, sehingga broker publik menumpuk antrean: HP baru menerima awal babak 1 setelah 23 detik dan babak tercatat tanpa skor. Kini skor berjalan (kanal L) dan peringkat (kanal R) dikirim lewat pesan kecil bertanda tangan tersendiri; pesan kontrol hanya dikirim saat keadaan berubah. Jeda turun menjadi di bawah 1 detik untuk 40 HP.
- HP yang gagal menemukan sesi di tengah lonjakan kembali ke formulir. Kini HP mencoba lagi otomatis sampai 8 kali dan menunggu pesan sesi sampai 9 detik.
- Pustaka MQTT menutup koneksi yang diam sekitar 50 detik (PINGREQ tidak terkirim). Kini setiap koneksi mengirim detak kecil QoS 1 tiap 15 detik; uji diam 2 menit: 0 putus.
- Pemeriksaan sesi melakukan unsubscribe lalu subscribe ulang ke topik yang sama; pustaka melewatkan subscribe ulang sehingga HP tidak menerima pesan kontrol berikutnya. Unsubscribe dihapus.
- Pesan kontrol dikirim berurutan dan selalu menandatangani keadaan terbaru (sebelumnya dua pesan serentak bisa tiba terbalik).
- Jam babak berhenti selama dashboard terputus dari semua broker, dan pesan kontrol dikirim ulang begitu tersambung.
- HP memakai satu broker (beban per IP separuh) dan berpindah ke broker lain bila broker utama putus lebih dari 8 detik.
- Dengan 40 HP serentak, satu HP lambat tersambung karena broker publik memperlambat lonjakan dari satu IP (sama seperti Wi-Fi kampus). Kini kedua broker dicoba bersamaan dengan pengulangan berjeda acak sampai sekitar 2 menit.

## 4. Keamanan

**Ancaman utama:** kode sesi tampil di layar, sehingga siapa pun di ruangan dapat menerbitkan pesan ke broker publik.

| Ancaman | Penanganan | Diuji |
|---------|-----------|-------|
| Pengumuman atau turnamen palsu ke semua HP | Pesan kontrol ditandatangani ECDSA P-256 oleh dashboard; HP mengunci kunci publik dashboard pertama (TOFU) dan menolak kunci lain | Ya |
| Menimpa jawaban peserta lain | Status ditandatangani HP peserta; dashboard mengunci kunci publik pertama per id | Ya |
| Menghapus peserta lewat jaringan | Penghapusan dari jaringan diabaikan; hanya tombol dashboard yang bisa mengosongkan | Ya |
| Mengirim skor sendiri | Dashboard menghitung ulang indeks dari jawaban; nilai di luar 0-3 atau panjang salah ditolak | Ya |
| HTML/skrip di nama (XSS) | Nama dibersihkan (tanpa `<`, `>`, karakter kontrol, maks. 24), semua keluaran di-escape, id harus `[A-Z0-9]{10}` | Ya |
| Banjir peserta palsu | Batas 600 peserta per sesi | Kode |
| Penyadapan di broker publik | Isi pesan terenkripsi AES-GCM 256 (PBKDF2 100.000 iterasi dari kode sesi); nama topik di-hash | Warisan, sudah dipakai di simulasi lain |
| Pemuatan skrip pihak ketiga | Content-Security-Policy: skrip hanya dari situs sendiri, koneksi hanya ke dua broker, tanpa `object`, `base-uri`, `form-action`; `referrer: no-referrer` | Kode |

**Data pribadi:** hanya nama panggilan dan kelompok (mahasiswa/dosen/tendik/tamu). Tidak ada NIM, email, nomor HP, atau login. Data tersimpan di localStorage perangkat masing-masing dan di dashboard pemateri; CSV diunduh manual oleh pemateri.

**Risiko utama hari H: broker publik gratis.** Broker publik membatasi jumlah koneksi dan laju pesan per alamat IP. Pada uji malam 29 November, 40 HP dummy plus dashboard dari satu laptop membuat broker menolak koneksi baru ("connack timeout"), sedangkan 10 dummy berjalan lancar. Di Wi-Fi kampus semua HP berbagi satu IP publik, jadi risikonya nyata. Mitigasi: peserta memakai paket data seluler (IP tersebar), dan laptop dashboard memakai jaringan yang berbeda dari peserta (misalnya hotspot HP pemateri). Solusi permanen: broker khusus (misalnya EMQX Cloud) dengan batas yang jelas.

**Batas yang diketahui:** penyerang yang membuka sesi lebih dulu dari dashboard asli (sebelum kode tampil) secara teoretis dapat dikunci oleh HP; ini tidak mungkin karena kode dibuat acak oleh dashboard dan baru diketahui setelah ditampilkan. Broker publik gratis tidak menjamin ketersediaan; jalur cadangan sudah ada (dua broker).

## 5. Rilis dan operasi

- Rilis lewat tag git `v*` di repo idtazkia/Belajar-Fintech (deploy GitHub Actions). AI Check-Up: v1.16.0 (awal), v1.17.0 (interaktif, aman, kesimpulan), v1.17.1 (perbaikan ketukan berlebih dan sambungan broker), v1.17.2 (kanal kecil untuk skor dan peringkat, sambung ulang otomatis), v1.17.3 (detak koneksi, perbaikan subscribe, jam berhenti saat dashboard terputus).
- Versi aset dinaikkan setiap berkas JS/CSS berubah (`?v=`), karena Cloudflare menyimpan cache 7 hari.

**Panduan hari H**
1. Laptop proyektor: sambungkan ke hotspot HP sendiri (jangan ke Wi-Fi yang sama dengan peserta), lalu buka `learnislamicfintech.tazkia.ac.id/simulasi/aicheckup/dosen.html`, klik **Buka sesi**, klik **📽️ Mode layar**, pastikan 🔊 menyala dan pengeras suara tersambung.
2. Minta peserta mematikan Wi-Fi dan memakai paket data, lalu memindai QR. Jam di pojok kanan atas menunjukkan sisa dari 10 menit.
3. Biarkan duel mulai otomatis. Bila ada yang tertinggal, duel tetap mulai paling lambat 3,5 menit.
4. Saat final selesai, klik **🥁 Umumkan juara**, lalu jelaskan kesimpulan organisasi sebagai jembatan ke materi.
5. Unduh CSV bila perlu. Jangan menutup tab dashboard selama permainan: dashboard adalah wasitnya. Biarkan tab dashboard tetap tampil di layar (bukan tab latar belakang), karena Chrome memperlambat pewaktu di tab tersembunyi.
