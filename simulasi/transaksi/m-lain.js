/* Model lain: reward crowdfunding, agregator, uang elektronik syariah */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // 11. Reward-based crowdfunding
  // =====================================================================
  const TIER = [['e', 'Pendukung: e-book + nama di halaman terima kasih', 50000, 'hibah'], ['b', 'Pre-order 1 buku cetak bergambar', 150000, 'istishna'], ['w', 'Paket sekolah: 10 buku + kunjungan dongeng', 1500000, 'istishna']];
  LAB.add({
    id: 'rcf', grp: 'Model Lain', icon: '📚', name: 'Reward Crowdfunding', brand: 'Karya Bersama',
    tag: 'Studio Dongeng Nusantara mendanai **buku cerita anak** lewat pre-order. Rasakan aturan all-or-nothing, akad istishna\' untuk barang yang belum dibuat, dan kewajiban mengirim imbalan.',
    intro: `<p>Reward crowdfunding mengumpulkan dana dari pendukung yang menerima <b>imbalan</b> (biasanya produk) setelah proyek selesai. Bila imbalannya barang yang dipesan untuk dibuat, akadnya mendekati <b>istishna'</b>: spesifikasi, harga, dan perkiraan waktu kirim harus jelas. Dukungan tanpa imbalan setara adalah <b>hibah</b>. Dengan aturan <b>all-or-nothing</b>, dana hanya diserahkan ke kreator bila target tercapai; bila gagal, dana kembali ke pendukung.</p>`,
    akad: [["Istishna'", 'Pesanan barang yang dibuat kreator: spesifikasi dan harga jelas, pembayaran di muka dibolehkan (Fatwa 06/2000).'], ['Hibah', 'Dukungan dengan imbalan simbolis (ucapan terima kasih).'], ['Wakalah bil ujrah', 'Platform menyelenggarakan kampanye dan menerima biaya 5% bila berhasil.']],
    reg: ["Fatwa DSN-MUI 06/2000 Jual Beli Istishna'", 'UU 8/1999 Perlindungan Konsumen', 'UU 9/1961 (bila murni sumbangan)'],
    roles: [['backer', 'Pendukung (Raka)', '🧑'], ['kreator', 'Kreator', '🎨'], ['platform', 'Platform', '💻']],
    acc: [
      ['raka', 'Rekening Raka', 'Raka (pendukung)', 3000000, 'p'],
      ['esc', 'Rekening penampungan dukungan', 'Platform Karya Bersama', 0, 'e'],
      ['kre', 'Rekening Studio Dongeng Nusantara', 'Kreator', 10000000, 'p'],
      ['pk', 'Kas platform', 'Platform Karya Bersama', 50000000, 'c'],
      ['bl', 'Pendukung lain', 'Pihak luar', 0, 'x'],
      ['cetak', 'Percetakan dan ekspedisi', 'Pihak luar', 0, 'x'],
      ['pg', 'Payment gateway', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, k: null, dukung: [], tutup: null, prod: false, kirim: false, terima: false }),
    view(role, d, S) {
      const K = d.k;
      if (role === 'kreator') {
        if (!K) return h('Buat kampanye', 'Studio Dongeng Nusantara') + form('buat', txt('judul', 'Judul', 'Buku "Kancil dan Sungai yang Jernih"') + num('target', 'Target (Rp)', 80000000, { min: 5000000, step: 1000000 }) + sel('kirim', 'Perkiraan kirim imbalan', [['3', '3 bulan setelah kampanye berhasil'], ['0', 'Tidak dicantumkan']], '3') + chk('spek', 'Spesifikasi jelas: 48 halaman, full color, 21×21 cm, kertas art paper', true) + note('Tingkatan imbalan: ' + TIER.map(t => rp(t[2]) + ' ' + t[1]).join(' · '), 'info'), 'Ajukan kampanye');
        return h(esc(K.judul), K.st) + card(kv([['Terkumpul', rp(K.funded) + ' / ' + rp(K.target)], ['Diterima kreator', rp(K.cair || 0)], ['Pesanan buku', K.buku + ' eksemplar']]), 'hl') +
          (K.st === 'Berhasil' && !d.prod ? btn('Bayar percetakan ' + rp(K.buku * 38000 + 6000000), 'produksi', null, 'pri') : '') +
          (d.prod && !d.kirim ? btn('Kirim imbalan ke semua pendukung', 'kirim', null, 'ok') : '') + (d.kirim ? note('Imbalan terkirim. Terima kasih kepada pendukung.', 'ok') : '') +
          (K.st === 'Berhasil' ? h('Aksi lain') + btn('Pakai dana untuk proyek film animasi dulu, tunda buku setahun', 'godaTunda', null, 'dng') : '');
      }
      if (role === 'platform') return h('Dasbor platform', 'Karya Bersama') + card(kv([['Rekening penampungan', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (K && K.st === 'Diajukan' ? form('verif', chk('v1', 'Contoh halaman dan ilustrasi sudah ada') + chk('v2', 'Penawaran harga percetakan dilampirkan') + chk('v3', 'Riwayat kreator dan identitas diperiksa'), 'Tayangkan (all-or-nothing, 1 bulan)') : '') +
        (K && K.st === 'Berjalan' ? card(`${kv([['Batas waktu', 'Bulan ' + K.batas], ['Terkumpul', rp(K.funded)]])}${bar(K.funded, K.target)}`) + (S.mo >= K.batas ? btn('Tutup kampanye', 'tutup', null, 'ok') : note('Kampanye berjalan sampai bulan ' + K.batas + '. Tekan ⏩ Bulan berikutnya.', 'info')) : '') + (!K ? empty('Belum ada kampanye.') : '');
      return h('Karya Bersama', 'Saldo ' + rp(S.bal.raka)) + (K && K.st === 'Berjalan' ? card(`<h4>${esc(K.judul)}</h4><p class="dim">All-or-nothing · berakhir bulan ${K.batas} · kirim ${K.kirim}</p>${bar(K.funded, K.target, rp(K.funded) + ' dari ' + rp(K.target))}`) +
        form('dukung', radio('tier', TIER.map(t => [t[0], rp(t[2]) + ' · ' + t[1], t[3] === 'istishna' ? "Akad istishna': pesanan barang yang akan dibuat" : 'Hibah dengan imbalan simbolis']), 'b'), 'Dukung') + btn('Pendukung lain ikut', 'lain', null, 'sm') : '') +
        (d.dukung.length ? h('Dukungan saya') + d.dukung.map(x => card(kv([['Imbalan', x.t], ['Nilai', rp(x.n)], ['Status', d.terima ? 'Diterima' : d.kirim ? 'Dikirim' : K.st === 'Gagal' ? 'Dana dikembalikan' : 'Menunggu', d.terima ? 'g' : 'o']]))).join('') + (d.kirim && !d.terima ? btn('Konfirmasi imbalan diterima', 'terima', null, 'pri') : '') : '') +
        (!K || K.st === 'Diajukan' ? empty('Belum ada kampanye yang tayang.') : '');
    },
    act: {
      buat(a, f, X) { if (!f.spek) X.fail("Akad istishna' mensyaratkan spesifikasi barang yang jelas."); if (f.kirim === '0') X.vio('waktu', 'Perkiraan waktu kirim tidak dicantumkan. Ketidakjelasan ini menimbulkan gharar bagi pendukung.'); X.d.k = { judul: f.judul, target: f.target, kirim: f.kirim === '3' ? '3 bulan setelah berhasil' : 'tidak dicantumkan', st: 'Diajukan', funded: 0, buku: 0 }; X.say('<p>Kampanye menunggu verifikasi platform.</p>') },
      verif(a, f, X) { if (!f.v1 || !f.v2 || !f.v3) X.fail('Verifikasi belum lengkap.'); const K = X.d.k; K.st = 'Berjalan'; K.batas = X.mo + 1; X.say('<p>Kampanye tayang dengan aturan all-or-nothing selama satu bulan.</p>') },
      dukung(a, f, X) { const K = X.d.k, t = TIER.find(x => x[0] === f.tier); X.pay('raka', 'esc', t[2], t[3] === 'istishna' ? "Istishna'" : 'Hibah', 'Dukungan: ' + t[1]); X.pay('raka', 'pg', 2500, 'Ijarah', 'Biaya pembayaran'); K.funded += t[2]; K.buku += t[0] === 'b' ? 1 : t[0] === 'w' ? 10 : 0; X.d.dukung.push({ t: t[1], n: t[2] }); X.say("<p>Dana Raka mengendap di rekening penampungan. Bila target tidak tercapai sampai batas waktu, dana kembali utuh.</p>") },
      lain(a, f, X) { const K = X.d.k, s = K.target - K.funded; if (s <= 0) return; X.pay('bl', 'esc', s, "Istishna'", '520 pendukung lain'); K.funded = K.target; K.buku += Math.round(s / 150000 * 0.8); X.say('<p>Pendukung lain ikut. Target tercapai.</p>') },
      tutup(a, f, X) {
        const d = X.d, K = d.k;
        if (K.funded >= K.target) { const fee = Math.round(K.funded * 0.05); X.pay('esc', 'pk', fee, 'Wakalah bil ujrah', 'Biaya platform 5%'); X.pay('esc', 'kre', K.funded - fee, "Istishna'", 'Dana kampanye ke kreator'); K.cair = K.funded - fee; K.st = 'Berhasil'; X.say('<p>Target tercapai: dana diserahkan ke kreator setelah dipotong biaya platform. Kini kreator <b>berutang barang</b> kepada pendukung.</p>') }
        else { d.dukung.forEach(x => X.pay('esc', 'raka', x.n, "Istishna'", 'Pengembalian dukungan')); X.pay('esc', 'bl', X.bal('esc'), "Istishna'", 'Pengembalian pendukung lain'); K.st = 'Gagal'; X.say('<p>Target tidak tercapai: semua dana dikembalikan. Inilah perlindungan all-or-nothing.</p>') }
      },
      produksi(a, f, X) { const K = X.d.k; X.pay('kre', 'cetak', K.buku * 38000 + 6000000, 'Ijarah/jual beli', 'Cetak ' + K.buku + ' buku + ongkos kirim'); X.d.prod = true; X.say('<p>Dana dipakai sesuai tujuan: mencetak buku yang dijanjikan.</p>') },
      kirim(a, f, X) { X.d.kirim = true; X.doc('Resi pengiriman imbalan', `<h3>Pengiriman Imbalan</h3><p>${X.d.k.buku} buku "${esc(X.d.k.judul)}" dikirim kepada seluruh pendukung, termasuk Raka.</p>`); X.say("<p>Kreator memenuhi kewajiban istishna'. Reputasi terjaga untuk kampanye berikutnya.</p>") },
      terima(a, f, X) { X.d.terima = true; X.say('<p>Transaksi tuntas: dana diterima kreator, barang diterima pendukung.</p>') },
      godaTunda(a, f, X) { X.vio('tunda', "Dana pesanan dipakai untuk proyek lain dan pengiriman ditunda setahun. Kreator berutang barang sesuai akad istishna'; pola ini yang membuat Coolest Cooler meninggalkan puluhan ribu pendukung tanpa produk.") },
    },
    tick(X) { const K = X.d.k; X.say(`<p><b>Bulan ${X.mo}.</b> ${K && K.st === 'Berjalan' && X.mo >= K.batas ? 'Batas waktu kampanye tiba. Platform menutup kampanye.' : 'Waktu berjalan.'}</p>`) },
    missions: [
      ['Sebagai kreator, buat kampanye dengan **spesifikasi dan waktu kirim** jelas', d => d.k && d.k.kirim !== 'tidak dicantumkan'],
      ['Sebagai platform, **verifikasi** dan tayangkan', d => d.k && d.k.st !== 'Diajukan'],
      ["Dukung dengan pre-order (**istishna'**)", d => d.dukung.length > 0],
      ['Tutup kampanye setelah batas waktu (**all-or-nothing**)', d => d.k && (d.k.st === 'Berhasil' || d.k.st === 'Gagal')],
      ['Sebagai kreator, produksi dan **kirim imbalan**', d => d.kirim],
      ['Konfirmasi imbalan **diterima**', d => d.terima],
    ],
  });

  // =====================================================================
  // 12. Agregator keuangan syariah
  // =====================================================================
  const MIT = [
    { id: 'A', n: 'Bank Syariah Amanah', akad: 'Murabahah', mg: 0.105, adm: 500000, iklan: false, kom: 200000 },
    { id: 'B', n: 'BPRS Sejahtera', akad: 'Murabahah', mg: 0.135, adm: 250000, iklan: true, kom: 450000 },
    { id: 'C', n: 'Platform P2P Syariah Barokah', akad: 'Murabahah (lender melalui platform)', mg: 0.12, adm: 750000, iklan: false, kom: 300000 },
  ];
  LAB.add({
    id: 'agregator', grp: 'Model Lain', icon: '⚖️', name: 'Agregator Syariah', brand: 'Timbang',
    tag: 'Yusuf mencari pembiayaan **motor listrik Rp25 juta**. Bandingkan tiga produk, ajukan lewat agregator, dan lihat siapa yang membayar agregator serta siapa yang **tidak boleh** memegang uang Anda.',
    intro: `<p>Agregator menampilkan dan membandingkan produk banyak lembaga keuangan, lalu mengarahkan pengguna ke lembaga pilihannya. Agregator <b>tidak menghimpun atau menyalurkan dana</b> pengguna; uang mengalir langsung antara pengguna dan lembaga. Agregator dibayar lembaga mitra atas jasa perantara (<b>samsarah/wasathah</b>). Agar tidak menyesatkan, urutan dan label iklan harus jujur.</p>`,
    akad: [['Samsarah/wasathah', 'Agregator sebagai perantara menerima ujrah dari lembaga mitra (Fatwa 93/2014).'], ['Murabahah (pengguna–mitra)', 'Mitra membeli motor dari dealer lalu menjualnya ke Yusuf dengan margin tetap.'], ['Persetujuan berbagi data', 'Data pengguna hanya diteruskan ke mitra yang dipilih, dengan persetujuan.']],
    reg: ['POJK 4/2025 tentang agregasi jasa keuangan', 'Fatwa DSN-MUI 93/2014 Keperantaraan (Wasathah)', 'UU 27/2022 PDP', 'POJK 22/2023 Pelindungan Konsumen'],
    roles: [['user', 'Pengguna (Yusuf)', '🧑‍🔧'], ['agg', 'Agregator', '⚖️'], ['mitra', 'Lembaga mitra', '🏦']],
    acc: [
      ['yusuf', 'Rekening Yusuf', 'Yusuf', 9000000, 'p'],
      ['ag', 'Kas agregator', 'Agregator Timbang', 50000000, 'c'],
      ['mA', 'Kas Bank Syariah Amanah', 'Mitra', 5000000000, 'c'], ['mB', 'Kas BPRS Sejahtera', 'Mitra', 800000000, 'c'], ['mC', 'Escrow lender P2P Barokah', 'Mitra', 900000000, 'e'],
      ['dealer', 'Dealer motor listrik', 'Dealer', 0, 'p'],
      ['kerja', 'Pemberi kerja Yusuf', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, cari: null, urut: 'biaya', pilih: null, app: null, iklanJujur: true, angsur: 0 }),
    view(role, d, S) {
      if (role === 'user') {
        if (!d.cari) return h('Bandingkan pembiayaan syariah') + form('cari', num('harga', 'Harga motor listrik (Rp)', 25000000, { min: 5000000, step: 500000 }) + num('dp', 'Uang muka (Rp)', 5000000, { min: 0, step: 500000 }) + sel('tenor', 'Tenor', [['12', '12 bulan'], ['24', '24 bulan']], '12'), 'Bandingkan');
        if (d.app) { const M = MIT.find(x => x.id === d.app.m); return h('Pengajuan Anda', M.n) + card(kv([['Status', d.app.st, d.app.st === 'Disetujui' ? 'g' : 'o'], ['Pembiayaan', rp(d.app.pok)], ['Angsuran', rp(d.app.cic) + ' × ' + d.cari.tenor], ['Angsuran dibayar', d.angsur + ' kali']]), 'hl') + (d.app.st === 'Disetujui' && !d.app.dp ? btn('Bayar uang muka ke dealer ' + rp(d.cari.dp), 'dp', null, 'pri') : '') + (d.app.dp ? btn('Bayar angsuran ' + rp(d.app.cic) + ' langsung ke ' + M.n, 'angsur', null, 'pri') : '') + note('Agregator tidak menerima uang Anda. Semua pembayaran langsung ke lembaga dan dealer.', 'info') }
        const list = urutkan(d);
        return h('Hasil perbandingan', rp(d.cari.harga - d.cari.dp) + ' · ' + d.cari.tenor + ' bulan') + (d.urut !== 'biaya' ? note('Diurutkan: ' + (d.urut === 'kom' ? 'rekomendasi kami' : d.urut), 'warn') : note('Diurutkan dari total biaya terendah.', 'info')) +
          list.map(M => { const c = biaya(d.cari, M); return card(`<h4>${M.n} ${M.iklan && d.iklanJujur ? '<small style="background:#fff1e6;color:#8a3d00;padding:1px 6px;border-radius:6px">Iklan</small>' : ''}</h4>${kv([['Akad', M.akad], ['Margin efektif/tahun', pct(M.mg * 100)], ['Biaya administrasi', rp(M.adm)], ['Total yang dibayar', rp(c.total), 'o'], ['Angsuran', rp(c.cic) + '/bulan']])}${btn('Ajukan ke ' + M.n, 'pilih', M.id, 'pri')}`, d.pilih === M.id ? 'sel' : '') }).join('') +
          (d.pilih ? form('ajukan', chk('pdp', 'Saya setuju data saya (KTP, slip gaji) diteruskan hanya ke ' + MIT.find(x => x.id === d.pilih).n + '.') , 'Kirim pengajuan') : '') + btn('← Ubah', 'ulang', null, 'sm');
      }
      if (role === 'agg') return h('Dasbor agregator', 'Timbang') + card(kv([['Kas agregator', rp(S.bal.ag)], ['Urutan tampilan', d.urut === 'biaya' ? 'Total biaya terendah' : 'Komisi tertinggi', d.urut === 'biaya' ? 'g' : 'r'], ['Label iklan', d.iklanJujur ? 'Ditampilkan' : 'Disembunyikan', d.iklanJujur ? 'g' : 'r']]), 'hl') +
        form('setel', sel('urut', 'Urutan hasil', [['biaya', 'Total biaya terendah'], ['kom', 'Komisi tertinggi untuk agregator']], d.urut) + chk('label', 'Tampilkan label "Iklan" pada produk berbayar', d.iklanJujur), 'Simpan') +
        tbl(['Mitra', 'Ujrah per pembiayaan cair'], MIT.map(M => [M.n, rp(M.kom)])) + h('Aksi lain') + btn('Tampung uang muka pengguna di rekening agregator', 'godaTampung', null, 'dng');
      const A = d.app;
      return h('Lembaga mitra', A ? MIT.find(x => x.id === A.m).n : '') + (A && A.st === 'Diajukan' ? card(kv([['Pemohon', 'Yusuf, teknisi, gaji Rp9 juta'], ['Pembiayaan', rp(A.pok)], ['Angsuran / gaji', pct(A.cic / 9000000 * 100)]])) + btn('Setujui: beli motor dari dealer (murabahah)', 'setujui', null, 'ok') : A ? note('Pengajuan ' + A.st.toLowerCase() + '.', 'info') : empty('Belum ada pengajuan dari agregator.'));
    },
    act: {
      cari(a, f, X) { if (!(f.dp >= 0 && f.dp < f.harga)) X.fail('Uang muka tidak valid.'); X.d.cari = { harga: f.harga, dp: f.dp, tenor: +f.tenor }; X.say('<p>Agregator menampilkan tiga produk dengan <b>total biaya</b> yang dapat dibandingkan. Perhatikan label iklan.</p>') },
      ulang(a, f, X) { X.d.cari = null; X.d.pilih = null },
      pilih(a, f, X) { X.d.pilih = a; X.d.banding = true },
      ajukan(a, f, X) { if (!f.pdp) X.fail('Persetujuan berbagi data diperlukan.'); const M = MIT.find(x => x.id === X.d.pilih), c = biaya(X.d.cari, M); X.d.app = { m: M.id, st: 'Diajukan', pok: X.d.cari.harga - X.d.cari.dp, cic: c.cic, total: c.total }; X.say(`<p>Data Yusuf diteruskan <b>hanya</b> ke ${M.n}. Keputusan pembiayaan ada di tangan lembaga, bukan agregator.</p>`) },
      setujui(a, f, X) {
        const d = X.d, A = d.app, M = MIT.find(x => x.id === A.m);
        X.pay('m' + M.id, 'dealer', A.pok, 'Murabahah', 'Mitra membeli motor dari dealer'); X.pay('yusuf', 'm' + M.id, M.adm, 'Ijarah', 'Biaya administrasi');
        X.pay('m' + M.id, 'ag', M.kom, 'Samsarah (ujrah perantara)', 'Ujrah agregator dari mitra');
        A.st = 'Disetujui'; X.doc('Akad murabahah motor listrik', `<h3>Akad Murabahah</h3><table><tr><td>Penjual</td><td>${M.n}</td></tr><tr><td>Pembeli</td><td>Yusuf</td></tr><tr><td>Harga beli dari dealer</td><td>${rp(A.pok)}</td></tr><tr><td>Total harga jual</td><td>${rp(A.total - M.adm)}</td></tr><tr><td>Angsuran</td><td>${d.cari.tenor} × ${rp(A.cic)}</td></tr><tr><td>Agregator</td><td>Timbang, menerima ujrah ${rp(M.kom)} dari ${M.n}</td></tr></table>`);
        X.say(`<p>${M.n} membeli motor <b>langsung dari dealer</b> lalu menjualnya ke Yusuf. Agregator menerima ujrah ${rp(M.kom)} <b>dari mitra</b>, bukan dari Yusuf.</p>`);
      },
      dp(a, f, X) { X.pay('yusuf', 'dealer', X.d.cari.dp, 'Jual beli', 'Uang muka langsung ke dealer'); X.d.app.dp = true; X.say('<p>Uang muka dibayar langsung ke dealer. Motor bisa diambil.</p>') },
      angsur(a, f, X) { const A = X.d.app; X.pay('yusuf', 'm' + A.m, A.cic, 'Murabahah', 'Angsuran ke-' + (X.d.angsur + 1)); X.d.angsur++; X.say('<p>Angsuran dibayar langsung ke lembaga, tidak melewati agregator.</p>') },
      setel(a, f, X) { X.d.urut = f.urut; X.d.iklanJujur = f.label; if (f.urut === 'kom') X.vio('urut', 'Hasil perbandingan diurutkan berdasarkan komisi agregator tanpa diungkap. Ini menyesatkan pengguna yang mengira urutan berdasarkan biaya.'); if (!f.label) X.vio('label', 'Label iklan pada produk berbayar disembunyikan. Pengguna berhak tahu mana konten berbayar.'); X.say('<p>Pengaturan disimpan. Lihat dampaknya di layar pengguna.</p>') },
      godaTampung(a, f, X) { X.vio('tampung', 'Agregator menampung dana pengguna. Agregator dilarang menghimpun atau menyalurkan dana konsumen; uang harus langsung ke lembaga atau dealer.') },
    },
    tick(X) { X.pay('kerja', 'yusuf', 9000000, 'Ijarah (upah kerja)', 'Gaji bulanan'); X.say(`<p><b>Bulan ${X.mo}.</b> Gaji Yusuf masuk.${X.d.app && X.d.app.dp ? ' Angsuran bulan ini menunggu.' : ''}</p>`) },
    missions: [
      ['Bandingkan tiga produk berdasarkan **total biaya** dan kenali **label iklan**', d => !!d.banding],
      ['Ajukan dengan **persetujuan berbagi data** hanya ke mitra pilihan', d => !!d.app],
      ['Sebagai mitra, setujui: motor dibeli **langsung dari dealer**', d => d.app && d.app.st === 'Disetujui'],
      ['Bayar uang muka **langsung ke dealer**', d => d.app && d.app.dp],
      ['Bayar angsuran pertama **langsung ke lembaga**', d => d.angsur > 0],
    ],
  });
  function biaya(q, M) { const pok = q.harga - q.dp, mg = Math.round(pok * M.mg * q.tenor / 12), cic = Math.round((pok + mg) / q.tenor); return { cic, total: cic * q.tenor + M.adm + q.dp } }
  function urutkan(d) { const L = MIT.slice(); if (d.urut === 'kom') L.sort((a, b) => b.kom - a.kom); else L.sort((a, b) => biaya(d.cari, a).total - biaya(d.cari, b).total); return L }

  // =====================================================================
  // 13. Uang elektronik syariah dan QRIS
  // =====================================================================
  LAB.add({
    id: 'dompet', grp: 'Model Lain', icon: '📲', name: 'Uang Elektronik Syariah dan QRIS', brand: 'DompetBerkah',
    tag: 'Isi saldo, bayar di warung lewat **QRIS**, transfer ke teman, dan lihat potongan MDR bagi pedagang mikro serta ke mana **dana float** ditempatkan.',
    intro: `<p>Uang elektronik adalah nilai uang yang disimpan secara elektronik setelah pengguna menyetor dana ke penerbit. Pada uang elektronik syariah, akad antara pengguna dan penerbit adalah <b>qardh</b> atau <b>wadiah</b>, dan dana yang mengendap (<b>float</b>) wajib ditempatkan di <b>bank syariah</b>. Penerbit tidak boleh menjanjikan imbalan berbasis bunga atas saldo.</p>
      <p>Pedagang yang menerima QRIS membayar <b>MDR</b> (biaya pemrosesan). Untuk usaha mikro, MDR QRIS <b>0% untuk transaksi sampai Rp500.000</b> dan 0,3% di atasnya.</p>`,
    akad: [['Qardh/wadiah (pengguna–penerbit)', 'Saldo adalah dana pengguna yang dipinjam atau dititipkan pada penerbit; dapat ditarik kapan saja (Fatwa 116/2017).'], ['Ijarah', 'Biaya isi ulang dan MDR adalah upah atas jasa pembayaran.'], ['Hadiah', 'Cashback promosi dibiayai penerbit sendiri, tidak dijanjikan sebagai imbal hasil saldo.']],
    reg: ['Fatwa DSN-MUI 116/2017 Uang Elektronik Syariah', 'PBI 23/6/PBI/2021 Penyedia Jasa Pembayaran', 'Ketentuan MDR QRIS Bank Indonesia (usaha mikro 0% s.d. Rp500.000 sejak 1 Desember 2024)'],
    roles: [['user', 'Pengguna (Dina)', '👩‍🎓'], ['merchant', 'Pedagang (Pak Joko)', '🧑‍🍳'], ['pen', 'Penerbit', '🏢']],
    acc: [
      ['dina', 'Rekening bank Dina', 'Dina', 2000000, 'p'],
      ['ed', 'Saldo DompetBerkah Dina', 'Dana float di bank syariah', 0, 'e'],
      ['em', 'Saldo DompetBerkah Pak Joko', 'Dana float di bank syariah', 0, 'e'],
      ['joko', 'Rekening bank Pak Joko', 'Pak Joko (usaha mikro)', 500000, 'p'],
      ['pen', 'Kas penerbit', 'Penerbit DompetBerkah', 500000000, 'c'],
      ['teman', 'Saldo teman Dina', 'Pihak luar', 0, 'x'],
      ['toko', 'Toko elektronik (pedagang besar)', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, akad: false, qris: [], tf: 0, tarik: 0, cek: false, cb: 0 }),
    view(role, d, S) {
      if (role === 'user') {
        if (!d.akad) return h('Aktivasi DompetBerkah') + form('aktif', radio('akad', [['qardh', 'Akad qardh', 'Saldo adalah pinjaman Anda kepada penerbit, dapat ditarik kapan saja'], ['wadiah', 'Akad wadiah', 'Saldo adalah titipan Anda']], 'qardh') + chk('s', 'Saya memahami saldo tidak memberi imbal hasil dan dana float ditempatkan di bank syariah.'), 'Aktifkan');
        return h('Saldo ' + rp(S.bal.ed), 'Akad ' + d.akad) + form('topup', num('jml', 'Isi saldo dari rekening bank (Rp)', 500000, { min: 10000, max: 20000000, step: 10000, hint: 'Biaya isi ulang Rp1.000.' }), 'Isi saldo', null, 'nav') +
          h('Bayar QRIS') + form('qris', sel('toko', 'Pindai QR', [['joko', 'Warung Kopi Pak Joko (usaha mikro)'], ['toko', 'Toko Elektronik Jaya (usaha besar)']], 'joko') + num('jml', 'Nominal (Rp)', 35000, { min: 1000, step: 500 }), 'Bayar') +
          h('Transfer') + form('tf', num('jml', 'Kirim ke teman (Rp)', 50000, { min: 1000, step: 1000 }), 'Kirim', null, 'nav') +
          (d.qris.length ? h('Riwayat QRIS') + tbl(['Bln', 'Ke', 'Nominal', 'MDR pedagang'], d.qris.map(q => [q.mo, q.t, rp(q.n), rp(q.mdr)])) : '');
      }
      if (role === 'merchant') return h('Warung Kopi Pak Joko', 'Usaha mikro · QRIS') + card(kv([['Saldo DompetBerkah', rp(S.bal.em)], ['Rekening bank', rp(S.bal.joko)], ['MDR dibayar', rp(d.qris.filter(q => q.t === 'Pak Joko').reduce((a, q) => a + q.mdr, 0))]]), 'hl') +
        (S.bal.em > 0 ? btn('Tarik saldo ke rekening bank', 'tarik', null, 'pri') : note('Belum ada saldo dari pembayaran QRIS.', 'info'));
      const float = S.bal.ed + S.bal.em;
      return h('Penerbit DompetBerkah') + card(kv([['Dana float (saldo semua pengguna)', rp(float)], ['Ditempatkan di', 'Bank syariah'], ['Kas penerbit', rp(S.bal.pen)]]), 'hl') +
        btn('📑 Periksa laporan dana float', 'cek', null, 'nav') + (d.cek ? note('Dana float tidak boleh dipakai untuk operasional penerbit dan wajib ditempatkan di bank syariah. Saldo pengguna harus selalu bisa ditarik.', 'ok') : '') +
        h('Promosi') + btn('Beri cashback Rp10.000 ke Dina (dari kas penerbit)', 'cashback', null, 'ok') +
        h('Aksi lain') + btn('Beri "bunga" 4% per tahun atas saldo pengguna', 'godaBunga', null, 'dng') + btn('Tempatkan float di deposito bank konvensional', 'godaKonven', null, 'dng');
    },
    act: {
      aktif(a, f, X) { if (!f.s) X.fail('Centang pernyataan pemahaman akad.'); X.d.akad = f.akad; X.say(`<p>Akad <b>${f.akad}</b>: saldo tetap milik Dina dan dapat ditarik kapan saja.</p>`) },
      topup(a, f, X) { if (!(f.jml >= 10000)) X.fail('Minimal Rp10.000.'); if (S_max(X, f.jml)) X.fail('Saldo maksimal Rp20 juta untuk akun terverifikasi.'); X.pay('dina', 'ed', f.jml, X.d.akad === 'qardh' ? 'Qardh' : 'Wadiah', 'Isi saldo'); X.pay('dina', 'pen', 1000, 'Ijarah', 'Biaya isi ulang'); X.say('<p>Uang Dina pindah dari rekening bank ke <b>dana float</b> yang ditempatkan di bank syariah. Penerbit hanya mendapat biaya isi ulang Rp1.000.</p>') },
      qris(a, f, X) {
        const big = f.toko === 'toko', mdr = big ? Math.round(f.jml * 0.007) : f.jml <= 500000 ? 0 : Math.round(f.jml * 0.003);
        if (!(f.jml > 0)) X.fail('Isi nominal.');
        if (big) { X.pay('ed', 'toko', f.jml, 'Jual beli', 'Bayar QRIS di toko elektronik'); X.pay('toko', 'pen', mdr, 'Ijarah', 'MDR 0,7% ditanggung pedagang besar') }
        else { X.pay('ed', 'em', f.jml, 'Jual beli', 'Bayar QRIS di Warung Kopi Pak Joko'); if (mdr) X.pay('em', 'pen', mdr, 'Ijarah', 'MDR 0,3% usaha mikro (> Rp500.000)') }
        X.d.qris.push({ mo: X.mo, t: big ? 'Toko Elektronik' : 'Pak Joko', n: f.jml, mdr });
        X.say(big ? `<p>Pedagang besar membayar MDR reguler ${rp(mdr)} (0,7%). Dina tidak dipotong apa pun.</p>` : mdr ? `<p>Transaksi di atas Rp500.000 di usaha mikro: MDR 0,3% = ${rp(mdr)} ditanggung pedagang.</p>` : '<p>Transaksi sampai Rp500.000 di usaha mikro: <b>MDR 0%</b>. Pak Joko menerima utuh.</p>');
      },
      tf(a, f, X) { X.pay('ed', 'teman', f.jml, X.d.akad === 'qardh' ? 'Qardh' : 'Wadiah', 'Transfer sesama pengguna'); X.d.tf += f.jml; X.say('<p>Transfer sesama pengguna DompetBerkah hanya memindahkan catatan saldo di dalam dana float.</p>') },
      tarik(a, f, X) { const n = X.bal('em'); X.pay('em', 'joko', n, 'Qardh', 'Penarikan saldo pedagang ke rekening bank'); X.d.tarik += n; X.say('<p>Saldo pedagang keluar dari dana float ke rekening bank Pak Joko.</p>') },
      cek(a, f, X) { X.d.cek = true },
      cashback(a, f, X) { X.pay('pen', 'ed', 10000, 'Hadiah', 'Cashback promosi dari kas penerbit'); X.d.cb++; X.say('<p>Cashback promosi dibiayai dari kas penerbit sebagai hadiah, tidak dikaitkan dengan besar atau lamanya saldo.</p>') },
      godaBunga(a, f, X) { X.vio('bunga', 'Penerbit menjanjikan imbalan berbasis persentase atas saldo. Pada akad qardh, tambahan yang dipersyaratkan atas pinjaman adalah riba.') },
      godaKonven(a, f, X) { X.vio('konven', 'Dana float uang elektronik syariah ditempatkan di bank konvensional. Fatwa 116/2017 mewajibkan penempatan di bank syariah.') },
    },
    missions: [
      ['Aktifkan akun dengan memahami akad **qardh atau wadiah**', d => !!d.akad],
      ['Isi saldo: uang masuk ke **dana float**', (d, S) => S.jr.some(t => t.to === 'ed')],
      ['Bayar QRIS **≤ Rp500.000** di usaha mikro (MDR 0%)', d => d.qris.some(q => q.t === 'Pak Joko' && q.mdr === 0)],
      ['Bayar QRIS **> Rp500.000** dan lihat MDR 0,3%', d => d.qris.some(q => q.t === 'Pak Joko' && q.mdr > 0)],
      ['Sebagai pedagang, **tarik saldo** ke rekening bank', d => d.tarik > 0],
      ['Sebagai penerbit, periksa penempatan **dana float**', d => d.cek],
    ],
  });
  function S_max(X, n) { return X.bal('ed') + n > 20000000 }
})();
