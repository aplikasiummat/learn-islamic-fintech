/* KopZ Tazkia UAS: skenario pendirian, 12 bulan, dan graduasi.
   q = [keuangan, kepatuhan, dampak], skala 0..3 per opsi.
   d = perubahan indikator: kas, sim (simpanan), pem (pembiayaan), npf (poin %), ang (anggota), shu, kpu (kepuasan), all Rp juta. */
var KOPZ = window.KOPZ = window.KOPZ || {};

KOPZ.PENDIRIAN = [
{
  id: 'P1', judul: 'Bentuk Badan Hukum',
  teori: [
    ['Koperasi satu pihak (KSPPS biasa)', 'Semua anggota berkedudukan sama dan berkepentingan sama, misalnya sama-sama penabung. Satu anggota satu suara. Cocok untuk komunitas yang seragam.'],
    ['Koperasi Multi Pihak (KMP)', 'Diatur Permenkop UKM 8/2021. Anggota dikelompokkan menjadi Kelompok Pihak Anggota yang kepentingan ekonominya berbeda, misalnya pendiri, pengguna, pekerja, mitra usaha, dan investor. Hak suara dan simpanan pokok tiap kelompok diatur Anggaran Dasar, dan rapat anggotanya berjenjang.'],
    ['Perseroan Terbatas (PT)', 'Badan usaha milik pemegang saham dengan suara sebanding saham. Setiap kegiatan keuangan butuh izin sendiri: pinjam meminjam daring wajib PT berizin OJK (POJK 10/2022), payment gateway wajib PT berizin BI (PBI 23/6/2021).'],
    ['Yayasan', 'Badan hukum sosial. Kekayaan yayasan tidak boleh dibagikan kepada pembina, pengurus, atau pengawas, sehingga tidak dapat menjalankan simpanan dan bagi hasil anggota.']
  ],
  implikasi: 'Bentuk badan hukum menentukan siapa pemilik, siapa yang boleh dilayani, dan izin apa yang diperlukan. Ekosistem Tazkia berisi pihak yang kepentingannya berbeda: inkubator, mahasiswa, dosen, alumni, UMKM, dan mitra lembaga.',
  situasi: 'Rapat perintis KopZ Tazkia harus memutuskan bentuk badan hukum sebelum menyusun akta. Ekosistem yang akan dirangkul terdiri dari enam pihak dengan kebutuhan berbeda: ada yang ingin menabung, ada yang butuh modal usaha, ada yang ingin berinvestasi.',
  data: [['Calon anggota', '±1.200 orang dari 6 pihak'], ['Kebutuhan utama', 'Simpanan, pembiayaan, patungan proyek, pembayaran'], ['Modal awal perintis', 'Rp100 juta']],
  opsi: [
    { t: 'Koperasi Syariah Multi Pihak (KMP) dengan Kelompok Pihak Anggota', plus: 'Setiap pihak punya kelompok, hak suara, dan simpanan pokok yang sesuai perannya.', minus: 'AD/ART dan rapat anggota berjenjang lebih rumit disusun.', q: [3, 3, 3], d: { kpu: 4 } },
    { t: 'KSPPS satu pihak dengan semua anggota berkedudukan sama', plus: 'Paling sederhana dan sudah lazim dikenal dinas koperasi.', minus: 'Mitra usaha dan mitra strategis sulit diberi hak dan kewajiban yang berbeda.', q: [2, 3, 1], d: { kpu: -2 } },
    { t: 'PT fintech syariah lalu mengurus izin OJK dan BI per kegiatan', plus: 'Struktur kepemilikan jelas dan mudah menarik investor.', minus: 'Butuh modal dan izin terpisah untuk tiap layanan, dan mahasiswa menjadi pelanggan, bukan pemilik.', q: [1, 2, 1], d: { kas: -40, kpu: -3 } },
    { t: 'Yayasan Tazkia Peduli yang menjalankan tabungan dan pembiayaan', plus: 'Citra sosial kuat dan mudah menerima hibah.', minus: 'Yayasan tidak dapat membagikan hasil usaha kepada anggota dan bukan lembaga simpanan.', q: [0, 0, 1], d: { kpu: -5 } }
  ],
  b: 0,
  bahas: 'KMP paling sesuai karena ekosistem Tazkia terdiri dari pihak yang kepentingannya berbeda. Permenkop UKM 8/2021 memberi ruang Kelompok Pihak Anggota dengan hak suara dan simpanan pokok berjenjang. KSPPS satu pihak tetap sah, tetapi kehilangan kelenturan itu. PT menjadikan mahasiswa sekadar pelanggan, sedangkan yayasan tidak boleh membagikan hasil usaha.',
  ref: 'Permenkop UKM 8/2021; UU 25/1992 jo. UU 6/2023; Fatwa DSN-MUI 141/DSN-MUI/VIII/2021; deck KopZ slide 9 dan 12.'
},
{
  id: 'P2', judul: 'Kelompok Pihak Anggota',
  teori: [
    ['Syarat minimal', 'KMP minimal memiliki dua Kelompok Pihak Anggota (Permenkop UKM 8/2021).'],
    ['Dasar pengelompokan', 'Kelompok dibentuk berdasarkan kepentingan ekonomi yang berbeda, bukan berdasarkan kedekatan atau angkatan.'],
    ['Closed loop', 'Semua yang dilayani harus menjadi anggota lebih dulu. Melayani non-anggota menjadikan koperasi open loop yang diawasi OJK (UU 4/2023 Pasal 202 jo. Pasal 44B UU Perkoperasian).']
  ],
  implikasi: 'Jumlah dan isi kelompok menentukan siapa saja yang bisa memanfaatkan sembilan model bisnis KopZ secara sah.',
  situasi: 'Tim perintis menyusun daftar Kelompok Pihak Anggota untuk Anggaran Dasar.',
  data: [['Pihak di ekosistem', 'Inkubator, mahasiswa, dosen dan tendik, alumni, UMKM sekitar kampus, lembaga mitra'], ['Kebutuhan model bisnis', 'Penabung, peminjam, investor proyek, pemilik usaha, mitra modal']],
  opsi: [
    { t: 'Enam kelompok: A Pendiri (Inkubator Tazkia), B Mahasiswa, C Dosen dan Tendik, D Alumni, E Mitra Usaha, F Mitra Strategis', plus: 'Setiap model bisnis punya pengguna sah: penabung, peminjam, investor, dan pemilik proyek.', minus: 'Rapat anggota kelompok lebih banyak dan butuh koordinasi.', q: [3, 3, 3], d: { ang: 40, kpu: 3 } },
    { t: 'Dua kelompok: A Pendiri dan B Mahasiswa', plus: 'Memenuhi syarat minimal dan cepat disahkan.', minus: 'UMKM dan alumni tidak bisa ikut patungan proyek secara sah.', q: [2, 3, 1], d: { ang: -40 } },
    { t: 'Satu kelompok mahasiswa saja agar suaranya bulat', plus: 'Keputusan cepat dan seragam.', minus: 'Tidak memenuhi syarat minimal dua Kelompok Pihak Anggota.', q: [1, 0, 1], d: { ang: -80, kpu: -2 } },
    { t: 'Enam kelompok ditambah kelompok tamu untuk nasabah umum tanpa simpanan pokok', plus: 'Dana yang masuk cepat besar.', minus: 'Nasabah tanpa keanggotaan penuh berarti melayani non-anggota, sehingga KopZ menjadi open loop.', q: [2, 0, 2], d: { sim: 150, kas: 150, ang: 120 } }
  ],
  b: 0,
  bahas: 'Enam kelompok A sampai F membuat seluruh pihak ekosistem bisa memanfaatkan layanan secara sah. Dua kelompok memang memenuhi syarat minimal, tetapi alumni dan UMKM terkunci di luar. Satu kelompok tidak memenuhi syarat KMP. Kelompok tamu tanpa keanggotaan penuh sama dengan melayani non-anggota dan melanggar pagar closed loop.',
  ref: 'Permenkop UKM 8/2021; UU 4/2023 Pasal 202 jo. Pasal 44B; deck KopZ slide 14.'
},
{
  id: 'P3', judul: 'Pendiri Koperasi',
  teori: [
    ['Jumlah pendiri', 'Koperasi primer didirikan paling sedikit 9 orang (UU 25/1992 sebagaimana diubah UU 6/2023).'],
    ['Anggota koperasi primer', 'Anggota koperasi primer adalah orang perseorangan. Lembaga tidak menjadi anggota koperasi primer secara langsung.'],
    ['Peran Inkubator Tazkia', 'Inkubator Tazkia dijalankan tenaga profesional yang ditunjuk Universitas Tazkia, sehingga KopZ sejak awal memiliki pengelola berpengalaman dan jalur pembinaan bisnis mahasiswa.']
  ],
  implikasi: 'Pendiri menentukan siapa yang menyusun AD/ART, membina usaha anggota, dan memikul tanggung jawab awal.',
  situasi: 'Siapa yang tercatat sebagai pendiri di akta KopZ Tazkia?',
  data: [['Calon pendiri', 'Tim Inkubator Tazkia 11 orang, aktivis mahasiswa, investor mitra'], ['Syarat akta', 'Notaris Pembuat Akta Koperasi']],
  opsi: [
    { t: 'Tim Inkubator Tazkia, minimal 9 orang, sebagai Kelompok A pendiri', plus: 'Memenuhi syarat jumlah, berpengalaman membina usaha, dan menyatu dengan jalur inkubasi.', minus: 'Perlu memastikan kelompok lain mendapat suara yang adil sejak RA pertama.', q: [3, 3, 3], d: { kpu: 3 } },
    { t: 'Universitas Tazkia sebagai lembaga tercatat langsung sebagai anggota pendiri', plus: 'Citra kelembagaan kuat di mata calon anggota.', minus: 'Anggota koperasi primer adalah orang perseorangan, bukan lembaga.', q: [2, 0, 2], d: { kpu: 1 } },
    { t: 'Lima aktivis mahasiswa sebagai pendiri agar benar-benar Gen Z', plus: 'Semangat tinggi dan dekat dengan pengguna.', minus: 'Kurang dari 9 orang dan minim pengalaman mengelola dana.', q: [1, 0, 2], d: { kpu: 1 } },
    { t: 'Sembilan orang dari satu perusahaan investor mitra', plus: 'Modal awal besar dan cepat.', minus: 'Arah koperasi berisiko dikendalikan kepentingan satu investor.', q: [2, 2, 0], d: { kas: 60, kpu: -4 } }
  ],
  b: 0,
  bahas: 'Tim Inkubator Tazkia memenuhi syarat minimal 9 orang dan membawa pengalaman membina usaha. Lembaga tidak dapat menjadi anggota koperasi primer secara langsung. Lima mahasiswa tidak memenuhi jumlah minimal. Pendiri dari satu investor menimbulkan risiko dominasi kepentingan.',
  ref: 'UU 25/1992 jo. UU 6/2023; Permenkop UKM 8/2021; deck KopZ slide 14.'
},
{
  id: 'P4', judul: 'Hak Suara dan Rapat Anggota',
  teori: [
    ['Prinsip demokratis', 'Koperasi dikelola secara demokratis. Pada koperasi satu pihak berlaku satu anggota satu suara.'],
    ['KMP', 'Hak suara dapat diatur per kelompok dalam Anggaran Dasar, dengan Rapat Anggota Kelompok yang memilih wakil ke Rapat Anggota Paripurna.'],
    ['Pembeda dengan PT', 'Pada PT suara sebanding jumlah saham. Koperasi tidak menimbang suara dengan besar modal.']
  ],
  implikasi: 'Aturan suara menentukan apakah koperasi tetap milik bersama atau dikendalikan pemilik modal terbesar.',
  situasi: 'Tim penyusun AD harus menetapkan cara pengambilan keputusan tertinggi.',
  data: [['Jumlah kelompok', '6 kelompok'], ['Anggota terbesar', 'Kelompok B mahasiswa ±900 orang'], ['Simpanan pokok terbesar', 'Kelompok F mitra strategis']],
  opsi: [
    { t: 'Rapat Anggota Kelompok memilih wakil ke Rapat Anggota Paripurna, bobot suara tiap kelompok diatur AD', plus: 'Setiap kelompok terwakili dan mahasiswa tidak tenggelam oleh pemodal.', minus: 'Butuh jadwal rapat berjenjang setiap tahun.', q: [3, 3, 3], d: { kpu: 4 } },
    { t: 'Satu anggota satu suara langsung di satu rapat besar tanpa kelompok', plus: 'Paling demokratis secara jumlah kepala.', minus: 'Mahasiswa menguasai semua keputusan, sedangkan mitra usaha dan mitra strategis kehilangan insentif bergabung.', q: [2, 2, 1], d: { kpu: -1 } },
    { t: 'Suara sebanding besar simpanan pokok dan wajib', plus: 'Mitra bermodal besar merasa aman.', minus: 'Menyerupai PT dan menyimpang dari prinsip demokrasi koperasi.', q: [2, 0, 0], d: { kas: 30, kpu: -5 } },
    { t: 'Kelompok A memegang hak veto permanen atas semua keputusan', plus: 'Arah strategis terjaga oleh pendiri.', minus: 'Keputusan bersama berubah menjadi kendali satu kelompok.', q: [2, 1, 0], d: { kpu: -6 } }
  ],
  b: 0,
  bahas: 'Rapat anggota berjenjang dengan bobot suara per kelompok adalah ciri KMP dan menjaga keseimbangan antara jumlah anggota dan peran ekonomi. Satu rapat besar tanpa kelompok menghapus keunggulan KMP. Suara berdasarkan modal menyerupai PT. Veto permanen membuat koperasi dikendalikan satu kelompok.',
  ref: 'Permenkop UKM 8/2021; UU 25/1992 Pasal 5; deck KopZ slide 15.'
},
{
  id: 'P5', judul: 'Pengurus, Pengawas, dan DPS',
  teori: [
    ['Pengurus', 'Pada KMP jumlah pengurus ganjil dan paling sedikit 3 orang. Pengurus menetapkan kebijakan usaha.'],
    ['Pengawas', 'Mengawasi kebijakan dan pengelolaan koperasi. Pada KMP dipilih dari Rapat Anggota Kelompok dan ditetapkan Rapat Anggota Paripurna.'],
    ['Dewan Pengawas Syariah (DPS)', 'Koperasi syariah wajib memiliki DPS yang memberi opini syariah atas akad dan produk (Fatwa DSN-MUI 141/2021).']
  ],
  implikasi: 'Susunan organ menentukan mutu keputusan, pengawasan, dan kesesuaian syariah sejak hari pertama.',
  situasi: 'Rapat pendirian memilih organ koperasi.',
  data: [['Calon pengurus', '6 orang dari kelompok A, B, C'], ['Calon DPS', '2 dosen bersertifikat DSN-MUI']],
  opsi: [
    { t: 'Pengurus 3 orang, pengawas dari Rapat Anggota Kelompok, DPS 2 orang bersertifikat', plus: 'Memenuhi aturan ganjil minimal 3 dan pengawasan syariah sejak awal.', minus: 'Belum semua kelompok punya wakil di kursi pengurus.', q: [3, 3, 2], d: { kpu: 2 } },
    { t: 'Pengurus 5 orang, salah satunya merangkap DPS karena paham fikih', plus: 'Hemat orang dan biaya.', minus: 'DPS yang merangkap pengurus mengawasi keputusannya sendiri.', q: [2, 1, 2], d: { kas: 5 } },
    { t: 'Pengurus 4 orang agar kelompok A, B, C, D sama rata', plus: 'Terlihat adil antarkelompok.', minus: 'Jumlah genap melanggar ketentuan pengurus ganjil.', q: [2, 0, 2], d: {} },
    { t: 'Pengurus 3 orang, DPS ditunjuk nanti setelah usaha berjalan', plus: 'Pendirian lebih cepat.', minus: 'Produk berjalan tanpa opini syariah, padahal DPS wajib pada koperasi syariah.', q: [2, 0, 1], d: { kas: 8 } }
  ],
  b: 0,
  bahas: 'Pengurus ganjil minimal 3, pengawas dari jalur kelompok, dan DPS sejak awal memenuhi Permenkop 8/2021 dan Fatwa 141/2021. DPS yang merangkap pengurus kehilangan independensi. Pengurus genap melanggar aturan. Menunda DPS membuat akad pertama berjalan tanpa opini syariah.',
  ref: 'Permenkop UKM 8/2021; Fatwa DSN-MUI 141/DSN-MUI/VIII/2021; deck KopZ slide 15.'
},
{
  id: 'P6', judul: 'Pengelola Harian',
  teori: [
    ['Dasar hukum', 'Pengurus dapat mengangkat pengelola yang diberi wewenang dan kuasa mengelola usaha (UU 25/1992 Pasal 32).'],
    ['Hubungan kerja', 'Pengelola bertanggung jawab kepada pengurus dengan kontrak dan target kinerja.'],
    ['Pemisahan peran', 'Pengurus menetapkan kebijakan, pengelola menjalankan, pengawas dan DPS mengawasi.']
  ],
  implikasi: 'Mutu pengelola menentukan kecepatan layanan, ketertiban pencatatan, dan keamanan dana anggota.',
  situasi: 'Siapa yang menjalankan operasional harian KopZ?',
  data: [['Beban kerja', 'Layanan 7 hari, aplikasi, analisis proyek'], ['Anggaran pengelola', 'Rp9 juta per bulan']],
  opsi: [
    { t: 'Pengurus mengangkat tim profesional Inkubator Tazkia sebagai pengelola dengan kontrak dan target kinerja', plus: 'Berpengalaman, akuntabel, dan terhubung dengan pembinaan usaha.', minus: 'Ada biaya pengelola tetap setiap bulan.', q: [3, 3, 3], d: { shu: -2, kpu: 4 } },
    { t: 'Pengurus mahasiswa menjalankan sendiri seluruh operasional secara sukarela', plus: 'Tanpa biaya gaji.', minus: 'Rawan kelelahan dan pencatatan tidak tertib saat musim ujian.', q: [2, 2, 1], d: { npf: 0.8, kpu: -3 } },
    { t: 'Perusahaan fintech luar mengelola dan menerima dana anggota ke rekeningnya', plus: 'Teknologi siap pakai.', minus: 'Dana anggota keluar dari rekening koperasi dan sulit diawasi.', q: [1, 0, 1], d: { kpu: -4 } },
    { t: 'Dosen sukarela tanpa kontrak bergantian menjaga layanan', plus: 'Murah dan dipercaya anggota.', minus: 'Tanggung jawab tidak jelas dan layanan tidak konsisten.', q: [2, 2, 1], d: { kpu: -2 } }
  ],
  b: 0,
  bahas: 'UU 25/1992 Pasal 32 membolehkan pengurus mengangkat pengelola. Tim profesional Inkubator Tazkia dengan kontrak kinerja memberi akuntabilitas yang jelas. Relawan mahasiswa atau dosen murah tetapi tidak konsisten. Menyerahkan dana anggota ke rekening fintech luar melepas kendali koperasi atas dana.',
  ref: 'UU 25/1992 Pasal 32; deck KopZ slide 14 dan 15.'
},
{
  id: 'P7', judul: 'Pagar Layanan',
  teori: [
    ['Closed loop', 'Koperasi hanya melayani anggota. Izin dan pengawasan tetap di Kementerian Koperasi dan dinas.'],
    ['Open loop', 'Koperasi yang melayani non-anggota atau masyarakat luas diawasi OJK (UU 4/2023 Pasal 202 jo. Pasal 44B; POJK 47/2024). Pada 10 Januari 2025, 21 koperasi open loop diserahkan ke OJK.'],
    ['UU Perbankan', 'Menghimpun simpanan masyarakat wajib izin bank, kecuali diatur undang-undang tersendiri (UU 10/1998 Pasal 16). Koperasi diatur UU 25/1992 Pasal 44: dari dan untuk anggota.']
  ],
  implikasi: 'Pagar layanan menentukan regulator, izin, dan risiko hukum KopZ.',
  situasi: 'Bagaimana aturan siapa yang boleh bertransaksi di aplikasi KopZ?',
  data: [['Permintaan dari luar', 'Orang tua mahasiswa dan warga sekitar ingin menabung'], ['Status izin', 'Koperasi di bawah Kemenkop']],
  opsi: [
    { t: 'Hanya anggota terdaftar, KYC dan simpanan pokok wajib sebelum transaksi pertama', plus: 'Tetap closed loop dan aman secara hukum.', minus: 'Pertumbuhan dana lebih lambat.', q: [3, 3, 2], d: { kpu: 2 } },
    { t: 'Anggota terdaftar, ditambah titipan orang tua mahasiswa yang belum menjadi anggota', plus: 'Likuiditas lebih kuat dari dana keluarga.', minus: 'Titipan dari non-anggota menjadikan KopZ menghimpun dana di luar anggota.', q: [2, 0, 2], d: { sim: 120, kas: 120 } },
    { t: 'Langsung open loop agar bisa melayani masyarakat luas', plus: 'Pasar jauh lebih besar.', minus: 'Wajib izin dan pengawasan OJK dengan syarat yang belum mampu dipenuhi koperasi baru.', q: [1, 1, 2], d: { kas: -30 } },
    { t: 'Anggota terdaftar, tetapi token proyek boleh dibeli siapa saja lewat aplikasi', plus: 'Proyek cepat terdanai.', minus: 'Menjual efek atau token kepada publik tanpa izin.', q: [2, 0, 1], d: { kas: 40 } }
  ],
  b: 0,
  bahas: 'Pagar closed loop menjaga KopZ tetap koperasi di bawah Kemenkop. Titipan non-anggota dan penjualan token kepada publik sama-sama keluar pagar. Open loop sah tetapi menuntut izin OJK dan kesiapan yang belum dimiliki koperasi baru.',
  ref: 'UU 4/2023 Pasal 202 jo. Pasal 44B; POJK 47/2024; UU 10/1998 Pasal 16; UU 25/1992 Pasal 44; deck KopZ slide 9.'
},
{
  id: 'P8', judul: 'Pembayaran dan Mitra Berizin',
  teori: [
    ['Pemindahbukuan simpanan', 'Transfer saldo Tabungan antaranggota dalam koperasi adalah pemindahbukuan simpanan, bukan penerbitan uang elektronik.'],
    ['PJP berizin BI', 'Top up, QRIS, dan payment gateway ke luar ekosistem dijalankan Penyedia Jasa Pembayaran berizin BI. PJP izin kategori 2 wajib berbentuk PT (PBI 23/6/PBI/2021).'],
    ['Syariah', 'Uang elektronik syariah merujuk Fatwa DSN-MUI 116/2017: saldo tidak berbunga dan tidak dijadikan sumber riba.']
  ],
  implikasi: 'Rancangan pembayaran menentukan apakah KopZ terasa seperti neo bank tanpa melanggar izin BI.',
  situasi: 'Anggota ingin membayar di kantin dan saling transfer lewat aplikasi.',
  data: [['Merchant anggota', '35 kantin dan toko'], ['Biaya PJP berizin', '0,7% per transaksi']],
  opsi: [
    { t: 'Z-Pay sebagai pemindahbukuan Tabungan Z antaranggota, top up dan QRIS lewat PJP mitra berizin BI', plus: 'Legal, murah di dalam pagar, dan tersambung ke luar.', minus: 'Ada biaya mitra untuk transaksi keluar.', q: [3, 3, 3], d: { kpu: 5, sim: 40, kas: 40 } },
    { t: 'Menerbitkan saldo Z-Coin yang bisa dibeli siapa saja dengan cashback 5%', plus: 'Menarik banyak pengguna baru.', minus: 'Menerbitkan uang elektronik tanpa izin dan melayani non-anggota.', q: [1, 0, 2], d: { sim: 90, kas: 90, kpu: 3 } },
    { t: 'Memakai e-wallet besar berizin, Z-Pay hanya tampilan penghubung', plus: 'Legal dan cepat diluncurkan.', minus: 'Transaksi internal pun keluar dari buku koperasi dan biaya lebih tinggi.', q: [2, 3, 2], d: { kpu: 2, shu: -1 } },
    { t: 'Memakai QRIS rekening pribadi bendahara sementara waktu', plus: 'Tanpa biaya dan langsung jalan.', minus: 'Dana koperasi bercampur dengan rekening pribadi.', q: [1, 0, 1], d: { kpu: -3 } }
  ],
  b: 0,
  bahas: 'Z-Pay internal sah sebagai pemindahbukuan simpanan, sedangkan transaksi keluar pagar memakai PJP mitra berizin BI. Z-Coin adalah uang elektronik tanpa izin. E-wallet besar sah tetapi memindahkan transaksi internal keluar dari buku koperasi. Rekening pribadi bendahara mencampur dana.',
  ref: 'PBI 23/6/PBI/2021; Fatwa DSN-MUI 116/DSN-MUI/IX/2017; deck KopZ slide 16 dan 19.'
}
];

KOPZ.BULAN = [
{ no: 1, nama: 'Januari', model: 'Funding', topik: 'funding',
  utama: {
    judul: 'Rancang Produk Tabungan Gen Z',
    latar: 'Bulan pertama operasi. Survei anggota Kelompok B menunjukkan mahasiswa ingin tabungan yang bisa ditarik kapan saja untuk uang saku, sekaligus tabungan berjangka untuk wisuda dan umrah. Pengurus harus menetapkan susunan produk simpanan.',
    data: [['Uang saku rata-rata', 'Rp1,5 juta per bulan'], ['Minat tabungan bebas tarik', '78% responden'], ['Minat tabungan berjangka', '41% responden'], ['Simpanan saat ini', 'Rp600 juta']],
    opsi: [
      { t: 'Tabungan Z akad Wadiah tanpa janji bonus, ditambah Tabungan Rencana akad Mudharabah dengan nisbah 40:60', plus: 'Kebutuhan bebas tarik dan berjangka sama-sama terlayani, dana berjangka bisa dipakai untuk pembiayaan.', minus: 'Bonus Wadiah tidak boleh dijanjikan, sehingga promosi kurang menggoda.', q: [3, 3, 3], d: { sim: 90, kas: 90, kpu: 4 } },
      { t: 'Semua simpanan akad Mudharabah nisbah 50:50 dan boleh ditarik kapan saja', plus: 'Bagi hasil menarik sehingga dana cepat masuk.', minus: 'Dana yang bisa ditarik sewaktu-waktu sulit diputar, dan beban bagi hasil tinggi.', q: [2, 3, 2], d: { sim: 120, kas: 120, shu: -3, kpu: 3 } },
      { t: 'Tabungan Z akad Wadiah dengan bonus dijanjikan 0,5% per bulan', plus: 'Promosi mudah dan pasti terdengar menarik.', minus: 'Bonus yang dijanjikan di awal pada Wadiah menjadi tambahan yang disyaratkan.', q: [2, 0, 2], d: { sim: 130, kas: 130, shu: -4 } },
      { t: 'Menaikkan simpanan wajib menjadi Rp100 ribu per bulan untuk memperkuat modal', plus: 'Modal sendiri cepat tebal dan stabil.', minus: 'Memberatkan mahasiswa dan tidak menjawab kebutuhan tabungan.', q: [2, 3, 0], d: { kas: 60, kpu: -6, ang: -25 } }
    ],
    b: 0, b2: 1,
    bahas: 'Susunan Wadiah untuk dana bebas tarik dan Mudharabah untuk dana berjangka cocok dengan perilaku uang saku mahasiswa dan menjaga pencocokan jangka waktu dana. Mudharabah yang bisa ditarik kapan saja sah, tetapi sulit diputar dan mahal. Bonus Wadiah tidak boleh diperjanjikan di awal. Menaikkan simpanan wajib memperkuat modal tetapi mengabaikan kebutuhan anggota.',
    ref: 'Fatwa DSN-MUI 02/DSN-MUI/IV/2000 tentang Tabungan; 03/2000 tentang Deposito; deck KopZ slide 17.'
  },
  kejutan: {
    judul: 'Warga Ingin Menitip Dana',
    latar: 'Seorang pedagang di dekat kampus, bukan anggota, ingin menitipkan Rp200 juta di KopZ karena tertarik dengan Z-Pay. Tim pengelola melihatnya sebagai peluang likuiditas.',
    data: [['Dana yang ditawarkan', 'Rp200 juta'], ['Status', 'Bukan anggota'], ['Usaha pedagang', 'Toko alat tulis, pemasok kantin anggota']],
    opsi: [
      { t: 'Tawarkan bergabung sebagai anggota Kelompok E bila memenuhi syarat AD, setelah KYC dan simpanan pokok, baru dananya diterima', plus: 'Dana masuk secara sah dan pedagang ikut memiliki koperasi.', minus: 'Proses lebih lama dan pedagang mungkin batal.', q: [3, 3, 3], d: { sim: 80, kas: 80, ang: 1 } },
      { t: 'Tolak dengan sopan dan arahkan ke bank syariah mitra', plus: 'Paling aman dari sisi pagar layanan.', minus: 'Kehilangan calon anggota yang usahanya terkait ekosistem.', q: [2, 3, 1], d: {} },
      { t: 'Terima sebagai titipan sementara dan dicatat atas nama dosen anggota', plus: 'Dana langsung masuk.', minus: 'Nama pinjaman menyamarkan dana non-anggota dan melanggar pagar.', q: [2, 0, 1], d: { sim: 200, kas: 200 } },
      { t: 'Terima langsung sebagai deposito karena hanya satu orang', plus: 'Likuiditas kuat seketika.', minus: 'Satu non-anggota tetap berarti melayani di luar anggota.', q: [2, 0, 1], d: { sim: 200, kas: 200 } }
    ],
    b: 0, b2: 1,
    bahas: 'Pedagang yang usahanya terhubung ekosistem dapat masuk Kelompok E secara sah setelah memenuhi syarat keanggotaan. Menolak juga aman, tetapi kehilangan peluang. Mencatat atas nama orang lain atau menerima langsung sama-sama menghimpun dana non-anggota.',
    ref: 'UU 25/1992 Pasal 44; UU 4/2023 Pasal 44B; deck KopZ slide 9 dan 23.'
  }
},
{ no: 2, nama: 'Februari', model: 'Financing', topik: 'financing',
  utama: {
    judul: 'Permintaan Pembiayaan Laptop',
    latar: 'Awal semester, 40 mahasiswa mengajukan pembiayaan laptop masing-masing Rp8 juta. Kas koperasi terbatas karena sebagian besar simpanan adalah Tabungan Z yang bisa ditarik kapan saja.',
    data: [['Total pengajuan', 'Rp320 juta'], ['Kas tersedia', '±Rp440 juta'], ['Porsi Tabungan Z (bebas tarik)', '70% simpanan'], ['Margin usulan', '12% per tahun, tenor 12 bulan']],
    opsi: [
      { t: 'Murabahah dengan KopZ membeli laptop dari toko lebih dulu, total eksposur dibatasi Rp200 juta, sisanya antre menunggu dana Tabungan Rencana', plus: 'Akad sah dan likuiditas tetap aman.', minus: 'Sebagian mahasiswa harus menunggu.', q: [3, 3, 2], d: { pem: 200, kas: -200, shu: 4, kpu: 2 } },
      { t: 'Murabahah dengan KopZ membeli laptop lebih dulu untuk seluruh Rp320 juta sekaligus', plus: 'Semua mahasiswa terlayani dan margin lebih besar.', minus: 'Kas menipis padahal Tabungan Z bisa ditarik kapan saja.', q: [1, 3, 3], d: { pem: 320, kas: -320, shu: 6, kpu: 4 } },
      { t: 'Uang Rp8 juta ditransfer ke mahasiswa untuk membeli sendiri, lalu dicatat sebagai Murabahah', plus: 'Cepat dan praktis.', minus: 'Barang belum dimiliki koperasi saat akad, dan tanpa akad wakalah yang jelas ini menjadi pinjaman bermargin.', q: [2, 0, 2], d: { pem: 320, kas: -320, shu: 6, kpu: 3 } },
      { t: 'Qardh tanpa margin untuk seluruh pengajuan', plus: 'Sangat membantu mahasiswa.', minus: 'Tidak ada pendapatan untuk menutup biaya, dan kas tertahan setahun.', q: [0, 3, 3], d: { pem: 320, kas: -320, kpu: 5 } }
    ],
    b: 0, b2: 1,
    bahas: 'Murabahah sah bila barang dimiliki koperasi lebih dulu. Membatasi eksposur menjaga pembiayaan jangka 12 bulan tidak didanai Tabungan Z yang bisa ditarik setiap saat. Melayani seluruhnya sah secara akad tetapi mengorbankan likuiditas. Mentransfer uang tanpa kepemilikan barang membuat akad cacat. Qardh untuk semua tidak berkelanjutan.',
    ref: 'Fatwa DSN-MUI 04/DSN-MUI/IV/2000 tentang Murabahah; 19/2001 tentang Qardh; deck KopZ slide 7 dan 17.'
  },
  kejutan: {
    judul: 'Janji Diskon Pelunasan',
    latar: 'Beberapa anggota meminta agar akad Murabahah mencantumkan janji potongan 20% dari sisa margin bila melunasi lebih cepat.',
    data: [['Anggota yang meminta', '12 orang'], ['Rata-rata sisa margin', 'Rp600 ribu']],
    opsi: [
      { t: 'Tidak dicantumkan di akad. Potongan dapat diberikan saat pelunasan sesuai kebijakan koperasi', plus: 'Sesuai fatwa dan tetap memberi keringanan.', minus: 'Anggota tidak mendapat kepastian di awal.', q: [3, 3, 3], d: { kpu: 2 } },
      { t: 'Menolak semua permintaan potongan tanpa pengecualian', plus: 'Sederhana dan pendapatan terjaga.', minus: 'Kehilangan kesempatan memberi keringanan yang dibolehkan.', q: [3, 3, 1], d: { kpu: -2 } },
      { t: 'Mencantumkan janji potongan 20% di akad agar adil', plus: 'Kepastian bagi anggota.', minus: 'Potongan yang diperjanjikan di akad membuat harga jual tidak pasti.', q: [2, 0, 2], d: { kpu: 3, shu: -1 } },
      { t: 'Membuat akad baru dengan harga lebih rendah setiap kali anggota melunasi', plus: 'Terlihat fleksibel.', minus: 'Mengubah harga jual yang sudah disepakati menjadi tawar-menawar berulang.', q: [2, 1, 2], d: { shu: -1 } }
    ],
    b: 0, b2: 1,
    bahas: 'Potongan pelunasan dalam Murabahah boleh diberikan selama tidak diperjanjikan dalam akad. Menolak semua potongan sah tetapi kaku. Mencantumkan janji potongan di akad tidak dibolehkan. Mengulang akad dengan harga baru mengacaukan kepastian harga.',
    ref: 'Fatwa DSN-MUI 23/DSN-MUI/III/2002 tentang Potongan Pelunasan dalam Murabahah.'
  }
},
{ no: 3, nama: 'Maret', model: 'Payment', topik: 'payment',
  utama: {
    judul: 'Peluncuran Z-Pay',
    latar: 'Aplikasi siap. Anggota ingin membayar di kantin anggota, saling transfer, dan mengisi saldo dari rekening bank. Pengurus menimbang cara meluncurkan fitur pembayaran.',
    data: [['Merchant anggota', '35 gerai'], ['Transaksi kantin per hari', '±1.400 kali'], ['Biaya PJP mitra', '0,7% untuk transaksi keluar']],
    opsi: [
      { t: 'Transaksi antaranggota sebagai pemindahbukuan Tabungan Z, top up lewat virtual account bank syariah mitra, QRIS ke luar lewat PJP berizin', plus: 'Murah di dalam pagar dan sah ke luar pagar.', minus: 'Perlu integrasi dengan dua mitra.', q: [3, 3, 3], d: { sim: 60, kas: 60, kpu: 5, shu: 1 } },
      { t: 'Seluruh transaksi lewat e-wallet besar berizin, aplikasi KopZ hanya menampilkan riwayat', plus: 'Legal dan cepat.', minus: 'Transaksi internal keluar dari buku koperasi dan biayanya lebih tinggi.', q: [2, 3, 2], d: { kpu: 2 } },
      { t: 'Menerbitkan saldo Z-Cash yang bisa diisi siapa saja dengan cashback 5%', plus: 'Pengguna baru melonjak.', minus: 'Uang elektronik tanpa izin BI dan melayani non-anggota.', q: [1, 0, 2], d: { sim: 120, kas: 120, shu: -3 } },
      { t: 'Menunda Z-Pay dan memakai QRIS pribadi pengurus untuk kantin', plus: 'Tanpa investasi teknologi.', minus: 'Mencampur dana koperasi dengan rekening pribadi.', q: [1, 0, 1], d: { kpu: -4 } }
    ],
    b: 0, b2: 1,
    bahas: 'Z-Pay internal adalah pemindahbukuan simpanan, sedangkan top up dan QRIS lewat mitra berizin. E-wallet besar sah tetapi menghilangkan manfaat buku besar sendiri. Z-Cash adalah uang elektronik tanpa izin. QRIS pribadi mencampur dana.',
    ref: 'PBI 23/6/PBI/2021; Fatwa DSN-MUI 116/2017; deck KopZ slide 19.'
  },
  kejutan: {
    judul: 'Tawaran Payment Gateway Murah',
    latar: 'Sebuah vendor menawarkan payment gateway dengan biaya 0,3%, jauh lebih murah dari PJP berizin 0,7%. Saat dicek, vendor tidak terdaftar sebagai PJP di Bank Indonesia.',
    data: [['Selisih biaya', '±Rp1,1 juta per bulan'], ['Status vendor', 'Tidak terdaftar di BI']],
    opsi: [
      { t: 'Tetap memakai PJP berizin BI dan menegosiasikan tarif untuk volume lebih besar', plus: 'Dana anggota terlindungi dan legal.', minus: 'Biaya lebih tinggi untuk sementara.', q: [2, 3, 3], d: { shu: -1, kpu: 1 } },
      { t: 'Memakai PJP berizin untuk QRIS dan vendor murah hanya untuk top up', plus: 'Menghemat sebagian biaya.', minus: 'Sebagian dana tetap melewati pihak tanpa izin.', q: [2, 1, 2], d: { shu: 0 } },
      { t: 'Beralih ke vendor murah karena biaya lebih penting di tahun pertama', plus: 'Hemat biaya paling besar.', minus: 'Dana anggota berada di pihak tanpa izin dan tanpa perlindungan.', q: [1, 0, 1], d: { shu: 1, kpu: -2 } },
      { t: 'Memakai vendor murah dengan syarat vendor memakai izin perusahaan temannya', plus: 'Terlihat ada izin.', minus: 'Meminjam izin pihak lain tidak membuat vendor berizin.', q: [1, 0, 1], d: { shu: 1, kpu: -2 } }
    ],
    b: 0, b2: 1,
    bahas: 'Penyedia jasa pembayaran wajib berizin BI. Menegosiasikan tarif dengan PJP berizin menjaga dana anggota. Memakai vendor tanpa izin, sebagian atau seluruhnya, menempatkan dana di pihak tanpa pengawasan. Meminjam izin perusahaan lain tidak sah.',
    ref: 'PBI 22/23/PBI/2020 tentang Sistem Pembayaran; PBI 23/6/PBI/2021 tentang PJP.'
  }
},
{ no: 4, nama: 'April', model: 'P2P / Patungan Proyek', topik: 'p2p',
  utama: {
    judul: 'Patungan Proyek Kantin',
    latar: 'Anggota Kelompok E, pemilik kantin asrama, mengajukan dana Rp60 juta untuk renovasi dan stok. Proyek ini akan ditawarkan kepada anggota investor lewat fitur Patungan Proyek.',
    data: [['Kebutuhan dana', 'Rp60 juta'], ['Omzet kantin', 'Rp45 juta per bulan'], ['Laba bersih', 'Rp6 juta per bulan'], ['Tenor', '12 bulan']],
    opsi: [
      { t: 'Musyarakah antara anggota investor dan kantin, KopZ sebagai wakil dengan ujrah, dana proyek di rekening terpisah', plus: 'Risiko proyek milik investor dan KopZ hidup dari ujrah.', minus: 'Investor bisa rugi bila kantin merugi.', q: [3, 3, 3], d: { shu: 2, kpu: 4 } },
      { t: 'Mudharabah dengan proyeksi imbal hasil 18% per tahun ditulis besar sebagai bahan promosi', plus: 'Akadnya sah dan proyek cepat penuh.', minus: 'Proyeksi yang ditonjolkan seperti janji dapat menyesatkan investor.', q: [3, 2, 2], d: { shu: 2, kpu: 2 } },
      { t: 'KopZ menjamin pokok investor kembali ditambah 15%', plus: 'Investor tenang dan proyek cepat penuh.', minus: 'Jaminan pokok dan imbal tetap memindahkan risiko ke neraca koperasi dan menyerupai pinjaman berbunga.', q: [1, 0, 2], d: { shu: 2, npf: 0.5 } },
      { t: 'Dana patungan masuk rekening operasional KopZ agar mudah dikelola', plus: 'Administrasi lebih sederhana.', minus: 'Dana titipan investor bercampur dengan dana koperasi.', q: [2, 0, 2], d: { kas: 60, shu: 1 } }
    ],
    b: 0, b2: 1,
    bahas: 'Patungan Proyek menempatkan KopZ sebagai wakil (Wakalah bil Ujrah), sedangkan risiko dan hasil milik investor dan dana dicatat terpisah di luar neraca. Mudharabah juga sah, tetapi proyeksi yang ditonjolkan seperti janji berisiko menyesatkan. Jaminan pokok ditambah imbal tetap mengubahnya menjadi utang. Mencampur rekening melanggar firewall dana.',
    ref: 'Fatwa DSN-MUI 117/DSN-MUI/II/2018; 113/DSN-MUI/IX/2017 tentang Wakalah bil Ujrah; 08/2000 tentang Musyarakah; deck KopZ slide 18.'
  },
  kejutan: {
    judul: 'Proyek Kantin Terlambat',
    latar: 'Renovasi molor sehingga setoran bagi hasil kantin terlambat 60 hari. Investor mulai bertanya di grup.',
    data: [['Keterlambatan', '60 hari'], ['Penyebab', 'Tukang mundur, kantin tutup 3 minggu'], ['Kemampuan bayar', 'Omzet pulih bulan depan']],
    opsi: [
      { t: 'Telusuri penyebab. Karena bukan kelalaian, jadwal disusun ulang dengan persetujuan investor dan laporan terbuka', plus: 'Adil bagi kedua pihak dan kepercayaan terjaga.', minus: 'Hasil investor tertunda.', q: [3, 3, 3], d: { kpu: 2 } },
      { t: 'Mengenakan denda keterlambatan dan menyalurkannya ke dana sosial', plus: 'Ada efek jera bagi pemilik proyek.', minus: 'Denda hanya untuk yang mampu tetapi sengaja menunda, sedangkan keterlambatan ini karena musibah.', q: [3, 2, 2], d: { kpu: -1 } },
      { t: 'Mengenakan denda keterlambatan dan menambahkannya ke bagi hasil investor', plus: 'Investor merasa dikompensasi.', minus: 'Denda keterlambatan tidak boleh menjadi pendapatan.', q: [2, 0, 1], d: { kpu: 1 } },
      { t: 'KopZ menalangi bagi hasil investor dari kas sendiri', plus: 'Investor puas dan grup tenang.', minus: 'Menjadi jaminan terselubung dan membebani kas koperasi.', q: [1, 1, 2], d: { kas: -8, shu: -8, kpu: 3 } }
    ],
    b: 0, b2: 1,
    bahas: 'Keterlambatan karena musibah ditangani dengan penjadwalan ulang. Denda hanya untuk nasabah mampu yang sengaja menunda, dan dananya disalurkan ke dana sosial, bukan pendapatan. Menalangi dari kas sama dengan menjamin hasil proyek.',
    ref: 'Fatwa DSN-MUI 17/DSN-MUI/IX/2000 tentang Sanksi atas Nasabah Mampu yang Menunda Pembayaran; 48/2005 tentang Penjadwalan Kembali.'
  }
},
{ no: 5, nama: 'Mei', model: 'Likuiditas', topik: 'likuiditas',
  utama: {
    judul: 'Menjelang Lebaran',
    latar: 'Dua minggu sebelum Lebaran. Pengalaman koperasi kampus lain menunjukkan penarikan Tabungan bisa mencapai 35 sampai 40%. Kas KopZ sebagian ditempatkan di bank syariah dan sebagian sudah tersalur ke pembiayaan.',
    data: [['Perkiraan penarikan', '35–40% Tabungan Z'], ['Penempatan di bank syariah', 'Rp150 juta'], ['Pembiayaan baru dalam antrean', 'Rp90 juta']],
    opsi: [
      { t: 'Mencairkan penempatan di bank syariah, menunda pembiayaan baru dua minggu, dan mengumumkan kesiapan dana secara terbuka', plus: 'Likuiditas aman dan kepercayaan anggota terjaga.', minus: 'Pembiayaan tertunda dan pendapatan sedikit turun.', q: [3, 3, 3], d: { kas: 150, shu: -1, kpu: 4 } },
      { t: 'Meminta Kelompok F mitra strategis menempatkan Deposito Mudharabah 6 bulan', plus: 'Menambah dana jangka menengah dari anggota.', minus: 'Butuh waktu negosiasi dan beban bagi hasil bertambah.', q: [2, 3, 2], d: { sim: 120, kas: 120, shu: -2, kpu: 2 } },
      { t: 'Meminjam dana talangan berbunga dari lembaga keuangan konvensional', plus: 'Dana cepat cair.', minus: 'Pinjaman berbunga bertentangan dengan prinsip syariah koperasi.', q: [2, 0, 1], d: { kas: 120, shu: -3 } },
      { t: 'Menjual piutang Murabahah kepada pihak lain dengan potongan 10% agar cepat jadi uang', plus: 'Kas segera bertambah.', minus: 'Menjual piutang dengan potongan termasuk jual beli utang yang tidak sesuai syariah.', q: [1, 0, 1], d: { kas: 100, pem: -110, shu: -10 } }
    ],
    b: 0, b2: 1,
    bahas: 'Cadangan likuiditas yang ditempatkan di bank syariah memang disiapkan untuk musim tarik seperti Lebaran. Deposito mitra strategis sah tetapi lebih lambat dan menambah beban. Pinjaman berbunga dan menjual piutang dengan potongan tidak sesuai syariah.',
    ref: 'Deck KopZ slide 7 dan 23 (fund mismatch, rush Lebaran); Fatwa DSN-MUI 03/2000 tentang Deposito.'
  },
  kejutan: {
    judul: 'Hoaks KopZ Bangkrut',
    latar: 'Pesan berantai di grup WhatsApp angkatan menyebut KopZ bangkrut. Antrean penarikan di aplikasi naik tiga kali lipat dalam satu jam.',
    data: [['Penarikan per jam', 'Naik 3 kali'], ['Rasio kas terhadap simpanan', 'Masih memadai']],
    opsi: [
      { t: 'Merilis posisi kas harian, klarifikasi bersama pengawas dan DPS, dan layanan tarik tetap berjalan normal', plus: 'Fakta meredakan kepanikan.', minus: 'Membuka data internal ke anggota.', q: [3, 3, 3], d: { kpu: 4, kas: -30, sim: -30 } },
      { t: 'Klarifikasi singkat di media sosial tanpa membuka data', plus: 'Cepat dan sederhana.', minus: 'Tanpa data, kepanikan sulit reda.', q: [2, 3, 2], d: { kpu: 0, kas: -60, sim: -60 } },
      { t: 'Membatasi penarikan maksimal Rp200 ribu per hari sampai keadaan tenang', plus: 'Kas tertahan.', minus: 'Pembatasan mendadak justru membenarkan isu.', q: [2, 1, 0], d: { kpu: -8 } },
      { t: 'Menjanjikan hadiah bagi anggota yang tidak menarik dana selama Lebaran', plus: 'Penarikan menurun.', minus: 'Hadiah yang dijanjikan atas simpanan menjadi tambahan yang disyaratkan.', q: [2, 0, 1], d: { shu: -3, kpu: 1 } }
    ],
    b: 0, b2: 1,
    bahas: 'Transparansi data dan layanan yang tetap normal adalah cara paling ampuh menghadapi rush akibat hoaks. Klarifikasi tanpa data lebih lemah. Pembatasan mendadak membenarkan isu. Hadiah yang dijanjikan atas simpanan tidak sesuai syariah.',
    ref: 'Deck KopZ slide 23; Fatwa DSN-MUI 02/2000 tentang Tabungan.'
  }
},
{ no: 6, nama: 'Juni', model: 'Securities Crowdfunding', topik: 'scf',
  utama: {
    judul: 'Ekspansi Laundry Kos',
    latar: 'Laundry Kos, usaha anggota Kelompok E yang sudah berjalan 2 tahun, butuh Rp250 juta untuk membuka tiga gerai baru. Pemilik ingin modal tanpa utang.',
    data: [['Kebutuhan dana', 'Rp250 juta'], ['Laba bersih tahunan', 'Rp95 juta'], ['Umur usaha', '2 tahun, 2 gerai'], ['Minat anggota investor', '±Rp180 juta']],
    opsi: [
      { t: 'Urun saham anggota lewat PT anak usaha, ditawarkan hanya kepada anggota, KopZ menerima fee', plus: 'Tetap di dalam pagar dan pemilik usaha tidak berutang.', minus: 'Dana anggota mungkin belum cukup Rp250 juta.', q: [3, 3, 3], d: { shu: 3, kpu: 4 } },
      { t: 'Mendaftarkan Laundry Kos ke platform SCF syariah berizin OJK untuk penawaran publik', plus: 'Jangkauan pemodal luas dan legal.', minus: 'Ada biaya platform dan pencatatan KSEI, dan KopZ hanya mendapat sedikit peran.', q: [2, 3, 2], d: { shu: 1, kpu: 2 } },
      { t: 'KopZ membiayai seluruh Rp250 juta dengan Murabahah dari neraca sendiri', plus: 'Cepat dan margin masuk ke koperasi.', minus: 'Risiko terpusat pada satu usaha dan kas tertekan.', q: [1, 3, 1], d: { pem: 250, kas: -250, shu: 5 } },
      { t: 'KopZ menawarkan saham Laundry Kos lewat Instagram kepada siapa saja', plus: 'Dana cepat terkumpul.', minus: 'Penawaran efek kepada publik tanpa penyelenggara berizin.', q: [2, 0, 1], d: { shu: 3 } }
    ],
    b: 0, b2: 1,
    bahas: 'Urun saham anggota lewat PT anak usaha menjaga KopZ di dalam pagar dan mengubah perannya menjadi mak comblang. Platform SCF berizin juga benar, terutama bila kebutuhan melampaui kemampuan anggota. Murabahah penuh dari neraca menumpuk risiko. Penawaran lewat media sosial kepada publik melanggar aturan SCF.',
    ref: 'POJK 17 Tahun 2025 tentang Layanan Urun Dana; Fatwa DSN-MUI 140/DSN-MUI/VIII/2021; deck KopZ slide 11 dan 18.'
  },
  kejutan: {
    judul: 'Investor Ingin Menjual Saham',
    latar: 'Seorang anggota yang membeli saham Laundry Kos lewat platform SCF berizin ingin menjualnya bulan keempat karena butuh biaya kuliah.',
    data: [['Umur kepemilikan', '4 bulan'], ['Nilai saham', 'Rp15 juta']],
    opsi: [
      { t: 'Menjelaskan saham terkunci 1 tahun, setelah itu dapat dijual pada jendela pasar sekunder Maret, Juni, September, Desember', plus: 'Sesuai aturan platform dan pemodal paham haknya.', minus: 'Anggota harus mencari dana lain untuk sementara.', q: [3, 3, 2], d: { kpu: 0 } },
      { t: 'Menjelaskan aturan, lalu menawarkan pembiayaan Qardh dari Dana Kebajikan untuk biaya kuliah', plus: 'Patuh aturan sekaligus menolong anggota.', minus: 'Dana Kebajikan berkurang.', q: [3, 3, 3], d: { kpu: 3 } },
      { t: 'KopZ membeli kembali saham itu dengan harga beli awal', plus: 'Anggota langsung lega.', minus: 'Menjamin harga dan menanggung risiko investasi anggota.', q: [1, 1, 2], d: { kas: -15, kpu: 2 } },
      { t: 'Membantu menjual saham itu lewat grup WhatsApp ke siapa pun', plus: 'Cepat cair.', minus: 'Perdagangan di luar platform dan kepada non-anggota.', q: [2, 0, 1], d: { kpu: 1 } }
    ],
    b: 1, b2: 0,
    bahas: 'Saham hasil urun dana terkunci 1 tahun dan pasar sekunder hanya dibuka pada jendela tertentu. Menjelaskan aturan sudah benar, dan menambah Qardh dari Dana Kebajikan menjawab kebutuhan nyata anggota. Membeli kembali dengan harga awal sama dengan menjamin investasi. Menjual lewat grup melanggar aturan platform.',
    ref: 'POJK 17 Tahun 2025 Pasal 96; deck KopZ slide 11.'
  }
},
{ no: 7, nama: 'Juli', model: 'Tokenisasi RWA', topik: 'tokenisasi',
  utama: {
    judul: 'Tokenisasi Kios Kantin',
    latar: 'KopZ ingin membangun kios kantin senilai Rp120 juta di kampus dengan cara membagi kepemilikannya menjadi 1.200 unit @Rp100 ribu. Kios akan disewakan kepada pedagang anggota.',
    data: [['Nilai kios', 'Rp120 juta'], ['Jumlah unit', '1.200 unit'], ['Sewa kios', 'Rp2 juta per bulan']],
    opsi: [
      { t: 'Kios dimiliki bersama pemegang unit (Musyarakah), disewakan kepada pedagang (Ijarah), unit dicatat di buku besar internal dan hanya untuk anggota', plus: 'Akad jelas, aset nyata, dan hasil sewa dibagi sesuai unit.', minus: 'Unit hanya bisa dialihkan sesama anggota sehingga kurang likuid.', q: [3, 3, 3], d: { shu: 2, kpu: 4 } },
      { t: 'Satu anggota Kelompok F membeli seluruh 1.200 unit', plus: 'Dana langsung terkumpul dan administrasi sederhana.', minus: 'Tujuan memperluas kepemilikan mahasiswa tidak tercapai.', q: [3, 3, 1], d: { shu: 2 } },
      { t: 'Unit dapat diperdagangkan bebas di bursa kripto publik agar likuid', plus: 'Likuiditas tinggi dan menarik pemodal luar.', minus: 'Perdagangan publik tunduk POJK 27/2024 dan keluar dari pagar anggota.', q: [2, 0, 1], d: { shu: 2 } },
      { t: 'KopZ menjanjikan membeli kembali unit dengan harga naik 10% per tahun', plus: 'Pembeli yakin dan unit cepat habis.', minus: 'Janji kenaikan pasti menjadikan unit seperti utang berimbal tetap.', q: [1, 0, 2], d: { shu: 2, npf: 0.4 } }
    ],
    b: 0, b2: 1,
    bahas: 'Tokenisasi aset nyata yang sesuai syariah memakai Musyarakah untuk kepemilikan dan Ijarah untuk hasil sewa, dengan pencatatan internal untuk anggota. Satu pembeli besar sah tetapi menghilangkan tujuan inklusi. Perdagangan publik masuk rezim aset keuangan digital. Janji harga naik pasti mengubah unit menjadi utang.',
    ref: 'POJK 27/2024 tentang Perdagangan Aset Keuangan Digital; Fatwa DSN-MUI 08/2000 dan 09/2000; deck KopZ slide 19.'
  },
  kejutan: {
    judul: 'Tawaran Token Pasti 2 Persen',
    latar: 'Sebuah komunitas daring menawarkan KopZ menempatkan kas pada token yang menjanjikan hasil pasti 2% per bulan. Mereka menunjukkan testimoni dan sertifikat perusahaan.',
    data: [['Janji hasil', '2% per bulan pasti'], ['Aset dasar', 'Tidak dijelaskan'], ['Status di OJK', 'Tidak ditemukan']],
    opsi: [
      { t: 'Memeriksa legalitas di OJK dan Satgas PASTI, lalu menolak karena janji hasil pasti tanpa aset dasar yang jelas', plus: 'Dana anggota aman dari investasi bodong.', minus: 'Kehilangan peluang bila ternyata asli.', q: [3, 3, 3], d: { kpu: 2 } },
      { t: 'Menolak tanpa pemeriksaan karena semua token pasti bodong', plus: 'Dana aman.', minus: 'Keputusan tanpa pemeriksaan menutup peluang belajar tokenisasi yang sah.', q: [3, 3, 2], d: {} },
      { t: 'Menempatkan Rp10 juta dulu sebagai uji coba', plus: 'Risiko kecil.', minus: 'Uang anggota tetap dipertaruhkan pada skema tanpa izin.', q: [1, 1, 1], d: { kas: -10, shu: -10 } },
      { t: 'Menempatkan atas nama pribadi pengurus agar tidak tercatat di buku koperasi', plus: 'Risiko tidak terlihat di laporan.', minus: 'Menyembunyikan penggunaan dana anggota.', q: [0, 0, 0], d: { kas: -50, shu: -50, kpu: -5 } }
    ],
    b: 0, b2: 1,
    bahas: 'Janji hasil pasti tanpa aset dasar adalah tanda investasi ilegal. Pemeriksaan ke OJK dan Satgas PASTI (Satuan Tugas Pemberantasan Aktivitas Keuangan Ilegal) menjadi kebiasaan yang benar. Menolak tanpa memeriksa aman tetapi kurang cermat. Uji coba kecil dan penempatan atas nama pribadi sama-sama membahayakan dana anggota.',
    ref: 'Deck KopZ slide 19 dan 23; materi Tokenisasi RWA Islamic Fintech.'
  }
},
{ no: 8, nama: 'Agustus', model: 'DBCF / Dana Kebajikan', topik: 'dbcf',
  utama: {
    judul: 'Mahasiswa Kesulitan UKT',
    latar: 'Bagian keuangan kampus mencatat 30 mahasiswa anggota terancam cuti karena belum membayar UKT. KopZ ingin membantu lewat Dana Kebajikan.',
    data: [['Mahasiswa terdampak', '30 orang'], ['Kebutuhan dana', 'Rp90 juta'], ['Saldo Dana Kebajikan', 'Rp12 juta']],
    opsi: [
      { t: 'Kampanye infak anggota ke rekening Dana Kebajikan terpisah, disalurkan sebagai Qardhul Hasan atau hibah, dan zakat lewat LAZ mitra', plus: 'Sesuai peruntukan dan pencatatan terpisah.', minus: 'Dana terkumpul bertahap.', q: [3, 3, 3], d: { kpu: 6 } },
      { t: 'Mengusulkan di RAT agar sebagian SHU dialokasikan untuk dana sosial pendidikan', plus: 'Sah dan dananya lebih besar.', minus: 'Baru bisa diputuskan pada RAT Desember.', q: [2, 3, 2], d: { kpu: 2 } },
      { t: 'Menggalang donasi publik di media sosial atas nama KopZ', plus: 'Dana cepat terkumpul.', minus: 'Pengumpulan uang dari publik memerlukan izin.', q: [2, 1, 3], d: { kpu: 4 } },
      { t: 'Memakai kas operasional dulu dan mencatat infak belakangan', plus: 'Mahasiswa langsung terbantu.', minus: 'Dana sosial dan dana usaha bercampur.', q: [1, 1, 3], d: { kas: -90, pem: 90, kpu: 5 } }
    ],
    b: 0, b2: 1,
    bahas: 'Dana Kebajikan harus berasal dari sumber yang tepat dan dicatat terpisah, sedangkan zakat disalurkan lewat LAZ. Alokasi SHU untuk dana sosial sah tetapi menunggu RAT. Donasi publik memerlukan izin pengumpulan uang atau barang. Memakai kas operasional mencampur dana.',
    ref: 'UU 9/1961 tentang Pengumpulan Uang atau Barang; UU 23/2011 tentang Pengelolaan Zakat; Fatwa DSN-MUI 19/2001; deck KopZ slide 20.'
  },
  kejutan: {
    judul: 'Sisa Dana untuk Operasional',
    latar: 'Kampanye berhasil dengan sisa Rp8 juta. Seorang pengurus mengusulkan sisa itu dipakai untuk membayar honor pengelola bulan ini.',
    data: [['Sisa dana', 'Rp8 juta'], ['Akad penghimpunan', 'Infak untuk bantuan UKT']],
    opsi: [
      { t: 'Sisa tetap untuk bantuan pendidikan berikutnya, kecuali donatur menyetujui secara tertulis bagian biaya pengelolaan yang wajar dan diumumkan', plus: 'Amanah donatur terjaga.', minus: 'Biaya pengelola tetap ditanggung kas usaha.', q: [3, 3, 3], d: { kpu: 3 } },
      { t: 'Mengembalikan seluruh sisa kepada para donatur', plus: 'Bersih dari keraguan.', minus: 'Repot dan kehilangan dana untuk mahasiswa berikutnya.', q: [2, 3, 1], d: {} },
      { t: 'Memakai 30% sisa dana untuk honor tanpa pemberitahuan', plus: 'Membantu biaya operasional.', minus: 'Menggunakan dana di luar peruntukan tanpa izin donatur.', q: [2, 0, 1], d: { shu: 2, kpu: -4 } },
      { t: 'Memakai seluruh sisa untuk honor karena kampanye sudah selesai', plus: 'Operasional tertolong.', minus: 'Melanggar amanah dan menjadi contoh Mission Drift.', q: [2, 0, 0], d: { shu: 8, kpu: -6 } }
    ],
    b: 0, b2: 1,
    bahas: 'Dana sosial harus dipakai sesuai peruntukan. Biaya pengelolaan hanya boleh diambil bila disepakati dan diungkap. Mengembalikan sisa juga sah tetapi kurang bermanfaat. Memakai dana diam-diam adalah pelanggaran amanah dan Mission Drift.',
    ref: 'Deck KopZ slide 20 dan 23 (Mission Drift); materi DBCF Islamic Fintech.'
  }
},
{ no: 9, nama: 'September', model: 'RBCF / Pre-order', topik: 'rbcf',
  utama: {
    judul: 'Pre-order Kaos Angkatan',
    latar: 'Mahasiswa pengusaha anggota Kelompok E ingin menjual 300 kaos angkatan dengan sistem pre-order lewat aplikasi KopZ. Harga Rp100 ribu, produksi butuh 4 minggu.',
    data: [['Jumlah pesanan', '300 kaos'], ['Nilai pesanan', 'Rp30 juta'], ['Waktu produksi', '4 minggu']],
    opsi: [
      { t: "Istishna' dengan spesifikasi dan jadwal jelas, pembayaran bertahap mengikuti kemajuan produksi, KopZ mengambil ujrah platform", plus: 'Risiko pembeli lebih kecil karena pembayaran bertahap.', minus: 'Pengusaha harus menalangi sebagian modal produksi.', q: [3, 3, 3], d: { shu: 1, kpu: 4 } },
      { t: 'Salam dengan pembayaran penuh di depan, spesifikasi dan waktu kirim jelas, dana langsung cair ke pengusaha', plus: 'Sah dan pengusaha punya modal penuh.', minus: 'Pembeli menanggung risiko bila produksi gagal.', q: [3, 3, 2], d: { shu: 1, kpu: 2 } },
      { t: 'Pre-order dibuka dulu, desain dan bahan diputuskan setelah dana terkumpul', plus: 'Pengusaha bisa menyesuaikan biaya.', minus: 'Spesifikasi tidak jelas saat akad.', q: [2, 0, 2], d: { shu: 1, kpu: -2 } },
      { t: 'Pembeli pre-order dijanjikan imbalan uang tunai 10% selain kaos', plus: 'Pesanan cepat penuh.', minus: 'Pre-order berubah menjadi investasi dengan imbal uang tetap.', q: [1, 0, 2], d: { shu: -1, kpu: 2 } }
    ],
    b: 0, b2: 1,
    bahas: "Istishna' cocok untuk barang pesanan yang dibuat, dengan pembayaran yang boleh bertahap. Salam juga sah tetapi menuntut pembayaran penuh di depan sehingga risiko ada di pembeli. Spesifikasi yang belum jelas adalah gharar. Imbal uang tunai mengubah pre-order menjadi investasi berimbal tetap.",
    ref: "Fatwa DSN-MUI 05/DSN-MUI/IV/2000 tentang Salam; 06/2000 tentang Istishna'; deck KopZ slide 20."
  },
  kejutan: {
    judul: 'Produksi Terlambat',
    latar: 'Konveksi terlambat tiga minggu karena bahan habis. Sebagian pembeli butuh kaos untuk acara angkatan.',
    data: [['Keterlambatan', '3 minggu'], ['Pembeli yang terdampak acara', '80 orang']],
    opsi: [
      { t: 'Memberi tahu semua pembeli, menawarkan pembatalan dengan pengembalian dana penuh, dan pengusaha memberi bonus sukarela bagi yang menunggu', plus: 'Hak pembeli terlindungi dan kepercayaan terjaga.', minus: 'Arus kas pengusaha tertekan karena pengembalian dana.', q: [3, 3, 3], d: { kpu: 3 } },
      { t: 'Memberi tahu pembeli dan meminta mereka menunggu tanpa pilihan batal', plus: 'Produksi tetap berjalan.', minus: 'Pembeli yang dirugikan tidak punya pilihan.', q: [3, 2, 1], d: { kpu: -2 } },
      { t: 'KopZ memotong dana pengusaha sebagai denda dan mencatatnya sebagai pendapatan', plus: 'Ada efek jera.', minus: 'Denda tidak boleh menjadi pendapatan koperasi.', q: [2, 0, 1], d: { shu: 2, kpu: -1 } },
      { t: 'Mengganti bahan dengan yang lebih murah tanpa memberi tahu agar cepat selesai', plus: 'Kaos selesai tepat waktu.', minus: 'Menyembunyikan perubahan kualitas termasuk tadlis.', q: [2, 0, 0], d: { kpu: -6 } }
    ],
    b: 0, b2: 1,
    bahas: 'Keterbukaan dan hak batal melindungi pembeli. Meminta menunggu tanpa pilihan masih sah tetapi kurang adil. Denda sebagai pendapatan tidak dibolehkan. Mengganti bahan diam-diam adalah tadlis.',
    ref: "Fatwa DSN-MUI 06/2000 tentang Istishna'; 17/2000 tentang Sanksi."
  }
},
{ no: 10, nama: 'Oktober', model: "Insurtech / Dana Ta'awun", topik: 'takaful',
  utama: {
    judul: 'Permintaan Asuransi Kesehatan',
    latar: 'Anggota meminta KopZ menyediakan perlindungan biaya rawat inap. Pengurus menimbang beberapa rancangan.',
    data: [['Anggota yang berminat', '640 orang'], ['Iuran yang sanggup dibayar', 'Rp10–20 ribu per bulan'], ['Rata-rata biaya rawat inap', 'Rp4–6 juta']],
    opsi: [
      { t: "Dana Ta'awun sukarela tanpa janji manfaat pasti, ditambah kanal pembelian produk takaful dari perusahaan berizin", plus: 'Tolong-menolong sah dan perlindungan sungguhan tersedia lewat mitra.', minus: 'Bantuan ta’awun tidak dapat dijanjikan nilainya.', q: [3, 3, 3], d: { shu: 1, kpu: 5 } },
      { t: 'Menjadi kanal produk takaful mitra saja tanpa Dana Ta’awun', plus: 'Sepenuhnya legal dan sederhana.', minus: 'Anggota yang tidak mampu membeli polis tidak terbantu.', q: [3, 3, 2], d: { shu: 1, kpu: 2 } },
      { t: 'KopZ menjual polis sendiri dengan manfaat pasti Rp5 juta per rawat inap', plus: 'Anggota mendapat kepastian.', minus: 'Menjamin ganti rugi adalah usaha asuransi yang wajib berizin OJK.', q: [1, 0, 2], d: { shu: 3, kpu: 3 } },
      { t: "Iuran Dana Ta'awun diwajibkan Rp20 ribu untuk semua anggota dengan manfaat pasti", plus: 'Dana besar dan manfaat jelas.', minus: 'Menjadi asuransi tanpa izin dan memaksa anggota.', q: [1, 0, 1], d: { shu: 3, kpu: -4 } }
    ],
    b: 0, b2: 1,
    bahas: "Koperasi tidak boleh menjanjikan ganti rugi tanpa izin usaha asuransi. Yang boleh adalah tolong-menolong sukarela dan menjadi kanal takaful berizin. Kanal saja sah tetapi kurang menjangkau yang lemah. Polis dengan manfaat pasti, apalagi iuran wajib, mengulang pola Saling Jaga yang dihentikan Satgas pada 5 Mei 2021.",
    ref: "UU 40/2014 Pasal 6; Fatwa DSN-MUI 21/2001, 52/2006, 53/2006; deck KopZ slide 12 dan 20."
  },
  kejutan: {
    judul: 'Klaim Bantuan Besar',
    latar: "Seorang anggota mengalami kecelakaan dan mengajukan bantuan Rp15 juta. Saldo Dana Ta'awun hanya Rp9 juta.",
    data: [["Saldo Dana Ta'awun", 'Rp9 juta'], ['Pengajuan', 'Rp15 juta'], ['Batas bantuan per kasus di pedoman', 'Rp5 juta']],
    opsi: [
      { t: 'Memberi bantuan sesuai pedoman Rp5 juta, lalu mengajak infak tambahan lewat Dana Kebajikan untuk anggota tersebut', plus: 'Adil bagi peserta lain dan anggota tetap terbantu lebih banyak.', minus: 'Anggota mungkin kecewa di awal.', q: [3, 3, 3], d: { kpu: 4 } },
      { t: 'Memberi bantuan sesuai pedoman Rp5 juta saja', plus: 'Sesuai aturan dan saldo terjaga.', minus: 'Kebutuhan anggota jauh dari tertutup.', q: [3, 3, 2], d: { kpu: 1 } },
      { t: 'Membayar penuh Rp15 juta, kekurangannya diambil dari kas usaha', plus: 'Anggota terbantu penuh.', minus: "Mencampur kas usaha dengan dana tabarru' dan seolah menjamin manfaat.", q: [1, 1, 2], d: { kas: -6, shu: -6, kpu: 3 } },
      { t: "Memakai sementara Tabungan Z anggota lain untuk menutup kekurangan", plus: 'Cepat dan anggota terbantu penuh.', minus: 'Simpanan anggota dipakai tanpa izin pemiliknya.', q: [1, 0, 2], d: { kpu: -3 } }
    ],
    b: 0, b2: 1,
    bahas: "Dana Ta'awun menolong sesuai pedoman tanpa janji manfaat pasti. Menggalang infak tambahan menjawab kebutuhan tanpa melanggar akad. Kas usaha dan simpanan anggota lain bukan sumber dana tabarru'.",
    ref: "Fatwa DSN-MUI 53/DSN-MUI/III/2006 tentang Akad Tabarru'; deck KopZ slide 15 (firewall dana) dan 20."
  }
},
{ no: 11, nama: 'November', model: 'Tata Kelola', topik: 'tatakelola',
  utama: {
    judul: 'Proyek Milik Ketua Pengurus',
    latar: 'Ketua pengurus memiliki usaha katering dan mengajukannya di fitur Patungan Proyek. Ketua juga anggota Komite Graduasi dan Investasi.',
    data: [['Kebutuhan dana', 'Rp40 juta'], ['Kinerja katering', 'Laba stabil 10 bulan'], ['Posisi ketua', 'Anggota komite']],
    opsi: [
      { t: 'Ketua mengungkap afiliasi, keluar dari rapat komite untuk proyek ini, penilaian oleh anggota komite lain, dan afiliasi diumumkan kepada investor', plus: 'Proyek layak tetap bisa jalan dengan proses yang bersih.', minus: 'Proses lebih panjang.', q: [3, 3, 3], d: { shu: 1, kpu: 3 } },
      { t: 'Menolak semua proyek milik pengurus selama masa jabatan', plus: 'Bebas konflik kepentingan.', minus: 'Proyek yang layak dari pengurus ikut terbuang.', q: [2, 3, 2], d: {} },
      { t: 'Diproses seperti biasa dengan ketua tetap ikut menilai karena paling paham usahanya', plus: 'Cepat.', minus: 'Ketua menilai proyeknya sendiri.', q: [2, 0, 1], d: { shu: 1, kpu: -4 } },
      { t: 'Disetujui cepat dengan nisbah lebih besar untuk katering sebagai penghargaan', plus: 'Ketua senang.', minus: 'Merugikan anggota investor demi pengurus.', q: [1, 0, 0], d: { kpu: -6 } }
    ],
    b: 0, b2: 1,
    bahas: 'Pengungkapan afiliasi dan pemisahan dari proses penilaian adalah mitigasi konflik kepentingan yang tercantum dalam rancangan risiko KopZ. Menolak semua proyek pengurus aman tetapi berlebihan. Ketua yang menilai proyeknya sendiri atau memberi nisbah istimewa merugikan anggota.',
    ref: 'Deck KopZ slide 15 dan 23 (konflik kepentingan).'
  },
  kejutan: {
    judul: 'Data Anggota Bocor',
    latar: 'Seorang admin membagikan berkas daftar 200 anggota lengkap dengan NIK dan nomor rekening ke grup yang salah.',
    data: [['Data terdampak', '200 anggota'], ['Jenis data', 'NIK, nomor rekening, nomor HP']],
    opsi: [
      { t: 'Menghentikan akses, menelusuri penyebaran, memberi tahu anggota terdampak paling lambat 3×24 jam, dan memperbaiki SOP akses data', plus: 'Sesuai UU PDP dan kerugian anggota ditekan.', minus: 'Reputasi koperasi tergores karena terbuka.', q: [3, 3, 3], d: { kpu: 1 } },
      { t: 'Menghapus berkas dari grup dan meminta anggota grup ikut menghapus', plus: 'Cepat menahan penyebaran.', minus: 'Anggota terdampak tidak diberi tahu, padahal pemberitahuan wajib.', q: [3, 1, 1], d: { kpu: -2 } },
      { t: 'Memberhentikan admin tanpa memperbaiki sistem dan tanpa pemberitahuan', plus: 'Ada pihak yang bertanggung jawab.', minus: 'Akar masalah dan hak anggota diabaikan.', q: [2, 0, 0], d: { kpu: -4 } },
      { t: 'Diam agar tidak menimbulkan kepanikan', plus: 'Tidak ada kegaduhan.', minus: 'Melanggar kewajiban pemberitahuan kegagalan pelindungan data.', q: [2, 0, 0], d: { kpu: -6 } }
    ],
    b: 0, b2: 1,
    bahas: 'UU 27/2022 tentang Pelindungan Data Pribadi mewajibkan pengendali data memberi tahu subjek data paling lambat 3×24 jam saat terjadi kegagalan pelindungan. Menghapus berkas saja belum cukup. Memecat admin tanpa perbaikan dan diam sama-sama mengabaikan hak anggota.',
    ref: 'UU 27/2022 tentang Pelindungan Data Pribadi Pasal 46; deck KopZ slide 15.'
  }
},
{ no: 12, nama: 'Desember', model: 'Tutup Buku dan RAT', topik: 'akuntansi',
  utama: {
    judul: 'Pembagian SHU',
    latar: 'Tutup buku tahun pertama. Pengurus menyiapkan usulan pembagian Sisa Hasil Usaha untuk dibahas di Rapat Anggota Tahunan.',
    data: [['SHU tahun berjalan', 'mengikuti hasil permainanmu'], ['Ketentuan', 'Anggaran Dasar dan keputusan RAT']],
    opsi: [
      { t: 'Usulan ke RAT: cadangan, jasa modal, jasa usaha anggota, dana pendidikan dan sosial sesuai AD', plus: 'Seimbang antara memperkuat koperasi dan menghargai anggota.', minus: 'Bagian yang diterima tiap anggota tidak besar.', q: [3, 3, 3], d: { kpu: 4 } },
      { t: 'Usulan ke RAT: seluruh SHU ditahan sebagai cadangan untuk ekspansi', plus: 'Modal koperasi tumbuh cepat.', minus: 'Anggota tidak merasakan hasil tahun pertama.', q: [3, 2, 1], d: { kpu: -3 } },
      { t: 'Seluruh SHU dibagikan kepada anggota sesuai jasa tanpa cadangan', plus: 'Anggota senang.', minus: 'Koperasi tidak punya penyangga risiko tahun depan.', q: [1, 2, 2], d: { kpu: 3 } },
      { t: 'Separuh SHU untuk bonus pengurus dan pengelola, diputuskan pengurus', plus: 'Pengurus termotivasi.', minus: 'Pembagian SHU adalah wewenang RAT dan mengutamakan pengurus.', q: [1, 0, 0], d: { kpu: -7 } }
    ],
    b: 0, b2: 1,
    bahas: 'Pembagian SHU ditetapkan Rapat Anggota sesuai Anggaran Dasar dengan memperhatikan cadangan, jasa modal, jasa usaha, serta dana pendidikan dan sosial. Menahan seluruhnya sah bila disetujui RAT tetapi mengabaikan anggota. Membagi habis tanpa cadangan berisiko. Pengurus tidak berwenang menetapkan bonus dari SHU sendiri.',
    ref: 'UU 25/1992 Pasal 45; Fatwa DSN-MUI 141/2021; deck KopZ slide 21.'
  },
  kejutan: {
    judul: 'Temuan Opini DPS',
    latar: 'Audit DPS menemukan 12 akad Murabahah ditandatangani sebelum barang dibeli koperasi. Seluruhnya sudah berjalan dan sebagian sudah lunas.',
    data: [['Akad bermasalah', '12 akad'], ['Margin dari akad tersebut', 'Rp4 juta']],
    opsi: [
      { t: 'Menyisihkan margin dari akad cacat ke dana kebajikan, memperbaiki akad yang masih berjalan, dan memperketat SOP serta pelatihan', plus: 'Pendapatan bersih dan kesalahan tidak terulang.', minus: 'SHU berkurang Rp4 juta.', q: [3, 3, 3], d: { shu: -4, kpu: 2 } },
      { t: 'Memperbaiki SOP dan pelatihan untuk akad ke depan tanpa menyentuh akad lama', plus: 'Mencegah pengulangan.', minus: 'Pendapatan dari akad cacat tetap diakui.', q: [3, 1, 2], d: {} },
      { t: 'Mengubah tanggal dokumen pembelian agar tampak sesuai urutan', plus: 'Temuan hilang di atas kertas.', minus: 'Memalsukan dokumen.', q: [2, 0, 0], d: { kpu: -6 } },
      { t: 'Membebankan seluruh kerugian kepada pengelola secara pribadi', plus: 'Ada yang bertanggung jawab.', minus: 'Akad tidak diperbaiki dan sistem tidak dibenahi.', q: [2, 1, 1], d: { kpu: -2 } }
    ],
    b: 0, b2: 1,
    bahas: 'Pendapatan dari akad yang tidak memenuhi syarat disisihkan ke dana kebajikan, akad berjalan diperbaiki, dan SOP diperketat. Memperbaiki ke depan saja belum membersihkan pendapatan. Mengubah tanggal adalah pemalsuan. Membebankan ke pengelola tanpa perbaikan tidak menyelesaikan akar masalah.',
    ref: 'Fatwa DSN-MUI 04/2000 tentang Murabahah; 141/2021 tentang koperasi syariah; deck KopZ slide 17 dan 23.'
  }
}
];

KOPZ.GRADUASI = {
  pengantar: 'Inkubator Tazkia menilai empat usaha mahasiswa binaan. Tentukan hasil evaluasi ala OJK dan instrumen dana yang tepat. Tahapannya: Pra-inkubasi (dana sosial: hibah, Qardhul Hasan, zakat produktif lewat LAZ), Inkubasi (Qardh, Salam, Istishna\'), Graduasi (Murabahah, Musyarakah, Patungan Proyek), dan Pasca-inkubasi (urun saham atau sukuk anggota, platform SCF berizin, bank syariah). Kriteria naik tahap: pembukuan rapi 6 bulan, Qardh lunas tepat waktu, arus kas positif, dan lolos review DPS.',
  kasus: [
    { id: 'G1', nama: 'Kopi Tepi Sawah', tahap: 'Pra-inkubasi',
      latar: 'Dua mahasiswa semester 3 punya resep kopi susu gula aren. Belum ada penjualan rutin, baru uji rasa ke 50 teman. Salah satunya penerima beasiswa karena kondisi ekonomi keluarga.',
      data: [['Umur usaha', 'Ide, belum berjualan'], ['Kebutuhan', 'Rp5 juta untuk alat dan bahan awal'], ['Pembukuan', 'Belum ada']],
      opsi: [
        { t: 'Tetap di Pra-inkubasi dengan Qardhul Hasan atau hibah dari Dana Kebajikan, zakat produktif lewat LAZ bila memenuhi syarat mustahik', plus: 'Modal belajar tanpa beban margin.', minus: 'Dana terbatas dan harus dipertanggungjawabkan.', q: [3, 3, 3] },
        { t: 'Naik ke Inkubasi dengan Qardh dan pre-order Salam ke teman', plus: 'Langsung menguji pasar.', minus: 'Belum ada bukti penjualan untuk menanggung kewajiban Qardh.', q: [2, 3, 2] },
        { t: 'Lulus langsung ke Murabahah Rp5 juta untuk alat', plus: 'Alat cepat tersedia.', minus: 'Beban margin untuk usaha yang belum berjualan.', q: [1, 2, 1] },
        { t: 'Tidak Lulus karena belum ada penjualan', plus: 'Dana aman.', minus: 'Mematikan ide pada tahap yang memang disiapkan untuk belajar.', q: [2, 2, 0] }
      ], b: 0, b2: 1,
      bahas: 'Usaha yang masih berupa ide berada di Pra-inkubasi dan dibiayai dana sosial sebagai modal belajar. Inkubasi dengan Qardh terlalu dini tanpa bukti penjualan. Murabahah membebani margin. Menolak berarti mengabaikan fungsi tahap pra-inkubasi.',
      ref: 'UU 23/2011 Pasal 27; Fatwa DSN-MUI 19/2001; deck KopZ slide Graduasi.' },
    { id: 'G2', nama: 'Kaos Angkatan Press', tahap: 'Inkubasi',
      latar: 'Usaha sablon kaos angkatan sudah 7 bulan berjalan lewat pre-order. Qardh Rp6 juta lunas tepat waktu. Pembukuan rapi 6 bulan dan arus kas positif. DPS sudah memeriksa akadnya.',
      data: [['Omzet rata-rata', 'Rp9 juta per bulan'], ['Qardh', 'Lunas tepat waktu'], ['Kebutuhan', 'Mesin sablon Rp18 juta']],
      opsi: [
        { t: 'Lulus ke tahap Graduasi: Murabahah mesin sablon Rp18 juta', plus: 'Memenuhi semua kriteria dan mesin menambah kapasitas.', minus: 'Mulai menanggung margin.', q: [3, 3, 3] },
        { t: 'Lulus ke tahap Graduasi: Patungan Proyek Musyarakah dengan anggota investor', plus: 'Tanpa beban margin tetap dan berbagi risiko.', minus: 'Butuh waktu menghimpun investor dan berbagi laba.', q: [3, 3, 2] },
        { t: 'Perbaikan: tetap di Inkubasi enam bulan lagi', plus: 'Lebih hati-hati.', minus: 'Menahan usaha yang sudah memenuhi kriteria.', q: [2, 2, 1] },
        { t: 'Langsung ke Pasca-inkubasi lewat platform SCF publik', plus: 'Dana besar.', minus: 'Skala dan kebutuhan Rp18 juta belum sepadan dengan biaya SCF.', q: [1, 2, 1] }
      ], b: 0, b2: 1,
      bahas: 'Semua kriteria naik tahap terpenuhi, sehingga usaha ini Lulus ke tahap Graduasi. Murabahah cocok untuk pengadaan mesin yang jelas harganya. Patungan Musyarakah juga tepat tetapi lebih lambat. Menahan di Inkubasi tidak adil, sedangkan SCF terlalu dini.',
      ref: 'Fatwa DSN-MUI 04/2000; 08/2000; deck KopZ slide Graduasi.' },
    { id: 'G3', nama: 'Katering Asrama Barokah', tahap: 'Inkubasi',
      latar: 'Katering 9 bulan berjalan dan omzet naik. Namun cicilan Qardh terlambat dua kali dan pembukuan bolong tiga bulan. Pemilik meminta pembiayaan komersial Rp25 juta untuk dapur baru.',
      data: [['Omzet', 'Naik 40% dalam 6 bulan'], ['Qardh', 'Terlambat 2 kali'], ['Pembukuan', 'Bolong 3 bulan']],
      opsi: [
        { t: 'Perbaikan: tetap di Inkubasi, wajib merapikan pembukuan dan disiplin Qardh 3 bulan, lalu dievaluasi ulang', plus: 'Peluang tetap terbuka dengan syarat yang jelas.', minus: 'Ekspansi tertunda.', q: [3, 3, 3] },
        { t: 'Lulus bersyarat: Murabahah Rp10 juta dulu dengan pendampingan ketat', plus: 'Usaha tetap tumbuh.', minus: 'Dua kriteria utama belum terpenuhi.', q: [2, 2, 2] },
        { t: 'Lulus: Murabahah Rp25 juta karena omzet naik', plus: 'Kebutuhan dapur terpenuhi.', minus: 'Mengabaikan sinyal disiplin keuangan yang buruk.', q: [1, 1, 1] },
        { t: 'Tidak Lulus dan keluar dari inkubator', plus: 'Risiko berhenti di sini.', minus: 'Terlalu keras untuk usaha yang tumbuh dan masih bisa dibina.', q: [2, 2, 0] }
      ], b: 0, b2: 1,
      bahas: 'Omzet naik belum cukup. Kriteria pembukuan rapi dan Qardh lunas tepat waktu belum terpenuhi, sehingga hasil yang tepat adalah Perbaikan. Lulus bersyarat masih lebih baik daripada lulus penuh, tetapi tetap melompati kriteria. Mengeluarkan usaha ini terlalu keras.',
      ref: 'Deck KopZ slide Graduasi (pola rekomendasi ala OJK: Lulus, Perbaikan, Tidak Lulus).' },
    { id: 'G4', nama: 'Laundry Kos Bersih', tahap: 'Graduasi',
      latar: 'Usaha laundry berjalan 2 tahun dengan 3 gerai. Pembiayaan Murabahah sebelumnya lunas, laporan keuangan diperiksa, arus kas stabil. Kini butuh Rp300 juta untuk 4 gerai baru.',
      data: [['Laba bersih', 'Rp110 juta per tahun'], ['Riwayat', 'Murabahah lunas, tanpa tunggakan'], ['Kebutuhan', 'Rp300 juta']],
      opsi: [
        { t: 'Pasca-inkubasi: urun saham anggota lewat PT anak usaha, kekurangannya lewat platform SCF syariah berizin', plus: 'Modal tanpa utang dan skala sepadan.', minus: 'Pemilik berbagi kepemilikan.', q: [3, 3, 3] },
        { t: 'Pasca-inkubasi: pembiayaan dari bank syariah', plus: 'Kepemilikan tidak terbagi.', minus: 'Beban angsuran tetap untuk ekspansi besar.', q: [3, 3, 2] },
        { t: 'Tetap di Graduasi dengan Murabahah Rp300 juta dari KopZ', plus: 'Cepat dan dekat.', minus: 'Risiko terpusat di neraca KopZ.', q: [1, 3, 1] },
        { t: 'Kembali ke Qardh agar ringan', plus: 'Tanpa margin.', minus: 'Dana kebajikan bukan untuk usaha yang sudah mapan.', q: [0, 2, 0] }
      ], b: 0, b2: 1,
      bahas: 'Usaha yang sudah mapan naik ke Pasca-inkubasi dan memakai pasar modal anggota atau platform SCF berizin. Bank syariah juga tepat tetapi menambah beban angsuran. Murabahah besar menumpuk risiko di KopZ. Qardh ditujukan untuk usaha yang masih belajar.',
      ref: 'POJK 17/2025; Fatwa DSN-MUI 140/2021; deck KopZ slide Graduasi dan 18.' }
  ]
};
