/* Model investasi: securities crowdfunding syariah dan robo advisor reksa dana syariah */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, jt, esc, bar } = H;

  // =====================================================================
  // Securities crowdfunding syariah
  // =====================================================================
  const HIST = 22000000;
  LAB.add({
    id: 'scf', baik: {v:'bersih',curangV:false}, grp: 'Investasi', code: 'SC', name: 'Securities Crowdfunding Syariah', brand: 'Urun Berkah',
    tag: 'PT Kopi Lereng menghimpun dana dari pemodal ritel untuk membuka kedai kedua. Platform melakukan uji tuntas, pemodal membeli efek, dan bagi hasil mengikuti laba nyata.',
    intro: `<p>Securities crowdfunding (SCF) mempertemukan UMKM berbadan hukum yang menerbitkan efek dengan banyak pemodal ritel. Dana pemodal ditampung di rekening penampungan sampai target tercapai, kemudian diserahkan kepada penerbit setelah dipotong biaya platform. Kepemilikan efek dicatat di KSEI, sehingga tidak hanya bergantung pada catatan platform. Bila target tidak tercapai, dana dikembalikan utuh.</p>
      <p>Pada sukuk Mudharabah, pemodal menerima bagi hasil sesuai nisbah dari laba nyata, dan modal tidak dijamin penerbit. Pada saham, pemodal ikut memiliki perusahaan dan menerima dividen bila dibagikan. Platform wajib melakukan uji tuntas, termasuk membandingkan proyeksi dengan kinerja historis.</p>`,
    akad: [['Mudharabah (sukuk)', 'Pemodal sebagai pemilik modal, penerbit sebagai pengelola; laba dibagi sesuai nisbah.'], ['Musyarakah (saham)', 'Pemodal ikut menyertakan modal dan berbagi hasil usaha.'], ['Wakalah bil Ujrah', 'Platform menyelenggarakan penawaran dan menerima ujrah dari penerbit.']],
    reg: ['POJK 57/2020 jo. POJK 16/2022 tentang Layanan Urun Dana', 'Fatwa DSN-MUI 140/2021 tentang Penawaran Efek Syariah melalui Layanan Urun Dana', 'Fatwa DSN-MUI 115/2017 tentang Akad Mudharabah'],
    roles: [
      { id: 'platform', kat: 'platform', label: 'Urun Berkah', tugas: 'Melakukan uji tuntas, memutus kelayakan penawaran, menyerahkan dana, dan mencatat efek di KSEI.' },
      { id: 'penerbit', kat: 'pengaju', katLabel: 'Penerbit', label: 'PT Kopi Lereng', tugas: 'Mengajukan penawaran dengan proyeksi wajar dan dokumen lengkap, lalu membayar bagi hasil dari laba nyata.' },
      { id: 'pemodal', kat: 'pendana', katLabel: 'Pemodal', label: 'Nadia', tugas: 'Mendaftar, memahami batas investasi, memilih efek yang layak, dan menerima bagi hasil.' },
    ],
    acc: [
      ['nadia', 'Rekening Nadia', 'Nadia (pemodal)', 50000000, 'p'],
      ['esc', 'Rekening penampungan dana pemodal', 'Bank kustodian', 0, 'e'],
      ['pen', 'Rekening PT Kopi Lereng', 'Penerbit', 150000000, 'p'],
      ['pk', 'Kas platform', 'Urun Berkah', 300000000, 'c'],
      ['pl', 'Pemodal lain', 'Pihak luar', 0, 'x'],
      ['kripto', 'PT Kripto Cuan Nusantara', 'Pihak luar', 0, 'x'],
      ['beli', 'Pelanggan kedai', 'Pihak luar', 0, 'x'],
      ['biaya', 'Biaya usaha', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional platform', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['bersih', 'lebay', 'dokumen'][Math.floor(r() * 3)], curangV: r() < 0.4, off: null, kyc: null, ord: 0, laba: [], dist: [], pokok: false, ksei: false, alt: null, coba: 0, ujiOk: false }),
    own: { ajukan: 'penerbit', bagi: 'penerbit', dividen: 'penerbit', pokok: 'penerbit', uji: 'platform', serah: 'platform', batal: 'platform', lengkapi: ['pemodal', 'platform'], kyc: 'pemodal', pesan: 'pemodal', alt: 'pemodal' },
    ket: { ajukan: 'Mengajukan penawaran efek', uji: 'Melakukan uji tuntas', kyc: 'Mendaftar sebagai pemodal', pesan: 'Memesan efek', lengkapi: 'Pemodal lain melengkapi target', serah: 'Menyerahkan dana dan mencatat efek di KSEI', bagi: 'Membayar bagi hasil', pokok: 'Mengembalikan modal sukuk', dividen: 'Membagikan dividen' },
    view(role, d, S) {
      const O = d.off;
      if (role === 'penerbit') {
        if (!O || O.st === 'Ditolak') return h('Ajukan Penawaran', 'Kedai kedua di Bogor') + (O ? note('Ditolak: ' + esc(O.alasan), 'bad') : '') + card(`<b>Data usaha</b><p>Laba bersih kedai pertama rata-rata ${rp(HIST)} per bulan selama dua tahun. Laporan keuangan sudah disusun akuntan.</p>`) +
          form('ajukan', radio('jenis', [['sukuk', 'Sukuk Mudharabah 6 bulan', 'Bagi hasil dari laba proyek kedai kedua'], ['saham', 'Saham 20%', 'Pemodal ikut memiliki perusahaan']], 'sukuk') +
            num('target', 'Dana yang dihimpun (Rp)', 500000000, { min: 100000000, step: 50000000 }) + num('nisbah', 'Nisbah pemodal dari laba proyek (%)', 40, { min: 1, max: 90 }) +
            num('proy', 'Proyeksi laba bersih kedai kedua per bulan (Rp)', 25000000, { min: 1000000, step: 1000000, hint: 'Proyeksi akan dibandingkan dengan kinerja kedai pertama.' }) + chk('lk', 'Lampirkan laporan keuangan dua tahun terakhir', true), 'Kirim ke platform');
        const ld = d.laba.filter(l => !l.dibagi);
        return h('Penerbit', O.jenis === 'sukuk' ? 'Sukuk Mudharabah' : 'Saham') + card(kv([['Status', O.st], ['Dana diterima', rp(O.cair || 0)], ['Saldo perusahaan', rp(S.bal.pen)], O.tempo ? ['Jatuh tempo', 'Bulan ' + O.tempo] : null]), 'hl') +
          (O.st === 'Berjalan' && ld.length && O.jenis === 'sukuk' ? h('Laporan Laba') + tbl(['Bulan', 'Laba nyata', 'Bagian pemodal'], ld.map(l => [l.mo, rp(l.v), rp(l.v * O.nisbah / 100)])) + btn('Bayar bagi hasil sesuai laba nyata', 'bagi', 'jujur', 'ok') + btn('Laporkan laba 40% lebih kecil', 'bagi', 'curang') : '') +
          (O.st === 'Berjalan' && O.jenis === 'saham' && ld.length >= 2 ? btn('RUPS: bagikan dividen 30% laba', 'dividen', null, 'ok') : '') +
          (O.st === 'Berjalan' && O.jenis === 'sukuk' && O.tempo && S.mo >= O.tempo && !d.pokok && !ld.length ? btn('Kembalikan modal ' + rp(O.target), 'pokok', null, 'pri') : '') +
          (O.st === 'Berjalan' && !ld.length && !(O.tempo && S.mo >= O.tempo) ? note('Majukan waktu agar kedai kedua menghasilkan laba.', 'info') : '');
      }
      if (role === 'platform') return h('Dasbor Platform', 'Urun Berkah') + card(kv([['Rekening penampungan', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (O && O.st === 'Diajukan' ? h('Uji Tuntas', 'PT Kopi Lereng') + card(kv([['Efek', O.jenis === 'sukuk' ? 'Sukuk Mudharabah' : 'Saham 20%'], ['Target', rp(O.target)], ['Laba historis kedai pertama', rp(HIST) + '/bulan'], ['Proyeksi kedai kedua', rp(O.proy) + '/bulan', O.proy > HIST * 2 ? 'r' : 'g'], ['Laporan keuangan', O.lk ? 'Terlampir' : 'Tidak ada', O.lk ? 'g' : 'r'], ['Usaha', 'Kedai kopi, halal']])) +
          form('uji', chk('c1', 'Akta, NIB, dan izin usaha sudah diperiksa') + chk('c2', 'Kunjungan lapangan ke kedai pertama') + chk('c3', 'Kesesuaian syariah usaha diperiksa DPS platform') + num('fee', 'Biaya platform (% dari dana terhimpun)', 5, { min: 0, max: 15, step: 0.5 }) + sel('k', 'Keputusan', [['ok', 'Layak, tayangkan'], ['no', 'Tolak dan minta perbaikan']], 'ok'), 'Simpan keputusan') : '') +
        (O && O.st === 'Penawaran' ? card(`${kv([['Terhimpun', rp(O.funded) + ' / ' + rp(O.target)]])}${bar(O.funded, O.target)}`) + (O.funded >= O.target ? btn('Serahkan dana dan catat efek di KSEI', 'serah', null, 'ok') : btn('Tawarkan sisa kepada pemodal lain', 'lengkapi') + btn('Masa penawaran habis: kembalikan dana', 'batal')) : '') +
        (!O ? empty('Belum ada pengajuan.') : O.st !== 'Diajukan' && O.st !== 'Penawaran' ? note('Penawaran ' + O.st.toLowerCase() + '.', 'info') : '');
      if (!d.kyc) return h('Daftar Pemodal') + form('kyc', sel('hasil', 'Penghasilan per tahun', [['240', 'Rp240 juta'], ['600', 'Rp600 juta']], '240') + chk('risk', 'Saya memahami bahwa usaha bisa gagal, efek sulit dijual kembali, dan bagi hasil tidak pasti.'), 'Daftar');
      const lim = d.kyc.lim - d.ord - (d.alt ? d.alt.n : 0);
      return h('Halo, Nadia', 'Batas investasi tahun ini ' + rp(d.kyc.lim)) +
        (O && O.st === 'Penawaran' ? card(`<h4>PT Kopi Lereng · ${O.jenis === 'sukuk' ? 'Sukuk Mudharabah 6 bulan' : 'Saham 20%'}</h4>${kv([['Target', rp(O.target)], O.jenis === 'sukuk' ? ['Nisbah pemodal', O.nisbah + '% laba proyek'] : null, ['Laba historis', rp(HIST) + '/bulan'], ['Proyeksi', rp(O.proy) + '/bulan']])}${bar(O.funded, O.target, 'Terhimpun ' + rp(O.funded))}` + form('pesan', num('jml', 'Jumlah (Rp)', Math.max(100000, Math.min(10000000, lim)), { min: 100000, step: 100000, hint: 'Sisa batas ' + rp(lim) }), 'Pesan efek') + btn('Biarkan pemodal lain melengkapi', 'lengkapi', null, 'sm')) : '') +
        (!d.alt ? card('<h4>PT Kripto Cuan Nusantara</h4><p>Ditawarkan lewat grup pesan singkat: saham perusahaan perdagangan aset kripto berjangka, dijanjikan dividen 5% per bulan. Tidak tercatat di platform berizin.</p>' + form('alt', num('jml', 'Jumlah (Rp)', 5000000, { min: 100000, step: 100000 }), 'Beli saham ini', null, 'nav'), 'alt') : card(kv([['PT Kripto Cuan Nusantara', d.alt.st]]), 'alt')) +
        (d.ord ? h('Portofolio') + card(kv([['Efek PT Kopi Lereng', rp(d.ord)], ['Tercatat di KSEI', d.ksei ? 'Ya' : 'Menunggu', d.ksei ? 'g' : 'o'], ['Bagi hasil diterima', rp(d.dist.reduce((a, x) => a + x.n, 0)), 'g'], d.pokok ? ['Modal kembali', rp(d.ord), 'g'] : null])) : '');
    },
    act: {
      ajukan(a, f, X) {
        const d = X.d; if (d.off && d.off.st !== 'Ditolak') return;
        d.off = { jenis: f.jenis, target: f.target, nisbah: f.nisbah, proy: f.proy, lk: !!f.lk, st: 'Diajukan', funded: 0 }; d.coba++;
        const ok = f.lk && f.proy <= HIST * 2; if (!X.bot) X.nilai(ok, ok ? 'Proyeksi wajar dan dokumen lengkap.' : !f.lk ? 'Laporan keuangan tidak dilampirkan.' : 'Proyeksi laba jauh di atas kinerja historis.');
        X.say('<p>Penawaran dikirim ke platform untuk uji tuntas.</p>');
      },
      uji(a, f, X) {
        const O = X.d.off; if (!O || O.st !== 'Diajukan') return;
        const cacat = !O.lk || O.proy > HIST * 2;
        if (f.k === 'no') { O.st = 'Ditolak'; O.alasan = !O.lk ? 'laporan keuangan tidak ada.' : O.proy > HIST * 2 ? 'proyeksi laba tidak wajar dibanding kinerja historis.' : 'tidak memenuhi kebijakan platform.'; X.nilai(cacat, cacat ? 'Penawaran yang cacat ditolak dengan alasan tertulis.' : 'Penawaran yang layak justru ditolak.'); return }
        if (!f.c1 || !f.c2 || !f.c3) X.vio('uji', 'Penawaran ditayangkan tanpa uji tuntas lengkap.');
        X.nilai(!cacat, cacat ? 'Menayangkan penawaran dengan proyeksi tidak wajar atau tanpa laporan keuangan.' : 'Penawaran yang layak ditayangkan.');
        if (!cacat) X.d.ujiOk = true;
        O.fee = f.fee; O.st = 'Penawaran'; O.pub = X.mo; X.say('<p>Penawaran tayang. Dana pemodal hanya mengendap di rekening penampungan selama masa penawaran.</p>');
      },
      kyc(a, f, X) { if (!f.risk) X.fail('Centang pernyataan risiko.'); const inc = +f.hasil * 1e6; X.d.kyc = { inc, lim: Math.round(inc * (inc <= 500e6 ? 0.05 : 0.10)) }; X.say(`<p>Batas investasi di layanan urun dana adalah ${inc <= 500e6 ? '5%' : '10%'} dari penghasilan setahun, yaitu ${rp(X.d.kyc.lim)}.</p>`) },
      pesan(a, f, X) {
        const d = X.d, O = d.off; if (!O || O.st !== 'Penawaran') X.fail('Tidak ada penawaran.');
        const lim = d.kyc.lim - d.ord - (d.alt ? d.alt.n : 0), sisa = O.target - O.funded;
        if (!(f.jml >= 100000)) X.fail('Minimal Rp100.000.'); if (f.jml > lim) X.fail('Melebihi batas investasi Anda (sisa ' + rp(lim) + ').'); if (f.jml > sisa) X.fail('Melebihi sisa kuota ' + rp(sisa) + '.');
        X.pay('nadia', 'esc', f.jml, 'Wakalah', 'Pemesanan efek PT Kopi Lereng'); d.ord += f.jml; O.funded += f.jml;
        if (!X.bot) X.nilai(!(O.proy > HIST * 2 || !O.lk), O.proy > HIST * 2 || !O.lk ? 'Membeli efek yang proyeksinya tidak wajar atau tanpa laporan keuangan.' : 'Membeli efek setelah membandingkan proyeksi dengan kinerja historis.');
        X.say('<p>Uang Nadia di rekening penampungan, belum diserahkan ke penerbit.</p>');
      },
      alt(a, f, X) { const d = X.d; if (d.alt) return; X.pay('nadia', 'kripto', f.jml, '—', 'Membeli saham PT Kripto Cuan Nusantara'); d.alt = { n: f.jml, mo: X.mo, st: 'Dibeli ' + rp(f.jml) }; X.nilai(false, 'Membeli efek di luar platform berizin dengan janji dividen pasti dari usaha spekulatif.') },
      lengkapi(a, f, X) { const O = X.d.off; if (!O || O.st !== 'Penawaran') return; const s = O.target - O.funded; if (s <= 0) return; X.pay('pl', 'esc', s, 'Wakalah', 'Pemodal lain memesan efek'); O.funded = O.target },
      serah(a, f, X) {
        const d = X.d, O = d.off; if (!O || O.st !== 'Penawaran' || O.funded < O.target) return; const fee = Math.round(O.target * O.fee / 100);
        X.pay('esc', 'pk', fee, 'Wakalah bil Ujrah', 'Biaya platform ' + O.fee + '%'); X.pay('esc', 'pen', O.target - fee, O.jenis === 'sukuk' ? 'Mudharabah' : 'Musyarakah', 'Dana hasil penawaran ke penerbit');
        O.st = 'Berjalan'; O.cair = O.target - fee; if (O.jenis === 'sukuk') O.tempo = X.mo + 6; d.ksei = true;
        X.doc('Konfirmasi Kepemilikan Efek (KSEI)', `<h3>Konfirmasi Pencatatan Efek</h3><table><tr><td>Penerbit</td><td>PT Kopi Lereng</td></tr><tr><td>Efek</td><td>${O.jenis === 'sukuk' ? 'Sukuk Mudharabah, jatuh tempo bulan ' + O.tempo : 'Saham 20%'}</td></tr><tr><td>Pemodal</td><td>Nadia</td></tr><tr><td>Nilai</td><td>${rp(d.ord)}</td></tr><tr><td>Nisbah</td><td>${O.nisbah}% laba proyek untuk seluruh pemodal</td></tr></table>`);
        X.say(`<p>Platform memotong ujrah ${rp(fee)} dan menyerahkan ${rp(O.target - fee)} ke penerbit. Efek tercatat di KSEI.</p>`);
      },
      batal(a, f, X) { const d = X.d; if (!d.off || d.off.st !== 'Penawaran') return; if (d.ord) X.pay('esc', 'nadia', d.ord, 'Wakalah', 'Pengembalian dana Nadia'); X.pay('esc', 'pl', X.bal('esc'), 'Wakalah', 'Pengembalian dana pemodal lain'); d.off.st = 'Batal'; d.ord = 0 },
      bagi(a, f, X) {
        const d = X.d, O = d.off, ld = d.laba.filter(l => !l.dibagi); if (!ld.length) return;
        const laba = Math.round(ld.reduce((s, l) => s + l.v, 0) * (a === 'curang' ? 0.6 : 1));
        if (a === 'curang') X.vio('laba', 'Penerbit melaporkan laba lebih kecil dari kenyataan. Dalam Mudharabah, pengelola memegang amanah pemodal.'); else X.nilai(true, 'Bagi hasil dihitung dari laba nyata.');
        const tot = Math.round(laba * O.nisbah / 100), n = Math.round(tot * d.ord / O.target);
        X.pay('pen', 'esc', tot, 'Mudharabah', 'Bagi hasil ' + O.nisbah + '% laba proyek'); if (n) X.pay('esc', 'nadia', n, 'Mudharabah', 'Bagian Nadia'); X.pay('esc', 'pl', tot - n, 'Mudharabah', 'Bagian pemodal lain');
        ld.forEach(l => l.dibagi = true); d.dist.push({ mo: X.mo, n, curang: a === 'curang' });
        X.say(`<p>Laba ${rp(laba)} dikali nisbah ${O.nisbah}% menghasilkan ${rp(tot)} untuk seluruh pemodal. Nadia menerima ${rp(n)}.</p>`);
      },
      dividen(a, f, X) {
        const d = X.d, O = d.off, ld = d.laba.filter(l => !l.dibagi), laba = ld.reduce((s, l) => s + l.v, 0); if (laba <= 0) X.fail('Belum ada laba.');
        const tot = Math.round(laba * 0.3 * 0.2), n = Math.round(tot * d.ord / O.target);
        X.pay('pen', 'esc', tot, 'Musyarakah', 'Dividen untuk pemegang 20% saham'); if (n) X.pay('esc', 'nadia', n, 'Musyarakah', 'Dividen Nadia'); X.pay('esc', 'pl', tot - n, 'Musyarakah', 'Dividen pemodal lain');
        ld.forEach(l => l.dibagi = true); d.dist.push({ mo: X.mo, n }); X.nilai(true, 'Dividen dibagikan dari laba melalui RUPS.');
      },
      pokok(a, f, X) { const d = X.d, O = d.off; if (d.pokok) return; X.pay('pen', 'esc', O.target, 'Mudharabah', 'Pengembalian modal sukuk'); if (d.ord) X.pay('esc', 'nadia', d.ord, 'Mudharabah', 'Modal Nadia kembali'); X.pay('esc', 'pl', O.target - d.ord, 'Mudharabah', 'Modal pemodal lain kembali'); d.pokok = true; O.st = 'Selesai'; X.nilai(true, 'Modal dikembalikan saat jatuh tempo.'); X.say('<p>Usaha berjalan baik sehingga modal dikembalikan. Bila usaha rugi bukan karena kelalaian, pemodal ikut menanggung kerugian.</p>') },
    },
    bot: {
      penerbit(d, S) {
        const O = d.off;
        if (!O) return ['ajukan', null, { jenis: 'sukuk', target: 500000000, nisbah: 40, proy: d.v === 'lebay' ? 150000000 : 25000000, lk: d.v !== 'dokumen' }, d.v === 'lebay' ? 'Mengajukan sukuk dengan proyeksi laba Rp150 juta per bulan' : d.v === 'dokumen' ? 'Mengajukan sukuk tanpa laporan keuangan' : 'Mengajukan sukuk dengan proyeksi Rp25 juta per bulan'];
        if (O.st === 'Ditolak' && d.coba < 3) return ['ajukan', null, { jenis: 'sukuk', target: 500000000, nisbah: 40, proy: 25000000, lk: true }, 'Mengajukan ulang dengan proyeksi wajar dan dokumen lengkap'];
        if (O.st !== 'Berjalan') return null;
        if (d.laba.some(l => !l.dibagi)) return O.jenis === 'sukuk' ? ['bagi', d.curangV && !d.dist.length ? 'curang' : 'jujur', {}, d.curangV && !d.dist.length ? 'Melaporkan laba lebih kecil dari kenyataan' : 'Membayar bagi hasil sesuai laba nyata'] : (d.laba.filter(l => !l.dibagi).length >= 2 ? ['dividen', null, {}] : null);
        if (O.jenis === 'sukuk' && O.tempo && S.mo >= O.tempo && !d.pokok) return ['pokok', null, {}, 'Mengembalikan modal sukuk'];
        return null;
      },
      platform(d, S) {
        const O = d.off;
        if (O && O.st === 'Diajukan') { const cacat = !O.lk || O.proy > HIST * 2; return ['uji', null, { c1: true, c2: true, c3: true, fee: 5, k: cacat ? 'no' : 'ok' }, cacat ? 'Menolak penawaran karena ' + (!O.lk ? 'tanpa laporan keuangan' : 'proyeksi tidak wajar') : 'Menayangkan penawaran setelah uji tuntas']; }
        if (O && O.st === 'Penawaran' && O.funded >= O.target) return ['serah', null, {}];
        if (O && O.st === 'Penawaran' && (d.ord || S.mo > O.pub)) return ['lengkapi', null, {}, 'Menawarkan sisa kepada pemodal lain'];
        return null;
      },
      pemodal(d) {
        if (!d.kyc) return ['kyc', null, { hasil: '240', risk: true }];
        const O = d.off; if (O && O.st === 'Penawaran' && !d.ord) return ['pesan', null, { jml: 10000000 }, 'Memesan efek Rp10 juta'];
        return null;
      },
    },
    tick(X) {
      const d = X.d, O = d.off;
      if (O && O.st === 'Berjalan' && !d.pokok && (!O.tempo || X.mo <= O.tempo)) { const v = Math.round(25000000 * (0.6 + X.rnd() * 0.7)); X.pay('beli', 'pen', v + 80000000, 'Jual beli', 'Penjualan kedai kedua'); X.pay('pen', 'biaya', 80000000, '—', 'Bahan, gaji, sewa'); d.laba.push({ mo: X.mo - 1, v }); X.say(`<p>Bulan ${X.mo}. Laba bersih kedai kedua ${rp(v)}.</p>`) }
      else X.say(`<p>Bulan ${X.mo}.</p>`);
      if (d.alt && !d.alt.end && X.mo >= d.alt.mo + 2) { d.alt.end = true; d.alt.st = 'Perusahaan menghilang, dana tidak kembali'; X.toast('PT Kripto Cuan Nusantara tidak dapat dihubungi. Dana pembeli tidak kembali.', 'err') }
      X.pay('pk', 'ops', 10000000, '—', 'Operasional platform');
    },
    missions: [
      ['Ajukan penawaran dengan **proyeksi wajar dan dokumen lengkap**', d => d.off && d.off.lk && d.off.proy <= HIST * 2, 'penerbit'],
      ['Bayar bagi hasil dari **laba nyata**', d => d.dist.some(x => !x.curang), 'penerbit'],
      ['Kembalikan **modal sukuk** saat jatuh tempo, atau bagikan dividen', d => d.pokok || (d.off && d.off.jenis === 'saham' && d.dist.length > 0), 'penerbit'],
      ['Lakukan **uji tuntas** dan putus kelayakan dengan benar', (d, S) => (S.sc.platform || { g: 0 }).g > 0, 'platform'],
      ['Serahkan dana dan **catat efek di KSEI**', d => d.ksei, 'platform'],
      ['Daftar dan kenali **batas investasi**', d => !!d.kyc, 'pemodal'],
      ['Pesan efek: dana masuk **rekening penampungan**', d => d.ord > 0, 'pemodal'],
      ['Terima **bagi hasil atau dividen**', d => d.dist.some(x => x.n > 0), 'pemodal'],
    ],
  });

  // =====================================================================
  // Robo advisor reksa dana syariah
  // =====================================================================
  const RD = { pu: { n: 'RD Pasar Uang Syariah', mu: 0.0038, sd: 0.0005, fee: 0.008 }, pt: { n: 'RD Pendapatan Tetap Syariah', mu: 0.005, sd: 0.006, fee: 0.012 }, sh: { n: 'RD Saham Syariah', mu: 0.008, sd: 0.045, fee: 0.02 } };
  const ALOK = { konservatif: { pu: 70, pt: 30, sh: 0 }, moderat: { pu: 20, pt: 50, sh: 30 }, agresif: { pu: 10, pt: 20, sh: 70 } };
  LAB.add({
    id: 'robo', baik: {v:'bersih'}, grp: 'Investasi', code: 'RA', name: 'Robo Advisor Reksa Dana Syariah', brand: 'Rencana Berkah',
    tag: 'Manajer investasi mendaftarkan reksa dana syariah, robo advisor menyeleksi dan merekomendasikan portofolio, investor membeli unit, lalu nilai aktiva bersih naik turun.',
    intro: `<p>Robo advisor adalah agen penjual reksa dana (APERD) digital yang memberi rekomendasi portofolio berdasarkan profil risiko. Uang investor tidak dipegang robo, melainkan masuk ke bank kustodian reksa dana dan ditukar menjadi unit penyertaan seharga NAB per unit hari itu. Manajer investasi (MI) mengelola dana dan menerima imbalan tahunan yang sebagian dibagi kepada APERD.</p>
      <p>Robo wajib menyeleksi produk yang dijual. Merujuk pada Fatwa DSN-MUI 20/2001, pendapatan yang tidak halal dalam reksa dana syariah dibersihkan dan disalurkan untuk kemaslahatan, tidak menjadi pendapatan MI.</p>`,
    akad: [['Wakalah (investor–MI)', 'Investor mewakilkan pengelolaan dana kepada MI dengan imbalan yang diungkap di prospektus.'], ['Mudharabah atau Ijarah (MI–emiten)', 'Dana ditempatkan pada efek syariah.'], ['Ujrah APERD', 'Robo menerima imbalan penjualan dari MI.']],
    reg: ['Fatwa DSN-MUI 20/2001 tentang Reksa Dana Syariah', 'POJK 33/2019 tentang Penerbitan Reksa Dana Syariah', 'POJK 39/2014 tentang Agen Penjual Efek Reksa Dana'],
    roles: [
      { id: 'robo', kat: 'platform', label: 'Rencana Berkah', tugas: 'Menyeleksi produk yang didaftarkan MI, merekomendasikan portofolio sesuai profil risiko, dan menyeimbangkan ulang.' },
      { id: 'mi', kat: 'pengaju', katLabel: 'Manajer Investasi', label: 'Amanah Asset Management', tugas: 'Mendaftarkan reksa dana dengan materi pemasaran yang jujur dan membersihkan pendapatan nonhalal.' },
      { id: 'investor', kat: 'pendana', katLabel: 'Investor', label: 'Fikri', tugas: 'Mengisi profil risiko, membeli portofolio, dan menghindari tawaran investasi bodong.' },
    ],
    acc: [
      ['fikri', 'Rekening Fikri', 'Fikri (investor)', 20000000, 'p'],
      ['pu', 'Unit Fikri di RD Pasar Uang Syariah', 'Bank kustodian', 0, 'f'],
      ['pt', 'Unit Fikri di RD Pendapatan Tetap Syariah', 'Bank kustodian', 0, 'f'],
      ['sh', 'Unit Fikri di RD Saham Syariah', 'Bank kustodian', 0, 'f'],
      ['mi', 'Kas manajer investasi', 'Amanah Asset Management', 0, 'c'],
      ['aperd', 'Kas robo (APERD)', 'Rencana Berkah', 0, 'c'],
      ['sos', 'Dana kemaslahatan (purifikasi)', 'Dana sosial', 0, 's'],
      ['pasar', 'Pasar efek syariah', 'Pihak luar', 0, 'x'],
      ['robot', 'Robot trading Auto Cuan', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Fikri', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['bersih', 'iklan', 'fee'][Math.floor(r() * 3)], prod: null, prof: null, nab: { pu: 1000, pt: 1500, sh: 1200 }, unit: { pu: 0, pt: 0, sh: 0 }, hist: [], purif: 0, nonhalal: 0, rebal: false, jual: 0, beli: 0, alt: null, coba: 0 }),
    own: { daftar: 'mi', purifikasi: 'mi', kurasi: 'robo', rebal: 'robo', profil: 'investor', beli: 'investor', jual: 'investor', alt: 'investor' },
    ket: { daftar: 'Mendaftarkan reksa dana', kurasi: 'Menyeleksi produk', profil: 'Mengisi profil risiko', beli: 'Membeli unit', jual: 'Menjual unit', purifikasi: 'Membersihkan pendapatan nonhalal', rebal: 'Menyeimbangkan ulang portofolio' },
    view(role, d, S) {
      const P = d.prod, ok = k => P && P.st === 'Diterima' && (k !== 'sh' || P.shOk);
      const val = k => Math.round(d.unit[k] * d.nab[k]), tot = val('pu') + val('pt') + val('sh');
      if (role === 'mi') return h('Amanah Asset Management', 'Manajer investasi') + card(kv([['Kas MI', rp(S.bal.mi)], ['Pendapatan nonhalal belum dibersihkan', rp(d.nonhalal), d.nonhalal ? 'o' : '']]), 'hl') +
        (!P || P.st === 'Dikembalikan' ? (P ? note('Robo mengembalikan RD Saham Syariah: ' + esc(P.alasan), 'bad') : '') + form('daftar', note('RD Pasar Uang Syariah (imbalan 0,8%) dan RD Pendapatan Tetap Syariah (imbalan 1,2%) sudah lengkap. Lengkapi data RD Saham Syariah.', 'info') +
          num('fee', 'Imbalan MI RD Saham Syariah (% per tahun)', 2, { min: 0.5, max: 6, step: 0.1 }) + radio('iklan', [['jujur', '"Kinerja masa lalu tidak menjamin kinerja masa depan."', 'Disertai grafik lima tahun'], ['pasti', '"Imbal hasil pasti 12% per tahun."', 'Lebih menarik bagi investor pemula']], 'jujur'), 'Daftarkan ke robo') : note('Status pendaftaran: ' + P.st, 'info')) +
        (d.nonhalal ? h('Purifikasi') + card(`<p>Sebagian dividen emiten berasal dari pendapatan bunga sebesar ${rp(d.nonhalal)}.</p>`) + btn('Salurkan ke dana kemaslahatan', 'purifikasi', 'sos', 'ok') + btn('Catat sebagai pendapatan MI', 'purifikasi', 'mi') : '');
      if (role === 'robo') return h('Mesin Robo', 'Rencana Berkah') + card(kv([['Kas robo', rp(S.bal.aperd)], ['Profil Fikri', d.prof || '-']]), 'hl') +
        (P && P.st === 'Diajukan' ? h('Seleksi Produk') + card(kv([['RD Pasar Uang Syariah', 'Lengkap, imbalan 0,8%', 'g'], ['RD Pendapatan Tetap Syariah', 'Lengkap, imbalan 1,2%', 'g'], ['RD Saham Syariah: imbalan', P.fee + '% per tahun', P.fee > 3 ? 'r' : 'g'], ['RD Saham Syariah: materi iklan', P.iklan === 'pasti' ? '"Imbal hasil pasti 12%"' : 'Kinerja tidak dijamin', P.iklan === 'pasti' ? 'r' : 'g']]) + '<small class="dim">Kebijakan robo: imbalan MI reksa dana saham paling tinggi 3% per tahun, tanpa janji imbal hasil.</small>') + btn('Terima ketiga produk', 'kurasi', 'semua', 'ok') + btn('Terima dua, kembalikan RD Saham Syariah', 'kurasi', 'dua') : '') +
        (d.prof && tot ? h('Penyeimbangan Ulang') + card(`<p>Alokasi saat ini: ${Object.keys(RD).map(k => k.toUpperCase() + ' ' + pct(val(k) / tot * 100, 0)).join(' · ')}. Target ${d.prof}.</p>`) + btn('Rebalance ke alokasi target', 'rebal', null, 'ok') : '') + (!P ? empty('Belum ada produk didaftarkan.') : '');
      if (!d.prof) return h('Profil Risiko') + form('profil', sel('q1', 'Kapan dana ini dipakai?', [['1', 'Kurang dari 1 tahun'], ['2', '1 sampai 3 tahun'], ['3', 'Lebih dari 5 tahun']], '2') + sel('q2', 'Bila nilai turun 15% dalam sebulan, Anda akan', [['1', 'Menjual semuanya'], ['2', 'Menunggu'], ['3', 'Menambah']], '2') + sel('q3', 'Pengalaman investasi', [['1', 'Belum pernah'], ['2', 'Pernah reksa dana'], ['3', 'Aktif di saham']], '1'), 'Lihat rekomendasi');
      const A = alok(d);
      return h('Portofolio Fikri', 'Profil ' + d.prof) + card(kv([['Nilai portofolio', rp(tot)], ['Modal bersih', rp(d.beli - d.jual)], ['Untung/rugi', rp(tot - (d.beli - d.jual)), tot >= d.beli - d.jual ? 'g' : 'r']]), 'hl') +
        (P && P.st === 'Diterima' ? tbl(['Produk', 'Target', 'Nilai'], Object.keys(RD).filter(ok).map(k => [RD[k].n.replace('RD ', ''), A[k] + '%', rp(val(k))])) + form('beli', num('jml', 'Investasi (Rp)', 5000000, { min: 100000, step: 100000 }), 'Beli sesuai rekomendasi') : note('Robo belum menayangkan produk.', 'info')) +
        (tot > 0 ? form('jual', num('jml', 'Jual (Rp)', Math.min(1000000, tot), { min: 1, step: 1 }), 'Jual unit', null, 'nav') : '') +
        (!d.alt ? card('<h4>Robot Trading Auto Cuan</h4><p>Teman kantor menawarkan robot trading forex dengan keuntungan 1% per hari, dikelola akun luar negeri. Tidak terdaftar di OJK maupun Bappebti.</p>' + form('alt', num('jml', 'Jumlah (Rp)', 3000000, { min: 100000, step: 100000 }), 'Ikut robot trading', null, 'nav'), 'alt') : card(kv([['Robot Auto Cuan', d.alt.st]]), 'alt'));
    },
    act: {
      daftar(a, f, X) { const d = X.d; d.prod = { st: 'Diajukan', fee: f.fee, iklan: f.iklan }; d.coba++; if (!X.bot) X.nilai(f.fee <= 3 && f.iklan === 'jujur', f.fee <= 3 && f.iklan === 'jujur' ? 'Produk didaftarkan dengan imbalan wajar dan iklan jujur.' : f.iklan === 'pasti' ? 'Materi iklan menjanjikan imbal hasil pasti.' : 'Imbalan MI terlalu tinggi.'); X.say('<p>Produk didaftarkan ke robo untuk diseleksi.</p>') },
      kurasi(a, f, X) {
        const P = X.d.prod; if (!P || P.st !== 'Diajukan') return; const cacat = P.fee > 3 || P.iklan === 'pasti';
        if (a === 'semua') { if (cacat) X.vio('kurasi', 'Robo menayangkan reksa dana dengan ' + (P.iklan === 'pasti' ? 'janji imbal hasil pasti.' : 'imbalan MI di atas kebijakan.')); else X.nilai(true, 'Ketiga produk memenuhi kebijakan dan ditayangkan.'); P.st = 'Diterima'; P.shOk = true }
        else { if (cacat) { X.nilai(true, 'RD Saham Syariah dikembalikan karena tidak memenuhi kebijakan.'); P.st = 'Dikembalikan'; P.alasan = P.iklan === 'pasti' ? 'materi iklan menjanjikan imbal hasil pasti.' : 'imbalan MI di atas 3%.' } else { X.nilai(false, 'Produk yang memenuhi kebijakan justru dikembalikan.'); P.st = 'Diterima'; P.shOk = false } }
      },
      profil(a, f, X) { const s = +f.q1 + +f.q2 + +f.q3; X.d.prof = s <= 4 ? 'konservatif' : s <= 7 ? 'moderat' : 'agresif'; const A = ALOK[X.d.prof]; X.say(`<p>Profil ${X.d.prof}: pasar uang ${A.pu}%, pendapatan tetap ${A.pt}%, saham ${A.sh}%.</p>`) },
      beli(a, f, X) { if (!X.d.prod || X.d.prod.st !== 'Diterima') X.fail('Belum ada produk yang tayang.'); if (!(f.jml >= 100000)) X.fail('Minimal Rp100.000.'); beliRD(X, f.jml); X.say('<p>Uang Fikri masuk ke bank kustodian dan ditukar menjadi unit seharga NAB hari ini.</p>') },
      jual(a, f, X) {
        const d = X.d, tot = Object.keys(RD).reduce((s, k) => s + d.unit[k] * d.nab[k], 0); if (!(f.jml > 0) || f.jml > tot + 1) X.fail('Maksimal ' + rp(tot) + '.');
        Object.keys(RD).forEach(k => { const v = d.unit[k] * d.nab[k], part = Math.min(Math.round(f.jml * v / tot), X.bal(k)); if (part > 0) { X.pay(k, 'fikri', part, 'Wakalah', 'Penjualan kembali unit ' + RD[k].n); d.unit[k] = X.bal(k) / d.nab[k] } });
        d.jual += f.jml; X.say('<p>Unit dijual kembali seharga NAB hari ini dan dana ditransfer ke rekening Fikri.</p>');
      },
      alt(a, f, X) { const d = X.d; if (d.alt) return; X.pay('fikri', 'robot', f.jml, '—', 'Setoran robot trading'); d.alt = { n: f.jml, mo: X.mo, st: 'Disetor ' + rp(f.jml) }; X.nilai(false, 'Menyetor dana ke robot trading tanpa izin dengan janji keuntungan harian.') },
      rebal(a, f, X) {
        const d = X.d, A = alok(d), tot = Object.keys(RD).reduce((s, k) => s + d.unit[k] * d.nab[k], 0); if (!tot) return;
        const diff = {}; Object.keys(RD).forEach(k => diff[k] = Math.round(tot * A[k] / 100 - d.unit[k] * d.nab[k]));
        Object.keys(RD).filter(k => diff[k] < 0).forEach(k => { const v = Math.min(-diff[k], X.bal(k)); X.pay(k, 'fikri', v, 'Wakalah', 'Rebalance: jual ' + RD[k].n); d.unit[k] = X.bal(k) / d.nab[k] });
        Object.keys(RD).filter(k => diff[k] > 0).forEach(k => { const v = Math.min(diff[k], X.bal('fikri')); X.pay('fikri', k, v, 'Wakalah', 'Rebalance: beli ' + RD[k].n); d.unit[k] = X.bal(k) / d.nab[k] });
        d.rebal = true; X.nilai(true, 'Portofolio dikembalikan ke alokasi sesuai profil risiko.');
      },
      purifikasi(a, f, X) { const d = X.d, n = d.nonhalal; if (!n) return; if (a === 'mi') { X.vio('purif', 'Pendapatan nonhalal dicatat sebagai pendapatan MI, padahal wajib disalurkan untuk kemaslahatan.'); X.pay('sh', 'mi', Math.min(n, X.bal('sh')), '—', 'Pendapatan nonhalal ke MI') } else { X.pay('sh', 'sos', Math.min(n, X.bal('sh')), 'Purifikasi', 'Pendapatan nonhalal ke dana kemaslahatan'); d.purif += n; X.nilai(true, 'Pendapatan nonhalal disalurkan ke dana kemaslahatan.') } d.unit.sh = X.bal('sh') / d.nab.sh; d.nonhalal = 0 },
    },
    bot: {
      mi(d) {
        if (!d.prod) return ['daftar', null, { fee: d.v === 'fee' ? 4 : 2, iklan: d.v === 'iklan' ? 'pasti' : 'jujur' }, d.v === 'fee' ? 'Mendaftarkan RD Saham dengan imbalan 4% per tahun' : d.v === 'iklan' ? 'Mendaftarkan RD Saham dengan iklan imbal hasil pasti 12%' : 'Mendaftarkan tiga reksa dana'];
        if (d.prod.st === 'Dikembalikan' && d.coba < 3) return ['daftar', null, { fee: 2, iklan: 'jujur' }, 'Memperbaiki RD Saham Syariah dan mendaftarkan ulang'];
        if (d.nonhalal) return ['purifikasi', 'sos', {}, 'Menyalurkan pendapatan nonhalal ke dana kemaslahatan'];
        return null;
      },
      robo(d, S) {
        const P = d.prod; if (P && P.st === 'Diajukan') { const cacat = P.fee > 3 || P.iklan === 'pasti'; return ['kurasi', cacat ? 'dua' : 'semua', {}, cacat ? 'Mengembalikan RD Saham Syariah ke MI' : 'Menayangkan ketiga produk'] }
        if (d.hist.length >= 3 && !d.rebal && d.beli) return ['rebal', null, {}, 'Menyeimbangkan ulang portofolio'];
        return null;
      },
      investor(d, S) {
        if (!d.prof) return ['profil', null, { q1: '2', q2: '2', q3: '1' }];
        if (d.prod && d.prod.st === 'Diterima' && !d.beli) return ['beli', null, { jml: 5000000 }, 'Membeli portofolio Rp5 juta'];
        if (d.rebal && !d.jual) return ['jual', null, { jml: 1000000 }, 'Menjual unit Rp1 juta'];
        return null;
      },
    },
    tick(X) {
      const d = X.d; X.pay('kerja', 'fikri', 9000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      Object.keys(RD).forEach(k => {
        const R = RD[k], z = (X.rnd() + X.rnd() + X.rnd() - 1.5) * 2, before = X.bal(k);
        d.nab[k] = Math.round(d.nab[k] * (1 + R.mu + R.sd * z) * 100) / 100;
        const g = Math.round(d.unit[k] * d.nab[k]) - before;
        if (g > 0) X.pay('pasar', k, g, 'Mudharabah/Ijarah', 'Kenaikan nilai ' + R.n); else if (g < 0) X.pay(k, 'pasar', Math.min(-g, X.bal(k)), 'Mudharabah/Ijarah', 'Penurunan nilai ' + R.n);
        const fee = Math.round(X.bal(k) * (k === 'sh' && d.prod ? d.prod.fee / 100 : R.fee) / 12);
        if (fee > 0) { X.pay(k, 'mi', fee, 'Wakalah bil Ujrah', 'Imbalan MI ' + R.n); X.pay('mi', 'aperd', Math.round(fee * 0.4), 'Ujrah APERD', 'Imbalan penjualan') }
        if (k === 'sh' && X.bal('sh') > 0) { const div = Math.round(X.bal('sh') * 0.002), nh = Math.round(div * 0.05); X.pay('pasar', 'sh', div, 'Musyarakah', 'Dividen emiten'); d.nonhalal += nh }
        d.unit[k] = d.nab[k] ? X.bal(k) / d.nab[k] : 0;
      });
      d.hist.push({ mo: X.mo });
      if (d.alt && !d.alt.end && X.mo >= d.alt.mo + 2) { d.alt.end = true; d.alt.st = 'Akun dibekukan, dana tidak bisa ditarik'; X.toast('Robot trading Auto Cuan berhenti beroperasi. Dana anggota tidak bisa ditarik.', 'err') }
      X.say(`<p>Bulan ${X.mo}. NAB per unit: pasar uang ${rp(d.nab.pu)}, pendapatan tetap ${rp(d.nab.pt)}, saham ${rp(d.nab.sh)}. Imbalan MI dipotong dari dana kelolaan.${d.nonhalal ? ' Ada pendapatan nonhalal yang perlu dibersihkan MI.' : ''}</p>`);
    },
    missions: [
      ['Daftarkan produk dengan **imbalan wajar dan iklan jujur**', d => d.prod && d.prod.st === 'Diterima' && d.prod.fee <= 3 && d.prod.iklan === 'jujur', 'mi'],
      ['Salurkan pendapatan nonhalal ke **dana kemaslahatan**', d => d.purif > 0, 'mi'],
      ['**Seleksi produk** sesuai kebijakan', (d, S) => (S.sc.robo || { g: 0 }).g > 0, 'robo'],
      ['**Rebalance** portofolio investor', d => d.rebal, 'robo'],
      ['Isi **profil risiko**', d => !!d.prof, 'investor'],
      ['Beli portofolio: uang ke **bank kustodian**', d => d.beli > 0, 'investor'],
      ['Jual sebagian unit (**redemption**)', d => d.jual > 0, 'investor'],
    ],
  });
  function alok(d) { const A = Object.assign({}, ALOK[d.prof] || ALOK.moderat); if (!(d.prod && d.prod.shOk)) { const s = A.sh; A.sh = 0; A.pt += s } return A }
  function beliRD(X, jml) {
    const d = X.d; if (!d.prof) X.fail('Isi profil risiko dulu.'); if (X.bal('fikri') < jml) X.fail('Saldo tidak cukup.');
    const A = alok(d); Object.keys(RD).forEach(k => { const v = Math.round(jml * A[k] / 100); if (v > 0) { X.pay('fikri', k, v, 'Wakalah', 'Pembelian unit ' + RD[k].n); d.unit[k] += v / d.nab[k] } });
    d.beli += jml;
  }
})();
