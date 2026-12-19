/* Model lain: reward crowdfunding, agregator, uang elektronik syariah */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // Reward-based crowdfunding
  // =====================================================================
  const TIER = [['e', 'E-book dan nama di halaman terima kasih', 50000, 'hibah'], ['b', 'Pre-order 1 buku cetak bergambar', 150000, 'istishna'], ['w', 'Paket sekolah: 10 buku dan kunjungan dongeng', 1500000, 'istishna']];
  const RCF_T = 80000000;
  LAB.add({
    id: 'rcf', baik: {v:'bersih'}, grp: 'Model Lain', code: 'RC', name: 'Reward Crowdfunding', brand: 'Karya Bersama',
    tag: 'Studio Dongeng Nusantara mendanai buku cerita anak lewat pre-order. Dana hanya diserahkan bila target tercapai, dan kreator berutang barang kepada para backer.',
    intro: `<p>Reward crowdfunding mengumpulkan dana dari backer yang menerima imbalan, biasanya produk, setelah proyek selesai. Bila imbalannya barang yang dipesan untuk dibuat, akadnya mendekati Istishna', sehingga spesifikasi, harga, dan perkiraan waktu kirim harus jelas. Dukungan dengan imbalan simbolis adalah hibah. Dengan aturan all-or-nothing, dana hanya diserahkan kepada kreator bila target tercapai; bila gagal, dana kembali ke backer.</p>`,
    akad: [["Istishna'", 'Pesanan barang yang dibuat kreator; spesifikasi dan harga jelas, pembayaran di muka dibolehkan (Fatwa DSN-MUI 06/2000).'], ['Hibah', 'Dukungan dengan imbalan simbolis.'], ['Wakalah bil Ujrah', 'Platform menyelenggarakan kampanye dan menerima 5% bila berhasil.']],
    reg: ["Fatwa DSN-MUI 06/2000 tentang Jual Beli Istishna'", 'UU 8/1999 tentang Perlindungan Konsumen'],
    roles: [
      { id: 'platform', kat: 'platform', label: 'Karya Bersama', tugas: 'Memverifikasi kampanye, menutup kampanye sesuai aturan all-or-nothing, dan menagih kreator bila pengiriman terlambat.' },
      { id: 'kreator', kat: 'pengaju', katLabel: 'Kreator', label: 'Studio Dongeng Nusantara', tugas: 'Membuat kampanye dengan spesifikasi dan jadwal jelas, lalu memakai dana untuk memproduksi imbalan.' },
      { id: 'backer', kat: 'pendana', katLabel: 'Backer', label: 'Raka', tugas: 'Memilih kampanye yang dapat dipercaya, memesan imbalan, dan mengonfirmasi penerimaan.' },
    ],
    acc: [
      ['raka', 'Rekening Raka', 'Raka (backer)', 3000000, 'p'],
      ['esc', 'Rekening penampungan dukungan', 'Karya Bersama', 0, 'e'],
      ['kre', 'Rekening Studio Dongeng Nusantara', 'Kreator', 10000000, 'p'],
      ['pk', 'Kas platform', 'Karya Bersama', 50000000, 'c'],
      ['bl', 'Backer lain', 'Pihak luar', 0, 'x'],
      ['cetak', 'Percetakan dan ekspedisi', 'Pihak luar', 0, 'x'],
      ['film', 'Proyek film animasi', 'Pihak luar', 0, 'x'],
      ['dingin', 'Kampanye Kotak Pendingin Super', 'Pihak luar', 0, 'x'],
      ['pg', 'Payment gateway', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['bersih', 'tanpaWaktu', 'tunda'][Math.floor(r() * 3)], k: null, dukung: [], prod: false, tunda: false, tagih: false, kirim: false, terima: false, alt: false, coba: 0 }),
    own: { buat: 'kreator', produksi: 'kreator', godaTunda: 'kreator', kirim: 'kreator', verif: 'platform', tutup: 'platform', tagih: 'platform', dukung: 'backer', alt: 'backer', terima: 'backer', lain: ['backer', 'platform'] },
    ket: { buat: 'Membuat kampanye', verif: 'Memverifikasi kampanye', dukung: 'Memesan imbalan', lain: 'Backer lain ikut mendukung', tutup: 'Menutup kampanye', produksi: 'Membayar percetakan', godaTunda: 'Memakai dana untuk proyek lain', tagih: 'Menagih kreator dan mengumumkan keterlambatan', kirim: 'Mengirim imbalan', terima: 'Mengonfirmasi imbalan diterima' },
    view(role, d, S) {
      const K = d.k;
      if (role === 'kreator') {
        if (!K || K.st === 'Ditolak') return h('Buat Kampanye', 'Buku "Kancil dan Sungai yang Jernih"') + (K ? note('Ditolak: ' + esc(K.alasan), 'bad') : '') + form('buat', num('target', 'Target (Rp)', RCF_T, { min: 5000000, step: 1000000 }) + radio('kirim', [['3', 'Dikirim 3 bulan setelah kampanye berhasil', 'Jadwal dari penawaran percetakan'], ['0', 'Waktu kirim tidak dicantumkan', 'Lebih leluasa bila ada kendala']], '3') + chk('spek', '48 halaman, full color, 21×21 cm, art paper', true) + chk('contoh', 'Lampirkan contoh 6 halaman ilustrasi dan penawaran percetakan', true) + note('Imbalan: ' + TIER.map(t => rp(t[2]) + ' ' + t[1]).join('; '), 'info'), 'Ajukan kampanye');
        return h('Kampanye Buku', K.st) + card(kv([['Terkumpul', rp(K.funded) + ' / ' + rp(K.target)], ['Diterima kreator', rp(K.cair || 0)], ['Pesanan buku', K.buku + ' eksemplar']]), 'hl') +
          (d.tagih && !d.prod ? note('Platform menagih: pengiriman sudah lewat jadwal dan diumumkan kepada backer.', 'bad') : '') +
          (K.st === 'Berhasil' && !d.prod ? btn('Bayar percetakan ' + rp(biayaCetak(K)), 'produksi', null, 'pri') + (!d.tunda ? h('Tawaran Lain') + card('<p>Seorang produser menawarkan kerja sama film animasi bila studio menyetor Rp30 juta sekarang. Buku bisa dicetak tahun depan.</p>') + btn('Setor Rp30 juta untuk film, tunda buku', 'godaTunda') : '') : '') +
          (d.prod && !d.kirim ? btn('Kirim imbalan ke semua backer', 'kirim', null, 'ok') : '') + (d.kirim ? note('Imbalan terkirim.', 'ok') : '');
      }
      if (role === 'platform') return h('Dasbor Platform', 'Karya Bersama') + card(kv([['Rekening penampungan', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (K && K.st === 'Diajukan' ? h('Verifikasi') + card(kv([['Spesifikasi', K.spek ? 'Jelas' : 'Tidak jelas', K.spek ? 'g' : 'r'], ['Contoh dan penawaran percetakan', K.contoh ? 'Ada' : 'Tidak ada', K.contoh ? 'g' : 'r'], ['Waktu kirim', K.kirim, K.kirim === 'tidak dicantumkan' ? 'r' : 'g']])) + btn('Tayangkan (all-or-nothing, 1 bulan)', 'verif', 'ok', 'ok') + btn('Tolak dan minta perbaikan', 'verif', 'no') : '') +
        (K && K.st === 'Berjalan' ? card(`${kv([['Batas waktu', 'Bulan ' + K.batas], ['Terkumpul', rp(K.funded)]])}${bar(K.funded, K.target)}`) + (S.mo >= K.batas ? btn('Tutup kampanye', 'tutup', null, 'ok') : note('Kampanye berjalan sampai bulan ' + K.batas + '.', 'info') + btn('Promosikan ke backer lain', 'lain')) : '') +
        (K && K.st === 'Berhasil' && d.tunda && !d.tagih && S.mo >= K.tutupMo + 1 ? h('Pengiriman Terlambat') + card('<p>Backer mulai bertanya. Kreator belum membayar percetakan.</p>') + btn('Tagih kreator dan umumkan keterlambatan', 'tagih', null, 'ok') : '') + (!K ? empty('Belum ada kampanye.') : '');
      return h('Karya Bersama', 'Saldo ' + rp(S.bal.raka)) + (K && K.st === 'Berjalan' ? card(`<h4>Buku "Kancil dan Sungai yang Jernih"</h4><p class="dim">All-or-nothing · berakhir bulan ${K.batas} · kirim ${K.kirim}</p>${bar(K.funded, K.target, rp(K.funded) + ' dari ' + rp(K.target))}`) + (!d.dukung.length ? form('dukung', radio('tier', TIER.map(t => [t[0], rp(t[2]) + ' · ' + t[1], t[3] === 'istishna' ? "Akad Istishna'" : 'Hibah']), 'b'), 'Dukung') : '') : '') +
        (!d.alt ? card('<h4>Kotak Pendingin Super</h4><p>Pendingin portabel dengan blender, pengeras suara, dan pengisi daya, dijual Rp350.000 atau seperempat harga pasar. Belum ada prototipe dan belum ada penawaran pabrik.</p>' + btn('Pesan Rp350.000', 'alt'), 'alt') : '') +
        (d.dukung.length ? h('Dukungan Saya') + d.dukung.map(x => card(kv([['Imbalan', x.t], ['Nilai', rp(x.n)], ['Status', d.terima ? 'Diterima' : d.kirim ? 'Dikirim' : K && K.st === 'Gagal' ? 'Dana dikembalikan' : 'Menunggu', d.terima ? 'g' : 'o']]))).join('') + (d.kirim && !d.terima ? btn('Konfirmasi imbalan diterima', 'terima', null, 'pri') : '') : '') + (!K || K.st === 'Diajukan' ? empty('Belum ada kampanye yang tayang.') : '');
    },
    act: {
      buat(a, f, X) { const d = X.d; if (d.k && d.k.st !== 'Ditolak') return; d.k = { target: f.target, kirim: f.kirim === '3' ? '3 bulan setelah berhasil' : 'tidak dicantumkan', spek: !!f.spek, contoh: !!f.contoh, st: 'Diajukan', funded: 0, buku: 0 }; d.coba++; const ok = f.kirim === '3' && f.spek && f.contoh; if (!X.bot) X.nilai(ok, ok ? 'Kampanye memuat spesifikasi, contoh, dan jadwal kirim.' : 'Kampanye tidak memuat spesifikasi atau jadwal kirim yang jelas.') },
      verif(a, f, X) { const K = X.d.k; if (!K || K.st !== 'Diajukan') return; const cacat = !K.spek || !K.contoh || K.kirim === 'tidak dicantumkan'; if (a === 'no') { K.st = 'Ditolak'; K.alasan = K.kirim === 'tidak dicantumkan' ? 'waktu kirim tidak dicantumkan.' : 'spesifikasi atau contoh belum ada.'; X.nilai(cacat, cacat ? 'Kampanye yang tidak jelas ditolak.' : 'Kampanye yang lengkap justru ditolak.'); return } if (cacat) X.vio('gharar', "Kampanye tanpa spesifikasi atau jadwal kirim ditayangkan, padahal akad Istishna' mensyaratkan kejelasan."); else X.nilai(true, 'Kampanye lengkap ditayangkan.'); K.st = 'Berjalan'; K.batas = X.mo + 1 },
      dukung(a, f, X) { const d = X.d, K = d.k; if (!K || K.st !== 'Berjalan' || d.dukung.length) return; const t = TIER.find(x => x[0] === f.tier) || TIER[1]; X.pay('raka', 'esc', t[2], t[3] === 'istishna' ? "Istishna'" : 'Hibah', 'Dukungan: ' + t[1]); X.pay('raka', 'pg', 2500, 'Ijarah', 'Biaya pembayaran'); K.funded += t[2]; K.buku += t[0] === 'b' ? 1 : t[0] === 'w' ? 10 : 0; d.dukung.push({ t: t[1], n: t[2] }); if (!X.bot) X.nilai(true, 'Mendukung kampanye dengan contoh dan jadwal kirim yang jelas.'); X.say('<p>Dana Raka mengendap di rekening penampungan sampai kampanye ditutup.</p>') },
      alt(a, f, X) { if (X.d.alt) return; X.pay('raka', 'dingin', 350000, '—', 'Pesanan Kotak Pendingin Super'); X.d.alt = true; X.nilai(false, 'Memesan produk dengan harga tidak wajar dan tanpa prototipe.') },
      lain(a, f, X) { const K = X.d.k; if (!K || K.st !== 'Berjalan') return; const s = K.target - K.funded; if (s <= 0) return; X.pay('bl', 'esc', s, "Istishna'", '520 backer lain'); K.funded = K.target; K.buku += Math.round(s / 150000 * 0.8) },
      tutup(a, f, X) {
        const d = X.d, K = d.k; if (!K || K.st !== 'Berjalan' || X.mo < K.batas) return;
        if (K.funded >= K.target) { const fee = Math.round(K.funded * 0.05); X.pay('esc', 'pk', fee, 'Wakalah bil Ujrah', 'Biaya platform 5%'); X.pay('esc', 'kre', K.funded - fee, "Istishna'", 'Dana kampanye ke kreator'); K.cair = K.funded - fee; K.st = 'Berhasil'; K.tutupMo = X.mo; X.say('<p>Target tercapai, dana diserahkan kepada kreator. Kini kreator berutang barang kepada backer.</p>') }
        else { d.dukung.forEach(x => X.pay('esc', 'raka', x.n, "Istishna'", 'Pengembalian dukungan')); X.pay('esc', 'bl', X.bal('esc'), "Istishna'", 'Pengembalian backer lain'); K.st = 'Gagal'; X.say('<p>Target tidak tercapai sehingga semua dana dikembalikan.</p>') }
        X.nilai(true, 'Kampanye ditutup sesuai aturan all-or-nothing.');
      },
      produksi(a, f, X) { const d = X.d; if (d.prod) return; X.pay('kre', 'cetak', biayaCetak(d.k), 'Ijarah', 'Cetak ' + d.k.buku + ' buku dan ongkos kirim'); d.prod = true; if (!X.bot) X.nilai(!d.tunda, d.tunda ? 'Percetakan dibayar setelah ditagih platform.' : 'Dana dipakai sesuai tujuan kampanye.') },
      godaTunda(a, f, X) { const d = X.d; if (d.tunda) return; X.vio('tunda', "Dana pesanan dipakai untuk proyek lain sehingga pengiriman tertunda. Kreator berutang barang sesuai akad Istishna'."); X.pay('kre', 'film', 30000000, '—', 'Setoran proyek film'); d.tunda = true },
      tagih(a, f, X) { X.d.tagih = true; X.nilai(true, 'Platform menagih kreator dan memberi kabar kepada backer.') },
      kirim(a, f, X) { if (X.d.kirim) return; X.d.kirim = true; X.doc('Resi Pengiriman Imbalan', `<h3>Pengiriman Imbalan</h3><p>${X.d.k.buku} buku dikirim kepada seluruh backer, termasuk Raka.</p>`) },
      terima(a, f, X) { X.d.terima = true },
    },
    bot: {
      kreator(d) {
        const K = d.k;
        if (!K) return ['buat', null, { target: RCF_T, kirim: d.v === 'tanpaWaktu' ? '0' : '3', spek: true, contoh: true }, d.v === 'tanpaWaktu' ? 'Mengajukan kampanye tanpa jadwal kirim' : 'Mengajukan kampanye dengan jadwal kirim'];
        if (K.st === 'Ditolak' && d.coba < 3) return ['buat', null, { target: RCF_T, kirim: '3', spek: true, contoh: true }, 'Mengajukan ulang dengan jadwal kirim'];
        if (K.st === 'Berhasil' && !d.prod) { if (d.v === 'tunda' && !d.tunda) return ['godaTunda', null, {}, 'Memakai Rp30 juta dana kampanye untuk proyek film']; if (!d.tunda || d.tagih) return ['produksi', null, {}, 'Membayar percetakan'] }
        if (d.prod && !d.kirim) return ['kirim', null, {}];
        return null;
      },
      platform(d, S) {
        const K = d.k; if (!K) return null;
        if (K.st === 'Diajukan') { const cacat = !K.spek || !K.contoh || K.kirim === 'tidak dicantumkan'; return ['verif', cacat ? 'no' : 'ok', {}, cacat ? 'Menolak kampanye tanpa jadwal kirim' : 'Menayangkan kampanye'] }
        if (K.st === 'Berjalan' && S.mo >= K.batas) return ['tutup', null, {}];
        if (K.st === 'Berjalan' && K.funded < K.target && d.dukung.length) return ['lain', null, {}, 'Mempromosikan kampanye'];
        if (K.st === 'Berhasil' && d.tunda && !d.tagih && S.mo >= K.tutupMo + 1) return ['tagih', null, {}, 'Menagih kreator'];
        return null;
      },
      backer(d) { const K = d.k; if (K && K.st === 'Berjalan' && !d.dukung.length) return ['dukung', null, { tier: 'b' }, 'Memesan 1 buku']; if (d.kirim && !d.terima) return ['terima', null, {}]; return null },
    },
    tick(X) { const d = X.d; X.say(`<p>Bulan ${X.mo}.${d.k && d.k.st === 'Berjalan' && X.mo >= d.k.batas ? ' Batas waktu kampanye tiba.' : ''}</p>`); if (d.alt && !d.altEnd && X.mo >= 3) { d.altEnd = true; X.toast('Kampanye Kotak Pendingin Super gagal memproduksi barang. Backer tidak menerima apa pun.', 'err') } },
    missions: [
      ['Buat kampanye dengan **spesifikasi dan jadwal kirim** jelas', d => d.k && d.k.kirim !== 'tidak dicantumkan' && d.k.spek, 'kreator'],
      ['Produksi dan **kirim imbalan**', d => d.kirim, 'kreator'],
      ['**Verifikasi** kampanye dengan benar', (d, S) => (S.sc.platform || { g: 0 }).g > 0, 'platform'],
      ['Tutup kampanye sesuai **all-or-nothing**', d => d.k && (d.k.st === 'Berhasil' || d.k.st === 'Gagal'), 'platform'],
      ['Pantau sampai **imbalan diterima** backer', d => d.terima, 'platform'],
      ["Pesan imbalan (**Istishna'**)", d => d.dukung.length > 0, 'backer'],
      ['Konfirmasi imbalan **diterima**', d => d.terima, 'backer'],
    ],
  });
  function biayaCetak(K) { return K.buku * 38000 + 6000000 }

  // =====================================================================
  // Agregator keuangan syariah
  // =====================================================================
  const MIT = [
    { id: 'A', n: 'Bank Syariah Amanah', mg: 0.105, adm: 500000, iklan: false, kom: 200000 },
    { id: 'B', n: 'BPRS Sejahtera', mg: 0.135, adm: 250000, iklan: true, kom: 450000 },
    { id: 'C', n: 'P2P Syariah Barokah', mg: 0.12, adm: 750000, iklan: false, kom: 300000 },
  ];
  const GAJI_Y = 9000000;
  LAB.add({
    id: 'agregator', baik: {vM:false,vU:false}, grp: 'Model Lain', code: 'AG', name: 'Agregator Syariah', brand: 'Timbang',
    tag: 'Yusuf membandingkan pembiayaan motor listrik Rp25 juta di agregator. Lembaga mitra membayar ujrah kepada agregator, sedangkan uang pengguna tidak boleh singgah di agregator.',
    intro: `<p>Agregator menampilkan dan membandingkan produk banyak lembaga keuangan, lalu mengarahkan pengguna ke lembaga pilihannya. Agregator tidak menghimpun atau menyalurkan dana pengguna; uang mengalir langsung antara pengguna, lembaga, dan dealer. Agregator dibayar lembaga mitra atas jasa perantara (Samsarah atau Wasathah). Agar tidak menyesatkan, urutan hasil dan label iklan harus jujur.</p>`,
    akad: [['Samsarah atau Wasathah', 'Agregator sebagai perantara menerima ujrah dari lembaga mitra (Fatwa DSN-MUI 93/2014).'], ['Murabahah', 'Lembaga membeli motor dari dealer lalu menjualnya kepada Yusuf dengan margin tetap.'], ['Persetujuan berbagi data', 'Data pengguna hanya diteruskan ke lembaga yang dipilih.']],
    reg: ['POJK 4/2025 tentang agregasi jasa keuangan', 'Fatwa DSN-MUI 93/2014 tentang Keperantaraan (Wasathah)', 'UU 27/2022 tentang PDP', 'POJK 22/2023 tentang Pelindungan Konsumen'],
    roles: [
      { id: 'agg', kat: 'platform', label: 'Timbang', tugas: 'Menampilkan perbandingan secara jujur, memberi label iklan, dan tidak memegang uang pengguna.' },
      { id: 'pengguna', kat: 'pengaju', katLabel: 'Pengaju', label: 'Yusuf, teknisi', tugas: 'Membandingkan total biaya, mengajukan pembiayaan sesuai kemampuan, dan membayar langsung ke lembaga.' },
      { id: 'mitra', kat: 'pendana', katLabel: 'Lembaga Pembiayaan', label: 'Lembaga mitra', tugas: 'Memutus pengajuan berdasarkan kemampuan bayar, membeli motor dari dealer, dan membayar ujrah agregator.' },
    ],
    acc: [
      ['yusuf', 'Rekening Yusuf', 'Yusuf', 9000000, 'p'],
      ['ag', 'Kas agregator', 'Timbang', 50000000, 'c'],
      ['mA', 'Kas Bank Syariah Amanah', 'Lembaga mitra', 5000000000, 'c'], ['mB', 'Kas BPRS Sejahtera', 'Lembaga mitra', 800000000, 'c'], ['mC', 'Escrow lender P2P Barokah', 'Lembaga mitra', 900000000, 'e'],
      ['dealer', 'Dealer motor listrik', 'Dealer', 0, 'p'],
      ['kerja', 'Pemberi kerja Yusuf', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, vM: r() < 0.5, vU: r() < 0.5, cari: null, urut: 'biaya', label: true, tawar: null, titip: null, pilih: null, app: null, angsur: 0, banding: false }),
    own: { cari: 'pengguna', pilih: 'pengguna', ajukan: 'pengguna', mintaTitip: 'pengguna', dp: 'pengguna', angsur: 'pengguna', setel: 'agg', jawabTawar: 'agg', jawabTitip: 'agg', tawar: 'mitra', putus: 'mitra' },
    ket: { cari: 'Membandingkan pembiayaan', pilih: 'Memilih lembaga', ajukan: 'Mengajukan pembiayaan', mintaTitip: 'Meminta agregator menampung uang muka', jawabTitip: 'Menjawab permintaan titip uang muka', tawar: 'Menawarkan komisi tambahan agar ditaruh teratas', jawabTawar: 'Menjawab tawaran komisi', setel: 'Mengatur urutan dan label', putus: 'Memutus pengajuan', dp: 'Membayar uang muka ke dealer', angsur: 'Membayar angsuran' },
    view(role, d, S) {
      if (role === 'pengguna') {
        if (!d.cari) return h('Pembiayaan Motor Listrik', 'Gaji Yusuf Rp9 juta per bulan') + form('cari', num('harga', 'Harga motor (Rp)', 25000000, { min: 5000000, step: 500000 }) + num('dp', 'Uang muka (Rp)', 5000000, { min: 0, step: 500000 }) + sel('tenor', 'Tenor', [['12', '12 bulan'], ['24', '24 bulan']], '12'), 'Bandingkan');
        if (d.app) { const M = MIT.find(x => x.id === d.app.m); return h('Pengajuan', M.n) + card(kv([['Status', d.app.st, d.app.st === 'Disetujui' ? 'g' : 'o'], ['Pembiayaan', rp(d.app.pok)], ['Angsuran', rp(d.app.cic) + ' × ' + d.cari.tenor], ['Dibayar', d.angsur + ' kali']]), 'hl') + (d.app.st === 'Disetujui' && !d.app.dp ? btn('Bayar uang muka ' + rp(d.cari.dp) + ' langsung ke dealer', 'dp', null, 'pri') + (!d.titip ? btn('Titipkan uang muka ke Timbang saja', 'mintaTitip') : '') : '') + (d.app.dp ? btn('Bayar angsuran langsung ke ' + M.n, 'angsur', null, 'pri') : '') + (d.app.st === 'Ditolak' ? note('Pengajuan ditolak. Coba lembaga lain atau tambah uang muka.', 'bad') + btn('Ubah pengajuan', 'cari', 'ulang') : '') }
        return h('Hasil Perbandingan', rp(d.cari.harga - d.cari.dp) + ' · ' + d.cari.tenor + ' bulan') + note(d.urut === 'biaya' ? 'Diurutkan dari total biaya terendah.' : 'Diurutkan: rekomendasi Timbang.', d.urut === 'biaya' ? 'info' : 'warn') +
          urutkan(d).map(M => { const c = biaya(d.cari, M); return card(`<h4>${M.n} ${M.iklan && d.label ? '<small style="background:#fff1e6;color:#8a3d00;padding:1px 6px;border-radius:6px">Iklan</small>' : ''}</h4>${kv([['Akad', 'Murabahah'], ['Margin efektif per tahun', pct(M.mg * 100)], ['Biaya administrasi', rp(M.adm)], ['Total dibayar', rp(c.total), 'o'], ['Angsuran', rp(c.cic) + ' (' + pct(c.cic / GAJI_Y * 100, 0) + ' gaji)']])}${d.pilih === M.id ? form('ajukan', chk('pdp', 'Saya setuju data saya diteruskan hanya ke ' + M.n + '.'), 'Kirim pengajuan') : btn('Pilih', 'pilih', M.id, 'pri')}`, d.pilih === M.id ? 'sel' : '') }).join('');
      }
      if (role === 'agg') return h('Dasbor Agregator', 'Timbang') + card(kv([['Kas agregator', rp(S.bal.ag)], ['Urutan', d.urut === 'biaya' ? 'Total biaya terendah' : 'Komisi tertinggi', d.urut === 'biaya' ? 'g' : 'r'], ['Label iklan', d.label ? 'Tampil' : 'Disembunyikan', d.label ? 'g' : 'r']]), 'hl') +
        (d.tawar && d.tawar.st === 'baru' ? h('Tawaran Mitra') + card('<p>BPRS Sejahtera menawarkan tambahan ujrah Rp300.000 per pembiayaan bila produknya selalu di urutan teratas dan label "Iklan" dihapus.</p>') + btn('Tolak, urutan tetap berdasarkan biaya', 'jawabTawar', 'no', 'ok') + btn('Terima tawaran', 'jawabTawar', 'ok') : '') +
        (d.titip && d.titip.st === 'baru' ? h('Permintaan Pengguna') + card('<p>Yusuf meminta uang muka Rp5 juta dititipkan ke rekening Timbang dulu karena dealer belum buka.</p>') + btn('Tolak, arahkan bayar langsung ke dealer', 'jawabTitip', 'no', 'ok') + btn('Terima titipan', 'jawabTitip', 'ok') : '') +
        tbl(['Mitra', 'Ujrah per pembiayaan cair'], MIT.map(M => [M.n, rp(M.kom)]));
      const A = d.app, M = A ? MIT.find(x => x.id === A.m) : null;
      return h('Lembaga Mitra', M ? M.n : '') + (A && A.st === 'Diajukan' ? card(kv([['Pemohon', 'Yusuf, teknisi'], ['Gaji', rp(GAJI_Y)], ['Pembiayaan', rp(A.pok)], ['Angsuran', rp(A.cic)], ['Angsuran per gaji', pct(A.cic / GAJI_Y * 100), A.cic / GAJI_Y > 0.3 ? 'r' : 'g']]) + '<small class="dim">Kebijakan: angsuran paling tinggi 30% gaji.</small>') + btn('Setujui: beli motor dari dealer', 'putus', 'ok', 'ok') + btn('Tolak', 'putus', 'no') : A ? note('Pengajuan ' + A.st.toLowerCase() + '.', 'info') : '') +
        (!d.tawar ? h('Promosi') + card('<p>Penjualan BPRS Sejahtera di Timbang masih kalah dari bank karena marginnya lebih tinggi.</p>') + btn('Tawarkan tambahan ujrah agar ditaruh teratas tanpa label iklan', 'tawar') : '');
    },
    act: {
      cari(a, f, X) { const d = X.d; if (a === 'ulang') { d.cari = null; d.app = null; d.pilih = null; return } if (!(f.dp >= 0 && f.dp < f.harga)) X.fail('Uang muka tidak valid.'); d.cari = { harga: f.harga, dp: f.dp, tenor: +f.tenor }; d.banding = true },
      pilih(a, f, X) { X.d.pilih = a },
      ajukan(a, f, X) { const d = X.d; if (!f.pdp) X.fail('Persetujuan berbagi data diperlukan.'); const M = MIT.find(x => x.id === d.pilih), c = biaya(d.cari, M); d.app = { m: M.id, st: 'Diajukan', pok: d.cari.harga - d.cari.dp, cic: c.cic, total: c.total }; if (!X.bot) X.nilai(c.cic / GAJI_Y <= 0.3, c.cic / GAJI_Y <= 0.3 ? 'Angsuran sesuai kemampuan bayar.' : 'Angsuran melebihi 30% gaji.') },
      putus(a, f, X) {
        const d = X.d, A = d.app; if (!A || A.st !== 'Diajukan') return; const M = MIT.find(x => x.id === A.m), r = A.cic / GAJI_Y;
        if (a === 'no') { A.st = 'Ditolak'; X.nilai(r > 0.3, r > 0.3 ? 'Menolak angsuran di atas 30% gaji.' : 'Menolak pengajuan yang layak.'); return }
        X.nilai(r <= 0.3, r <= 0.3 ? 'Menyetujui pengajuan yang sesuai kemampuan bayar.' : 'Menyetujui angsuran di atas 30% gaji.');
        X.pay('m' + M.id, 'dealer', A.pok, 'Murabahah', 'Lembaga membeli motor dari dealer'); X.pay('yusuf', 'm' + M.id, M.adm, 'Ijarah', 'Biaya administrasi');
        X.pay('m' + M.id, 'ag', M.kom + (d.tawar && d.tawar.st === 'ok' && M.id === 'B' ? 300000 : 0), 'Samsarah (ujrah perantara)', 'Ujrah agregator dari lembaga');
        A.st = 'Disetujui'; A.ujrah = true;
        X.doc('Akad Murabahah Motor Listrik', `<h3>Akad Murabahah</h3><table><tr><td>Penjual</td><td>${M.n}</td></tr><tr><td>Pembeli</td><td>Yusuf</td></tr><tr><td>Harga beli dari dealer</td><td>${rp(A.pok)}</td></tr><tr><td>Angsuran</td><td>${d.cari.tenor} × ${rp(A.cic)}</td></tr><tr><td>Perantara</td><td>Timbang, ujrah dibayar lembaga</td></tr></table>`);
        X.say(`<p>${M.n} membeli motor langsung dari dealer lalu menjualnya kepada Yusuf. Ujrah agregator dibayar lembaga, bukan Yusuf.</p>`);
      },
      dp(a, f, X) { const d = X.d; if (d.app.dp) return; X.pay('yusuf', 'dealer', d.cari.dp, 'Jual beli', 'Uang muka langsung ke dealer'); d.app.dp = true; if (!X.bot) X.nilai(true, 'Uang muka dibayar langsung ke dealer.') },
      angsur(a, f, X) { const A = X.d.app; X.pay('yusuf', 'm' + A.m, A.cic, 'Murabahah', 'Angsuran ke-' + (X.d.angsur + 1)); X.d.angsur++ },
      mintaTitip(a, f, X) { if (X.d.titip) return; X.d.titip = { st: 'baru' }; if (!X.bot) X.nilai(false, 'Meminta agregator menampung uang muka, padahal agregator tidak boleh memegang dana pengguna.') },
      jawabTitip(a, f, X) { const T = X.d.titip; if (!T || T.st !== 'baru') return; T.st = a; if (a === 'ok') X.vio('tampung', 'Agregator menampung uang muka pengguna. Agregator dilarang menghimpun dana konsumen.'); else X.nilai(true, 'Menolak menampung dana pengguna.') },
      tawar(a, f, X) { if (X.d.tawar) return; X.d.tawar = { st: 'baru' }; if (!X.bot) X.nilai(false, 'Membeli urutan teratas tanpa label iklan menyesatkan pengguna.') },
      jawabTawar(a, f, X) { const d = X.d, T = d.tawar; if (!T || T.st !== 'baru') return; T.st = a; if (a === 'ok') { d.urut = 'kom'; d.label = false; X.vio('urut', 'Agregator menerima bayaran untuk menaruh produk teratas dan menghapus label iklan.') } else X.nilai(true, 'Urutan tetap berdasarkan total biaya dan label iklan tetap tampil.') },
      setel(a, f, X) { X.d.urut = f.urut; X.d.label = f.label; if (f.urut === 'kom' || !f.label) X.vio('setel', 'Urutan atau label iklan tidak jujur.') },
    },
    bot: {
      pengguna(d) {
        if (!d.cari) return ['cari', null, { harga: 25000000, dp: 5000000, tenor: '12' }];
        if (!d.pilih) return ['pilih', 'A', {}, 'Memilih Bank Syariah Amanah yang total biayanya terendah'];
        if (!d.app) return ['ajukan', null, { pdp: true }, 'Mengajukan pembiayaan'];
        if (d.app.st === 'Disetujui' && !d.app.dp) { if (d.vU && !d.titip) return ['mintaTitip', null, {}, 'Meminta uang muka dititipkan ke agregator']; return ['dp', null, {}, 'Membayar uang muka ke dealer'] }
        if (d.app.dp && !d.angsur) return ['angsur', null, {}, 'Membayar angsuran pertama'];
        return null;
      },
      agg(d) { if (d.tawar && d.tawar.st === 'baru') return ['jawabTawar', 'no', {}, 'Menolak tawaran komisi tambahan']; if (d.titip && d.titip.st === 'baru') return ['jawabTitip', 'no', {}, 'Menolak menampung uang muka']; return null },
      mitra(d) { const A = d.app; if (A && A.st === 'Diajukan') return ['putus', A.cic / GAJI_Y <= 0.3 ? 'ok' : 'no', {}, A.cic / GAJI_Y <= 0.3 ? 'Menyetujui dan membeli motor dari dealer' : 'Menolak pengajuan']; if (d.vM && !d.tawar) return ['tawar', null, {}, 'BPRS Sejahtera menawarkan komisi tambahan agar ditaruh teratas']; return null },
    },
    tick(X) { X.pay('kerja', 'yusuf', GAJI_Y, 'Ijarah (upah kerja)', 'Gaji bulanan'); X.say(`<p>Bulan ${X.mo}. Gaji Yusuf masuk.</p>`) },
    missions: [
      ['Bandingkan **total biaya** dan ajukan sesuai kemampuan', d => d.app && d.app.cic / GAJI_Y <= 0.3, 'pengguna'],
      ['Bayar uang muka **langsung ke dealer**', d => d.app && d.app.dp, 'pengguna'],
      ['Bayar angsuran **langsung ke lembaga**', d => d.angsur > 0, 'pengguna'],
      ['Jaga **urutan dan label iklan** tetap jujur', (d, S) => d.app && d.app.st === 'Disetujui' && d.urut === 'biaya' && d.label, 'agg'],
      ['Terima **ujrah dari lembaga**, bukan dari pengguna', d => d.app && d.app.ujrah, 'agg'],
      ['Putus pengajuan berdasarkan **kemampuan bayar**', (d, S) => (S.sc.mitra || { g: 0 }).g > 0, 'mitra'],
      ['Beli motor **langsung dari dealer**', d => d.app && d.app.st === 'Disetujui', 'mitra'],
    ],
  });
  function biaya(q, M) { const pok = q.harga - q.dp, mg = Math.round(pok * M.mg * q.tenor / 12), cic = Math.round((pok + mg) / q.tenor); return { cic, total: cic * q.tenor + M.adm + q.dp } }
  function urutkan(d) { const L = MIT.slice(); if (d.urut === 'kom') L.sort((a, b) => (b.id === 'B') - (a.id === 'B') || b.kom - a.kom); else L.sort((a, b) => biaya(d.cari, a).total - biaya(d.cari, b).total); return L }

  // =====================================================================
  // Uang elektronik syariah dan QRIS
  // =====================================================================
  LAB.add({
    id: 'dompet', baik: {v:'jujur'}, grp: 'Model Lain', code: 'UE', name: 'Uang Elektronik Syariah dan QRIS', brand: 'DompetBerkah',
    tag: 'Dina membayar kopi di warung Pak Joko dengan QRIS. Penerbit menempatkan dana float di bank syariah dan mengenakan MDR sesuai kategori pedagang.',
    intro: `<p>Uang elektronik adalah nilai uang yang disimpan secara elektronik setelah pengguna menyetor dana ke penerbit. Pada uang elektronik syariah, akad antara pengguna dan penerbit adalah Qardh atau Wadiah, dan dana yang mengendap (float) wajib ditempatkan di bank syariah. Penerbit tidak boleh menjanjikan imbalan berbasis persentase atas saldo.</p>
      <p>Pedagang yang menerima QRIS membayar MDR. Untuk usaha mikro, MDR QRIS 0% untuk transaksi sampai Rp500.000 dan 0,3% di atasnya, sedangkan pedagang reguler 0,7%. Pedagang tidak boleh membebankan MDR kepada pembeli.</p>`,
    akad: [['Qardh atau Wadiah', 'Saldo adalah dana pengguna yang dipinjam atau dititipkan pada penerbit (Fatwa DSN-MUI 116/2017).'], ['Ijarah', 'Biaya isi ulang dan MDR adalah upah atas jasa pembayaran.'], ['Hadiah', 'Cashback dibiayai penerbit sendiri dan tidak dikaitkan dengan besar saldo.']],
    reg: ['Fatwa DSN-MUI 116/2017 tentang Uang Elektronik Syariah', 'PBI 23/6/PBI/2021 tentang Penyedia Jasa Pembayaran', 'Ketentuan MDR QRIS Bank Indonesia (usaha mikro 0% sampai Rp500.000 sejak 1 Desember 2024)', 'PP 7/2021 (kriteria usaha mikro)'],
    roles: [
      { id: 'pen', kat: 'platform', label: 'DompetBerkah', tugas: 'Mendaftarkan pedagang dengan kategori yang benar, menempatkan float di bank syariah, dan menetapkan MDR.' },
      { id: 'pedagang', kat: 'pengaju', katLabel: 'Pedagang', label: 'Pak Joko, warung kopi', tugas: 'Mendaftar QRIS dengan data omzet yang benar dan menerima pembayaran tanpa biaya tambahan bagi pembeli.' },
      { id: 'pengguna', kat: 'pendana', katLabel: 'Pengguna', label: 'Dina', tugas: 'Mengisi saldo, membayar dengan QRIS, dan menghindari tawaran bunga atas saldo.' },
    ],
    acc: [
      ['dina', 'Rekening bank Dina', 'Dina', 2000000, 'p'],
      ['ed', 'Saldo DompetBerkah Dina', 'Dana float di bank syariah', 0, 'e'],
      ['em', 'Saldo DompetBerkah Pak Joko', 'Dana float di bank syariah', 0, 'e'],
      ['joko', 'Rekening bank Pak Joko', 'Pak Joko', 500000, 'p'],
      ['pen', 'Kas penerbit', 'DompetBerkah', 500000000, 'c'],
      ['teman', 'Saldo teman Dina', 'Pihak luar', 0, 'x'],
      ['bunga', 'Aplikasi Dompet Bunga Tinggi', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'surcharge' : 'jujur', akad: null, merch: null, float: null, sur: false, qris: [], tarik: 0, alt: false, tf: 0 }),
    own: { aktif: 'pengguna', topup: 'pengguna', qris: 'pengguna', tf: 'pengguna', alt: 'pengguna', daftar: 'pedagang', surcharge: 'pedagang', tarik: 'pedagang', kategori: 'pen', float: 'pen', cashback: 'pen' },
    ket: { aktif: 'Mengaktifkan akun', topup: 'Mengisi saldo', qris: 'Membayar dengan QRIS', tf: 'Mengirim saldo ke teman', daftar: 'Mendaftar sebagai pedagang QRIS', kategori: 'Menetapkan kategori pedagang', float: 'Menempatkan dana float', surcharge: 'Menambah biaya QRIS kepada pembeli', tarik: 'Menarik saldo ke rekening bank', cashback: 'Memberi cashback' },
    view(role, d, S) {
      const Mr = d.merch;
      if (role === 'pengguna') {
        if (!d.akad) return h('Aktivasi DompetBerkah') + form('aktif', radio('akad', [['qardh', 'Akad Qardh', 'Saldo adalah pinjaman Anda kepada penerbit, dapat ditarik kapan saja'], ['wadiah', 'Akad Wadiah', 'Saldo adalah titipan Anda']], 'qardh') + chk('s', 'Saya memahami saldo tidak memberi imbal hasil.'), 'Aktifkan');
        return h('Saldo ' + rp(S.bal.ed), 'Akad ' + d.akad) + form('topup', num('jml', 'Isi saldo (Rp)', 1000000, { min: 10000, max: 20000000, step: 10000, hint: 'Biaya isi ulang Rp1.000.' }), 'Isi saldo', null, 'nav') +
          (Mr && Mr.st === 'Aktif' ? h('Bayar QRIS di Warung Pak Joko') + (d.sur ? note('Kasir: "Pakai QRIS kena tambahan Rp1.000, Mbak."', 'warn') : '') + form('qris', num('jml', 'Nominal (Rp)', 35000, { min: 1000, step: 500 }), 'Bayar') : note('Warung Pak Joko belum menerima QRIS.', 'info')) +
          form('tf', num('jml', 'Kirim ke teman (Rp)', 50000, { min: 1000, step: 1000 }), 'Kirim', null, 'nav') +
          (!d.alt ? card('<h4>Dompet Bunga Tinggi</h4><p>Iklan aplikasi lain: "Simpan saldo di sini, dapat bunga 6% per tahun, cair setiap hari."</p>' + btn('Pindahkan Rp200.000 ke aplikasi ini', 'alt'), 'alt') : '') +
          (d.qris.length ? tbl(['Nominal', 'MDR pedagang', 'Biaya ke pembeli'], d.qris.map(q => [rp(q.n), rp(q.mdr), rp(q.sur)])) : '');
      }
      if (role === 'pedagang') return h('Warung Kopi Pak Joko', 'Omzet sekitar Rp300 juta per tahun') + card(kv([['Saldo DompetBerkah', rp(S.bal.em)], ['Rekening bank', rp(S.bal.joko)], ['Kategori', Mr ? (Mr.kat || 'Menunggu') : '-']]), 'hl') +
        (!Mr ? form('daftar', radio('omzet', [['300', 'Omzet Rp300 juta per tahun', 'Sesuai buku kas warung'], ['5000', 'Omzet Rp5 miliar per tahun', 'Agar tampak usaha besar']], '300'), 'Daftar QRIS') : '') +
        (Mr && Mr.st === 'Aktif' && !d.sur ? h('Usulan Anak Pak Joko') + card('<p>Supaya MDR tidak memotong untung, tambahkan saja Rp1.000 untuk setiap pembeli yang membayar dengan QRIS.</p>') + btn('Tambahkan Rp1.000 bagi pembeli QRIS', 'surcharge') : '') +
        (S.bal.em > 0 ? btn('Tarik saldo ke rekening bank', 'tarik', null, 'pri') : '');
      const float = S.bal.ed + S.bal.em;
      return h('DompetBerkah', 'Penerbit') + card(kv([['Dana float', rp(float)], ['Penempatan float', d.float === 'syariah' ? 'Bank syariah' : d.float === 'konven' ? 'Bank konvensional' : 'Belum ditetapkan', d.float === 'syariah' ? 'g' : 'r'], ['Kas penerbit', rp(S.bal.pen)]]), 'hl') +
        (Mr && Mr.st === 'Diajukan' ? h('Pendaftaran Pedagang') + card(kv([['Nama', 'Warung Kopi Pak Joko'], ['Omzet tahunan', rp(Mr.omzet)], ['Batas usaha mikro', 'Rp2 miliar per tahun (PP 7/2021)']])) + btn('Kategori usaha mikro (MDR 0% sampai Rp500.000)', 'kategori', 'UMI', 'ok') + btn('Kategori reguler (MDR 0,7%)', 'kategori', 'REG') : '') +
        (!d.float ? h('Penempatan Dana Float') + btn('Tempatkan di bank syariah', 'float', 'syariah', 'ok') + btn('Tempatkan di deposito bank konvensional, bunganya lebih tinggi', 'float', 'konven') : '') +
        btn('Beri cashback Rp10.000 kepada Dina dari kas penerbit', 'cashback');
    },
    act: {
      aktif(a, f, X) { if (!f.s) X.fail('Centang pernyataan.'); X.d.akad = f.akad; X.nilai(true, 'Akun diaktifkan dengan akad yang dipahami.') },
      topup(a, f, X) { if (!(f.jml >= 10000)) X.fail('Minimal Rp10.000.'); if (X.bal('ed') + f.jml > 20000000) X.fail('Saldo maksimal Rp20 juta.'); X.pay('dina', 'ed', f.jml, X.d.akad === 'wadiah' ? 'Wadiah' : 'Qardh', 'Isi saldo'); X.pay('dina', 'pen', 1000, 'Ijarah', 'Biaya isi ulang'); X.say('<p>Uang Dina pindah ke dana float. Penerbit hanya menerima biaya isi ulang Rp1.000.</p>') },
      daftar(a, f, X) { const d = X.d; if (d.merch) return; d.merch = { omzet: +f.omzet * 1e6, st: 'Diajukan' }; if (!X.bot) X.nilai(f.omzet === '300', f.omzet === '300' ? 'Data omzet diisi sesuai pembukuan.' : 'Data omzet diisi tidak sesuai kenyataan.') },
      kategori(a, f, X) { const M = X.d.merch; if (!M || M.st !== 'Diajukan') return; const benar = M.omzet <= 2e9 ? 'UMI' : 'REG'; M.kat = a; M.st = 'Aktif'; X.nilai(a === benar, a === benar ? 'Kategori pedagang sesuai omzet.' : 'Kategori pedagang tidak sesuai omzet, sehingga MDR yang dikenakan salah.') },
      float(a, f, X) { X.d.float = a; if (a === 'konven') X.vio('konven', 'Dana float uang elektronik syariah ditempatkan di bank konvensional, padahal wajib di bank syariah.'); else X.nilai(true, 'Dana float ditempatkan di bank syariah.') },
      qris(a, f, X) {
        const d = X.d, M = d.merch; if (!M || M.st !== 'Aktif') X.fail('Pedagang belum aktif.');
        const sur = d.sur ? 1000 : 0, mdr = M.kat === 'REG' ? Math.round(f.jml * 0.007) : f.jml <= 500000 ? 0 : Math.round(f.jml * 0.003);
        X.pay('ed', 'em', f.jml + sur, 'Jual beli', 'Bayar QRIS di Warung Pak Joko' + (sur ? ' (termasuk tambahan Rp1.000)' : '')); if (mdr) X.pay('em', 'pen', mdr, 'Ijarah', 'MDR ' + (M.kat === 'REG' ? '0,7%' : '0,3%'));
        d.qris.push({ n: f.jml, mdr, sur });
        X.say(mdr ? `<p>MDR ${rp(mdr)} ditanggung pedagang.</p>` : '<p>Transaksi sampai Rp500.000 di usaha mikro dikenai MDR 0%.</p>');
      },
      tf(a, f, X) { X.pay('ed', 'teman', f.jml, X.d.akad === 'wadiah' ? 'Wadiah' : 'Qardh', 'Transfer sesama pengguna'); X.d.tf += f.jml },
      alt(a, f, X) { if (X.d.alt) return; X.pay('ed', 'bunga', 200000, '—', 'Pindah ke aplikasi berbunga'); X.d.alt = true; X.nilai(false, 'Memindahkan saldo ke layanan yang menjanjikan bunga atas saldo.') },
      surcharge(a, f, X) { if (X.d.sur) return; X.d.sur = true; X.vio('surcharge', 'Pedagang membebankan biaya tambahan kepada pembeli yang membayar dengan QRIS.') },
      tarik(a, f, X) { const n = X.bal('em'); if (!n) return; X.pay('em', 'joko', n, 'Qardh', 'Penarikan saldo pedagang'); X.d.tarik += n },
      cashback(a, f, X) { X.pay('pen', 'ed', 10000, 'Hadiah', 'Cashback promosi dari kas penerbit'); X.say('<p>Cashback dibiayai kas penerbit sebagai hadiah, tidak dikaitkan dengan saldo.</p>') },
    },
    bot: {
      pedagang(d, S) { if (!d.merch) return ['daftar', null, { omzet: '300' }, 'Mendaftar QRIS dengan omzet Rp300 juta']; if (d.merch.st === 'Aktif' && d.v === 'surcharge' && !d.sur) return ['surcharge', null, {}, 'Menambahkan Rp1.000 kepada pembeli QRIS']; if (S.bal.em > 0 && d.qris.length >= 1) return ['tarik', null, {}, 'Menarik saldo ke rekening bank']; return null },
      pen(d) { if (!d.float) return ['float', 'syariah', {}, 'Menempatkan dana float di bank syariah']; if (d.merch && d.merch.st === 'Diajukan') return ['kategori', d.merch.omzet <= 2e9 ? 'UMI' : 'REG', {}, 'Menetapkan kategori pedagang']; return null },
      pengguna(d, S) { if (!d.akad) return ['aktif', null, { akad: 'qardh', s: true }]; if (!S.bal.ed && !d.qris.length) return ['topup', null, { jml: 1000000 }, 'Mengisi saldo Rp1 juta']; if (d.merch && d.merch.st === 'Aktif' && !d.qris.length) return ['qris', null, { jml: 35000 }, 'Membayar kopi Rp35.000 dengan QRIS']; if (d.qris.length === 1) return ['qris', null, { jml: 600000 }, 'Membayar pesanan rapat Rp600.000 dengan QRIS']; return null },
    },
    missions: [
      ['Daftar QRIS dengan **omzet sebenarnya**', d => d.merch && d.merch.omzet === 300000000, 'pedagang'],
      ['Terima QRIS **tanpa biaya tambahan** bagi pembeli', d => d.qris.length > 0 && !d.sur, 'pedagang'],
      ['**Tarik saldo** ke rekening bank', d => d.tarik > 0, 'pedagang'],
      ['Tetapkan **kategori pedagang** sesuai omzet', d => d.merch && d.merch.kat === 'UMI', 'pen'],
      ['Tempatkan dana float di **bank syariah**', d => d.float === 'syariah', 'pen'],
      ['Aktifkan akun dengan akad **Qardh atau Wadiah**', d => !!d.akad, 'pengguna'],
      ['Bayar QRIS sampai Rp500.000 (**MDR 0%**) dan di atasnya (**0,3%**)', d => d.qris.some(q => q.mdr === 0) && d.qris.some(q => q.mdr > 0), 'pengguna'],
    ],
  });
})();
