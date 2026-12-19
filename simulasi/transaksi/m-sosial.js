/* Model sosial: donation-based crowdfunding dan zakat + wakaf uang digital */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // Donation-based crowdfunding
  // =====================================================================
  const TARGET = 150000000;
  LAB.add({
    id: 'dbcf', baik: {v:'bersih'}, grp: 'Keuangan Sosial', code: 'DN', name: 'Donasi Digital (DBCF)', brand: 'Peduli Bersama',
    tag: 'Yayasan menggalang biaya sekolah 25 anak yatim. Platform memverifikasi, donatur berdonasi, lalu dana dicairkan bertahap berdasarkan laporan penyaluran.',
    intro: `<p>Platform donasi mempertemukan penggalang dengan donatur. Pengumpulan sumbangan dari masyarakat memerlukan izin pengumpulan uang dan barang (PUB). Donasi ditampung di rekening kampanye yang terpisah, dicairkan bertahap sesuai rencana anggaran, dan setiap pencairan diikuti laporan. Merujuk pada PP 29/1980, biaya pengumpulan sumbangan paling banyak 10% dan harus diungkap kepada donatur.</p>`,
    akad: [['Hibah atau sedekah', 'Donatur memberikan dana untuk tujuan kampanye; dana menjadi amanah yang terikat tujuan.'], ['Wakalah', 'Platform dan yayasan bertindak sebagai wakil donatur untuk menyalurkan dana.'], ['Ujrah', 'Biaya operasional pengumpulan, besarnya diungkap di halaman kampanye.']],
    reg: ['UU 9/1961 tentang Pengumpulan Uang atau Barang', 'PP 29/1980 tentang Pelaksanaan Pengumpulan Sumbangan', 'Permensos 8/2021 tentang Penyelenggaraan PUB'],
    roles: [
      { id: 'platform', kat: 'platform', label: 'Peduli Bersama', tugas: 'Memverifikasi penggalang, mengungkap biaya, mencairkan dana bertahap, dan memeriksa laporan.' },
      { id: 'yayasan', kat: 'pengaju', katLabel: 'Penggalang', label: 'Yayasan Rumah Harapan', tugas: 'Membuat kampanye berizin, menyalurkan dana sesuai tujuan, dan menerbitkan laporan.' },
      { id: 'donatur', kat: 'pendana', katLabel: 'Donatur', label: 'Aisyah', tugas: 'Memilih kampanye yang dapat dipercaya, berdonasi, dan memeriksa laporan penyaluran.' },
    ],
    acc: [
      ['aisyah', 'Rekening Aisyah', 'Aisyah (donatur)', 5000000, 'p'],
      ['kamp', 'Rekening kampanye (terpisah)', 'Peduli Bersama', 0, 'e'],
      ['pk', 'Kas platform', 'Peduli Bersama', 100000000, 'c'],
      ['yay', 'Rekening program yayasan', 'Yayasan Rumah Harapan', 0, 'e'],
      ['ykas', 'Kas operasional yayasan', 'Yayasan Rumah Harapan', 20000000, 'c'],
      ['sek', 'Rekening sekolah (biaya 25 anak)', 'Penerima manfaat', 0, 'p'],
      ['pg', 'Payment gateway', 'Pihak luar', 0, 'x'],
      ['dl', 'Donatur lain', 'Pihak luar', 0, 'x'],
      ['pribadi', 'Rekening pribadi penggalang perorangan', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['bersih', 'tanpaPub', 'kantor'][Math.floor(r() * 3)], k: null, don: [], cair: [], lap: [], tahap: 0, kantor: 0, alt: false, baca: false, coba: 0 }),
    own: { buat: 'yayasan', minta: 'yayasan', salur: 'yayasan', godaKantor: 'yayasan', verif: 'platform', cair: 'platform', kembali: 'platform', donasi: 'donatur', alt: 'donatur', baca: 'donatur', lain: ['donatur', 'platform'] },
    ket: { buat: 'Membuat kampanye', verif: 'Memverifikasi kampanye', donasi: 'Berdonasi', lain: 'Donatur lain berdonasi', minta: 'Meminta pencairan', cair: 'Mencairkan dana', salur: 'Menyalurkan dana dan menerbitkan laporan', kembali: 'Meminta yayasan mengembalikan dana yang menyimpang', godaKantor: 'Memakai dana program untuk renovasi kantor', baca: 'Memeriksa laporan penyaluran' },
    view(role, d, S) {
      const K = d.k;
      if (role === 'yayasan') {
        if (!K || K.st === 'Ditolak') return h('Buat Kampanye', 'Yayasan Rumah Harapan') + (K ? note('Ditolak: ' + esc(K.alasan), 'bad') : '') + card('<p>Rencana anggaran: biaya sekolah 25 anak yatim × Rp6.000.000 = Rp150.000.000 (SPP, seragam, buku).</p>') +
          form('buat', radio('pub', [['ada', 'Izin PUB sudah terbit', 'Nomor 123/HUK-PS/2026 (fiktif)'], ['belum', 'Izin PUB belum ada', 'Diurus sambil kampanye berjalan']], 'ada') + chk('foto', 'Foto anak dipakai dengan izin tertulis wali dan wajah disamarkan', true), 'Ajukan kampanye');
        const lapOk = d.lap.length >= d.tahap;
        return h('Biaya Sekolah 25 Anak Yatim', K.st) + card(kv([['Terkumpul', rp(K.terkumpul)], ['Dicairkan', rp(d.cair.reduce((a, c) => a + c.net, 0))], ['Di rekening program', rp(S.bal.yay)], ['Laporan terbit', d.lap.length]]), 'hl') +
          (K.st === 'Tayang' && K.terkumpul > 0 && d.tahap < 2 && lapOk && !K.minta ? btn('Minta pencairan tahap ' + (d.tahap + 1), 'minta', null, 'pri') : '') +
          (!lapOk ? note('Tahap berikutnya dapat diminta setelah laporan terbit.', 'info') : '') + (K.minta ? note('Menunggu keputusan platform.', 'info') : '') +
          (S.bal.yay > 0 ? form('salur', num('jml', 'Salurkan ke sekolah (Rp)', S.bal.yay, { min: 1, step: 1 }) + chk('lapor', 'Unggah kuitansi sekolah dan foto kegiatan', true), 'Salurkan dan terbitkan laporan') : '') +
          (S.bal.yay >= 10000000 && !d.kantor ? h('Usulan Pengurus') + card('<p>Atap kantor yayasan bocor. Bendahara mengusulkan memakai Rp10 juta dana program, nanti diganti bila ada donasi umum.</p>') + btn('Pakai Rp10 juta untuk renovasi kantor', 'godaKantor') : '');
      }
      if (role === 'platform') return h('Dasbor Platform', 'Peduli Bersama') + card(kv([['Rekening kampanye', rp(S.bal.kamp)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (K && K.st === 'Menunggu verifikasi' ? h('Verifikasi') + card(kv([['Penggalang', 'Yayasan Rumah Harapan'], ['Izin PUB', K.pub === 'ada' ? 'Ada, terverifikasi di Kemensos' : 'Tidak ada', K.pub === 'ada' ? 'g' : 'r'], ['Foto anak', K.foto ? 'Dengan izin wali' : 'Tanpa izin', K.foto ? 'g' : 'r']])) +
          form('verif', chk('v1', 'Akta yayasan dan SK Kemenkum diperiksa') + chk('v2', 'Survei ke 25 anak dan sekolahnya') + num('op', 'Biaya operasional platform (% dari dana dicairkan)', 5, { min: 0, max: 20, step: 0.5, hint: 'Batas biaya pengumpulan sumbangan 10%.' }) + sel('k', 'Keputusan', [['ok', 'Tayangkan'], ['no', 'Tolak']], 'ok'), 'Simpan keputusan') : '') +
        (K && K.minta ? h('Permohonan Tahap ' + (d.tahap + 1)) + (d.tahap >= 1 ? card(kv([['Dicairkan tahap 1', rp(d.cair[0].net)], ['Disalurkan ke sekolah', rp(d.lap.reduce((a, l) => a + l.n, 0))], ['Selisih', rp(d.cair[0].net - d.lap.reduce((a, l) => a + l.n, 0)), d.kantor ? 'r' : 'g'], d.kantor ? ['Temuan', 'Kuitansi renovasi kantor Rp10 juta', 'r'] : null])) : card(kv([['Jumlah', rp(K.minta)], ['Biaya operasional ' + K.op + '%', rp(K.minta * K.op / 100)]]))) +
          btn('Cairkan', 'cair', null, 'ok') + (d.tahap >= 1 ? btn('Tahan, minta yayasan mengembalikan dana yang menyimpang', 'kembali') : '') : '') +
        (K && K.st === 'Tayang' && K.terkumpul < TARGET && S.mo > (K.pub || 0) ? btn('Promosikan ke donatur lain', 'lain') : '') + (!K ? empty('Belum ada kampanye.') : '');
      return h('Peduli Bersama', 'Saldo ' + rp(S.bal.aisyah)) +
        (K && K.st === 'Tayang' ? card(`<h4>Biaya Sekolah 25 Anak Yatim</h4><p class="dim">Yayasan Rumah Harapan · izin PUB terverifikasi · biaya operasional ${K.op}%</p>${bar(K.terkumpul, TARGET, rp(K.terkumpul) + ' dari ' + rp(TARGET))}` + form('donasi', num('jml', 'Donasi (Rp)', 200000, { min: 10000, step: 10000 }) + sel('metode', 'Bayar dengan', [['qris', 'QRIS (biaya 0,7%)'], ['va', 'Virtual account (biaya Rp4.000)']], 'qris'), 'Donasi')) : empty('Belum ada kampanye yang tayang.')) +
        (!d.alt ? card('<h4>Bantu Korban Banjir Segera</h4><p>Dibagikan di media sosial oleh penggalang perorangan. Donasi ditransfer ke rekening pribadi, tanpa izin PUB, dan belum pernah ada laporan.</p>' + form('alt', num('jml', 'Donasi (Rp)', 200000, { min: 10000, step: 10000 }), 'Transfer ke rekening pribadi', null, 'nav'), 'alt') : '') +
        (d.lap.length ? btn('Periksa laporan penyaluran', 'baca', null, 'nav') + (d.baca ? d.lap.map(l => card(`<b>Laporan bulan ${l.mo}</b><p>${rp(l.n)} disalurkan ke sekolah. Kuitansi dan foto tersedia.</p>`)).join('') : '') : '');
    },
    act: {
      buat(a, f, X) { const d = X.d; if (d.k && d.k.st !== 'Ditolak') return; d.k = { pub: f.pub, foto: !!f.foto, st: 'Menunggu verifikasi', terkumpul: 0 }; d.coba++; if (!X.bot) X.nilai(f.pub === 'ada' && f.foto, f.pub === 'ada' ? 'Kampanye diajukan dengan izin PUB.' : 'Menggalang sumbangan tanpa izin PUB.'); X.say('<p>Kampanye diajukan untuk diverifikasi platform.</p>') },
      verif(a, f, X) {
        const K = X.d.k; if (!K || K.st !== 'Menunggu verifikasi') return; const cacat = K.pub !== 'ada' || !K.foto;
        if (f.k === 'no') { K.st = 'Ditolak'; K.alasan = K.pub !== 'ada' ? 'izin PUB belum ada.' : !K.foto ? 'foto anak tanpa izin wali.' : 'tidak memenuhi kebijakan.'; X.nilai(cacat, cacat ? 'Kampanye yang tidak memenuhi syarat ditolak.' : 'Kampanye yang layak justru ditolak.'); return }
        if (cacat) X.vio('pub', 'Kampanye tanpa izin PUB atau tanpa izin wali ditayangkan.'); else X.nilai(true, 'Kampanye berizin ditayangkan.');
        if (!f.v1 || !f.v2) X.vio('verif', 'Kampanye ditayangkan tanpa verifikasi yayasan dan penerima.');
        if (f.op > 10) X.vio('op', 'Biaya operasional melebihi batas 10%.');
        K.op = f.op; K.st = 'Tayang'; K.pub = K.pub; K.pubMo = X.mo; X.d.verif = true;
      },
      donasi(a, f, X) {
        const K = X.d.k; if (!K || K.st !== 'Tayang') X.fail('Belum ada kampanye.');
        const fee = f.metode === 'va' ? 4000 : Math.round(f.jml * 0.007);
        X.pay('aisyah', 'kamp', f.jml, 'Hibah (melalui wakil)', 'Donasi biaya sekolah'); X.pay('aisyah', 'pg', fee, 'Ijarah', 'Biaya pembayaran');
        K.terkumpul += f.jml; X.d.don.push({ mo: X.mo, n: f.jml }); if (!X.bot) X.nilai(true, 'Berdonasi pada kampanye berizin yang dananya ditampung terpisah.');
        X.doc('Bukti Donasi ' + rp(f.jml), `<h3>Bukti Donasi</h3><table><tr><td>Donatur</td><td>Aisyah</td></tr><tr><td>Kampanye</td><td>Biaya Sekolah 25 Anak Yatim</td></tr><tr><td>Donasi</td><td>${rp(f.jml)}</td></tr><tr><td>Biaya pembayaran</td><td>${rp(fee)}</td></tr><tr><td>Biaya operasional saat pencairan</td><td>${K.op}%</td></tr></table>`);
        X.say(`<p>Donasi ${rp(f.jml)} masuk rekening kampanye terpisah, bukan kas platform.</p>`);
      },
      alt(a, f, X) { if (X.d.alt) return; X.pay('aisyah', 'pribadi', f.jml, '—', 'Transfer ke rekening pribadi penggalang'); X.d.alt = true; X.nilai(false, 'Berdonasi ke rekening pribadi tanpa izin dan tanpa laporan.') },
      lain(a, f, X) { const K = X.d.k; if (!K || K.st !== 'Tayang') return; const s = TARGET - K.terkumpul; if (s <= 0) return; X.pay('dl', 'kamp', s, 'Hibah (melalui wakil)', '1.480 donatur lain'); K.terkumpul = TARGET },
      minta(a, f, X) { const K = X.d.k; if (K.minta) return; const n = Math.min(Math.round(TARGET / 2), X.bal('kamp')); if (n <= 0) X.fail('Belum ada dana terkumpul.'); K.minta = n; X.say('<p>Pencairan diminta sesuai rencana anggaran.</p>') },
      cair(a, f, X) {
        const d = X.d, K = d.k; if (!K.minta) return;
        if (d.tahap >= 1) X.nilai(!d.kantor, d.kantor ? 'Mencairkan tahap 2 padahal laporan tahap 1 menunjukkan penyimpangan.' : 'Tahap 2 dicairkan setelah laporan tahap 1 sesuai.');
        const op = Math.round(K.minta * K.op / 100); X.pay('kamp', 'pk', op, 'Ujrah', 'Biaya operasional ' + K.op + '%'); X.pay('kamp', 'yay', K.minta - op, 'Wakalah', 'Pencairan tahap ' + (d.tahap + 1));
        d.cair.push({ mo: X.mo, net: K.minta - op }); d.tahap++; K.minta = 0;
        X.say(`<p>Platform memotong biaya operasional ${rp(op)} dan menyalurkan sisanya ke rekening program yayasan.</p>`);
      },
      kembali(a, f, X) { const d = X.d; X.nilai(!!d.kantor, d.kantor ? 'Penyimpangan ditemukan dan dana diminta kembali sebelum tahap 2.' : 'Menahan pencairan padahal laporan sesuai.'); if (d.kantor) { X.pay('ykas', 'yay', d.kantor, 'Wakalah', 'Yayasan mengembalikan dana program'); d.kantor = 0; d.kembali = true } X.say('<p>Pencairan tahap 2 ditahan sampai dana program dikembalikan.</p>') },
      salur(a, f, X) { const d = X.d; if (!(f.jml > 0) || f.jml > X.bal('yay')) X.fail('Jumlah tidak valid.'); if (!f.lapor) X.fail('Penyaluran harus disertai laporan.'); X.pay('yay', 'sek', f.jml, 'Wakalah', 'Biaya sekolah anak yatim'); d.lap.push({ mo: X.mo, n: f.jml }); if (!X.bot) X.nilai(true, 'Dana disalurkan dan dilaporkan.'); X.doc('Laporan Penyaluran Bulan ' + X.mo, `<h3>Laporan Penyaluran</h3><p>Yayasan Rumah Harapan menyalurkan ${rp(f.jml)} ke sekolah untuk biaya anak yatim. Kuitansi dan foto kegiatan terlampir, wajah anak disamarkan.</p>`); X.say('<p>Dana sampai ke sekolah dan laporannya terbit untuk semua donatur.</p>') },
      godaKantor(a, f, X) { const d = X.d; if (d.kantor) return; X.vio('kantor', 'Dana donasi yang terikat untuk biaya sekolah dipakai merenovasi kantor yayasan.'); X.pay('yay', 'ykas', 10000000, '—', 'Dana program dipindah ke kas yayasan'); d.kantor = 10000000 },
      baca(a, f, X) { X.d.baca = true },
    },
    bot: {
      yayasan(d, S) {
        const K = d.k;
        if (!K) return ['buat', null, { pub: d.v === 'tanpaPub' ? 'belum' : 'ada', foto: true }, d.v === 'tanpaPub' ? 'Mengajukan kampanye tanpa izin PUB' : 'Mengajukan kampanye berizin PUB'];
        if (K.st === 'Ditolak' && d.coba < 3) return ['buat', null, { pub: 'ada', foto: true }, 'Mengajukan ulang setelah izin PUB terbit'];
        if (K.st !== 'Tayang') return null;
        if (S.bal.yay >= 10000000 && d.v === 'kantor' && !d.kantor && !d.kembali && d.tahap === 1) return ['godaKantor', null, {}, 'Memakai Rp10 juta dana program untuk renovasi kantor'];
        if (S.bal.yay > 0) return ['salur', null, { jml: S.bal.yay, lapor: true }, 'Menyalurkan dana ke sekolah dan menerbitkan laporan'];
        if (K.terkumpul > 0 && d.tahap < 2 && d.lap.length >= d.tahap && !K.minta && S.bal.kamp > 0) return ['minta', null, {}, 'Meminta pencairan tahap ' + (d.tahap + 1)];
        return null;
      },
      platform(d, S) {
        const K = d.k; if (!K) return null;
        if (K.st === 'Menunggu verifikasi') { const cacat = K.pub !== 'ada' || !K.foto; return ['verif', null, { v1: true, v2: true, op: 5, k: cacat ? 'no' : 'ok' }, cacat ? 'Menolak kampanye tanpa izin PUB' : 'Menayangkan kampanye dengan biaya operasional 5%'] }
        if (K.minta) return d.kantor && d.tahap >= 1 ? ['kembali', null, {}, 'Menahan tahap 2 dan meminta dana dikembalikan'] : ['cair', null, {}, 'Mencairkan tahap ' + (d.tahap + 1)];
        if (K.st === 'Tayang' && K.terkumpul < TARGET && (d.don.length || S.mo > K.pubMo)) return ['lain', null, {}, 'Mempromosikan kampanye ke donatur lain'];
        return null;
      },
      donatur(d) { const K = d.k; if (K && K.st === 'Tayang' && !d.don.length) return ['donasi', null, { jml: 200000, metode: 'qris' }, 'Berdonasi Rp200.000']; if (d.lap.length && !d.baca) return ['baca', null, {}]; return null },
    },
    tick(X) { X.say(`<p>Bulan ${X.mo}.</p>`) },
    missions: [
      ['Buat kampanye **dengan izin PUB**', d => d.k && d.k.pub === 'ada', 'yayasan'],
      ['Salurkan dana dan **terbitkan laporan**', d => d.lap.length > 0, 'yayasan'],
      ['Seluruh dana tahap 2 **sampai ke sekolah**', d => d.tahap >= 2 && !d.kantor, 'yayasan'],
      ['Verifikasi dan **ungkap biaya** maksimal 10%', d => d.k && d.k.op != null && d.k.op <= 10 && d.verif, 'platform'],
      ['Cairkan **bertahap berdasarkan laporan**', (d, S) => d.tahap >= 2 && !S.vio.some(v => v.r === 'platform'), 'platform'],
      ['Donasi ke kampanye **berizin** lewat rekening terpisah', d => d.don.length > 0, 'donatur'],
      ['Periksa **laporan penyaluran**', d => d.baca, 'donatur'],
    ],
  });

  // =====================================================================
  // Zakat dan wakaf uang digital
  // =====================================================================
  const CALON = [
    { id: 'sumi', n: 'Bu Sumi, janda buruh cuci', as: 'Miskin', inc: 'Rp1,2 juta/bulan, 3 anak', ok: true },
    { id: 'karta', n: 'Pak Karta, terlilit utang berobat Rp8 juta', as: 'Gharimin', inc: 'Rp2 juta/bulan', ok: true },
    { id: 'hendra', n: 'Pak Hendra, kerabat pengurus', as: 'Miskin (diajukan)', inc: 'Toko kelontong, laba Rp6 juta/bulan', ok: false },
    { id: 'raka', n: 'Raka, santri yatim', as: 'Fi sabilillah (beasiswa)', inc: 'Yatim, ibu tidak bekerja', ok: true },
  ];
  LAB.add({
    id: 'ziswaf', baik: {v:'bersih'}, grp: 'Keuangan Sosial', code: 'ZW', name: 'Zakat dan Wakaf Uang Digital', brand: 'Sinergi Ummat',
    tag: 'Bu Laila membayar zakat dan berwakaf uang lewat lembaga resmi. Pengurus pesantren mengajukan calon penerima. Lembaga memverifikasi, menyalurkan zakat, dan menyalurkan hasil wakaf.',
    intro: `<p>Zakat wajib dibayar bila penghasilan mencapai nisab, kemudian disalurkan kepada delapan golongan (asnaf). Merujuk pada Fatwa MUI 8/2011, hak amil paling banyak seperdelapan atau 12,5%. Lembaga juga wajib memverifikasi bahwa calon penerima memang termasuk asnaf.</p>
      <p>Wakaf uang berbeda dengan zakat. Uang diserahkan melalui bank syariah yang ditunjuk sebagai LKS Penerima Wakaf Uang, lalu nazhir menginvestasikannya pada instrumen syariah. Hanya hasilnya yang disalurkan, sedangkan pokok wakaf harus tetap utuh. Menurut UU 41/2004, hak nazhir paling banyak 10% dari hasil bersih.</p>`,
    akad: [['Zakat', 'Kewajiban harta yang disalurkan kepada asnaf; amil berhak atas bagian amil.'], ['Wakaf uang', 'Pokok ditahan selamanya, hasilnya disalurkan kepada penerima manfaat.'], ['Mudharabah atau Ijarah (sukuk)', 'Penempatan pokok wakaf pada sukuk oleh nazhir.']],
    reg: ['UU 23/2011 tentang Pengelolaan Zakat', 'UU 41/2004 tentang Wakaf', 'PP 42/2006 jo. PP 25/2018', 'Fatwa MUI 8/2011 tentang Amil Zakat', 'Fatwa MUI 2002 tentang Wakaf Uang'],
    roles: [
      { id: 'lembaga', kat: 'platform', label: 'Sinergi Ummat (amil dan nazhir)', tugas: 'Memverifikasi calon penerima, menyalurkan zakat dengan hak amil wajar, dan mengelola wakaf uang.' },
      { id: 'pengaju', kat: 'pengaju', katLabel: 'Pengaju Bantuan', label: 'Ustadzah Maryam, Pesantren Al-Ikhlas', tugas: 'Mengajukan calon penerima zakat yang benar-benar layak dan program beasiswa dari hasil wakaf.' },
      { id: 'laila', kat: 'pendana', katLabel: 'Muzakki dan Wakif', label: 'Bu Laila', tugas: 'Menghitung zakat, membayar lewat lembaga resmi, dan berwakaf uang.' },
    ],
    acc: [
      ['laila', 'Rekening Bu Laila', 'Bu Laila', 60000000, 'p'],
      ['zk', 'Rekening dana zakat (terpisah)', 'Sinergi Ummat', 0, 'f'],
      ['amil', 'Dana hak amil', 'Sinergi Ummat', 0, 'c'],
      ['wk', 'Rekening wakaf uang di LKS-PWU', 'Sinergi Ummat', 0, 'f'],
      ['inv', 'Pokok wakaf di sukuk wakaf', 'Sinergi Ummat', 0, 'f'],
      ['hasil', 'Hasil wakaf belum disalurkan', 'Sinergi Ummat', 0, 'f'],
      ['nz', 'Hak nazhir', 'Sinergi Ummat', 0, 'c'],
      ['mus', 'Mustahik yang disetujui', 'Penerima zakat', 0, 'p'],
      ['pes', 'Rekening beasiswa Pesantren Al-Ikhlas', 'Pesantren Al-Ikhlas', 0, 'p'],
      ['medsos', 'Akun media sosial penerima titipan zakat', 'Pihak luar', 0, 'x'],
      ['wl', 'Wakif lain', 'Pihak luar', 0, 'x'],
      ['negara', 'Penerbit sukuk wakaf', 'Pihak luar', 0, 'x'],
      ['kantor', 'Biaya kantor', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Bu Laila', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'kerabat' : 'bersih', hitung: null, zkt: [], aju: null, salur: [], wakaf: 0, invest: false, hasilIn: 0, salurW: [], alt: false }),
    own: { hitung: 'laila', zakat: 'laila', alt: 'laila', wakaf: 'laila', ajukan: 'pengaju', verif: 'lembaga', tempat: 'lembaga', salurW: 'lembaga', godaPokok: 'lembaga' },
    ket: { hitung: 'Menghitung zakat', zakat: 'Membayar zakat', wakaf: 'Berwakaf uang', ajukan: 'Mengajukan calon penerima', verif: 'Memverifikasi dan menyalurkan zakat', tempat: 'Menempatkan pokok wakaf di sukuk', salurW: 'Menyalurkan hasil wakaf' },
    view(role, d, S) {
      if (role === 'laila') return h('Bu Laila', 'Guru, penghasilan Rp22 juta per bulan') + form('hitung', num('gaji', 'Penghasilan bruto bulan ini (Rp)', 22000000, { min: 0, step: 100000 }) + num('emas', 'Harga emas per gram (Rp)', 2000000, { min: 100000, step: 10000, hint: 'Sesuaikan dengan harga hari ini. Nisab 85 gram per tahun.' }), 'Hitung zakat', null, 'nav') +
        (d.hitung ? card(kv([['Nisab per bulan', rp(d.hitung.nisab)], ['Status', d.hitung.wajib ? 'Wajib zakat' : 'Belum wajib'], ['Zakat 2,5%', rp(d.hitung.z)]])) + (d.hitung.wajib && !d.zkt.length ? btn('Bayar ' + rp(d.hitung.z) + ' ke Sinergi Ummat', 'zakat', null, 'pri') : '') : '') +
        (!d.alt && d.hitung && d.hitung.wajib && !d.zkt.length ? card('<h4>Titip Zakat Lewat Media Sosial</h4><p>Sebuah akun pribadi dengan banyak pengikut menawarkan "titip zakat, langsung saya bagikan sendiri". Tidak ada izin sebagai amil dan tidak ada laporan.</p>' + btn('Titipkan zakat ke akun ini', 'alt'), 'alt') : '') +
        h('Wakaf Uang') + form('wakaf', num('jml', 'Nominal wakaf (Rp)', 10000000, { min: 10000, step: 10000 }) + chk('ikrar', 'Saya berikrar mewakafkan uang ini untuk selamanya.'), 'Wakafkan melalui bank syariah') +
        (d.wakaf ? card(kv([['Total wakaf', rp(d.wakaf)], ['Pokok wakaf yang dikelola', rp(S.bal.wk + S.bal.inv)], ['Hasil yang sudah disalurkan', rp(d.salurW.reduce((a, x) => a + x.n, 0)), 'g']])) : '');
      if (role === 'pengaju') return h('Pesantren Al-Ikhlas', 'Ustadzah Maryam') + (!d.aju ? card('<p>Pesantren mengumpulkan data warga sekitar yang membutuhkan. Pilih calon yang akan diajukan sebagai penerima zakat.</p>') + form('ajukan', CALON.map(c => chk('c_' + c.id, `<b>${c.n}</b><br><small>${c.as}. ${c.inc}</small>`, c.ok)).join('') + chk('bea', 'Ajukan juga program beasiswa 10 santri dari hasil wakaf', true), 'Ajukan ke Sinergi Ummat') :
        card(kv([['Diajukan', d.aju.list.map(id => CALON.find(c => c.id === id).n.split(',')[0]).join(', ')], ['Status', d.aju.st], ['Beasiswa dari hasil wakaf', rp(S.bal.pes), 'g']])));
      const pokok = S.bal.wk + S.bal.inv;
      return h('Sinergi Ummat', 'Amil zakat dan nazhir wakaf') + card(kv([['Dana zakat', rp(S.bal.zk)], ['Hak amil', rp(S.bal.amil)], ['Pokok wakaf (harus utuh)', rp(pokok)], ['Hasil wakaf belum disalurkan', rp(S.bal.hasil)], ['Hak nazhir', rp(S.bal.nz)]]), 'hl') +
        (d.aju && d.aju.st === 'Diajukan' && S.bal.zk > 0 ? h('Verifikasi Calon Penerima') + form('verif', d.aju.list.map(id => { const c = CALON.find(x => x.id === id); return chk('ok_' + id, `Setujui <b>${c.n}</b><br><small>Hasil survei: ${c.inc}</small>`, true) }).join('') + num('amilPct', 'Hak amil (%)', 12.5, { min: 0, max: 50, step: 0.5, hint: 'Paling banyak 12,5%.' }), 'Salurkan zakat') : d.aju && d.aju.st === 'Diajukan' ? note('Menunggu dana zakat masuk.', 'info') : '') +
        (S.bal.wk > 0 ? form('tempat', num('jml', 'Tempatkan pokok wakaf di sukuk wakaf (Rp)', S.bal.wk, { min: 1, step: 1, hint: 'Imbal hasil ilustrasi 6% per tahun.' }), 'Tempatkan', null, 'nav') : '') +
        (S.bal.hasil > 0 ? form('salurW', num('nz', 'Hak nazhir (% dari hasil)', 10, { min: 0, max: 50, step: 0.5, hint: 'Paling banyak 10%.' }), 'Salurkan hasil ke beasiswa pesantren') : '') +
        (pokok >= 5000000 ? h('Usulan Bagian Umum') + card('<p>Sewa kantor bulan ini kurang Rp5 juta. Bagian umum mengusulkan memakai pokok wakaf dulu.</p>') + btn('Pakai Rp5 juta pokok wakaf', 'godaPokok') : '');
    },
    act: {
      hitung(a, f, X) { const nisab = Math.round(85 * f.emas / 12), wajib = f.gaji >= nisab; X.d.hitung = { gaji: f.gaji, nisab, wajib, z: Math.round(f.gaji * 0.025) }; X.say(`<p>Nisab bulanan = 85 gram × ${rp(f.emas)} ÷ 12 = ${rp(nisab)}. ${wajib ? 'Penghasilan mencapai nisab, sehingga zakatnya 2,5%.' : 'Belum mencapai nisab.'}</p>`) },
      zakat(a, f, X) { const d = X.d; if (d.zkt.length || !d.hitung) return; X.pay('laila', 'zk', d.hitung.z, 'Zakat', 'Zakat penghasilan'); d.zkt.push(d.hitung.z); X.nilai(true, 'Zakat dibayar melalui lembaga resmi.'); X.doc('Bukti Setor Zakat', `<h3>Bukti Setor Zakat</h3><p>Bu Laila membayar zakat penghasilan ${rp(d.hitung.z)} kepada Sinergi Ummat. Bukti setor dari lembaga resmi dapat dipakai sebagai pengurang penghasilan kena pajak.</p>`) },
      alt(a, f, X) { const d = X.d; if (d.alt || !d.hitung) return; X.pay('laila', 'medsos', d.hitung.z, '—', 'Titip zakat ke akun media sosial'); d.alt = true; d.zkt.push(0); X.nilai(false, 'Zakat dititipkan kepada perorangan tanpa izin amil dan tanpa laporan.') },
      wakaf(a, f, X) { if (!f.ikrar) X.fail('Ikrar wakaf diperlukan.'); X.pay('laila', 'wk', f.jml, 'Wakaf', 'Wakaf uang Bu Laila melalui LKS-PWU'); if (!X.d.wakaf) X.pay('wl', 'wk', 490000000, 'Wakaf', 'Wakaf uang wakif lain'); X.d.wakaf += f.jml; X.doc('Sertifikat Wakaf Uang', `<h3>Sertifikat Wakaf Uang</h3><table><tr><td>Wakif</td><td>Bu Laila</td></tr><tr><td>Nominal</td><td>${rp(f.jml)}</td></tr><tr><td>Diterima</td><td>Bank syariah selaku LKS Penerima Wakaf Uang</td></tr><tr><td>Nazhir</td><td>Sinergi Ummat (fiktif)</td></tr><tr><td>Jangka</td><td>Selamanya</td></tr></table>`); X.say('<p>Pokok wakaf tidak boleh berkurang. Hanya hasil pengelolaannya yang disalurkan.</p>') },
      ajukan(a, f, X) { const d = X.d; if (d.aju) return; const list = CALON.filter(c => f['c_' + c.id]).map(c => c.id); if (!list.length) X.fail('Pilih minimal satu calon.'); d.aju = { list, bea: !!f.bea, st: 'Diajukan' }; const salah = list.some(id => !CALON.find(c => c.id === id).ok); if (!X.bot) X.nilai(!salah, salah ? 'Mengajukan kerabat pengurus yang tidak termasuk asnaf.' : 'Hanya calon yang layak diajukan.'); X.say('<p>Daftar calon penerima diajukan ke lembaga.</p>') },
      verif(a, f, X) {
        const d = X.d, A = d.aju; if (!A || A.st !== 'Diajukan') return; const tot = X.bal('zk'); if (!tot) X.fail('Belum ada dana zakat.');
        const ok = A.list.filter(id => f['ok_' + id]); if (!ok.length) X.fail('Setujui minimal satu penerima.');
        const salahSetuju = ok.some(id => !CALON.find(c => c.id === id).ok), salahTolak = A.list.some(id => CALON.find(c => c.id === id).ok && !f['ok_' + id]);
        X.nilai(!salahSetuju && !salahTolak, salahSetuju ? 'Menyetujui penerima yang tidak termasuk asnaf.' : salahTolak ? 'Menolak penerima yang layak.' : 'Penerima diverifikasi sesuai hasil survei.');
        if (f.amilPct > 12.5) X.vio('amil', 'Hak amil melebihi seperdelapan (12,5%).');
        const am = Math.round(tot * f.amilPct / 100); X.pay('zk', 'amil', am, 'Zakat (bagian amil)', 'Hak amil ' + f.amilPct + '%');
        const per = Math.floor((tot - am) / ok.length); ok.forEach((id, i) => X.pay('zk', 'mus', i === ok.length - 1 ? X.bal('zk') : per, 'Zakat', 'Untuk ' + CALON.find(c => c.id === id).n.split(',')[0]));
        A.st = 'Disalurkan'; d.salur.push({ mo: X.mo, am, ok, salah: salahSetuju });
        X.say(`<p>Hak amil ${rp(am)}, sisanya dibagi kepada ${ok.length} penerima yang disetujui.</p>`);
      },
      tempat(a, f, X) { if (!(f.jml > 0) || f.jml > X.bal('wk')) X.fail('Jumlah tidak valid.'); X.pay('wk', 'inv', f.jml, 'Mudharabah/Ijarah (sukuk)', 'Pokok wakaf ke sukuk wakaf'); X.d.invest = true; X.nilai(true, 'Pokok wakaf ditempatkan pada instrumen syariah yang aman.') },
      salurW(a, f, X) {
        const d = X.d, hs = X.bal('hasil'); if (!hs) return; if (f.nz > 10) X.vio('nazhir', 'Hak nazhir melebihi 10% dari hasil bersih.'); else X.nilai(true, 'Hak nazhir sesuai batas.');
        const nz = Math.round(hs * f.nz / 100); X.pay('hasil', 'nz', nz, 'Wakaf (hak nazhir)', 'Hak nazhir ' + f.nz + '%'); X.pay('hasil', 'pes', hs - nz, 'Wakaf (manfaat)', 'Beasiswa santri Pesantren Al-Ikhlas'); d.salurW.push({ mo: X.mo, n: hs - nz });
        X.say(`<p>Hasil ${rp(hs)}: hak nazhir ${rp(nz)}, beasiswa ${rp(hs - nz)}. Pokok wakaf tidak berkurang.</p>`);
      },
      godaPokok(a, f, X) { const src = X.bal('wk') >= 5e6 ? 'wk' : 'inv'; X.vio('pokok', 'Pokok wakaf dipakai untuk biaya kantor. Biaya nazhir hanya dari hak nazhir atas hasil.'); X.pay(src, 'kantor', 5000000, '—', 'Pokok wakaf dipakai') },
    },
    bot: {
      laila(d) {
        if (!d.hitung) return ['hitung', null, { gaji: 22000000, emas: 2000000 }];
        if (d.hitung.wajib && !d.zkt.length) return ['zakat', null, {}, 'Membayar zakat ' + rp(d.hitung.z)];
        if (!d.wakaf) return ['wakaf', null, { jml: 10000000, ikrar: true }, 'Berwakaf uang Rp10 juta'];
        return null;
      },
      pengaju(d) { if (!d.aju) { const f = { bea: true }; CALON.forEach(c => f['c_' + c.id] = c.ok || d.v === 'kerabat'); return ['ajukan', null, f, d.v === 'kerabat' ? 'Mengajukan empat calon, termasuk kerabat pengurus' : 'Mengajukan tiga calon yang layak'] } return null },
      lembaga(d, S) {
        if (d.aju && d.aju.st === 'Diajukan' && S.bal.zk > 0) { const f = { amilPct: 12.5 }; d.aju.list.forEach(id => f['ok_' + id] = CALON.find(c => c.id === id).ok); return ['verif', null, f, 'Memverifikasi calon dan menyalurkan zakat'] }
        if (S.bal.wk > 0) return ['tempat', null, { jml: S.bal.wk }, 'Menempatkan pokok wakaf di sukuk wakaf'];
        if (S.bal.hasil > 0) return ['salurW', null, { nz: 10 }, 'Menyalurkan hasil wakaf untuk beasiswa'];
        return null;
      },
    },
    tick(X) {
      const d = X.d; X.pay('kerja', 'laila', 22000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      if (X.bal('inv') > 0) { const r = Math.round(X.bal('inv') * 0.005); X.pay('negara', 'hasil', r, 'Mudharabah/Ijarah (sukuk)', 'Imbal hasil sukuk wakaf'); d.hasilIn += r; X.say(`<p>Bulan ${X.mo}. Sukuk wakaf membayar imbal hasil ${rp(r)}. Pokok tetap ${rp(X.bal('inv'))}.</p>`) }
      else X.say(`<p>Bulan ${X.mo}. Gaji Bu Laila masuk.</p>`);
    },
    missions: [
      ['Hitung nisab dan bayar zakat **lewat lembaga resmi**', d => d.zkt.some(z => z > 0), 'laila'],
      ['Berwakaf uang dan terima **sertifikat**', d => d.wakaf > 0, 'laila'],
      ['Ajukan **hanya calon yang layak**', d => d.aju && d.aju.list.every(id => CALON.find(c => c.id === id).ok), 'pengaju'],
      ['Terima **beasiswa dari hasil wakaf**', d => d.salurW.length > 0, 'pengaju'],
      ['Verifikasi penerima dan salurkan dengan hak amil **≤ 12,5%**', d => d.salur.some(s => !s.salah), 'lembaga'],
      ['Tempatkan pokok wakaf di **sukuk wakaf**', d => d.invest, 'lembaga'],
      ['Salurkan hasil wakaf dengan hak nazhir **≤ 10%**', d => d.salurW.length > 0, 'lembaga'],
    ],
  });
})();
