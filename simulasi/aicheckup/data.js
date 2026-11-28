/* AI Check-Up: 15 pertanyaan kebiasaan memakai AI.
   Tiap pilihan punya nilai 0 (cuek AI) sampai 3 (sangat bergantung). Indeks = jumlah / 45 x 100.
   Urutan pilihan diacak per peserta, jadi nilai tidak bisa ditebak dari posisi tombol. */
window.AICHECK = {
  DETIK: 10, // detik per soal duel
  SOAL: [
    { ik: '📝', q: 'Dapat tugas atau pekerjaan baru. Langkah pertamamu?', o: [
      ['Mikir sendiri dulu, bikin coretan di kertas', 0], ['Cari buku, referensi, atau tanya teman', 1],
      ['Minta AI bikin kerangka, lalu kukerjakan sendiri', 2], ['Langsung minta AI mengerjakan semuanya', 3]] },
    { ik: '📱', q: 'Sehari, berapa kali kamu membuka ChatGPT, Gemini, Copilot, atau Meta AI?', o: [
      ['Hampir tidak pernah', 0], ['Satu-dua kali', 1], ['Tiga sampai sepuluh kali', 2], ['Tidak terhitung, tabnya selalu terbuka', 3]] },
    { ik: '💬', q: 'Menulis pesan WA penting ke dosen atau atasan. Caranya?', o: [
      ['Kuketik sendiri, langsung kirim', 0], ['Kuketik sendiri, kubaca ulang dua kali', 1],
      ['Kuketik, lalu minta AI merapikan bahasanya', 2], ['Minta AI menulis dari nol', 3]] },
    { ik: '⚡', q: 'Besok semua aplikasi AI mati seharian. Apa yang terjadi padamu?', o: [
      ['Tidak terasa apa-apa', 0], ['Sedikit repot', 1], ['Pekerjaanku melambat banyak', 2], ['Panik, pekerjaanku berhenti total', 3]] },
    { ik: '🔎', q: 'Jawaban AI terdengar sangat meyakinkan. Kamu ...', o: [
      ['Aku memang jarang bertanya ke AI', 0], ['Selalu kucek ke sumber aslinya', 1],
      ['Kucek kalau urusannya penting saja', 2], ['Langsung kupakai, AI kan pintar', 3]] },
    { ik: '🎉', q: 'Ucapan ulang tahun atau caption media sosial biasanya ...', o: [
      ['Spontan dari hati', 0], ['Kutulis sendiri, kadang lihat contoh', 1],
      ['Minta AI beberapa pilihan, lalu kuedit', 2], ['Salin-tempel dari AI', 3]] },
    { ik: '🛵', q: 'Mau beli HP, servis motor, atau coba resep baru. Kamu bertanya ke ...', o: [
      ['Orang tua, teman, atau ahlinya', 0], ['Google dan YouTube', 1], ['AI dulu, lalu cek ulasan', 2], ['AI saja, cukup', 3]] },
    { ik: '🧮', q: 'Menghitung 15% dari Rp240.000. Kamu ...', o: [
      ['Hitung di kepala', 0], ['Pakai kalkulator', 1], ['Kadang tanya AI', 2], ['Tanya AI, sekalian minta dijelaskan', 3]] },
    { ik: '🫂', q: 'Sedang galau atau banyak pikiran. Kamu bercerita ke ...', o: [
      ['Allah, lalu orang terdekat', 0], ['Kusimpan sendiri dulu', 1], ['Kadang curhat ke AI', 2], ['AI, dia paling mengerti aku', 3]] },
    { ik: '📊', q: 'Membuat slide atau laporan. Prosesnya ...', o: [
      ['Kususun dari nol sendiri', 0], ['Pakai template, isinya kutulis sendiri', 1],
      ['AI bikin draf, kurombak banyak', 2], ['AI bikin, aku tinggal kirim', 3]] },
    { ik: '🎤', q: 'Diminta menjelaskan hasil kerjamu tanpa catatan. Kamu ...', o: [
      ['Lancar, semuanya pikiranku sendiri', 0], ['Bisa, sebagian besar', 1],
      ['Agak gagap di bagian buatan AI', 2], ['Bingung, karena AI yang mengerjakan', 3]] },
    { ik: '✨', q: 'Fitur AI di HP (Meta AI di WA, ringkasan otomatis, edit foto AI) ...', o: [
      ['Kumatikan atau tidak kupakai', 0], ['Jarang kupakai', 1], ['Sering kupakai', 2], ['Semua aktif, kupakai tiap hari', 3]] },
    { ik: '📖', q: 'Mencari hukum suatu transaksi muamalah. Kamu merujuk ke ...', o: [
      ['Ustadz, kitab, atau fatwa DSN-MUI', 0], ['Situs resmi dan artikel ilmiah', 1],
      ['Tanya AI, lalu kucek ke sumbernya', 2], ['Jawaban AI sudah cukup', 3]] },
    { ik: '💡', q: 'Ide baru (bisnis, riset, kegiatan) biasanya datang dari ...', o: [
      ['Diskusi dan pengamatan sendiri', 0], ['Membaca dan menonton', 1], ['Brainstorming bersama AI', 2], ['Minta AI memberi ide', 3]] },
    { ik: '🗓️', q: 'Bayangkan satu minggu penuh tanpa AI sama sekali.', o: [
      ['Biasa saja, memang sudah begitu', 0], ['Bisa, sedikit repot', 1], ['Berat, tapi bisa', 2], ['Tidak sanggup', 3]] },
  ],
  /* Bank soal duel: tiap babak memakai set baru, tidak pernah berulang dalam satu turnamen. */
  DUEL: [
    { ik: '🧳', q: 'Merencanakan liburan keluarga. Itinerary-nya disusun oleh ...', o: [['Aku dan keluarga, sambil ngobrol', 0], ['Aku, berbekal blog dan peta', 1], ['AI bikin draf, kami sesuaikan', 2], ['AI, aku tinggal berangkat', 3]] },
    { ik: '🗺️', q: 'Di kota baru tanpa sinyal internet. Kamu ...', o: [['Tanya warga sekitar', 0], ['Baca papan jalan dan peta offline', 1], ['Bingung, menunggu sinyal untuk tanya AI', 2], ['Berhenti, tidak bisa ke mana-mana', 3]] },
    { ik: '📚', q: 'Membaca buku 300 halaman untuk diskusi besok. Kamu ...', o: [['Kubaca semuanya', 0], ['Kubaca bab penting saja', 1], ['Minta AI meringkas, lalu kubaca sebagian', 2], ['Cukup ringkasan AI', 3]] },
    { ik: '✉️', q: 'Email lamaran kerja atau beasiswa ditulis oleh ...', o: [['Aku sendiri, berkali-kali revisi', 0], ['Aku, dibantu mentor', 1], ['AI bikin draf, kutambah ceritaku', 2], ['AI seluruhnya', 3]] },
    { ik: '🍳', q: 'Kulkas tinggal telur, tempe, dan sawi. Menu malam ini ditentukan ...', o: [['Spontan, masak seadanya', 0], ['Ingat resep ibu', 1], ['Tanya AI resep dari bahan ini', 2], ['Tanya AI, lalu pesan makanan saja', 3]] },
    { ik: '🗣️', q: 'Belajar bahasa Arab atau Inggris. Cara utamamu ...', o: [['Guru dan halaqah', 0], ['Buku dan aplikasi kosakata', 1], ['Latihan percakapan dengan AI', 2], ['AI menerjemahkan, aku tidak perlu belajar', 3]] },
    { ik: '💻', q: 'Ada error di kode atau rumus Excel. Kamu ...', o: [['Telusuri sendiri baris demi baris', 0], ['Cari di forum atau tanya teman', 1], ['Tempel ke AI, baca penjelasannya', 2], ['Tempel ke AI, salin perbaikannya tanpa dibaca', 3]] },
    { ik: '🎨', q: 'Butuh poster untuk kegiatan himpunan. Kamu ...', o: [['Desain sendiri', 0], ['Pakai template Canva', 1], ['Generate gambar AI, lalu kurapikan', 2], ['AI bikin semuanya, langsung sebar', 3]] },
    { ik: '🕌', q: 'Menyiapkan kultum lima menit. Bahannya dari ...', o: [['Hafalan dan kajian yang kuikuti', 0], ['Buku dan catatan kajian', 1], ['AI menyusun poin, kucek dalilnya', 2], ['Naskah dari AI, kubaca saja', 3]] },
    { ik: '🛒', q: 'Memilih di antara tiga produk di marketplace. Kamu ...', o: [['Pakai feeling dan pengalaman', 0], ['Baca ulasan pembeli', 1], ['Minta AI membandingkan', 2], ['Beli yang direkomendasikan AI', 3]] },
    { ik: '💰', q: 'Menyusun anggaran bulanan. Kamu ...', o: [['Catat manual di buku', 0], ['Pakai spreadsheet sendiri', 1], ['Minta AI bikin template dan saran', 2], ['Serahkan ke aplikasi AI sepenuhnya', 3]] },
    { ik: '🩺', q: 'Badan meriang dan pusing. Langkah pertamamu ...', o: [['Istirahat, lalu ke dokter bila perlu', 0], ['Tanya orang tua', 1], ['Tanya AI gejalanya', 2], ['Minum obat yang disarankan AI', 3]] },
    { ik: '🎓', q: 'Menulis bab pendahuluan skripsi atau laporan. Kamu ...', o: [['Kutulis sendiri dari bacaan', 0], ['Kutulis sendiri, lalu dibaca dosen', 1], ['AI bikin kerangka, kuisi sendiri', 2], ['AI menulis, aku memparafrase', 3]] },
    { ik: '🧾', q: 'Membuat notulen rapat. Kamu ...', o: [['Mencatat sendiri selama rapat', 0], ['Rekam, lalu kutulis ulang', 1], ['Rekam, AI meringkas, kucek', 2], ['AI meringkas, langsung kubagikan', 3]] },
    { ik: '🎁', q: 'Mencari ide hadiah untuk orang tua. Kamu ...', o: [['Ingat apa yang mereka butuhkan', 0], ['Tanya saudara', 1], ['Minta daftar ide ke AI', 2], ['Beli apa pun yang AI sarankan', 3]] },
    { ik: '📈', q: 'Mau mulai investasi syariah. Rujukanmu ...', o: [['Belajar dulu di kelas atau komunitas', 0], ['Baca prospektus dan situs resmi', 1], ['Tanya AI, lalu cek ke sumber resmi', 2], ['Ikuti saja rekomendasi AI', 3]] },
    { ik: '🧑‍🏫', q: 'Ditanya junior dan kamu tidak tahu jawabannya. Kamu ...', o: [['Jujur bilang tidak tahu, nanti kucari', 0], ['Ajak cari bersama di buku', 1], ['Diam-diam tanya AI dulu', 2], ['Bacakan jawaban AI apa adanya', 3]] },
    { ik: '⏰', q: 'Jadwal harianmu diatur oleh ...', o: [['Ingatan dan kebiasaan', 0], ['Agenda kertas atau kalender', 1], ['Kalender dengan saran AI', 2], ['Asisten AI yang mengatur semuanya', 3]] },
    { ik: '🖼️', q: 'Foto untuk profil LinkedIn. Kamu pakai ...', o: [['Foto asli tanpa edit', 0], ['Foto asli, diedit sedikit', 1], ['Foto yang dipercantik AI', 2], ['Foto buatan AI sepenuhnya', 3]] },
    { ik: '🤝', q: 'Meminta maaf ke teman yang tersinggung. Kalimatnya ...', o: [['Kuucapkan langsung, tatap muka', 0], ['Kutulis sendiri di chat', 1], ['Minta AI merangkai kata', 2], ['Kirim teks buatan AI', 3]] },
    { ik: '🧠', q: 'Ada teka-teki logika di grup WA. Kamu ...', o: [['Pecahkan sendiri, puas rasanya', 0], ['Diskusi dengan teman', 1], ['Coba sebentar, lalu tanya AI', 2], ['Langsung tanya AI, kirim jawabannya duluan', 3]] },
    { ik: '📰', q: 'Ada berita viral yang mencurigakan. Kamu ...', o: [['Tidak kusebar sebelum jelas', 0], ['Cek di situs cek fakta', 1], ['Tanya AI apakah benar', 2], ['Percaya kalau AI bilang benar', 3]] },
    { ik: '🎵', q: 'Menyusun yel-yel kegiatan. Liriknya dari ...', o: [['Kami karang bersama', 0], ['Gubahan lagu yang sudah ada', 1], ['AI bikin draf, kami ubah', 2], ['AI seluruhnya, lagunya juga AI', 3]] },
    { ik: '🧑‍💼', q: 'Persiapan wawancara kerja. Kamu ...', o: [['Latihan dengan teman', 0], ['Baca tips, latihan di depan cermin', 1], ['Simulasi wawancara dengan AI', 2], ['Hafalkan jawaban buatan AI', 3]] },
    { ik: '📐', q: 'Menghitung margin murabahah sederhana. Kamu ...', o: [['Hitung manual, paham rumusnya', 0], ['Pakai Excel buatanku', 1], ['Tanya AI rumusnya', 2], ['Minta AI menghitung langsung', 3]] },
    { ik: '🌙', q: 'Malam sebelum tidur, layar terakhir yang kamu lihat ...', o: [['Tidak ada, HP kutaruh jauh', 0], ['Al-Quran digital atau buku', 1], ['Media sosial', 2], ['Ngobrol dengan chatbot AI', 3]] },
    { ik: '🏪', q: 'Membuka usaha kecil. Rencana bisnisnya ...', o: [['Dari pengalaman dan survei sendiri', 0], ['Dari mentor dan pelatihan', 1], ['AI menyusun, kuvalidasi ke pasar', 2], ['AI menyusun, langsung kujalankan', 3]] },
    { ik: '👶', q: 'Adik bertanya "kenapa langit biru?". Kamu ...', o: [['Jelaskan dengan pengetahuanku', 0], ['Ajak cari di buku', 1], ['Tanya AI bersama dia', 2], ['Suruh dia tanya AI sendiri', 3]] },
    { ik: '🎙️', q: 'Diminta sambutan mendadak di acara keluarga. Kamu ...', o: [['Bicara spontan', 0], ['Tulis poin di kertas', 1], ['Minta AI poin cepat', 2], ['Baca teks AI dari HP', 3]] },
    { ik: '🔐', q: 'Membuat kata sandi baru. Kamu ...', o: [['Kuciptakan dan kuingat sendiri', 0], ['Pakai pengelola kata sandi', 1], ['Minta AI membuatkan', 2], ['Kusimpan di chat AI supaya tidak lupa', 3]] },
    { ik: '📷', q: 'Bertemu tanaman atau serangga aneh. Kamu ...', o: [['Tanya orang yang paham', 0], ['Cari di buku atau Google', 1], ['Foto, lalu tanya AI', 2], ['Foto, tanya AI, langsung percaya', 3]] },
    { ik: '🧭', q: 'Keputusan besar (pindah kerja, lanjut S2). Kamu ...', o: [['Istikharah dan musyawarah keluarga', 0], ['Diskusi dengan mentor', 1], ['Minta AI analisis plus-minus', 2], ['Ikuti saran AI', 3]] },
    { ik: '📝', q: 'Ujian open book, dan AI boleh dipakai. Kamu ...', o: [['Tetap kujawab dari pemahamanku', 0], ['Buka catatan seperlunya', 1], ['Tanya AI untuk soal sulit', 2], ['Semua soal kutanyakan ke AI', 3]] },
    { ik: '🎬', q: 'Membuat konten video pendek. Naskahnya ...', o: [['Kutulis sendiri', 0], ['Terinspirasi tren, kutulis sendiri', 1], ['AI bikin, kuberi gaya sendiri', 2], ['Naskah AI, suara AI, video AI', 3]] },
    { ik: '📞', q: 'Nomor telepon orang terdekat yang kamu hafal ...', o: [['Lebih dari lima', 0], ['Dua sampai lima', 1], ['Hanya satu', 2], ['Tidak ada, semua di HP', 3]] },
    { ik: '🧩', q: 'Rapat buntu, tidak ada ide. Kamu ...', o: [['Ajak semua orang curah gagasan', 0], ['Usul jeda, lanjut besok', 1], ['Buka AI di tengah rapat', 2], ['Minta AI memutuskan', 3]] },
    { ik: '🏋️', q: 'Program olahraga dan pola makanmu disusun oleh ...', o: [['Kebiasaan sendiri', 0], ['Pelatih atau ahli gizi', 1], ['Aplikasi dengan saran AI', 2], ['AI sepenuhnya, aku tinggal ikut', 3]] },
    { ik: '🫱', q: 'Mendamaikan dua teman yang berselisih. Kamu ...', o: [['Ajak bicara bertiga', 0], ['Minta nasihat orang yang lebih tua', 1], ['Tanya AI cara menengahi', 2], ['Kirim pesan dari AI ke keduanya', 3]] },
    { ik: '🖋️', q: 'Tulisan tanganmu sekarang ...', o: [['Masih rapi, sering menulis', 0], ['Lumayan, kadang menulis', 1], ['Jelek, jarang menulis', 2], ['Lupa, semua diketik dan didikte', 3]] },
    { ik: '🎯', q: 'Target hidup lima tahun ke depan kamu susun ...', o: [['Sendiri, dengan doa', 0], ['Bersama mentor atau orang tua', 1], ['Dibantu AI', 2], ['AI yang menentukan arahnya', 3]] },
    { ik: '🛎️', q: 'Pelanggan komplain di kanal bisnismu. Balasanmu ...', o: [['Kutelepon langsung', 0], ['Kubalas sendiri dengan sopan', 1], ['AI bikin draf, kupersonalisasi', 2], ['Chatbot AI yang membalas semua', 3]] },
    { ik: '📅', q: 'Hari ini tanggal berapa Hijriah?', o: [['Tahu tanpa melihat', 0], ['Lihat kalender', 1], ['Tanya AI', 2], ['Tidak tahu, tidak perlu tahu', 3]] },
    { ik: '🧪', q: 'Data penelitian sudah terkumpul. Analisisnya ...', o: [['Kuolah sendiri dengan statistik', 0], ['Kuolah dengan bimbingan dosen', 1], ['AI menjalankan, aku menafsirkan', 2], ['AI menjalankan dan menyimpulkan', 3]] },
    { ik: '🎮', q: 'Waktu luang akhir pekan, kamu ...', o: [['Olahraga atau silaturahmi', 0], ['Membaca atau berkebun', 1], ['Menonton rekomendasi algoritma', 2], ['Main dan ngobrol dengan AI', 3]] },
    { ik: '🏷️', q: 'Memberi nama untuk produk atau usaha. Namanya dari ...', o: [['Ilham dan diskusi', 0], ['Gabungan kata yang bermakna', 1], ['Daftar pilihan AI, kupilih satu', 2], ['Saran pertama AI', 3]] },
    { ik: '⚖️', q: 'Jawaban AI bertentangan dengan nasihat guru. Kamu ...', o: [['Ikuti guru', 0], ['Tanyakan perbedaan itu ke guru', 1], ['Bingung, cari pendapat ketiga', 2], ['Ikuti AI, lebih logis', 3]] },
    { ik: '🔋', q: 'Baterai HP tinggal 5% dan charger tertinggal. Perasaanmu ...', o: [['Santai', 0], ['Sedikit khawatir', 1], ['Gelisah', 2], ['Seperti kehilangan separuh otak', 3]] },
    { ik: '🌱', q: 'Kalau AI bisa mengerjakan seluruh pekerjaanmu, kamu ...', o: [['Fokus ke yang AI tak bisa: amanah dan empati', 0], ['Belajar keterampilan baru', 1], ['Senang, kerja lebih santai', 2], ['Biarkan AI, aku cukup mengawasi', 3]] },
  ],
  /* kategori dari indeks 0-100 */
  KAT: [
    { min: 75, ik: '🤖', nm: 'Ketergantungan Tinggi', c: '#38d6ff', pesan: 'AI sudah jadi "otak kedua"-mu. Hati-hati: profesi yang hanya meneruskan jawaban AI paling mudah digantikan AI. Latih lagi kemampuan menilai, menjelaskan, dan bertanggung jawab atas hasilnya.' },
    { min: 50, ik: '🛰️', nm: 'Mitra AI', c: '#8f8bff', pesan: 'Kamu memakai AI secara intens. Pastikan AI mempercepat kerjamu, bukan menggantikan cara berpikirmu. Yang bertahan adalah yang tetap memegang kemudi.' },
    { min: 25, ik: '🧭', nm: 'Pengguna Sadar', c: '#e2b552', pesan: 'Seimbang: AI kamu pakai seperlunya, nalar tetap jalan. Inilah bekal profesi yang bertahan: memakai AI sebagai alat, bukan sebagai pengganti amanah.' },
    { min: 0, ik: '🌿', nm: 'Cuek AI', c: '#5fd08a', pesan: 'Kamu nyaris tidak bergantung pada AI. Kemandirianmu kekuatan, tapi jangan sampai tertinggal: pelajari AI secukupnya supaya kamu yang mengendalikannya.' },
  ],
  kat(ix) { return this.KAT.find(k => ix >= k.min) },
  /* Kesimpulan organisasi dari semua hasil check-up. hasil: [{q, un, a}] */
  VONIS: [
    { min: 65, ik: '🤖', c: '#38d6ff', nm: 'Sangat bergantung pada AI', teks: 'Sebagian besar dari kita sudah menyerahkan cara berpikir kepada AI. Ini sinyal bahaya bagi profesi: yang hanya meneruskan jawaban AI paling cepat tergantikan.', saran: 'Tetapkan aturan main: AI boleh membantu, tetapi setiap keputusan dan tulisan wajib bisa dijelaskan dan dipertanggungjawabkan oleh manusianya.' },
    { min: 45, ik: '🛰️', c: '#8f8bff', nm: 'Cukup bergantung pada AI', teks: 'AI sudah menjadi bagian harian organisasi ini. Produktif, tetapi nalar mandiri mulai tergerus di beberapa kebiasaan.', saran: 'Perkuat kebiasaan yang masih mandiri, dan latih verifikasi: cek sumber, jelaskan tanpa catatan, putuskan dengan musyawarah.' },
    { min: 25, ik: '🧭', c: '#e2b552', nm: 'Seimbang dan sadar', teks: 'Organisasi ini memakai AI secukupnya dan tetap memegang kemudi. Inilah posisi terbaik untuk bertahan di tengah gempuran AI.', saran: 'Pertahankan keseimbangan, lalu naikkan kualitas: pakai AI untuk mempercepat, bukan menggantikan amanah dan empati.' },
    { min: 0, ik: '🌿', c: '#5fd08a', nm: 'Belum memanfaatkan AI', teks: 'Organisasi ini sangat mandiri, tetapi berisiko tertinggal karena belum memanfaatkan AI sebagai alat kerja.', saran: 'Mulai literasi AI yang terarah: kenali alatnya, pakai untuk pekerjaan rutin, dan jaga nilai serta tanggung jawab manusia.' },
  ],
  kesimpulan(hasil) {
    if (!hasil.length) return null;
    const rata = Math.round(hasil.reduce((a, r) => a + r.q, 0) / hasil.length), v = this.VONIS.find(x => rata >= x.min);
    const pct = f => Math.round(hasil.filter(f).length / hasil.length * 100);
    const grup = {}; hasil.forEach(r => { (grup[r.un || 'Tamu'] = grup[r.un || 'Tamu'] || []).push(r.q) });
    const per = this.SOAL.map((s, i) => { const x = hasil.map(r => r.a && r.a[i]).filter(n => n != null); return [i, x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0] });
    const urut = per.slice().sort((a, b) => b[1] - a[1]);
    return { n: hasil.length, rata, ik: v.ik, c: v.c, nm: v.nm, teks: v.teks, saran: v.saran, tinggi: pct(r => r.q >= 75), cuek: pct(r => r.q < 25),
      grup: Object.entries(grup).map(([g, x]) => [g, x.length, Math.round(x.reduce((a, b) => a + b, 0) / x.length)]).sort((a, b) => b[2] - a[2]),
      atas: urut.slice(0, 3).map(([i, m]) => [i, Math.round(m / 3 * 100)]), bawah: urut.slice(-2).reverse().map(([i, m]) => [i, Math.round(m / 3 * 100)]) };
  },
  indeks(nilai) { return nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / (nilai.length * 3) * 100) : 0 },
};
