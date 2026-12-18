/* Model investasi: securities crowdfunding syariah dan robo advisor reksa dana syariah */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, jt, esc, bar } = H;

  // =====================================================================
  // 7. Securities crowdfunding syariah
  // =====================================================================
  LAB.add({
    id: 'scf', grp: 'Investasi', icon: '☕', name: 'Securities Crowdfunding Syariah', brand: 'Urun Berkah',
    tag: 'PT Kopi Lereng menerbitkan **sukuk mudharabah** atau **saham** untuk membuka kedai baru. Jadilah penerbit, platform, dan pemodal: dari uji tuntas, batas investasi, escrow, pencatatan KSEI, sampai bagi hasil.',
    intro: `<p>Securities crowdfunding (SCF) mempertemukan UMKM berbadan hukum yang menerbitkan <b>efek</b> dengan banyak pemodal ritel. Dana pemodal ditampung di <b>rekening penampungan</b> sampai target tercapai, lalu diserahkan ke penerbit setelah dipotong biaya platform. Kepemilikan efek tercatat di <b>KSEI</b>. Bila target tidak tercapai dalam masa penawaran, dana dikembalikan utuh.</p>
      <p>Pada <b>sukuk mudharabah</b>, pemodal menerima bagi hasil sesuai nisbah dari <b>laba nyata</b>, bukan angka pasti; modal tidak dijamin penerbit. Pada <b>saham</b>, pemodal ikut memiliki perusahaan dan menerima dividen bila dibagikan.</p>`,
    akad: [['Mudharabah (sukuk)', 'Pemodal sebagai pemilik modal, penerbit sebagai pengelola. Laba dibagi sesuai nisbah, kerugian modal ditanggung pemodal kecuali karena kelalaian.'], ['Musyarakah (saham)', 'Pemodal ikut menyertakan modal dan berbagi hasil usaha.'], ['Wakalah bil ujrah', 'Platform sebagai wakil yang menyelenggarakan penawaran dan menerima ujrah dari penerbit.']],
    reg: ['POJK 57/2020 jo. POJK 16/2022 Layanan Urun Dana', 'Fatwa DSN-MUI 140/2021 Penawaran Efek Syariah melalui Layanan Urun Dana', 'Fatwa 115/2017 Akad Mudharabah', 'UU 4/2023 P2SK'],
    roles: [['pemodal', 'Pemodal (Nadia)', '👩‍💼'], ['penerbit', 'Penerbit (PT Kopi Lereng)', '☕'], ['platform', 'Platform', '💻']],
    acc: [
      ['nadia', 'Rekening Nadia', 'Nadia (pemodal)', 50000000, 'p'],
      ['esc', 'Rekening penampungan dana pemodal', 'Bank kustodian', 0, 'e'],
      ['pen', 'Rekening PT Kopi Lereng', 'Penerbit', 150000000, 'p'],
      ['pk', 'Kas platform', 'Platform Urun Berkah', 300000000, 'c'],
      ['pl', 'Pemodal lain', 'Pihak luar', 0, 'x'],
      ['beli', 'Pelanggan kedai', 'Pihak luar', 0, 'x'],
      ['biaya', 'Biaya usaha (bahan, gaji, sewa)', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional platform', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, off: null, kyc: null, ord: 0, laba: [], dist: [], pokok: false, ksei: false }),
    view(role, d, S) {
      const O = d.off;
      if (role === 'penerbit') {
        if (!O) return h('Ajukan penawaran efek', 'PT Kopi Lereng · kedai kedua di Bogor') + form('ajukan',
          radio('jenis', [['sukuk', 'Sukuk mudharabah', 'Bagi hasil dari laba proyek kedai baru, jatuh tempo 6 bulan'], ['saham', 'Saham', 'Menjual 20% saham perusahaan']], 'sukuk') +
          num('target', 'Dana yang dihimpun (Rp)', 500000000, { min: 100000000, max: 10000000000, step: 50000000 }) + num('nisbah', 'Nisbah pemodal dari laba proyek (%) — untuk sukuk', 40, { min: 1, max: 90 }) +
          num('proy', 'Proyeksi laba bersih proyek per bulan (Rp)', 45000000, { min: 1000000, step: 1000000, hint: 'Proyeksi bukan janji. Laba nyata bisa lebih kecil atau lebih besar.' }), 'Kirim ke platform');
        const ld = d.laba.filter(l => !l.dibagi);
        return h('Penerbit', O.jenis === 'sukuk' ? 'Sukuk mudharabah' : 'Saham') + card(kv([['Status', O.st], ['Dana diterima', rp(O.cair || 0)], ['Saldo perusahaan', rp(S.bal.pen)], O.jenis === 'sukuk' ? ['Jatuh tempo', O.tempo ? 'Bulan ' + O.tempo : '-'] : null]), 'hl') +
          (O.st === 'Berjalan' && ld.length ? h('Laporan laba proyek') + ld.map(l => card(`<b>Bulan ${l.mo}</b>${kv([['Laba bersih proyek (nyata)', rp(l.v)], O.jenis === 'sukuk' ? ['Bagian pemodal ' + O.nisbah + '%', rp(l.v * O.nisbah / 100)] : null])}`)).join('') +
            (O.jenis === 'sukuk' ? btn('Bayar bagi hasil sesuai laba nyata', 'bagi', 'jujur', 'ok') + btn('Laporkan laba lebih kecil agar bagi hasil turun', 'bagi', 'curang', 'dng') : '') : '') +
          (O.st === 'Berjalan' && O.jenis === 'saham' && d.laba.length >= 3 ? btn('RUPS: bagikan dividen 30% laba', 'dividen', null, 'ok') : '') +
          (O.st === 'Berjalan' && O.jenis === 'sukuk' && O.tempo && S.mo >= O.tempo && !d.pokok ? btn('Jatuh tempo: kembalikan modal pemodal ' + rp(O.target), 'pokok', null, 'pri') : '') +
          (O.st === 'Berjalan' && !ld.length && !(O.jenis === 'sukuk' && O.tempo && S.mo >= O.tempo && !d.pokok) ? note('Majukan waktu agar kedai baru menghasilkan laba.', 'info') : '');
      }
      if (role === 'platform') {
        return h('Dasbor platform', 'Urun Berkah') + card(kv([['Rekening penampungan', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
          (O && O.st === 'Diajukan' ? h('Uji tuntas', 'PT Kopi Lereng') + form('uji', chk('c1', 'Akta, NIB, dan izin usaha sah') + chk('c2', 'Laporan keuangan 2 tahun ditelaah') + chk('c3', 'Usaha halal dan sesuai syariah (opini DPS platform)') + chk('c4', 'Kunjungan lapangan ke kedai pertama') + num('fee', 'Biaya platform dari dana terhimpun (%)', 5, { min: 0, max: 15, step: 0.5 }), 'Setujui & tayangkan') : '') +
          (O && O.st === 'Penawaran' ? card(`${kv([['Terhimpun', rp(O.funded) + ' / ' + rp(O.target)], ['Masa penawaran', 'maksimal 45 hari']])}${bar(O.funded, O.target)}`) + (O.funded >= O.target ? btn('Target tercapai: serahkan dana & catat di KSEI', 'serah', null, 'ok') : btn('Masa penawaran habis: batalkan & kembalikan dana', 'batal', null, 'dng')) : '') +
          (O && O.st !== 'Diajukan' && O.st !== 'Penawaran' ? note('Penawaran ' + O.st.toLowerCase() + '.', 'info') : '') + (!O ? empty('Belum ada pengajuan penerbit.') : '') +
          h('Aksi lain') + btn('Tayangkan iklan "imbal hasil pasti 20% per tahun"', 'godaIklan', null, 'dng');
      }
      // pemodal
      if (!d.kyc) return h('Daftar sebagai pemodal') + form('kyc', txt('nama', 'Nama sesuai KTP', 'Nadia Putri') + sel('hasil', 'Penghasilan per tahun', [['240', 'Rp240 juta'], ['600', 'Rp600 juta']], '240') + chk('risk', 'Saya memahami risiko: usaha bisa gagal, efek sulit dijual kembali, dan bagi hasil tidak pasti.'), 'Daftar');
      const lim = d.kyc.lim - d.ord;
      return h('Halo, ' + esc(d.kyc.nama), 'Batas investasi tahun ini ' + rp(d.kyc.lim)) +
        (O && O.st === 'Penawaran' ? card(`<h4>PT Kopi Lereng · ${O.jenis === 'sukuk' ? 'Sukuk mudharabah 6 bulan' : 'Saham 20%'}</h4>${kv([['Target', rp(O.target)], O.jenis === 'sukuk' ? ['Nisbah pemodal', O.nisbah + '% dari laba proyek'] : ['Valuasi', rp(O.target * 5)], ['Proyeksi laba proyek', rp(O.proy) + '/bulan (bukan janji)'], ['Biaya platform', O.fee + '% ditanggung penerbit']])}${bar(O.funded, O.target, 'Terhimpun ' + rp(O.funded))}` +
          form('pesan', num('jml', 'Jumlah pembelian (Rp)', Math.min(10000000, Math.max(lim, 0)), { min: 100000, step: 100000, hint: 'Sisa batas investasi Anda ' + rp(lim) + '.' }), 'Pesan efek') + btn('Pemodal lain melengkapi target', 'lengkapi', null, 'sm')) : '') +
        (d.ord ? h('Portofolio') + card(kv([['Efek PT Kopi Lereng', rp(d.ord)], ['Porsi', pct(d.ord / O.target * 100, 2)], ['Tercatat di KSEI', d.ksei ? 'Ya' : 'Menunggu', d.ksei ? 'g' : 'o'], ['Bagi hasil/dividen diterima', rp(d.dist.reduce((a, x) => a + x.n, 0)), 'g'], d.pokok ? ['Modal kembali', rp(d.ord), 'g'] : null])) : '') +
        (!O || O.st === 'Diajukan' ? empty('Belum ada penawaran yang tayang.') : '') + `<p class="dim" style="font-size:12px">Saldo rekening ${rp(S.bal.nadia)}.</p>`;
    },
    act: {
      ajukan(a, f, X) { X.d.off = { jenis: f.jenis, target: f.target, nisbah: f.nisbah, proy: f.proy, st: 'Diajukan', funded: 0 }; X.say('<p>Penawaran dikirim ke platform untuk <b>uji tuntas</b>. Platform bertanggung jawab memeriksa penerbit sebelum menayangkan.</p>') },
      uji(a, f, X) {
        const O = X.d.off;
        if (!f.c1 || !f.c2 || !f.c4) X.fail('Uji tuntas belum lengkap. Platform wajib memeriksa legalitas, keuangan, dan usaha nyata penerbit.');
        if (!f.c3) X.fail('Efek syariah memerlukan kepastian usaha halal dan opini kesesuaian syariah.');
        O.fee = f.fee; O.st = 'Penawaran'; X.d.uji = true;
        X.say('<p>Penawaran tayang. Selama masa penawaran, dana pemodal hanya mengendap di rekening penampungan.</p>');
      },
      kyc(a, f, X) { if (!f.risk) X.fail('Centang pernyataan memahami risiko.'); const inc = +f.hasil * 1e6; X.d.kyc = { nama: f.nama, inc, lim: Math.round(inc * (inc <= 500e6 ? 0.05 : 0.10)) }; X.say(`<p>Dengan penghasilan ${rp(inc)} per tahun, batas investasi di layanan urun dana adalah <b>${inc <= 500e6 ? '5%' : '10%'}</b> dari penghasilan: ${rp(X.d.kyc.lim)} per tahun. Batas ini melindungi pemodal ritel dari risiko kehilangan terlalu besar.</p>`) },
      pesan(a, f, X) {
        const d = X.d, O = d.off, lim = d.kyc.lim - d.ord, sisa = O.target - O.funded;
        if (!(f.jml >= 100000)) X.fail('Minimal Rp100.000.');
        if (f.jml > lim) X.fail('Melebihi batas investasi Anda (sisa ' + rp(lim) + '). Batas ini ditetapkan regulasi untuk melindungi pemodal ritel.');
        if (f.jml > sisa) X.fail('Melebihi sisa kuota ' + rp(sisa) + '.');
        X.pay('nadia', 'esc', f.jml, 'Wakalah', 'Pemesanan efek PT Kopi Lereng'); d.ord += f.jml; O.funded += f.jml;
        X.say('<p>Uang Nadia di <b>rekening penampungan</b>, belum ke penerbit. Bila target tidak tercapai, uang kembali utuh.</p>');
      },
      lengkapi(a, f, X) { const O = X.d.off, s = O.target - O.funded; if (s <= 0) return; X.pay('pl', 'esc', s, 'Wakalah', 'Pemodal lain memesan efek'); O.funded = O.target; X.say('<p>Target tercapai. Pindah ke tab Platform.</p>') },
      serah(a, f, X) {
        const d = X.d, O = d.off, fee = Math.round(O.target * O.fee / 100);
        X.pay('esc', 'pk', fee, 'Wakalah bil ujrah', 'Biaya platform ' + O.fee + '% dari penerbit');
        X.pay('esc', 'pen', O.target - fee, O.jenis === 'sukuk' ? 'Mudharabah' : 'Musyarakah', 'Dana hasil penawaran ke penerbit');
        O.st = 'Berjalan'; O.cair = O.target - fee; O.mo0 = X.mo; if (O.jenis === 'sukuk') O.tempo = X.mo + 6; d.ksei = true;
        X.doc('Konfirmasi kepemilikan efek (KSEI)', `<h3>Konfirmasi Pencatatan Efek</h3><table><tr><td>Penerbit</td><td>PT Kopi Lereng</td></tr><tr><td>Efek</td><td>${O.jenis === 'sukuk' ? 'Sukuk mudharabah, jatuh tempo bulan ' + O.tempo : 'Saham, 20% dari modal disetor'}</td></tr><tr><td>Pemodal</td><td>${esc(d.kyc ? d.kyc.nama : 'Nadia')}</td></tr><tr><td>Nilai</td><td>${rp(d.ord)}</td></tr><tr><td>Porsi</td><td>${pct(d.ord / O.target * 100, 2)}</td></tr>${O.jenis === 'sukuk' ? `<tr><td>Nisbah</td><td>${O.nisbah}% laba proyek untuk seluruh pemodal</td></tr>` : ''}</table><p>Kepemilikan tercatat secara elektronik di KSEI melalui bank kustodian.</p>`);
        X.say(`<p>Platform memotong ujrah ${rp(fee)} dan menyerahkan ${rp(O.target - fee)} ke penerbit. Efek Nadia <b>tercatat di KSEI</b>, sehingga kepemilikannya tidak bergantung pada catatan platform saja.</p>`);
      },
      batal(a, f, X) { const d = X.d; X.pay('esc', 'nadia', d.ord, 'Wakalah', 'Pengembalian dana pemesanan'); X.pay('esc', 'pl', X.bal('esc'), 'Wakalah', 'Pengembalian dana pemodal lain'); d.off.st = 'Batal'; d.ord = 0; X.say('<p>Target tidak tercapai: seluruh dana dikembalikan utuh.</p>') },
      bagi(a, f, X) {
        const d = X.d, O = d.off, ld = d.laba.filter(l => !l.dibagi); if (!ld.length) return;
        const laba = ld.reduce((s, l) => s + l.v, 0) * (a === 'curang' ? 0.6 : 1);
        if (a === 'curang') X.vio('laba', 'Penerbit melaporkan laba lebih kecil dari kenyataan. Dalam mudharabah, pengelola adalah pemegang amanah; menyembunyikan laba adalah khianat.');
        if (laba <= 0) { ld.forEach(l => l.dibagi = true); X.say('<p>Laba periode ini nol atau rugi, sehingga tidak ada bagi hasil. Inilah risiko mudharabah.</p>'); return }
        const tot = Math.round(laba * O.nisbah / 100), n = Math.round(tot * d.ord / O.target);
        X.pay('pen', 'esc', tot, 'Mudharabah', 'Bagi hasil ' + O.nisbah + '% laba proyek');
        if (n) X.pay('esc', 'nadia', n, 'Mudharabah', 'Bagian Nadia');
        X.pay('esc', 'pl', tot - n, 'Mudharabah', 'Bagian pemodal lain');
        ld.forEach(l => l.dibagi = true); d.dist.push({ mo: X.mo, n });
        X.say(`<p>Laba ${rp(laba)} × nisbah ${O.nisbah}% = ${rp(tot)} untuk seluruh pemodal. Nadia menerima ${rp(n)} sesuai porsinya. Bulan depan angkanya bisa berbeda karena mengikuti <b>laba nyata</b>.</p>`);
      },
      dividen(a, f, X) {
        const d = X.d, O = d.off, laba = d.laba.filter(l => !l.dibagi).reduce((s, l) => s + l.v, 0); if (laba <= 0) X.fail('Belum ada laba yang bisa dibagi.');
        const tot = Math.round(laba * 0.3 * 0.2), n = Math.round(tot * d.ord / O.target);
        X.pay('pen', 'esc', tot, 'Musyarakah', 'Dividen untuk pemegang 20% saham');
        if (n) X.pay('esc', 'nadia', n, 'Musyarakah', 'Dividen Nadia'); X.pay('esc', 'pl', tot - n, 'Musyarakah', 'Dividen pemodal lain');
        d.laba.forEach(l => l.dibagi = true); d.dist.push({ mo: X.mo, n });
        X.say(`<p>RUPS membagikan 30% laba sebagai dividen. Bagian pemegang saham urun dana (20%) ${rp(tot)}; Nadia ${rp(n)}.</p>`);
      },
      pokok(a, f, X) { const d = X.d, O = d.off; X.pay('pen', 'esc', O.target, 'Mudharabah', 'Pengembalian modal sukuk saat jatuh tempo'); X.pay('esc', 'nadia', d.ord, 'Mudharabah', 'Modal Nadia kembali'); X.pay('esc', 'pl', O.target - d.ord, 'Mudharabah', 'Modal pemodal lain kembali'); d.pokok = true; O.st = 'Selesai'; X.say('<p>Sukuk jatuh tempo dan modal dikembalikan karena usaha berjalan baik. Bila usaha merugi bukan karena kelalaian, pemodal ikut menanggung kerugian modal.</p>') },
      godaIklan(a, f, X) { X.vio('iklan', 'Iklan menjanjikan imbal hasil pasti. Efek urun dana syariah berbasis bagi hasil yang tidak pasti; janji angka menyesatkan pemodal.') },
    },
    tick(X) {
      const d = X.d, O = d.off;
      if (O && O.st === 'Berjalan') {
        const v = Math.round(O.proy * (0.55 + X.rnd() * 0.75));
        X.pay('beli', 'pen', v + 80000000, 'Jual beli', 'Penjualan kedai bulan ' + (X.mo - 1));
        X.pay('pen', 'biaya', 80000000, '—', 'Bahan, gaji, sewa');
        d.laba.push({ mo: X.mo - 1, v });
        X.say(`<p><b>Bulan ${X.mo}.</b> Laba bersih proyek kedai bulan lalu ${rp(v)} (proyeksi ${rp(O.proy)}). ${O.jenis === 'sukuk' ? 'Buka tab Penerbit untuk membayar bagi hasil.' : 'Laba ditahan sampai RUPS.'}</p>`);
      } else X.say(`<p><b>Bulan ${X.mo}.</b> ${O && O.st === 'Penawaran' ? 'Masa penawaran terus berjalan.' : 'Tidak ada kegiatan usaha baru.'}</p>`);
      X.pay('pk', 'ops', 10000000, '—', 'Operasional platform');
    },
    missions: [
      ['Sebagai penerbit, **ajukan** penawaran sukuk atau saham', d => !!d.off],
      ['Sebagai platform, lakukan **uji tuntas** lengkap', d => !!d.uji],
      ['Daftar sebagai pemodal dan kenali **batas investasi**', d => !!d.kyc],
      ['Pesan efek: dana masuk **rekening penampungan**', d => d.ord > 0],
      ['Serahkan dana ke penerbit dan **catat di KSEI**', d => d.ksei],
      ['Terima **bagi hasil atau dividen** dari laba nyata', d => d.dist.some(x => x.n > 0)],
      ['Sukuk: terima kembali modal saat jatuh tempo · Saham: terima dividen kedua', d => d.pokok || d.dist.filter(x => x.n > 0).length >= 2],
    ],
  });

  // =====================================================================
  // 8. Robo advisor reksa dana syariah
  // =====================================================================
  const RD = { pu: { n: 'RD Pasar Uang Syariah', mu: 0.0038, sd: 0.0005, fee: 0.008 }, pt: { n: 'RD Pendapatan Tetap Syariah (sukuk)', mu: 0.005, sd: 0.006, fee: 0.012 }, sh: { n: 'RD Saham Syariah', mu: 0.008, sd: 0.045, fee: 0.02 } };
  const ALOK = { konservatif: { pu: 70, pt: 30, sh: 0 }, moderat: { pu: 20, pt: 50, sh: 30 }, agresif: { pu: 10, pt: 20, sh: 70 } };
  LAB.add({
    id: 'robo', grp: 'Investasi', icon: '🤖', name: 'Robo Advisor Reksa Dana Syariah', brand: 'Rencana Berkah',
    tag: 'Isi profil risiko, beli portofolio reksa dana syariah yang direkomendasikan robo, lalu lihat **NAB** naik-turun, imbalan manajer investasi, dan **pembersihan pendapatan nonhalal**.',
    intro: `<p>Robo advisor adalah agen penjual reksa dana (APERD) digital yang memberi rekomendasi portofolio berdasarkan <b>profil risiko</b>. Uang investor tidak dipegang robo: uang masuk ke <b>bank kustodian</b> reksa dana dan ditukar menjadi <b>unit penyertaan</b> seharga NAB per unit hari itu. Manajer investasi (MI) mengelola dana dan menerima imbalan tahunan; sebagian dibagi ke APERD.</p>
      <p>Pada reksa dana syariah, pendapatan yang tidak halal (misalnya bagian kecil pendapatan bunga emiten) <b>dibersihkan</b> dan disalurkan untuk kemaslahatan.</p>`,
    akad: [['Wakalah (investor–MI)', 'Investor mewakilkan pengelolaan dana kepada manajer investasi dengan imbalan yang diungkap di prospektus.'], ['Mudharabah/ijarah (MI–emiten)', 'Dana ditempatkan pada efek syariah: saham syariah, sukuk, deposito syariah.'], ['Ujrah APERD', 'Robo menerima imbalan dari MI atas jasa penjualan.']],
    reg: ['Fatwa DSN-MUI 20/2001 Reksa Dana Syariah', 'POJK 33/2019 Penerbitan Reksa Dana Syariah', 'POJK 39/2014 Agen Penjual Efek Reksa Dana', 'Fatwa 135/2020 Saham'],
    roles: [['investor', 'Investor (Fikri)', '🧑‍💻'], ['robo', 'Robo (APERD)', '🤖'], ['mi', 'Manajer investasi', '📈']],
    acc: [
      ['fikri', 'Rekening Fikri', 'Fikri (investor)', 20000000, 'p'],
      ['pu', 'Unit Fikri di RD Pasar Uang Syariah', 'Bank kustodian', 0, 'f'],
      ['pt', 'Unit Fikri di RD Pendapatan Tetap Syariah', 'Bank kustodian', 0, 'f'],
      ['sh', 'Unit Fikri di RD Saham Syariah', 'Bank kustodian', 0, 'f'],
      ['mi', 'Kas manajer investasi', 'Manajer investasi', 0, 'c'],
      ['aperd', 'Kas robo (APERD)', 'Robo Rencana Berkah', 0, 'c'],
      ['sos', 'Dana kemaslahatan (purifikasi)', 'Dana sosial', 0, 's'],
      ['pasar', 'Pasar efek syariah', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Fikri', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, prof: null, nab: { pu: 1000, pt: 1500, sh: 1200 }, unit: { pu: 0, pt: 0, sh: 0 }, hist: [], purif: 0, lihatPurif: false, rebal: false, jual: 0, beli: 0, auto: 0 }),
    view(role, d, S) {
      const val = k => Math.round(d.unit[k] * d.nab[k]), tot = val('pu') + val('pt') + val('sh');
      if (role === 'investor') {
        if (!d.prof) return h('Kenali profil risiko Anda') + form('profil',
          sel('q1', 'Kapan dana ini akan dipakai?', [['1', 'Kurang dari 1 tahun'], ['2', '1–3 tahun'], ['3', 'Lebih dari 5 tahun']], '2') +
          sel('q2', 'Bila nilai investasi turun 15% dalam sebulan, Anda akan', [['1', 'Menjual semuanya'], ['2', 'Menunggu'], ['3', 'Menambah investasi']], '2') +
          sel('q3', 'Pengalaman investasi', [['1', 'Belum pernah'], ['2', 'Pernah reksa dana'], ['3', 'Aktif di saham']], '1'), 'Lihat rekomendasi');
        const A = ALOK[d.prof];
        return h('Portofolio Rencana Berkah', 'Profil ' + d.prof) + card(kv([['Nilai portofolio', rp(tot)], ['Modal disetor', rp(d.beli - d.jual)], ['Untung/rugi', rp(tot - (d.beli - d.jual)), tot >= d.beli - d.jual ? 'g' : 'r']]), 'hl') +
          tbl(['Reksa dana', 'Target', 'Unit', 'NAB/unit', 'Nilai'], Object.keys(RD).map(k => [RD[k].n.replace('RD ', ''), A[k] + '%', d.unit[k].toFixed(2), rp(d.nab[k]), rp(val(k))])) +
          form('beli', num('jml', 'Investasi baru (Rp)', 5000000, { min: 100000, step: 100000, hint: 'Dibagi otomatis menurut alokasi target profil Anda.' }) + chk('rutin', 'Investasikan Rp1 juta setiap bulan (autodebet)', d.auto > 0), 'Beli sesuai rekomendasi') +
          (tot > 0 ? form('jual', num('jml', 'Jual (Rp)', Math.min(2000000, tot), { min: 1, step: 1 }), 'Jual unit', null, 'nav') : '') +
          btn('Ubah profil risiko', 'ulangProfil', null, 'sm') + `<p class="dim" style="font-size:12px">Saldo ${rp(S.bal.fikri)}. Gaji Rp9 juta masuk setiap bulan.</p>`;
      }
      if (role === 'robo') return h('Mesin robo', 'Rencana Berkah') + card(kv([['Kas robo (imbalan dari MI)', rp(S.bal.aperd)], ['Profil Fikri', d.prof || '-']]), 'hl') +
        (d.prof && tot ? h('Penyeimbangan ulang') + card(`<p>Alokasi saat ini: ${Object.keys(RD).map(k => k.toUpperCase() + ' ' + pct(val(k) / tot * 100, 0)).join(' · ')}. Target: ${Object.keys(RD).map(k => k.toUpperCase() + ' ' + ALOK[d.prof][k] + '%').join(' · ')}.</p>`) + btn('Rebalance ke alokasi target', 'rebal', null, 'ok') : empty('Belum ada portofolio.')) +
        h('Aksi lain') + btn('Arahkan semua investor ke RD Saham (imbalan robo paling besar)', 'godaArah', null, 'dng') + btn('Tampilkan "imbal hasil pasti 12% per tahun" di beranda', 'godaPasti', null, 'dng');
      return h('Manajer investasi', 'Tiga reksa dana syariah') + card(kv([['Kas MI (imbalan pengelolaan)', rp(S.bal.mi)], ['Pendapatan nonhalal yang dibersihkan', rp(d.purif), 'o']]), 'hl') +
        tbl(['Reksa dana', 'NAB/unit', 'Imbalan MI/thn'], Object.keys(RD).map(k => [RD[k].n.replace('RD ', ''), rp(d.nab[k]), pct(RD[k].fee * 100)])) +
        btn('📑 Laporan purifikasi pendapatan', 'purif', null, 'nav') + (d.lihatPurif ? (d.hist.length ? tbl(['Bln', 'Dividen emiten', 'Porsi nonhalal', 'Disalurkan'], d.hist.map(x => [x.mo, rp(x.div), '0,5%', rp(x.pur)])) : note('Belum ada data. Majukan waktu.', 'info')) : '');
    },
    act: {
      profil(a, f, X) { const s = +f.q1 + +f.q2 + +f.q3; X.d.prof = s <= 4 ? 'konservatif' : s <= 7 ? 'moderat' : 'agresif'; const A = ALOK[X.d.prof]; X.say(`<p>Skor ${s}: profil <b>${X.d.prof}</b>. Robo merekomendasikan pasar uang ${A.pu}%, pendapatan tetap (sukuk) ${A.pt}%, saham syariah ${A.sh}%.</p>`) },
      ulangProfil(a, f, X) { X.d.prof = null },
      beli(a, f, X) { if (!(f.jml >= 100000)) X.fail('Minimal Rp100.000.'); X.d.auto = f.rutin ? 1000000 : 0; beliRD(X, f.jml); X.say(`<p>Uang ${rp(f.jml)} masuk ke <b>bank kustodian</b> masing-masing reksa dana dan ditukar menjadi unit seharga NAB hari ini. Robo tidak memegang uang Anda.</p>`) },
      jual(a, f, X) {
        const d = X.d, tot = Object.keys(RD).reduce((s, k) => s + d.unit[k] * d.nab[k], 0); if (!(f.jml > 0) || f.jml > tot + 1) X.fail('Maksimal ' + rp(tot) + '.');
        Object.keys(RD).forEach(k => { const v = d.unit[k] * d.nab[k], part = Math.round(f.jml * v / tot); if (part > 0) { X.pay(k, 'fikri', Math.min(part, X.bal(k)), 'Wakalah', 'Penjualan kembali unit ' + RD[k].n); d.unit[k] -= part / d.nab[k] } });
        d.jual += f.jml; X.say('<p>Unit dijual kembali ke reksa dana (redemption) seharga NAB hari ini. Dana dari bank kustodian ditransfer ke rekening Fikri.</p>');
      },
      rebal(a, f, X) {
        const d = X.d, A = ALOK[d.prof], tot = Object.keys(RD).reduce((s, k) => s + d.unit[k] * d.nab[k], 0);
        const diff = {}; Object.keys(RD).forEach(k => diff[k] = Math.round(tot * A[k] / 100 - d.unit[k] * d.nab[k]));
        Object.keys(RD).filter(k => diff[k] < 0).forEach(k => { X.pay(k, 'fikri', Math.min(-diff[k], X.bal(k)), 'Wakalah', 'Rebalance: jual ' + RD[k].n); d.unit[k] += diff[k] / d.nab[k] });
        Object.keys(RD).filter(k => diff[k] > 0).forEach(k => { const v = Math.min(diff[k], X.bal('fikri')); X.pay('fikri', k, v, 'Wakalah', 'Rebalance: beli ' + RD[k].n); d.unit[k] += v / d.nab[k] });
        d.rebal = true; X.say('<p>Saham yang naik tinggi membuat porsinya melebihi target. Robo menjual sebagian dan membeli yang tertinggal agar risiko tetap sesuai profil.</p>');
      },
      purif(a, f, X) { X.d.lihatPurif = true; X.say('<p>Sebagian kecil pendapatan emiten saham syariah berasal dari sumber nonhalal (dalam batas yang dibolehkan). MI wajib <b>membersihkannya</b> dari reksa dana dan menyalurkannya untuk kemaslahatan, bukan menjadi pendapatan MI.</p>') },
      godaArah(a, f, X) { X.vio('arah', 'Robo mengarahkan investor ke produk dengan imbalan terbesar bagi robo, bukan yang sesuai profil risiko. Rekomendasi harus mendahulukan kepentingan investor.') },
      godaPasti(a, f, X) { X.vio('pasti', 'Menjanjikan imbal hasil pasti untuk reksa dana. NAB naik-turun; janji angka menyesatkan.') },
    },
    tick(X) {
      const d = X.d;
      X.pay('kerja', 'fikri', 9000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      let div = 0, pur = 0;
      Object.keys(RD).forEach(k => {
        const R = RD[k], z = (X.rnd() + X.rnd() + X.rnd() - 1.5) * 2, r = R.mu + R.sd * z, before = X.bal(k);
        d.nab[k] = Math.round(d.nab[k] * (1 + r) * 100) / 100;
        const after = Math.round(d.unit[k] * d.nab[k]), g = after - before;
        if (g > 0) X.pay('pasar', k, g, 'Mudharabah/ijarah', 'Kenaikan nilai ' + R.n); else if (g < 0) X.pay(k, 'pasar', -g, 'Mudharabah/ijarah', 'Penurunan nilai ' + R.n);
        const fee = Math.round(X.bal(k) * R.fee / 12);
        if (fee > 0) { X.pay(k, 'mi', fee, 'Wakalah bil ujrah', 'Imbalan MI ' + R.n); X.pay('mi', 'aperd', Math.round(fee * 0.4), 'Ujrah APERD', 'Imbalan penjualan untuk robo'); d.unit[k] = X.bal(k) / d.nab[k] }
        if (k === 'sh' && X.bal('sh') > 0) { div = Math.round(X.bal('sh') * 0.002); pur = Math.round(div * 0.005); X.pay('pasar', 'sh', div, 'Musyarakah', 'Dividen emiten saham syariah'); X.pay('sh', 'sos', pur, 'Purifikasi', 'Pembersihan pendapatan nonhalal'); d.purif += pur; d.unit.sh = X.bal('sh') / d.nab.sh }
      });
      d.hist.push({ mo: X.mo, div, pur });
      if (d.auto && X.bal('fikri') >= d.auto && d.prof) beliRD(X, d.auto);
      X.say(`<p><b>Bulan ${X.mo}.</b> NAB per unit: pasar uang ${rp(d.nab.pu)}, sukuk ${rp(d.nab.pt)}, saham ${rp(d.nab.sh)}. Imbalan MI dipotong dari dana kelolaan, bukan ditagih terpisah.${pur ? ` Pendapatan nonhalal ${rp(pur)} dibersihkan.` : ''}${d.auto ? ' Investasi rutin Rp1 juta dibeli otomatis.' : ''}</p>`);
    },
    missions: [
      ['Isi **profil risiko**', d => !!d.prof],
      ['Beli portofolio: uang ke **bank kustodian**, ditukar menjadi unit', d => d.beli > 0],
      ['Majukan waktu **3 bulan** dan amati NAB naik-turun', d => d.hist.length >= 3],
      ['Sebagai MI, buka laporan **purifikasi** pendapatan nonhalal', d => d.lihatPurif && d.purif > 0],
      ['Sebagai robo, lakukan **rebalance**', d => d.rebal],
      ['Jual sebagian unit (**redemption**)', d => d.jual > 0],
    ],
  });
  function beliRD(X, jml) {
    const d = X.d, A = ALOK[d.prof]; if (!A) X.fail('Isi profil risiko dulu.');
    if (X.bal('fikri') < jml) X.fail('Saldo tidak cukup.');
    Object.keys(RD).forEach(k => { const v = Math.round(jml * A[k] / 100); if (v > 0) { X.pay('fikri', k, v, 'Wakalah', 'Pembelian unit ' + RD[k].n); d.unit[k] += v / d.nab[k] } });
    d.beli += jml;
  }
})();
