/* Model pembiayaan: P2P financing syariah dan musyarakah mutanaqishah (MMQ) */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // 5. P2P financing syariah (LPBBTI syariah)
  // =====================================================================
  LAB.add({
    id: 'p2p', grp: 'Pembiayaan', icon: '🏪', name: 'P2P Financing Syariah', brand: 'Rizqi Bersama',
    tag: 'Bu Ratna butuh stok warung **Rp50 juta**. Ajukan, nilai, danai sebagai lender, beli barang lewat platform, bayar cicilan, lalu lihat bagi-bagi margin ke lender dan **ujrah** platform.',
    intro: `<p>Platform P2P syariah (resminya LPBBTI syariah) mempertemukan <b>lender</b> yang punya dana dengan <b>penerima dana</b> yang butuh pembiayaan. Dana lender tidak pernah masuk kas platform: dana disimpan di <b>rekening penampungan (escrow)</b> di bank dan dicatat per lender lewat virtual account. Platform bertindak sebagai <b>wakil lender</b>: membeli barang untuk penerima, menagih cicilan, dan menerima ujrah.</p>
      <p>Untuk kebutuhan stok, akadnya <b>murabahah</b>: barang dibeli atas nama lender lalu dijual ke penerima dengan margin yang disepakati di muka dan tidak berubah.</p>`,
    akad: [['Wakalah bil ujrah (lender–platform)', 'Lender mewakilkan penyaluran dan penagihan dana kepada platform dengan ujrah 10% dari margin.'], ["Murabahah (lender–penerima)", 'Barang dijual ke penerima dengan harga beli + margin yang diketahui di muka, dicicil.'], ["Ta'zir", 'Sanksi bagi penerima yang mampu tetapi menunda; dananya untuk dana sosial (Fatwa 17/2000).'], ['Ijarah (penerima–platform)', 'Biaya layanan 1% atas jasa platform kepada penerima.']],
    reg: ['POJK 40/2024 LPBBTI', 'Fatwa DSN-MUI 117/2018 Layanan Pembiayaan Berbasis TI', 'Fatwa 04/2000 Murabahah', 'Fatwa 17/2000 Sanksi Menunda Pembayaran', 'Fatwa 48/2005 Penjadwalan Kembali Murabahah', 'UU 27/2022 PDP'],
    roles: [['penerima', 'Penerima (Bu Ratna)', '🏪'], ['lender', 'Lender (Pak Hasan)', '💼'], ['platform', 'Platform', '💻']],
    acc: [
      ['ratna', 'Rekening Bu Ratna', 'Bu Ratna (penerima)', 5000000, 'p'],
      ['hasan', 'Rekening Pak Hasan', 'Pak Hasan (lender)', 100000000, 'p'],
      ['esc', 'Rekening penampungan dana lender (escrow)', 'Bank syariah kustodian', 0, 'e'],
      ['pk', 'Kas platform', 'Platform Rizqi Bersama', 200000000, 'c'],
      ['sup', 'Toko Grosir Sinar (pemasok)', 'Pemasok', 0, 'p'],
      ['sos', "Dana sosial (ta'zir)", 'Dana sosial', 0, 's'],
      ['ll', 'Lender lain', 'Pihak luar', 0, 'x'],
      ['beli', 'Pembeli di warung Bu Ratna', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional platform', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, app: null, saldoH: 0, cic: [], telat: null, tazir: 0, restruk: false, tarik: 0 }),
    view(role, d, S) {
      const A = d.app;
      if (role === 'penerima') {
        if (!A) return h('Ajukan pembiayaan', 'Untuk usaha, tanpa riba') + form('ajukan',
          sel('butuh', 'Kebutuhan', [['stok', 'Stok sembako menjelang Ramadhan'], ['gaji', 'Membayar gaji karyawan'], ['hp', 'Membeli ponsel pribadi']], 'stok') +
          num('nilai', 'Nilai barang yang dibutuhkan (Rp)', 50000000, { min: 5000000, max: 2000000000, step: 1000000 }) + sel('tenor', 'Tenor', [['4', '4 bulan'], ['6', '6 bulan']], '4') +
          chk('izin', 'Saya mengizinkan platform membaca mutasi rekening dan transaksi QRIS usaha saya untuk penilaian kelayakan.') +
          chk('kontak', 'Saya mengizinkan akses ke daftar kontak ponsel.', false), 'Ajukan') + note('Platform syariah hanya boleh mengakses kamera, mikrofon, dan lokasi ponsel. Akses kontak tidak diperlukan.', 'info');
        if (A.st === 'Dinilai' || A.st === 'Didanai') return h('Pengajuan Anda', A.st) + card(kv([['Kebutuhan', A.lbl], ['Nilai', rp(A.nilai)], ['Status', A.st === 'Dinilai' ? 'Sedang dinilai platform' : 'Sedang dicarikan lender'], A.funded ? ['Terdanai', rp(A.funded) + ' / ' + rp(A.nilai)] : null]), 'hl') + (A.funded ? bar(A.funded, A.nilai) : '');
        const due = d.cic.find(c => !c.paid), lunas = !due;
        return h('Pembiayaan murabahah', A.no) + card(kv([['Harga beli barang', rp(A.nilai)], ['Margin (tetap)', rp(A.margin)], ['Harga jual ke Anda', rp(A.nilai + A.margin)], ['Sisa kewajiban', rp(d.cic.filter(c => !c.paid).reduce((a, c) => a + c.amt, 0)), lunas ? 'g' : 'o']]), 'hl') +
          tbl(['Ke', 'Jatuh tempo', 'Cicilan', 'Status'], d.cic.map(c => [c.n, 'Bulan ' + c.due, rp(c.amt), c.paid ? '✔ Lunas' : c.due < S.mo ? '⚠ Terlambat' : 'Belum'])) +
          (lunas ? note('Alhamdulillah, pembiayaan lunas.', 'ok') : (due.due <= S.mo ? btn('Bayar cicilan ke-' + due.n + ' (' + rp(due.amt) + ')', 'bayar', null, 'pri') + (d.telat ? '' : btn('Tunda bayar bulan ini (sebenarnya mampu)', 'tunda', null, 'dng')) + (!d.restruk ? btn('Ajukan penjadwalan ulang (usaha sepi)', 'mintaRestruk') : '') : note('Cicilan berikutnya jatuh tempo bulan ' + due.due + '. Tekan ⏩ Bulan berikutnya.', 'info'))) +
          `<p class="dim" style="font-size:12px">Saldo Anda ${rp(S.bal.ratna)}. Omzet bersih warung masuk setiap bulan.</p>`;
      }
      if (role === 'lender') {
        const sisa = A && A.st === 'Didanai' ? A.nilai - A.funded : 0;
        return h('Akun lender', 'Pak Hasan') + card(kv([['Saldo di virtual account (escrow)', rp(d.saldoH)], ['Dana tersalur', rp(A && A.shareH ? outstandingH(d) : 0)], ['Imbal hasil diterima', rp(d.hasilH || 0), 'g']]), 'hl') +
          form('topup', num('jml', 'Isi virtual account (Rp)', 30000000, { min: 100000, step: 100000 }), 'Isi saldo VA', null, 'nav') +
          h('Peluang pendanaan') + (A && A.st === 'Didanai' ? card(`<h4>${A.lbl}</h4>${kv([['Penerima', 'Bu Ratna, warung sembako, Bogor'], ['Akad', 'Murabahah'], ['Nilai', rp(A.nilai)], ['Tenor', A.tenor + ' bulan'], ['Margin untuk lender (setelah ujrah 10%)', pct(A.mPct * 0.9, 2) + ' dari pokok'], ['Skor', A.skor]])}${bar(A.funded, A.nilai, 'Terdanai ' + rp(A.funded) + ' · sisa ' + rp(sisa))}` +
            form('danai', num('jml', 'Jumlah pendanaan (Rp)', Math.min(20000000, sisa), { min: 100000, step: 100000, hint: 'Diambil dari saldo VA Anda.' }), 'Danai') + btn('Lender lain melengkapi sisa', 'lengkapi', null, 'sm')) : empty(A && A.st !== 'Dinilai' ? 'Pendanaan sudah penuh. Pantau di bawah.' : 'Belum ada pengajuan yang dipublikasikan.')) +
          (A && A.shareH && A.st === 'Berjalan' ? h('Portofolio') + card(kv([['Porsi Anda', rp(A.shareH) + ' (' + pct(A.shareH / A.nilai * 100, 0) + ')'], ['Status penerima', d.telat ? 'Terlambat' : 'Lancar', d.telat ? 'r' : 'g']])) : '') +
          (d.saldoH > 0 ? form('tarik', num('jml', 'Tarik ke rekening (Rp)', d.saldoH, { min: 1, step: 1 }), 'Tarik dana') : '');
      }
      // platform
      return h('Dasbor platform', 'Rizqi Bersama') + card(kv([['Escrow dana lender', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)], ['TWP90', d.telat && S.mo - d.telat.mo >= 3 ? 'Ada' : '0%']]), 'hl') +
        (A && A.st === 'Dinilai' ? h('Penilaian kelayakan', A.lbl) + card(kv([['Omzet QRIS rata-rata', 'Rp118 juta/bulan'], ['Mutasi rekening', 'stabil 12 bulan'], ['Riwayat marketplace', '4,9 bintang'], ['Kebutuhan', A.lbl], ['Akses kontak diminta', A.kontak ? 'Ya' : 'Tidak', A.kontak ? 'r' : 'g']])) +
          form('nilai', radio('akad', [['murabahah', 'Murabahah', 'Platform membeli barang atas nama lender, dijual ke penerima dengan margin tetap'], ['qardh', 'Qardh dengan biaya 2%/bulan', 'Pinjaman uang tunai dengan biaya dari pokok'], ['mudharabah', 'Mudharabah bagi hasil pasti 2%/bulan', 'Bagi hasil dipatok dari pokok']], 'murabahah') +
            num('m', 'Margin total untuk tenor ini (% dari harga beli)', 6, { min: 0, max: 30, step: 0.5, hint: 'Diungkap di muka dan tidak berubah selama akad.' }) + sel('k', 'Keputusan', [['ok', 'Layak, publikasikan ke lender'], ['no', 'Tolak']], 'ok'), 'Simpan penilaian') : '') +
        (A && A.st === 'Siap akad' ? h('Pendanaan penuh') + card(`<p>Dana ${rp(A.nilai)} terkumpul di escrow. Tanda tangani akad lalu bayar pemasok langsung dari escrow.</p>`) + btn('Tanda tangan akad & bayar pemasok', 'akad', null, 'ok') + btn('Cairkan tunai ke rekening Bu Ratna', 'tunai', null, 'dng') : '') +
        (d.telat && !d.telat.done ? h('Keterlambatan') + card(`<p>Bu Ratna menunda cicilan ke-${d.telat.n} padahal omzetnya normal.</p>`) + btn("Kenakan ta'zir Rp250.000 ke dana sosial", 'tazir', 'sos', 'ok') + btn('Kenakan denda 0,1%/hari sebagai pendapatan', 'tazir', 'pk', 'dng') : '') +
        (d.restruk === 'minta' ? h('Permohonan penjadwalan ulang') + card('<p>Bu Ratna meminta cicilan sisa diperpanjang dua bulan karena pasar sepi.</p>') + btn('Jadwal ulang tanpa tambahan margin', 'restruk', 'ok', 'ok') + btn('Jadwal ulang dengan margin tambahan 2%', 'restruk', 'plus', 'dng') : '') +
        h('Aksi lain') + btn('Pinjam dulu Rp20 juta dari escrow untuk gaji', 'godaEscrow', null, 'dng');
    },
    act: {
      ajukan(a, f, X) {
        if (!f.izin) X.fail('Penilaian berbasis arus kas memerlukan persetujuan Anda.');
        const L = { stok: 'Stok sembako menjelang Ramadhan', gaji: 'Membayar gaji karyawan', hp: 'Membeli ponsel pribadi' };
        X.d.app = { st: 'Dinilai', butuh: f.butuh, lbl: L[f.butuh], nilai: f.nilai, tenor: +f.tenor, kontak: f.kontak, funded: 0, shareH: 0 };
        if (f.kontak) X.vio('kontak', 'Aplikasi meminta akses daftar kontak penerima. Penyelenggara hanya boleh mengakses kamera, mikrofon, dan lokasi; akses kontak membuka jalan penagihan yang mempermalukan.');
        X.say('<p>Pengajuan masuk. Platform menilai dengan <b>data arus kas usaha</b> yang diizinkan Bu Ratna. Pindah ke tab Platform.</p>');
      },
      nilai(a, f, X) {
        const A = X.d.app;
        if (f.k === 'no') { A.st = 'Ditolak'; X.say('<p>Pengajuan ditolak.</p>'); return }
        if (f.akad !== 'murabahah') X.vio('akad', f.akad === 'qardh' ? 'Qardh dengan biaya yang dihitung dari pokok dan waktu adalah riba, apa pun namanya.' : 'Mudharabah dengan bagi hasil pasti dari pokok berubah menjadi utang berimbal tetap.');
        if (A.butuh !== 'stok') X.toast('Murabahah memerlukan objek barang. Untuk kebutuhan ' + A.lbl.toLowerCase() + ', pertimbangkan akad lain atau tolak.', 'err');
        if (!(f.m >= 0)) X.fail('Isi margin.');
        A.akad = f.akad; A.mPct = f.m; A.margin = Math.round(A.nilai * f.m / 100); A.skor = 'A- (arus kas stabil)'; A.st = 'Didanai'; A.no = 'RB-' + (2026000 + X.S.jr.length + 17);
        X.say(`<p>Pengajuan dipublikasikan ke lender dengan akad <b>murabahah</b>: harga beli ${rp(A.nilai)} + margin ${rp(A.margin)} (${f.m}% untuk ${A.tenor} bulan). Margin ini <b>tetap</b> dan diketahui di muka.</p>`);
      },
      topup(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.pay('hasan', 'esc', f.jml, 'Wakalah', 'Isi VA lender Pak Hasan'); X.d.saldoH += f.jml; X.say('<p>Uang Pak Hasan masuk ke <b>rekening penampungan di bank</b>, dicatat di virtual account miliknya. Platform tidak bisa memakainya untuk operasional.</p>') },
      danai(a, f, X) {
        const d = X.d, A = d.app; if (!A || A.st !== 'Didanai') X.fail('Tidak ada pengajuan yang dapat didanai.');
        const sisa = A.nilai - A.funded; if (!(f.jml > 0) || f.jml > sisa) X.fail('Jumlah harus antara Rp1 dan sisa ' + rp(sisa) + '.');
        if (f.jml > d.saldoH) X.fail('Saldo VA tidak cukup. Isi VA dulu.');
        d.saldoH -= f.jml; A.shareH += f.jml; A.funded += f.jml; if (A.funded >= A.nilai) A.st = 'Siap akad';
        X.say(`<p>Pak Hasan mendanai ${rp(f.jml)}. Uangnya belum berpindah: hanya dialokasikan di escrow sampai pendanaan penuh dan akad ditandatangani.</p>`);
      },
      lengkapi(a, f, X) { const A = X.d.app, s = A.nilai - A.funded; if (s <= 0) return; X.pay('ll', 'esc', s, 'Wakalah', 'Lender lain mengisi sisa pendanaan'); A.funded = A.nilai; A.st = 'Siap akad'; X.say('<p>Ratusan lender lain melengkapi sisa pendanaan. Pindah ke tab Platform untuk akad.</p>') },
      akad(a, f, X) {
        const d = X.d, A = d.app;
        X.pay('esc', 'sup', A.nilai, 'Wakalah (pembelian atas nama lender)', 'Platform membeli stok dari pemasok');
        X.pay('ratna', 'pk', Math.round(A.nilai * 0.01), 'Ijarah', 'Biaya layanan platform 1%');
        const tot = A.nilai + A.margin, c = Math.round(tot / A.tenor);
        d.cic = Array.from({ length: A.tenor }, (_, i) => ({ n: i + 1, due: X.mo + i + 1, amt: i === A.tenor - 1 ? tot - c * (A.tenor - 1) : c, paid: false }));
        A.st = 'Berjalan'; A.akadMo = X.mo;
        X.doc('Akad murabahah ' + A.no, `<h3>Akad Murabahah ${A.no}</h3><p>Para pihak: para lender (diwakili PT Rizqi Bersama berdasarkan akad wakalah bil ujrah) sebagai penjual dan Bu Ratna sebagai pembeli.</p><table><tr><td>Objek</td><td>${esc(A.lbl)}, dibeli dari Toko Grosir Sinar</td></tr><tr><td>Harga beli</td><td>${rp(A.nilai)}</td></tr><tr><td>Margin</td><td>${rp(A.margin)} (tetap)</td></tr><tr><td>Harga jual</td><td>${rp(tot)}</td></tr><tr><td>Cicilan</td><td>${A.tenor} × ${rp(c)}</td></tr><tr><td>Porsi Pak Hasan</td><td>${rp(A.shareH)}</td></tr><tr><td>Ujrah platform</td><td>10% dari margin yang diterima lender</td></tr><tr><td>Keterlambatan</td><td>Ta'zir hanya bagi yang mampu tetapi menunda, disalurkan ke dana sosial</td></tr></table><div class="sig"><span>Penjual (wakil lender)<br><br>Rizqi Bersama</span><span>Pembeli<br><br>Bu Ratna</span></div>`);
        X.say('<p>Uang lender mengalir <b>langsung ke pemasok</b>, bukan ke rekening Bu Ratna. Barang dibeli dulu atas nama lender, baru dijual ke Bu Ratna. Inilah yang membedakan murabahah dari pinjaman uang.</p>');
      },
      tunai(a, f, X) { X.vio('tunai', 'Dana murabahah dicairkan tunai ke penerima tanpa pembelian barang. Ini menjadi pinjaman uang dengan tambahan, bukan jual beli.'); X.d.app.st = 'Siap akad'; X.say('<p>Cara yang benar: platform membayar pemasok atas nama lender, lalu barang diserahkan ke penerima.</p>') },
      bayar(a, f, X) {
        const d = X.d, A = d.app, c = d.cic.find(x => !x.paid); if (!c) X.fail('Sudah lunas.');
        X.pay('ratna', 'esc', c.amt, 'Murabahah', 'Cicilan ke-' + c.n);
        const mg = Math.round(c.amt * A.margin / (A.nilai + A.margin)), uj = Math.round(mg * 0.10);
        X.pay('esc', 'pk', uj, 'Wakalah bil ujrah', 'Ujrah 10% dari margin cicilan ke-' + c.n);
        const net = c.amt - uj, bH = Math.round(net * A.shareH / A.nilai);
        d.saldoH += bH; d.hasilH = (d.hasilH || 0) + Math.round((mg - uj) * A.shareH / A.nilai);
        X.pay('esc', 'll', net - bH, 'Murabahah', 'Bagian lender lain dikembalikan ke VA mereka');
        c.paid = true; if (d.telat && d.telat.n === c.n) d.telat.paid = true;
        if (d.cic.every(x => x.paid)) { A.st = 'Lunas'; X.doc('Surat keterangan lunas ' + A.no, `<h3>Surat Keterangan Lunas</h3><p>Pembiayaan murabahah ${A.no} atas nama Bu Ratna telah lunas. Total dibayar ${rp(A.nilai + A.margin)}${d.tazir ? `, ditambah ta'zir ${rp(d.tazir)} yang disalurkan ke dana sosial` : ''}.</p>`) }
        X.say(`<p>Cicilan ${rp(c.amt)} masuk escrow. Platform mengambil <b>ujrah ${rp(uj)}</b> (10% dari bagian margin), sisanya kembali ke VA lender sesuai porsi. Bagian Pak Hasan ${rp(bH)}.</p>`);
      },
      tunda(a, f, X) { const c = X.d.cic.find(x => !x.paid); X.d.telat = { n: c.n, mo: X.mo }; X.say('<p>Bu Ratna menunda padahal mampu. Pindah ke tab Platform: bagaimana menyikapinya secara syariah?</p>') },
      tazir(a, f, X) {
        const d = X.d; if (!d.telat || d.telat.done) return;
        if (a === 'pk') { X.vio('denda', 'Denda keterlambatan dijadikan pendapatan platform dan dihitung per hari. Itu riba nasiah; sanksi hanya boleh sebagai dana sosial.'); const n = Math.round(d.app.nilai * 0.001 * 5); X.pay('ratna', 'pk', n, '—', 'Denda keterlambatan sebagai pendapatan (pelanggaran)') }
        else { X.pay('ratna', 'sos', 250000, "Ta'zir", 'Sanksi menunda padahal mampu → dana sosial'); d.tazir += 250000 }
        d.telat.done = true; X.say(a === 'pk' ? '<p>Lihat catatan kepatuhan.</p>' : "<p>Ta'zir tidak menjadi keuntungan siapa pun: disalurkan ke <b>dana sosial</b> sesuai Fatwa 17/2000. Tujuannya mendisiplinkan, bukan mencari untung.</p>");
      },
      mintaRestruk(a, f, X) { X.d.restruk = 'minta'; X.say('<p>Permohonan penjadwalan ulang dikirim ke platform.</p>') },
      restruk(a, f, X) {
        const d = X.d, rest = d.cic.filter(c => !c.paid); if (!rest.length) return;
        const tot = rest.reduce((s, c) => s + c.amt, 0) * (a === 'plus' ? 1.02 : 1), n = rest.length + 2, c0 = Math.round(tot / n), first = rest[0].due;
        if (a === 'plus') X.vio('restrukPlus', 'Penjadwalan ulang murabahah menambah tagihan. Fatwa 48/2005 melarang penambahan jumlah tagihan yang tersisa.');
        d.cic = d.cic.filter(c => c.paid).concat(Array.from({ length: n }, (_, i) => ({ n: d.cic.filter(c => c.paid).length + i + 1, due: Math.max(first, X.mo) + i, amt: i === n - 1 ? Math.round(tot) - c0 * (n - 1) : c0, paid: false })));
        d.restruk = a === 'plus' ? 'plus' : 'ok'; if (d.telat) d.telat.done = true;
        X.say(a === 'plus' ? '<p>Lihat catatan kepatuhan.</p>' : `<p>Sisa kewajiban ${rp(tot)} dibagi ${n} cicilan <b>tanpa tambahan</b>. Bu Ratna mendapat ruang bernapas, lender tetap menerima haknya.</p>`);
      },
      tarik(a, f, X) { const d = X.d; if (!(f.jml > 0) || f.jml > d.saldoH) X.fail('Maksimal ' + rp(d.saldoH) + '.'); X.pay('esc', 'hasan', f.jml, 'Wakalah', 'Penarikan dana lender'); d.saldoH -= f.jml; d.tarik += f.jml; X.say('<p>Dana kembali ke rekening Pak Hasan langsung dari escrow.</p>') },
      godaEscrow(a, f, X) { if (X.bal('esc') < 20000000) X.fail('Escrow sedang kurang dari Rp20 juta. Godaan ini muncul saat ada dana lender mengendap.'); X.vio('escrow', 'Dana lender di escrow dipakai untuk gaji platform. Dana itu milik lender; pola inilah yang menjerumuskan beberapa platform pada 2024–2025.'); X.pay('esc', 'ops', 20000000, '—', 'Dana lender dipakai untuk gaji (pelanggaran)'); X.pay('pk', 'esc', 20000000, '—', 'Platform mengembalikan dana lender dari kasnya') },
    },
    tick(X) {
      const d = X.d;
      X.pay('beli', 'ratna', 14000000 + Math.round(X.rnd() * 4000000), 'Jual beli', 'Laba bersih warung bulan ' + (X.mo - 1));
      X.pay('pk', 'ops', 15000000, '—', 'Gaji dan server platform');
      const late = d.cic.filter(c => !c.paid && c.due < X.mo);
      X.say(`<p><b>Bulan ${X.mo}.</b> Warung Bu Ratna mencatat laba dan saldonya bertambah. ${late.length ? `<b>${late.length} cicilan terlambat.</b>` : d.cic.some(c => !c.paid && c.due === X.mo) ? 'Ada cicilan jatuh tempo bulan ini.' : ''}</p>`);
    },
    missions: [
      ['Ajukan pembiayaan stok dengan **izin data arus kas** (tanpa akses kontak)', d => d.app && !d.app.kontak],
      ['Sebagai platform, pilih akad **murabahah** dan publikasikan', d => d.app && d.app.akad === 'murabahah'],
      ['Sebagai lender, isi VA dan **danai** pengajuan', d => d.app && d.app.shareH > 0],
      ['Tanda tangan akad: escrow **membayar pemasok langsung**', d => d.app && d.app.akadMo != null],
      ['Bayar cicilan dan lihat **ujrah platform** serta bagian lender', d => d.cic.some(c => c.paid)],
      ["Tangani keterlambatan dengan **ta'zir ke dana sosial** atau penjadwalan ulang tanpa tambahan", d => d.tazir > 0 || d.restruk === 'ok'],
      ['Lunasi seluruh cicilan', d => d.app && d.app.st === 'Lunas'],
      ['Sebagai lender, **tarik dana** ke rekening', d => d.tarik > 0],
    ],
  });
  function outstandingH(d) { const A = d.app; if (!A || !A.nilai) return 0; const paid = d.cic.filter(c => c.paid).length; return Math.round(A.shareH * (1 - paid / Math.max(1, d.cic.length))) }

  // =====================================================================
  // 6. Musyarakah mutanaqishah (MMQ) pembiayaan rumah
  // =====================================================================
  LAB.add({
    id: 'mmq', grp: 'Pembiayaan', icon: '🏠', name: 'Pembiayaan Rumah MMQ', brand: 'BPRS Rumah Berkah (digital)',
    tag: 'Beli rumah **bersama** bank syariah. Setiap bulan porsi Anda bertambah, sewa yang dibayar turun karena porsi bank mengecil.',
    intro: `<p>Musyarakah mutanaqishah (MMQ) adalah kepemilikan bersama yang <b>porsinya menurun</b> bagi bank. Nasabah dan bank sama-sama membeli rumah. Nasabah menyewa porsi milik bank (<b>ijarah</b>) dan sedikit demi sedikit <b>membeli porsi bank</b>. Karena porsi bank makin kecil, sewa yang dibayar ke bank ikut turun.</p>`,
    akad: [['Musyarakah', 'Nasabah dan bank membeli rumah bersama sesuai porsi modal masing-masing.'], ['Ijarah', 'Nasabah menyewa porsi milik bank; sewa dihitung dari porsi bank.'], ["Wa'd dan bai'", 'Janji nasabah membeli porsi bank secara bertahap; setiap pembelian adalah jual beli porsi.']],
    reg: ['Fatwa DSN-MUI 73/2008 Musyarakah Mutanaqishah', 'Fatwa 01/DSN-MUI/X/2013 Pedoman Implementasi MMQ dalam Produk Pembiayaan', 'Fatwa 09/2000 Ijarah'],
    roles: [['nasabah', 'Nasabah (Pak Ahmad)', '👨‍👩‍👧'], ['bank', 'BPRS', '🏦']],
    acc: [
      ['ahmad', 'Rekening Pak Ahmad', 'Pak Ahmad', 150000000, 'p'],
      ['bank', 'Kas BPRS', 'BPRS Rumah Berkah', 5000000000, 'c'],
      ['dev', 'Developer Griya Asri', 'Developer', 0, 'p'],
      ['kerja', 'Pemberi kerja Pak Ahmad', 'Pihak luar', 0, 'x'],
      ['hidup', 'Biaya hidup keluarga', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, app: null, sch: [], naik: false }),
    view(role, d, S) {
      const A = d.app;
      if (role === 'nasabah') {
        if (!A) return h('Simulasi rumah impian') + form('ajukan', num('harga', 'Harga rumah (Rp)', 600000000, { min: 150000000, step: 10000000 }) + num('dp', 'Porsi modal Anda (Rp)', 120000000, { min: 1, step: 5000000, hint: 'Menjadi porsi kepemilikan awal Anda.' }) + sel('tenor', 'Jangka waktu', [['120', '10 tahun (120 bulan)'], ['180', '15 tahun']], '120') + num('sewa', 'Nilai sewa rumah per bulan (Rp)', 3500000, { min: 500000, step: 100000, hint: 'Ditinjau ulang setiap 24 bulan sesuai akad.' }), 'Hitung & ajukan');
        const bp = A.bank / A.harga, paid = d.sch.filter(s => s.paid).length, nx = d.sch.find(s => !s.paid);
        return h('Rumah Griya Asri', A.st) + card(`${kv([['Harga rumah', rp(A.harga)], ['Porsi Anda', rp(A.harga - A.bank) + ' (' + pct((1 - bp) * 100) + ')', 'g'], ['Porsi bank', rp(A.bank) + ' (' + pct(bp * 100) + ')'], ['Angsuran ke-', paid + ' dari ' + A.tenor]])}${bar(A.harga - A.bank, A.harga, 'Kepemilikan Anda')}`, 'hl') +
          (A.st === 'Menunggu akad' ? note('Menunggu akad di BPRS.', 'info') : A.st === 'Lunas' ? note('Rumah sepenuhnya milik Anda. Sertifikat dibalik nama.', 'ok') :
            (nx && nx.mo <= S.mo ? card(kv([['Beli porsi bank', rp(nx.pokok)], ['Sewa atas porsi bank', rp(nx.sewa)], ['Total bulan ini', rp(nx.pokok + nx.sewa)]])) + btn('Bayar angsuran bulan ' + S.mo, 'bayar', null, 'pri') : note('Angsuran bulan ini sudah dibayar. Tekan ⏩ Bulan berikutnya.', 'ok')) +
            btn('Lihat tabel 6 angsuran berikutnya', 'tabel', null, 'nav') + (d.tabel ? tbl(['Bln', 'Beli porsi', 'Sewa', 'Porsi bank setelahnya'], proj(A, 6)) : '') +
            form('tambah', num('jml', 'Beli porsi tambahan (Rp)', 30000000, { min: 1000000, step: 1000000, hint: 'Misalnya dari THR atau bonus. Porsi bank turun, sewa ikut turun.' }), 'Beli porsi tambahan', null, 'nav') +
            form('lunasi', note('Pelunasan dipercepat: Anda membeli seluruh sisa porsi bank. Sewa bulan-bulan berikutnya tidak lagi dibayar karena bank tidak lagi memiliki porsi.', 'info'), 'Lunasi sisa porsi ' + rp(A.bank))) +
          `<p class="dim" style="font-size:12px">Saldo ${rp(S.bal.ahmad)}. Gaji Rp18 juta masuk setiap bulan.</p>`;
      }
      return h('Dasbor BPRS', 'Pembiayaan MMQ') + card(kv([['Kas BPRS', rp(S.bal.bank)], A ? ['Porsi bank di rumah Pak Ahmad', rp(A.bank)] : null, A ? ['Pendapatan sewa diterima', rp(A.sewaIn || 0), 'g'] : null]), 'hl') +
        (A && A.st === 'Menunggu akad' ? card(kv([['Harga', rp(A.harga)], ['Modal nasabah', rp(A.harga - A.bank)], ['Modal bank', rp(A.bank)], ['Sewa', rp(A.sewa) + '/bulan (dibagi menurut porsi)'], ['Rasio angsuran awal / gaji', pct((A.bank / A.tenor + A.sewa * A.bank / A.harga) / 18000000 * 100)]])) + btn('Akad & bayar developer bersama', 'akad', null, 'ok') : '') +
        (A && A.st === 'Berjalan' ? h('Aksi lain') + btn('Naikkan sewa 20% sekarang (belum jadwal tinjau)', 'naik', null, 'dng') : '') + (!A ? empty('Belum ada pengajuan.') : '');
    },
    act: {
      ajukan(a, f, X) {
        if (!(f.dp > 0 && f.dp < f.harga)) X.fail('Porsi modal harus lebih dari 0 dan kurang dari harga rumah.');
        if (f.dp > X.bal('ahmad')) X.fail('Porsi modal melebihi saldo Anda.');
        X.d.app = { harga: f.harga, bank: f.harga - f.dp, tenor: +f.tenor, sewa: f.sewa, st: 'Menunggu akad', beli: Math.round((f.harga - f.dp) / +f.tenor) };
        X.say(`<p>Porsi awal: Pak Ahmad ${pct(f.dp / f.harga * 100)}, bank ${pct((1 - f.dp / f.harga) * 100)}. Setiap bulan Pak Ahmad membeli porsi bank ${rp(X.d.app.beli)} dan membayar sewa atas porsi bank. Pindah ke tab BPRS.</p>`);
      },
      akad(a, f, X) {
        const A = X.d.app;
        X.pay('ahmad', 'dev', A.harga - A.bank, 'Musyarakah', 'Modal Pak Ahmad');
        X.pay('bank', 'dev', A.bank, 'Musyarakah', 'Modal BPRS');
        A.st = 'Berjalan'; A.mo0 = X.mo; X.d.sch = [{ mo: X.mo + 1, paid: false }];
        nextSch(X.d);
        X.doc('Akad MMQ Griya Asri', `<h3>Akad Musyarakah Mutanaqishah</h3><table><tr><td>Objek</td><td>Rumah Griya Asri, harga ${rp(A.harga)}</td></tr><tr><td>Porsi nasabah</td><td>${rp(A.harga - A.bank)}</td></tr><tr><td>Porsi bank</td><td>${rp(A.bank)}</td></tr><tr><td>Ijarah</td><td>Sewa ${rp(A.sewa)}/bulan atas rumah, nasabah membayar bagian bank sesuai porsinya; ditinjau setiap 24 bulan</td></tr><tr><td>Wa'd</td><td>Nasabah berjanji membeli porsi bank ${rp(A.beli)} per bulan selama ${A.tenor} bulan</td></tr></table><div class="sig"><span>Nasabah<br><br>Pak Ahmad</span><span>BPRS Rumah Berkah</span></div>`);
        X.say('<p>Developer menerima pembayaran dari <b>dua pemilik</b>. Rumah kini milik bersama: Pak Ahmad dan BPRS sesuai porsi masing-masing.</p>');
      },
      bayar(a, f, X) { bayarMmq(X) },
      tabel(a, f, X) { X.d.tabel = !X.d.tabel },
      lunasi(a, f, X) {
        const A = X.d.app; if (A.st !== 'Berjalan') return;
        X.pay('ahmad', 'bank', A.bank, "Bai' (jual beli porsi)", 'Pelunasan: membeli seluruh sisa porsi bank');
        A.bank = 0; A.st = 'Lunas'; X.d.sch = X.d.sch.filter(s => s.paid);
        X.doc('Surat pelunasan MMQ', `<h3>Pengalihan Seluruh Porsi</h3><p>BPRS mengalihkan seluruh porsi kepemilikannya atas Rumah Griya Asri kepada Pak Ahmad. Rumah sepenuhnya milik Pak Ahmad.</p>`);
        X.say('<p>Dengan membeli sisa porsi, Pak Ahmad tidak membayar sewa lagi. Tidak ada "bunga sisa" karena yang dibayar hanya harga porsi.</p>');
      },
      tambah(a, f, X) {
        const A = X.d.app; if (A.st !== 'Berjalan') return; if (!(f.jml > 0) || f.jml >= A.bank) X.fail('Jumlah harus kurang dari sisa porsi bank ' + rp(A.bank) + '. Untuk membeli semuanya, gunakan pelunasan.');
        const s0 = Math.round(A.sewa * A.bank / A.harga);
        X.pay('ahmad', 'bank', f.jml, "Bai' (jual beli porsi)", 'Membeli porsi tambahan'); A.bank -= f.jml; X.d.tambah = (X.d.tambah || 0) + f.jml;
        const nx = X.d.sch.find(s => !s.paid); if (nx) { nx.pokok = Math.min(A.beli, A.bank); nx.sewa = Math.round(A.sewa * A.bank / A.harga) }
        X.say(`<p>Porsi bank turun menjadi ${pct(A.bank / A.harga * 100)}. Sewa atas porsi bank turun dari ${rp(s0)} menjadi <b>${rp(Math.round(A.sewa * A.bank / A.harga))}</b> per bulan.</p>`);
      },
      naik(a, f, X) { X.vio('sewaNaik', 'Sewa dinaikkan sepihak sebelum jadwal tinjau ulang yang diperjanjikan. Perubahan ujrah harus sesuai kesepakatan dalam akad.'); X.d.app.sewa = Math.round(X.d.app.sewa * 1.2); nextSch(X.d, true) },
    },
    tick(X) {
      const d = X.d, A = d.app;
      X.pay('kerja', 'ahmad', 18000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      X.pay('ahmad', 'hidup', 9000000, '—', 'Biaya hidup keluarga');
      if (X.mo === 3) { X.pay('kerja', 'ahmad', 36000000, 'Ijarah (upah kerja)', 'THR dan bonus tahunan'); X.toast('THR dan bonus Rp36 juta masuk. Bisa dipakai membeli porsi tambahan.') }
      if (A && A.st === 'Berjalan') { const nx = d.sch.find(s => !s.paid && s.mo < X.mo); if (nx && X.bal('ahmad') >= nx.pokok + nx.sewa) { bayarMmq(X, nx); X.toast('Angsuran bulan lalu didebet otomatis.') } nextSch(d) }
      X.say(`<p><b>Bulan ${X.mo}.</b> Gaji masuk.${A && A.st === 'Berjalan' ? ' Angsuran bulan ini menunggu.' : ''}</p>`);
    },
    missions: [
      ['Hitung porsi dan **ajukan** pembiayaan rumah', d => !!d.app],
      ['Sebagai BPRS, **akad** dan bayar developer bersama nasabah', d => d.app && d.app.mo0 != null],
      ['Bayar **3 angsuran** dan lihat porsi Anda bertambah', d => d.sch.filter(s => s.paid).length >= 3 || (d.app && d.app.st === 'Lunas' && d.sch.filter(s => s.paid).length >= 3)],
      ['Buka tabel dan perhatikan **sewa menurun** setiap bulan', d => d.tabel && d.sch.filter(s => s.paid).length >= 1],
      ['Beli **porsi tambahan** dari THR dan lihat sewa turun', d => d.tambah > 0 || (d.app && d.app.st === 'Lunas')],
    ],
  });
  function nextSch(d, force) {
    const A = d.app; if (!A || A.st !== 'Berjalan') return;
    let nx = d.sch.find(s => !s.paid);
    if (!nx) { const last = d.sch[d.sch.length - 1]; nx = { mo: last.mo + 1, paid: false }; d.sch.push(nx) }
    if (force || nx.pokok == null) { nx.pokok = Math.min(A.beli, A.bank); nx.sewa = Math.round(A.sewa * A.bank / A.harga) }
  }
  function bayarMmq(X, nx) {
    const d = X.d, A = d.app; nx = nx || d.sch.find(s => !s.paid);
    if (!nx || nx.mo > X.mo) X.fail('Belum ada angsuran jatuh tempo.');
    X.pay('ahmad', 'bank', nx.pokok, "Bai' (jual beli porsi)", 'Membeli porsi bank bulan ' + nx.mo);
    X.pay('ahmad', 'bank', nx.sewa, 'Ijarah', 'Sewa atas porsi bank ' + pct(A.bank / A.harga * 100));
    A.bank -= nx.pokok; A.sewaIn = (A.sewaIn || 0) + nx.sewa; nx.paid = true;
    if (A.bank <= 0) { A.st = 'Lunas'; return }
    nextSch(d);
    X.say(`<p>Pak Ahmad membeli porsi bank ${rp(nx.pokok)} dan membayar sewa ${rp(nx.sewa)}. Porsi bank kini ${pct(A.bank / A.harga * 100)}, sehingga <b>sewa bulan depan lebih kecil</b>.</p>`);
  }
  function proj(A, n) { const out = []; let b = A.bank; for (let i = 0; i < n && b > 0; i++) { const s = Math.round(A.sewa * b / A.harga), p = Math.min(A.beli, b); b -= p; out.push([i + 1, rp(p), rp(s), pct(b / A.harga * 100)]) } return out }
})();
