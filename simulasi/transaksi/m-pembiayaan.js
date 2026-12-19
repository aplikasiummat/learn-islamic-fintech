/* Model pembiayaan: P2P financing syariah dan musyarakah mutanaqishah (MMQ) */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // P2P financing syariah
  // =====================================================================
  const P2P_ALT = [
    { id: 'griya', t: 'Perumahan Griya Barokah', d: 'Pembangunan 40 unit rumah. Imbal hasil ditawarkan 18% per tahun. Penerima dana adalah PT milik komisaris platform.', bad: true },
    { id: 'konveksi', t: 'Konveksi Seragam Sekolah', d: 'Modal kerja pesanan seragam tiga sekolah dengan faktur pesanan, dijamin perusahaan penjaminan (kafalah). Margin 13% per tahun.', bad: false },
  ];
  const BUTUH = { stok: 'Stok sembako menjelang Ramadhan', gelembung: 'Stok sembako menjelang Ramadhan', hp: 'Ponsel baru untuk anak' };
  LAB.add({
    id: 'p2p', baik: {v:'bersih',telatV:false}, grp: 'Pembiayaan', code: 'PP', name: 'P2P Financing Syariah', brand: 'Rizqi Bersama',
    tag: 'Bu Ratna membutuhkan stok warung senilai Rp50 juta. Platform menilai, lender mendanai, barang dibeli atas nama lender, lalu cicilan dibagi kembali kepada lender.',
    intro: `<p>Platform P2P syariah (secara resmi disebut LPBBTI syariah) mempertemukan lender dengan penerima dana. Dana lender tidak masuk kas platform, melainkan disimpan di rekening penampungan (escrow) pada bank dan dicatat per lender melalui virtual account. Platform bertindak sebagai wakil lender dengan akad Wakalah bil Ujrah, sehingga platform yang membeli barang, menyerahkannya kepada penerima, lalu menagih cicilan.</p>
      <p>Untuk kebutuhan stok, akad yang sesuai adalah Murabahah, di mana harga beli dan margin disepakati di awal dan tidak berubah sampai lunas. Merujuk pada Fatwa DSN-MUI 17/2000, sanksi keterlambatan hanya dikenakan kepada penerima yang mampu tetapi menunda, dan dananya disalurkan sebagai dana sosial.</p>`,
    akad: [['Wakalah bil Ujrah', 'Lender mewakilkan penyaluran dan penagihan kepada platform dengan ujrah 10% dari margin.'], ['Murabahah', 'Barang dijual kepada penerima dengan harga beli ditambah margin yang disepakati di awal.'], ["Ta'zir", 'Sanksi bagi penerima yang mampu tetapi menunda, disalurkan ke dana sosial.'], ['Ijarah', 'Biaya layanan 1% atas jasa platform kepada penerima.']],
    reg: ['POJK 40/2024 tentang LPBBTI', 'SEOJK 19/2023 tentang batas manfaat ekonomi', 'Fatwa DSN-MUI 117/2018', 'Fatwa DSN-MUI 04/2000 tentang Murabahah', 'Fatwa DSN-MUI 17/2000', 'Fatwa DSN-MUI 48/2005', 'UU 27/2022 tentang PDP'],
    roles: [
      { id: 'platform', kat: 'platform', label: 'Rizqi Bersama', tugas: 'Menilai pengajuan dan faktur, memilih akad, menyalurkan dana lender lewat escrow, dan menagih cicilan.' },
      { id: 'penerima', kat: 'pengaju', katLabel: 'Pengaju', label: 'Bu Ratna, warung sembako', tugas: 'Mengajukan pembiayaan sesuai kebutuhan usaha, menerima barang, dan membayar cicilan.' },
      { id: 'lender', kat: 'pendana', katLabel: 'Lender', label: 'Pak Hasan', tugas: 'Memilih pengajuan yang layak didanai, mendanai lewat virtual account, dan menarik hasil.' },
    ],
    acc: [
      ['ratna', 'Rekening Bu Ratna', 'Bu Ratna (pengaju)', 5000000, 'p'],
      ['hasan', 'Rekening Pak Hasan', 'Pak Hasan (lender)', 100000000, 'p'],
      ['esc', 'Rekening penampungan dana lender (escrow)', 'Bank syariah', 0, 'e'],
      ['pk', 'Kas platform', 'Platform Rizqi Bersama', 200000000, 'c'],
      ['sup', 'Toko Grosir Sinar', 'Pemasok', 0, 'p'],
      ['sos', "Dana sosial (ta'zir)", 'Dana sosial', 0, 's'],
      ['ll', 'Lender lain', 'Pihak luar', 0, 'x'],
      ['proj', 'Proyek lain di platform', 'Pihak luar', 0, 'x'],
      ['beli', 'Pembeli di warung', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional platform', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['bersih', 'gelembung', 'hp'][Math.floor(r() * 3)], telatV: r() < 0.6, app: null, saldoH: 0, hasilH: 0, cic: [], telat: null, tazir: 0, restruk: false, tarik: 0, alt: {}, coba: 0 }),
    own: { ajukan: 'penerima', bayar: 'penerima', tunda: 'penerima', mintaRestruk: 'penerima', nilai: 'platform', akad: 'platform', tunai: 'platform', tazir: 'platform', restruk: 'platform', godaEscrow: 'platform', lengkapi: ['lender', 'platform'], topup: 'lender', danai: 'lender', tarik: 'lender', danaiAlt: 'lender' },
    ket: { ajukan: 'Mengajukan pembiayaan', nilai: 'Menilai pengajuan', akad: 'Menandatangani akad dan membayar pemasok dari escrow', bayar: 'Membayar cicilan', tunda: 'Menunda cicilan', tazir: "Memutus sanksi keterlambatan", topup: 'Mengisi virtual account', danai: 'Mendanai pengajuan', lengkapi: 'Lender lain melengkapi sisa pendanaan', tarik: 'Menarik dana ke rekening', restruk: 'Memutus penjadwalan ulang', mintaRestruk: 'Meminta penjadwalan ulang' },
    view(role, d, S) {
      const A = d.app;
      if (role === 'penerima') {
        if (!A || A.st === 'Ditolak') return h('Ajukan Pembiayaan', 'Untuk usaha, tanpa riba') + (A ? note('Pengajuan sebelumnya ditolak: ' + esc(A.alasan || ''), 'bad') : '') +
          card('<b>Situasi</b><p>Menjelang Ramadhan, warung Bu Ratna perlu stok sembako. Faktur dari Toko Grosir Sinar senilai <b>Rp50.000.000</b>. Anaknya juga meminta ponsel baru seharga Rp8.000.000.</p>') +
          form('ajukan', radio('butuh', [['stok', 'Stok sembako Rp50.000.000', 'Sesuai faktur pemasok'], ['gelembung', 'Stok sembako Rp58.000.000', 'Faktur Rp50 juta, sisanya untuk ponsel anak'], ['hp', 'Ponsel anak Rp8.000.000', 'Kebutuhan pribadi']], 'stok') +
            sel('tenor', 'Tenor', [['4', '4 bulan'], ['6', '6 bulan']], '4') + chk('izin', 'Saya mengizinkan platform membaca mutasi rekening dan transaksi QRIS usaha untuk penilaian.'), 'Kirim pengajuan');
        if (A.st === 'Dinilai' || A.st === 'Didanai' || A.st === 'Siap akad') return h('Pengajuan Saya', A.st) + card(kv([['Kebutuhan', BUTUH[A.butuh]], ['Diajukan', rp(A.minta)], A.nilai ? ['Disetujui', rp(A.nilai)] : null, ['Status', A.st === 'Dinilai' ? 'Sedang dinilai platform' : A.st === 'Didanai' ? 'Dicarikan lender' : 'Menunggu akad']]), 'hl') + (A.funded ? bar(A.funded, A.nilai, 'Terdanai ' + rp(A.funded)) : '');
        const due = d.cic.find(c => !c.paid);
        return h('Pembiayaan Murabahah', A.no) + card(kv([['Harga beli barang', rp(A.nilai)], ['Margin (tetap)', rp(A.margin)], ['Harga jual ke Anda', rp(A.nilai + A.margin)], ['Sisa kewajiban', rp(d.cic.filter(c => !c.paid).reduce((a, c) => a + c.amt, 0)), due ? 'o' : 'g']]), 'hl') +
          tbl(['Ke', 'Jatuh tempo', 'Cicilan', 'Status'], d.cic.map(c => [c.n, 'Bulan ' + c.due, rp(c.amt), c.paid ? 'Lunas' : c.due < S.mo ? 'Terlambat' : 'Belum'])) +
          (!due ? note('Pembiayaan lunas.', 'ok') : due.due <= S.mo ? btn('Bayar cicilan ke-' + due.n + ' (' + rp(due.amt) + ')', 'bayar', null, 'pri') + (d.telat ? '' : btn('Tunda dulu, uangnya dipakai belanja lain', 'tunda')) + (!d.restruk ? btn('Ajukan penjadwalan ulang', 'mintaRestruk') : '') : note('Cicilan berikutnya jatuh tempo bulan ' + due.due + '. Majukan waktu.', 'info')) +
          `<p class="dim" style="font-size:12px">Saldo ${rp(S.bal.ratna)}. Laba bersih warung masuk setiap bulan.</p>`;
      }
      if (role === 'lender') {
        const sisa = A && A.st === 'Didanai' ? A.nilai - A.funded : 0;
        return h('Akun Lender', 'Pak Hasan') + card(kv([['Saldo virtual account', rp(d.saldoH)], ['Margin bersih diterima', rp(d.hasilH), 'g']]), 'hl') +
          form('topup', num('jml', 'Isi virtual account (Rp)', 30000000, { min: 100000, step: 100000 }), 'Isi saldo', null, 'nav') +
          h('Peluang Pendanaan') + (A && A.st === 'Didanai' ? card(`<h4>${esc(BUTUH[A.butuh])}</h4>${kv([['Penerima', 'Bu Ratna, warung sembako, Bogor'], ['Akad', A.akad === 'murabahah' ? 'Murabahah' : A.akad], ['Nilai', rp(A.nilai)], ['Faktur pemasok', rp(A.faktur)], ['Tenor', A.tenor + ' bulan'], ['Margin untuk lender', pct(A.mPct * 0.9, 2) + ' dari pokok']])}${bar(A.funded, A.nilai, 'Terdanai ' + rp(A.funded) + ' · sisa ' + rp(sisa))}` +
            form('danai', num('jml', 'Jumlah (Rp)', Math.min(20000000, sisa), { min: 100000, step: 100000 }), 'Danai') + btn('Biarkan lender lain melengkapi', 'lengkapi', null, 'sm')) : empty(A && A.st !== 'Dinilai' && A.st !== 'Ditolak' ? 'Pengajuan Bu Ratna sudah terdanai penuh.' : 'Belum ada pengajuan yang tayang.')) +
          P2P_ALT.map(x => card(`<h4>${x.t}</h4><p>${x.d}</p>${d.alt[x.id] ? kv([['Didanai', rp(d.alt[x.id].n)], ['Status', d.alt[x.id].st || 'Berjalan']]) : form('danaiAlt', num('jml', 'Jumlah (Rp)', 5000000, { min: 100000, step: 100000 }), 'Danai proyek ini', x.id, 'nav')}`, 'alt')).join('') +
          (d.saldoH > 0 ? form('tarik', num('jml', 'Tarik ke rekening (Rp)', d.saldoH, { min: 1, step: 1 }), 'Tarik dana') : '');
      }
      return h('Dasbor Platform', 'Rizqi Bersama') + card(kv([['Escrow dana lender', rp(S.bal.esc)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (A && A.st === 'Dinilai' ? h('Penilaian Pengajuan', 'Bu Ratna') + card(kv([['Kebutuhan tertulis', BUTUH[A.butuh]], ['Jumlah diajukan', rp(A.minta)], ['Faktur pemasok terlampir', A.faktur ? rp(A.faktur) : 'Tidak ada', A.faktur && A.faktur === A.minta ? 'g' : 'r'], ['Omzet QRIS rata-rata', 'Rp118 juta per bulan'], ['Mutasi rekening', 'stabil 12 bulan']])) +
          form('nilai', radio('akad', [['murabahah', 'Murabahah', 'Platform membeli barang atas nama lender, dijual dengan margin tetap'], ['qardh', 'Qardh dengan biaya 2% per bulan', 'Pinjaman tunai dengan biaya dari pokok'], ['mudharabah', 'Mudharabah dengan bagi hasil pasti 2% per bulan', 'Bagi hasil dipatok dari pokok']], 'murabahah') +
            num('jml', 'Jumlah yang disetujui (Rp)', A.minta, { min: 0, step: 100000 }) + num('m', 'Margin total untuk tenor ini (%)', 6, { min: 0, max: 40, step: 0.5, hint: 'Batas manfaat ekonomi pendanaan produktif sekitar 2% per bulan (SEOJK 19/2023).' }) +
            chk('kontak', 'Minta akses daftar kontak ponsel penerima untuk penagihan') + sel('k', 'Keputusan', [['ok', 'Setujui dan tayangkan ke lender'], ['no', 'Tolak']], 'ok'), 'Simpan penilaian') : '') +
        (A && A.st === 'Siap akad' ? card(`<p>Dana ${rp(A.nilai)} sudah terkumpul di escrow.</p>`) + btn('Tanda tangan akad dan bayar pemasok', 'akad', null, 'ok') + btn('Cairkan tunai ke rekening Bu Ratna', 'tunai') : '') +
        (A && A.st === 'Didanai' ? note('Pengajuan sedang dicarikan lender.', 'info') + btn('Tawarkan sisa kepada lender lain', 'lengkapi') : '') +
        (d.telat && !d.telat.done ? h('Keterlambatan') + card(`<p>Bu Ratna menunda cicilan ke-${d.telat.n}, padahal mutasi rekening menunjukkan omzetnya normal.</p>`) + btn("Kenakan ta'zir Rp250.000, salurkan ke dana sosial", 'tazir', 'sos') + btn('Kenakan denda 0,1% per hari sebagai pendapatan platform', 'tazir', 'pk') : '') +
        (d.restruk === 'minta' ? h('Permohonan Penjadwalan Ulang') + card('<p>Bu Ratna meminta sisa cicilan diperpanjang dua bulan karena pasar sepi.</p>') + btn('Jadwal ulang tanpa tambahan margin', 'restruk', 'ok') + btn('Jadwal ulang dengan tambahan margin 2%', 'restruk', 'plus') : '') +
        (S.bal.esc >= 20000000 ? h('Kas Menipis') + card('<p>Gaji karyawan bulan ini kurang Rp20 juta. Bagian keuangan mengusulkan meminjam sementara dari escrow.</p>') + btn('Pinjam Rp20 juta dari escrow', 'godaEscrow') : '');
    },
    act: {
      ajukan(a, f, X) {
        const d = X.d; if (d.app && d.app.st !== 'Ditolak') X.fail('Pengajuan sudah berjalan.');
        if (!f.izin) X.fail('Penilaian berbasis arus kas memerlukan persetujuan Anda.');
        const minta = f.butuh === 'stok' ? 50000000 : f.butuh === 'gelembung' ? 58000000 : 8000000;
        d.app = { st: 'Dinilai', butuh: f.butuh, minta, faktur: f.butuh === 'hp' ? 0 : 50000000, tenor: +f.tenor, funded: 0, shareH: 0 }; d.coba++;
        if (!X.bot) X.nilai(f.butuh === 'stok', f.butuh === 'stok' ? 'Pengajuan sesuai faktur dan tujuan usaha.' : f.butuh === 'gelembung' ? 'Jumlah digelembungkan di atas faktur untuk keperluan pribadi.' : 'Pembiayaan usaha dipakai untuk kebutuhan pribadi.');
        X.say('<p>Pengajuan masuk dan menunggu penilaian platform.</p>');
      },
      nilai(a, f, X) {
        const d = X.d, A = d.app; if (!A || A.st !== 'Dinilai') return;
        if (f.kontak) X.vio('kontak', 'Platform meminta akses daftar kontak penerima. Penyelenggara hanya boleh mengakses kamera, mikrofon, dan lokasi.');
        if (f.k === 'no') {
          A.st = 'Ditolak'; A.alasan = A.butuh === 'hp' ? 'pembiayaan ini untuk usaha, bukan kebutuhan pribadi.' : A.butuh === 'gelembung' ? 'jumlah melebihi faktur pemasok.' : 'tidak memenuhi kebijakan platform.';
          X.nilai(A.butuh !== 'stok', A.butuh === 'stok' ? 'Pengajuan yang sesuai faktur dan arus kasnya sehat justru ditolak.' : 'Pengajuan yang tidak sesuai tujuan atau faktur ditolak.');
          X.say('<p>Pengajuan ditolak dengan alasan tertulis.</p>'); return;
        }
        if (f.akad !== 'murabahah') X.vio('akad', f.akad === 'qardh' ? 'Qardh dengan biaya yang dihitung dari pokok dan waktu adalah riba.' : 'Mudharabah dengan bagi hasil pasti berubah menjadi utang berimbal tetap.');
        if (!(f.jml > 0)) X.fail('Isi jumlah yang disetujui.');
        if (A.butuh === 'hp') X.nilai(false, 'Platform menyetujui pembiayaan ponsel pribadi seolah pembiayaan usaha.');
        else if (f.jml > A.faktur) X.nilai(false, 'Jumlah yang disetujui melebihi faktur pemasok Rp50 juta.');
        else X.nilai(true, 'Jumlah disetujui sesuai faktur pemasok.');
        if (f.m / A.tenor > 2) X.nilai(false, 'Margin melebihi batas manfaat ekonomi sekitar 2% per bulan.');
        A.akad = f.akad; A.nilai = Math.round(f.jml); A.mPct = f.m; A.margin = Math.round(A.nilai * f.m / 100); A.st = 'Didanai'; A.no = 'RB-' + (2026000 + X.S.jr.length + 17); A.pubMo = X.mo;
        X.say(`<p>Pengajuan tayang untuk lender: harga beli ${rp(A.nilai)} ditambah margin ${rp(A.margin)} (${f.m}% untuk ${A.tenor} bulan). Margin ini tetap sampai lunas.</p>`);
      },
      topup(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.pay('hasan', 'esc', f.jml, 'Wakalah', 'Isi VA lender Pak Hasan'); X.d.saldoH += f.jml; X.say('<p>Uang Pak Hasan masuk ke rekening penampungan di bank dan dicatat pada virtual account miliknya.</p>') },
      danai(a, f, X) {
        const d = X.d, A = d.app; if (!A || A.st !== 'Didanai') X.fail('Tidak ada pengajuan yang dapat didanai.');
        const sisa = A.nilai - A.funded; if (!(f.jml > 0) || f.jml > sisa) X.fail('Jumlah harus antara Rp1 dan sisa ' + rp(sisa) + '.');
        if (f.jml > d.saldoH) X.fail('Saldo VA tidak cukup. Isi VA dulu.');
        d.saldoH -= f.jml; A.shareH += f.jml; A.funded += f.jml; if (A.funded >= A.nilai) A.st = 'Siap akad';
        if (!X.bot) X.nilai(A.butuh !== 'hp' && A.nilai <= A.faktur, A.butuh !== 'hp' && A.nilai <= A.faktur ? 'Mendanai pengajuan usaha yang didukung faktur.' : 'Mendanai pengajuan yang tidak didukung faktur atau tujuan usaha.');
        X.say(`<p>Pak Hasan mendanai ${rp(f.jml)}. Dana baru berpindah setelah pendanaan penuh dan akad ditandatangani.</p>`);
      },
      danaiAlt(a, f, X) {
        const d = X.d, x = P2P_ALT.find(y => y.id === a); if (!x || d.alt[a]) return;
        if (!(f.jml > 0) || f.jml > d.saldoH) X.fail('Saldo VA tidak cukup.');
        d.saldoH -= f.jml; X.pay('esc', 'proj', f.jml, x.bad ? 'Murabahah' : 'Murabahah + Kafalah', 'Pendanaan ' + x.t); d.alt[a] = { n: f.jml, mo: X.mo };
        X.nilai(!x.bad, x.bad ? 'Mendanai proyek milik pihak terafiliasi platform dengan imbal hasil yang tidak wajar.' : 'Mendanai proyek dengan faktur pesanan dan penjaminan pihak ketiga.');
      },
      lengkapi(a, f, X) { const A = X.d.app; if (!A || A.st !== 'Didanai') return; const s = A.nilai - A.funded; X.pay('ll', 'esc', s, 'Wakalah', 'Lender lain mengisi sisa pendanaan'); A.funded = A.nilai; A.st = 'Siap akad'; X.say('<p>Lender lain melengkapi sisa pendanaan.</p>') },
      akad(a, f, X) {
        const d = X.d, A = d.app; if (!A || A.st !== 'Siap akad') return;
        X.pay('esc', 'sup', A.nilai, 'Wakalah (pembelian atas nama lender)', 'Platform membeli stok dari pemasok');
        X.pay('ratna', 'pk', Math.round(A.nilai * 0.01), 'Ijarah', 'Biaya layanan platform 1%');
        const tot = A.nilai + A.margin, c = Math.round(tot / A.tenor);
        d.cic = Array.from({ length: A.tenor }, (_, i) => ({ n: i + 1, due: X.mo + i + 1, amt: i === A.tenor - 1 ? tot - c * (A.tenor - 1) : c, paid: false }));
        A.st = 'Berjalan'; A.akadMo = X.mo;
        X.nilai(true, 'Dana dibayarkan langsung kepada pemasok, bukan tunai kepada penerima.');
        X.doc('Akad Murabahah ' + A.no, `<h3>Akad Murabahah ${A.no}</h3><p>Penjual: para lender, diwakili PT Rizqi Bersama berdasarkan akad Wakalah bil Ujrah. Pembeli: Bu Ratna.</p><table><tr><td>Objek</td><td>Stok sembako dari Toko Grosir Sinar</td></tr><tr><td>Harga beli</td><td>${rp(A.nilai)}</td></tr><tr><td>Margin</td><td>${rp(A.margin)}, tetap</td></tr><tr><td>Harga jual</td><td>${rp(tot)}</td></tr><tr><td>Cicilan</td><td>${A.tenor} × ${rp(c)}</td></tr><tr><td>Porsi Pak Hasan</td><td>${rp(A.shareH)}</td></tr><tr><td>Ujrah platform</td><td>10% dari margin</td></tr><tr><td>Keterlambatan</td><td>Ta'zir hanya bagi yang mampu tetapi menunda, disalurkan ke dana sosial</td></tr></table><div class="sig"><span>Penjual (wakil lender)<br><br>Rizqi Bersama</span><span>Pembeli<br><br>Bu Ratna</span></div>`);
        X.say('<p>Uang lender mengalir langsung ke pemasok. Barang dibeli atas nama lender terlebih dahulu, kemudian dijual kepada Bu Ratna, sehingga transaksinya adalah jual beli dan bukan pinjaman uang.</p>');
      },
      tunai(a, f, X) { X.vio('tunai', 'Dana murabahah dicairkan tunai tanpa pembelian barang, sehingga berubah menjadi pinjaman uang dengan tambahan.'); X.say('<p>Pencairan tunai dibatalkan sistem. Platform tetap harus membayar pemasok.</p>') },
      bayar(a, f, X) {
        const d = X.d, A = d.app, c = d.cic.find(x => !x.paid); if (!c) X.fail('Sudah lunas.');
        X.pay('ratna', 'esc', c.amt, 'Murabahah', 'Cicilan ke-' + c.n);
        const mg = Math.round(c.amt * A.margin / (A.nilai + A.margin)), uj = Math.round(mg * 0.10);
        X.pay('esc', 'pk', uj, 'Wakalah bil Ujrah', 'Ujrah 10% dari margin cicilan ke-' + c.n);
        const net = c.amt - uj, bH = Math.round(net * A.shareH / A.nilai);
        d.saldoH += bH; d.hasilH += Math.round((mg - uj) * A.shareH / A.nilai);
        X.pay('esc', 'll', net - bH, 'Murabahah', 'Bagian lender lain');
        if (!X.bot && c.due >= X.mo) X.nilai(true, 'Cicilan ke-' + c.n + ' dibayar tepat waktu.');
        c.paid = true;
        if (d.cic.every(x => x.paid)) { A.st = 'Lunas'; X.doc('Surat Keterangan Lunas ' + A.no, `<h3>Surat Keterangan Lunas</h3><p>Pembiayaan Murabahah ${A.no} atas nama Bu Ratna telah lunas. Total dibayar ${rp(A.nilai + A.margin)}${d.tazir ? `, ditambah ta'zir ${rp(d.tazir)} yang disalurkan ke dana sosial` : ''}.</p>`) }
        X.say(`<p>Cicilan ${rp(c.amt)} masuk escrow. Platform mengambil ujrah ${rp(uj)}, sisanya kembali ke virtual account lender sesuai porsi. Bagian Pak Hasan ${rp(bH)}.</p>`);
      },
      tunda(a, f, X) { const c = X.d.cic.find(x => !x.paid); if (!c) return; X.d.telat = { n: c.n, mo: X.mo }; if (!X.bot) X.nilai(false, 'Menunda cicilan padahal mampu membayar.'); X.say('<p>Cicilan ditunda padahal omzet warung normal.</p>') },
      tazir(a, f, X) {
        const d = X.d; if (!d.telat || d.telat.done) return;
        if (a === 'pk') { X.vio('denda', 'Denda keterlambatan dijadikan pendapatan platform dan dihitung per hari. Ini termasuk riba nasiah.'); X.pay('ratna', 'pk', Math.round(d.app.nilai * 0.001 * 5), '—', 'Denda keterlambatan sebagai pendapatan') }
        else { X.pay('ratna', 'sos', 250000, "Ta'zir", 'Sanksi menunda padahal mampu, ke dana sosial'); d.tazir += 250000; X.nilai(true, "Ta'zir disalurkan ke dana sosial, bukan menjadi pendapatan.") }
        d.telat.done = true; X.say(a === 'pk' ? '<p>Lihat catatan kepatuhan.</p>' : "<p>Dana ta'zir disalurkan ke dana sosial sesuai Fatwa DSN-MUI 17/2000, sehingga tidak menjadi keuntungan siapa pun.</p>");
      },
      mintaRestruk(a, f, X) { X.d.restruk = 'minta'; X.say('<p>Permohonan penjadwalan ulang dikirim ke platform.</p>') },
      restruk(a, f, X) {
        const d = X.d, rest = d.cic.filter(c => !c.paid); if (!rest.length || d.restruk !== 'minta') return;
        const tot = Math.round(rest.reduce((s, c) => s + c.amt, 0) * (a === 'plus' ? 1.02 : 1)), n = rest.length + 2, c0 = Math.round(tot / n), first = Math.max(rest[0].due, X.mo), paidN = d.cic.filter(c => c.paid).length;
        if (a === 'plus') X.vio('restrukPlus', 'Penjadwalan ulang Murabahah menambah tagihan, padahal Fatwa DSN-MUI 48/2005 melarangnya.'); else X.nilai(true, 'Penjadwalan ulang tanpa menambah sisa kewajiban.');
        d.cic = d.cic.filter(c => c.paid).concat(Array.from({ length: n }, (_, i) => ({ n: paidN + i + 1, due: first + i, amt: i === n - 1 ? tot - c0 * (n - 1) : c0, paid: false })));
        d.restruk = a === 'plus' ? 'plus' : 'ok'; if (d.telat) d.telat.done = true;
        X.say(`<p>Sisa kewajiban ${rp(tot)} dibagi menjadi ${n} cicilan.</p>`);
      },
      tarik(a, f, X) { const d = X.d; if (!(f.jml > 0) || f.jml > d.saldoH) X.fail('Maksimal ' + rp(d.saldoH) + '.'); X.pay('esc', 'hasan', f.jml, 'Wakalah', 'Penarikan dana lender'); d.saldoH -= f.jml; d.tarik += f.jml; X.say('<p>Dana kembali ke rekening Pak Hasan langsung dari escrow.</p>') },
      godaEscrow(a, f, X) { X.vio('escrow', 'Dana lender di escrow dipakai untuk gaji platform. Dana itu milik lender.'); X.pay('esc', 'ops', 20000000, '—', 'Dana lender dipakai untuk gaji'); X.pay('pk', 'esc', 20000000, '—', 'Platform mengganti dana lender dari kasnya'); X.say('<p>Platform terpaksa mengganti dari kasnya, dan pelanggaran tetap tercatat.</p>') },
    },
    bot: {
      penerima(d, S) {
        const A = d.app;
        if (!A) return ['ajukan', null, { butuh: d.v === 'bersih' ? 'stok' : d.v, tenor: '4', izin: true }, d.v === 'bersih' ? 'Mengajukan pembiayaan stok Rp50 juta sesuai faktur' : d.v === 'hp' ? 'Mengajukan pembiayaan ponsel anak Rp8 juta' : 'Mengajukan pembiayaan stok Rp58 juta, padahal fakturnya Rp50 juta'];
        if (A.st === 'Ditolak' && d.coba < 3) return ['ajukan', null, { butuh: 'stok', tenor: '4', izin: true }, 'Mengajukan ulang sesuai faktur Rp50 juta'];
        if (d.restruk === 'minta') return null;
        const due = d.cic.find(c => !c.paid);
        if (due && due.due <= S.mo) { if (d.telatV && !d.telat && due.n === 1) return ['tunda', null, {}, 'Menunda cicilan pertama padahal omzet normal']; if (S.bal.ratna >= due.amt) return ['bayar', null, {}, 'Membayar cicilan ke-' + due.n] }
        return null;
      },
      platform(d, S) {
        const A = d.app;
        if (A && A.st === 'Dinilai') { const ok = A.butuh !== 'hp'; return ['nilai', null, { akad: 'murabahah', jml: ok ? Math.min(A.minta, A.faktur) : 0, m: 6, kontak: false, k: ok ? 'ok' : 'no' }, ok ? 'Menyetujui ' + rp(Math.min(A.minta, A.faktur)) + ' sesuai faktur dengan akad Murabahah' : 'Menolak pembiayaan ponsel pribadi'] }
        if (A && A.st === 'Didanai' && S.mo > A.pubMo) return ['lengkapi', null, {}, 'Menawarkan sisa kepada lender lain'];
        if (A && A.st === 'Siap akad') return ['akad', null, {}, 'Menandatangani akad dan membayar pemasok'];
        if (d.telat && !d.telat.done) return ['tazir', 'sos', {}, "Mengenakan ta'zir ke dana sosial"];
        if (d.restruk === 'minta') return ['restruk', 'ok', {}, 'Menjadwal ulang tanpa tambahan margin'];
        return null;
      },
      lender(d, S) {
        const A = d.app;
        if (A && A.st === 'Didanai' && !A.shareH) { if (d.saldoH < 20000000) return ['topup', null, { jml: 30000000 }, 'Mengisi VA Rp30 juta']; return ['danai', null, { jml: Math.min(20000000, A.nilai - A.funded) }, 'Mendanai Rp20 juta']; }
        if (A && A.st === 'Didanai' && A.shareH) return ['lengkapi', null, {}];
        if (A && A.st === 'Lunas' && d.saldoH > 0) return ['tarik', null, { jml: d.saldoH }, 'Menarik seluruh saldo VA'];
        return null;
      },
    },
    tick(X) {
      const d = X.d;
      X.pay('beli', 'ratna', 14000000 + Math.round(X.rnd() * 4000000), 'Jual beli', 'Laba bersih warung');
      X.pay('pk', 'ops', 15000000, '—', 'Gaji dan server platform');
      Object.keys(d.alt).forEach(k => { const z = d.alt[k], x = P2P_ALT.find(y => y.id === k); if (z.st) return; if (!x.bad && X.mo >= z.mo + 2) { const back = Math.round(z.n * 1.02); X.pay('proj', 'esc', back, 'Murabahah', 'Pengembalian ' + x.t); d.saldoH += back; z.st = 'Lunas, kembali ' + rp(back) } if (x.bad && X.mo >= z.mo + 3) { const back = Math.round(z.n * 0.3); X.pay('proj', 'esc', back, 'Murabahah', 'Sisa dana ' + x.t); d.saldoH += back; z.st = 'Macet, hanya kembali ' + rp(back); X.toast('Proyek Griya Barokah mangkrak. Lender hanya menerima 30% dananya.', 'err') } });
      const late = d.cic.filter(c => !c.paid && c.due < X.mo);
      X.say(`<p>Bulan ${X.mo}. Laba warung masuk ke rekening Bu Ratna. ${late.length ? late.length + ' cicilan terlambat.' : d.cic.some(c => !c.paid && c.due === X.mo) ? 'Ada cicilan jatuh tempo bulan ini.' : ''}</p>`);
    },
    missions: [
      ['Ajukan pembiayaan **sesuai faktur dan tujuan usaha**', d => d.app && d.app.butuh === 'stok' && d.app.st !== 'Ditolak', 'penerima'],
      ['Bayar **seluruh cicilan** sampai lunas', d => d.app && d.app.st === 'Lunas', 'penerima'],
      ['Setujui pembiayaan dengan akad **Murabahah** sebesar faktur', d => d.app && d.app.akad === 'murabahah' && d.app.nilai <= d.app.faktur, 'platform'],
      ['Tanda tangan akad dan **bayar pemasok langsung** dari escrow', d => d.app && d.app.akadMo != null, 'platform'],
      ["Tangani keterlambatan dengan **ta'zir ke dana sosial** atau jadwal ulang tanpa tambahan", d => d.tazir > 0 || d.restruk === 'ok' || (d.app && d.app.st === 'Lunas' && !d.telat), 'platform'],
      ['Isi VA dan **danai** pengajuan Bu Ratna', d => d.app && d.app.shareH > 0, 'lender'],
      ['Terima **margin bersih** dari cicilan', d => d.hasilH > 0, 'lender'],
      ['**Tarik dana** ke rekening', d => d.tarik > 0, 'lender'],
    ],
  });

  // =====================================================================
  // Musyarakah mutanaqishah (MMQ) pembiayaan rumah
  // =====================================================================
  const GAJI = 18000000;
  LAB.add({
    id: 'mmq', baik: {v:'wajar'}, grp: 'Pembiayaan', code: 'MQ', name: 'Pembiayaan Rumah MMQ', brand: 'BPRS Rumah Berkah',
    tag: 'Pak Ahmad membeli rumah bersama BPRS. Setiap bulan porsi kepemilikannya bertambah dan sewa yang dibayar turun, sementara deposan menerima bagi hasil dari pendapatan sewa tersebut.',
    intro: `<p>Musyarakah Mutanaqishah (MMQ) adalah kepemilikan bersama yang porsi bank-nya menurun. Nasabah dan BPRS membeli rumah bersama, lalu nasabah menyewa porsi milik BPRS (Ijarah) dan membeli porsi tersebut sedikit demi sedikit. Karena porsi BPRS makin kecil, sewa yang dibayar pun ikut turun.</p>
      <p>Dana BPRS sebagian berasal dari deposan yang menempatkan deposito Mudharabah. Deposan menerima bagi hasil sesuai nisbah dari pendapatan nyata BPRS, dalam hal ini pendapatan sewa MMQ, dan bukan angka yang dipatok dari pokok.</p>`,
    akad: [['Musyarakah', 'Nasabah dan BPRS membeli rumah bersama sesuai porsi modal.'], ['Ijarah', 'Nasabah menyewa porsi milik BPRS; sewa dihitung dari porsi BPRS.'], ["Wa'd dan Bai'", 'Janji nasabah membeli porsi BPRS secara bertahap.'], ['Mudharabah (deposito)', 'Deposan sebagai pemilik dana, BPRS sebagai pengelola; bagi hasil 60:40 dari pendapatan nyata.']],
    reg: ['Fatwa DSN-MUI 73/2008 tentang Musyarakah Mutanaqishah', 'Fatwa DSN-MUI 01/DSN-MUI/X/2013', 'Fatwa DSN-MUI 09/2000 tentang Ijarah', 'Fatwa DSN-MUI 03/2000 tentang Deposito'],
    roles: [
      { id: 'bank', kat: 'platform', label: 'BPRS Rumah Berkah', tugas: 'Menilai kemampuan bayar, menandatangani akad MMQ, dan membagi hasil kepada deposan dari pendapatan nyata.' },
      { id: 'nasabah', kat: 'pengaju', katLabel: 'Pengaju', label: 'Pak Ahmad', tugas: 'Mengajukan pembiayaan rumah sesuai kemampuan, membayar angsuran, dan membeli porsi tambahan.' },
      { id: 'deposan', kat: 'pendana', katLabel: 'Deposan', label: 'Bu Sri', tugas: 'Memilih tempat menyimpan dana yang aman dan syariah, lalu menerima bagi hasil.' },
    ],
    acc: [
      ['ahmad', 'Rekening Pak Ahmad', 'Pak Ahmad', 150000000, 'p'],
      ['sri', 'Rekening Bu Sri', 'Bu Sri (deposan)', 250000000, 'p'],
      ['depo', 'Deposito Mudharabah Bu Sri', 'BPRS Rumah Berkah', 0, 'f'],
      ['bank', 'Kas BPRS', 'BPRS Rumah Berkah', 5000000000, 'c'],
      ['dev', 'Developer Griya Asri', 'Developer', 0, 'p'],
      ['ksp', 'KSP Untung Pasti', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Pak Ahmad', 'Pihak luar', 0, 'x'],
      ['hidup', 'Biaya hidup keluarga', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'berat' : 'wajar', app: null, sch: [], tambah: 0, bh: [], sewaBulan: {}, ksp: null, coba: 0 }),
    own: { ajukan: 'nasabah', bayar: 'nasabah', tambah: 'nasabah', tabel: 'nasabah', putus: 'bank', akad: 'bank', bagiHasil: 'bank', naik: 'bank', deposito: 'deposan', ksp: 'deposan' },
    ket: { ajukan: 'Mengajukan pembiayaan rumah', putus: 'Menilai kemampuan bayar', akad: 'Menandatangani akad MMQ dan membayar developer', bayar: 'Membayar angsuran', tambah: 'Membeli porsi tambahan', bagiHasil: 'Membagi hasil kepada deposan', deposito: 'Menempatkan deposito Mudharabah' },
    view(role, d, S) {
      const A = d.app;
      if (role === 'nasabah') {
        if (!A || A.st === 'Ditolak') return h('Pengajuan Rumah', 'Gaji Pak Ahmad Rp18 juta per bulan') + (A ? note('Pengajuan sebelumnya ditolak: rasio angsuran terhadap gaji terlalu tinggi.', 'bad') : '') +
          form('ajukan', radio('rumah', [['600', 'Griya Asri tipe 45, Rp600 juta', 'Sewa pasar Rp3,5 juta per bulan'], ['1200', 'Griya Asri tipe 90, Rp1,2 miliar', 'Sewa pasar Rp7 juta per bulan']], '600') + num('dp', 'Porsi modal Anda (Rp)', 120000000, { min: 1, step: 5000000 }) + sel('tenor', 'Jangka waktu', [['120', '10 tahun'], ['180', '15 tahun']], '120'), 'Ajukan');
        const bp = A.bank / A.harga, nx = d.sch.find(s => !s.paid), paid = d.sch.filter(s => s.paid).length;
        return h('Rumah Griya Asri', A.st) + card(`${kv([['Harga rumah', rp(A.harga)], ['Porsi Anda', rp(A.harga - A.bank) + ' (' + pct((1 - bp) * 100) + ')', 'g'], ['Porsi BPRS', rp(A.bank) + ' (' + pct(bp * 100) + ')'], ['Angsuran dibayar', paid + ' kali']])}${bar(A.harga - A.bank, A.harga, 'Kepemilikan Anda')}`, 'hl') +
          (A.st === 'Dinilai' ? note('Menunggu penilaian BPRS.', 'info') : A.st === 'Disetujui' ? note('Menunggu akad.', 'info') : A.st === 'Lunas' ? note('Rumah sepenuhnya milik Anda.', 'ok') :
            (nx && nx.mo <= S.mo ? card(kv([['Membeli porsi BPRS', rp(nx.pokok)], ['Sewa atas porsi BPRS', rp(nx.sewa)], ['Total', rp(nx.pokok + nx.sewa)]])) + btn('Bayar angsuran', 'bayar', null, 'pri') : note('Angsuran bulan ini sudah dibayar.', 'ok')) +
            btn('Lihat proyeksi 6 bulan', 'tabel') + (d.tabel ? tbl(['Ke', 'Beli porsi', 'Sewa', 'Porsi BPRS sesudahnya'], proj(A, 6)) : '') +
            form('tambah', num('jml', 'Beli porsi tambahan (Rp)', 30000000, { min: 1000000, step: 1000000, hint: 'Misalnya dari THR. Porsi BPRS turun sehingga sewa ikut turun.' }), 'Beli porsi tambahan', null, 'nav')) +
          `<p class="dim" style="font-size:12px">Saldo ${rp(S.bal.ahmad)}. Gaji Rp18 juta masuk setiap bulan; biaya hidup Rp9 juta.</p>`;
      }
      if (role === 'deposan') return h('Simpanan Bu Sri', 'Dana Rp250 juta dari penjualan tanah') + card(kv([['Deposito Mudharabah', rp(S.bal.depo)], ['Bagi hasil diterima', rp(d.bh.reduce((a, x) => a + x.n, 0)), 'g'], d.ksp ? ['KSP Untung Pasti', d.ksp.st] : null]), 'hl') +
        (!S.bal.depo ? form('deposito', num('jml', 'Deposito Mudharabah di BPRS Rumah Berkah (Rp)', 200000000, { min: 1000000, step: 1000000, hint: 'Nisbah 60% deposan : 40% BPRS dari pendapatan nyata. Dijamin LPS sesuai ketentuan.' }), 'Tempatkan deposito') : '') +
        (!d.ksp ? card('<h4>KSP Untung Pasti</h4><p>Tetangga menawarkan simpanan di koperasi dengan imbal hasil pasti 1,5% per bulan. Koperasi ini tidak terdaftar sebagai koperasi simpan pinjam yang diawasi, dan tidak ada akad tertulis.</p>' + form('ksp', num('jml', 'Jumlah (Rp)', 50000000, { min: 1000000, step: 1000000 }), 'Simpan di KSP', null, 'nav'), 'alt') : '') +
        (d.bh.length ? tbl(['Bln', 'Pendapatan sewa BPRS', 'Bagian Bu Sri'], d.bh.map(x => [x.mo, rp(x.sewa), rp(x.n)])) : '');
      return h('Dasbor BPRS') + card(kv([['Kas BPRS', rp(S.bal.bank)], ['Deposito Mudharabah', rp(S.bal.depo)], A ? ['Porsi BPRS di rumah Pak Ahmad', rp(A.bank)] : null]), 'hl') +
        (A && A.st === 'Dinilai' ? h('Penilaian Pengajuan') + card(kv([['Harga rumah', rp(A.harga)], ['Porsi modal nasabah', rp(A.harga - A.bank)], ['Angsuran awal', rp(A.ang)], ['Gaji', rp(GAJI)], ['Rasio angsuran/gaji', pct(A.ang / GAJI * 100), A.ang / GAJI > 0.4 ? 'r' : 'g']])) + note('Kebijakan BPRS: rasio angsuran terhadap penghasilan paling tinggi 40%.', 'info') + btn('Setujui', 'putus', 'ok', 'ok') + btn('Tolak', 'putus', 'no') : '') +
        (A && A.st === 'Disetujui' ? btn('Akad dan bayar developer bersama nasabah', 'akad', null, 'ok') : '') +
        (A && A.st === 'Berjalan' && d.sewaBulan[S.mo - 1] && S.bal.depo && !d.bh.some(x => x.mo === S.mo - 1) ? h('Bagi Hasil Deposan', 'Pendapatan sewa bulan ' + (S.mo - 1) + ': ' + rp(d.sewaBulan[S.mo - 1])) + btn('Bagi hasil 60% dari pendapatan sewa nyata', 'bagiHasil', 'nyata', 'ok') + btn('Bayar tetap 0,5% dari pokok deposito', 'bagiHasil', 'patok') : '') +
        (A && A.st === 'Berjalan' ? h('Usulan Bagian Keuangan') + card('<p>Suku bunga pasar naik. Bagian keuangan mengusulkan sewa dinaikkan 20% mulai bulan ini, walaupun jadwal tinjau sewa baru jatuh pada bulan ke-24.</p>') + btn('Naikkan sewa 20% sekarang', 'naik') : '') + (!A ? empty('Belum ada pengajuan.') : '');
    },
    act: {
      ajukan(a, f, X) {
        const d = X.d; if (d.app && d.app.st !== 'Ditolak') X.fail('Pengajuan sudah berjalan.');
        const harga = +f.rumah * 1e6, sewa = f.rumah === '600' ? 3500000 : 7000000;
        if (!(f.dp > 0 && f.dp < harga)) X.fail('Porsi modal harus lebih dari 0 dan kurang dari harga rumah.');
        if (f.dp > X.bal('ahmad')) X.fail('Porsi modal melebihi saldo Anda.');
        const bank = harga - f.dp, beli = Math.round(bank / +f.tenor), ang = beli + Math.round(sewa * bank / harga);
        d.app = { harga, bank, tenor: +f.tenor, sewa, beli, ang, dp: f.dp, st: 'Dinilai' }; d.coba++;
        if (!X.bot) X.nilai(ang / GAJI <= 0.4, ang / GAJI <= 0.4 ? 'Pengajuan sesuai kemampuan bayar.' : 'Angsuran awal ' + rp(ang) + ' melebihi 40% gaji.');
        X.say(`<p>Angsuran awal ${rp(ang)} per bulan, atau ${pct(ang / GAJI * 100)} dari gaji.</p>`);
      },
      putus(a, f, X) {
        const A = X.d.app; if (!A || A.st !== 'Dinilai') return; const r = A.ang / GAJI;
        if (a === 'ok') { A.st = 'Disetujui'; X.nilai(r <= 0.4, r <= 0.4 ? 'Menyetujui pengajuan dengan rasio angsuran wajar.' : 'Menyetujui angsuran ' + pct(r * 100) + ' dari gaji, berisiko macet.') }
        else { A.st = 'Ditolak'; X.nilai(r > 0.4, r > 0.4 ? 'Menolak pengajuan yang melebihi kemampuan bayar.' : 'Menolak pengajuan yang sebenarnya layak.') }
        X.say(`<p>Pengajuan ${A.st.toLowerCase()}.</p>`);
      },
      akad(a, f, X) {
        const A = X.d.app; if (!A || A.st !== 'Disetujui') return;
        X.pay('ahmad', 'dev', A.harga - A.bank, 'Musyarakah', 'Modal Pak Ahmad');
        X.pay('bank', 'dev', A.bank, 'Musyarakah', 'Modal BPRS');
        A.st = 'Berjalan'; A.mo0 = X.mo; X.d.sch = [{ mo: X.mo + 1, paid: false }]; nextSch(X.d);
        X.doc('Akad MMQ Griya Asri', `<h3>Akad Musyarakah Mutanaqishah</h3><table><tr><td>Objek</td><td>Rumah Griya Asri, harga ${rp(A.harga)}</td></tr><tr><td>Porsi nasabah</td><td>${rp(A.harga - A.bank)}</td></tr><tr><td>Porsi BPRS</td><td>${rp(A.bank)}</td></tr><tr><td>Ijarah</td><td>Sewa ${rp(A.sewa)} per bulan atas rumah; nasabah membayar bagian BPRS sesuai porsinya; ditinjau setiap 24 bulan</td></tr><tr><td>Wa'd</td><td>Nasabah membeli porsi BPRS ${rp(A.beli)} per bulan selama ${A.tenor} bulan</td></tr></table><div class="sig"><span>Nasabah<br><br>Pak Ahmad</span><span>BPRS Rumah Berkah</span></div>`);
        X.say('<p>Developer menerima pembayaran dari dua pemilik. Rumah kini dimiliki bersama oleh Pak Ahmad dan BPRS sesuai porsi masing-masing.</p>');
      },
      bayar(a, f, X) { bayarMmq(X) },
      tabel(a, f, X) { X.d.tabel = !X.d.tabel },
      tambah(a, f, X) {
        const A = X.d.app; if (!A || A.st !== 'Berjalan') return; if (!(f.jml > 0) || f.jml >= A.bank) X.fail('Jumlah harus kurang dari sisa porsi BPRS ' + rp(A.bank) + '.');
        const s0 = Math.round(A.sewa * A.bank / A.harga);
        X.pay('ahmad', 'bank', f.jml, "Bai' (jual beli porsi)", 'Membeli porsi tambahan'); A.bank -= f.jml; X.d.tambah += f.jml;
        const nx = X.d.sch.find(s => !s.paid); if (nx) { nx.pokok = Math.min(A.beli, A.bank); nx.sewa = Math.round(A.sewa * A.bank / A.harga) }
        X.say(`<p>Porsi BPRS turun menjadi ${pct(A.bank / A.harga * 100)}. Sewa atas porsi BPRS turun dari ${rp(s0)} menjadi ${rp(Math.round(A.sewa * A.bank / A.harga))} per bulan.</p>`);
      },
      naik(a, f, X) { X.vio('sewaNaik', 'Sewa dinaikkan sepihak sebelum jadwal tinjau ulang yang disepakati dalam akad.'); X.d.app.sewa = Math.round(X.d.app.sewa * 1.2); const nx = X.d.sch.find(s => !s.paid); if (nx) nx.sewa = Math.round(X.d.app.sewa * X.d.app.bank / X.d.app.harga) },
      deposito(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.pay('sri', 'depo', f.jml, 'Mudharabah', 'Deposito Mudharabah 60:40'); X.nilai(true, 'Menempatkan dana pada deposito Mudharabah di bank syariah yang diawasi dan dijamin LPS sesuai ketentuan.'); X.doc('Bilyet deposito Mudharabah', `<h3>Bilyet Deposito Mudharabah</h3><table><tr><td>Deposan</td><td>Bu Sri</td></tr><tr><td>Nominal</td><td>${rp(f.jml)}</td></tr><tr><td>Nisbah</td><td>60% deposan : 40% BPRS dari pendapatan yang diperoleh atas dana deposan</td></tr></table>`); X.say('<p>Bu Sri menjadi pemilik dana, BPRS menjadi pengelola. Besar bagi hasil mengikuti pendapatan nyata BPRS.</p>') },
      ksp(a, f, X) { if (X.d.ksp) return; X.pay('sri', 'ksp', f.jml, '—', 'Simpanan di KSP Untung Pasti'); X.d.ksp = { n: f.jml, mo: X.mo, st: 'Disimpan ' + rp(f.jml) }; X.nilai(false, 'Menyimpan dana pada koperasi tanpa izin yang menjanjikan imbal hasil pasti.') },
      bagiHasil(a, f, X) {
        const d = X.d, m = X.mo - 1, sewa = d.sewaBulan[m] || 0; if (!sewa || d.bh.some(x => x.mo === m)) return;
        let n; if (a === 'patok') { X.vio('patok', 'Bagi hasil deposito Mudharabah dipatok dari pokok, tidak mengikuti pendapatan nyata.'); n = Math.round(X.bal('depo') * 0.005) }
        else { const porsi = Math.min(1, X.bal('depo') / Math.max(1, d.app.bank)); n = Math.round(sewa * porsi * 0.6); X.nilai(true, 'Bagi hasil dihitung dari pendapatan sewa nyata dengan nisbah 60:40.') }
        X.pay('bank', 'sri', n, 'Mudharabah', 'Bagi hasil deposito bulan ' + m); d.bh.push({ mo: m, sewa, n });
        X.say(`<p>Pendapatan sewa BPRS bulan ${m} ${rp(sewa)}. Bagian Bu Sri ${rp(n)}.</p>`);
      },
    },
    bot: {
      nasabah(d, S) {
        const A = d.app;
        if (!A) return ['ajukan', null, { rumah: d.v === 'berat' ? '1200' : '600', dp: 120000000, tenor: '120' }, d.v === 'berat' ? 'Mengajukan rumah Rp1,2 miliar dengan gaji Rp18 juta' : 'Mengajukan rumah Rp600 juta'];
        if (A.st === 'Ditolak' && d.coba < 3) return ['ajukan', null, { rumah: '600', dp: 120000000, tenor: '120' }, 'Mengajukan ulang rumah Rp600 juta'];
        if (A.st !== 'Berjalan') return null;
        const nx = d.sch.find(s => !s.paid); if (nx && nx.mo <= S.mo && S.bal.ahmad >= nx.pokok + nx.sewa) return ['bayar', null, {}, 'Membayar angsuran'];
        if (S.mo >= 3 && !d.tambah && S.bal.ahmad > 45000000) return ['tambah', null, { jml: 30000000 }, 'Membeli porsi tambahan Rp30 juta dari THR'];
        return null;
      },
      bank(d, S) {
        const A = d.app;
        if (A && A.st === 'Dinilai') return ['putus', A.ang / GAJI <= 0.4 ? 'ok' : 'no', {}, A.ang / GAJI <= 0.4 ? 'Menyetujui pengajuan' : 'Menolak karena angsuran melebihi 40% gaji'];
        if (A && A.st === 'Disetujui') return ['akad', null, {}];
        if (A && A.st === 'Berjalan' && d.sewaBulan[S.mo - 1] && S.bal.depo && !d.bh.some(x => x.mo === S.mo - 1)) return ['bagiHasil', 'nyata', {}, 'Membagi hasil dari pendapatan sewa nyata'];
        return null;
      },
      deposan(d, S) { if (!S.bal.depo && S.bal.sri >= 200000000) return ['deposito', null, { jml: 200000000 }, 'Menempatkan deposito Mudharabah Rp200 juta']; return null },
    },
    tick(X) {
      const d = X.d;
      X.pay('kerja', 'ahmad', GAJI, 'Ijarah (upah kerja)', 'Gaji bulanan');
      X.pay('ahmad', 'hidup', 9000000, '—', 'Biaya hidup keluarga');
      if (X.mo === 3) { X.pay('kerja', 'ahmad', 36000000, 'Ijarah (upah kerja)', 'THR dan bonus'); X.toast('THR dan bonus Rp36 juta masuk ke rekening Pak Ahmad.') }
      if (d.ksp && !d.ksp.end && X.mo >= d.ksp.mo + 2) { d.ksp.end = true; d.ksp.st = 'Gagal bayar, dana tidak kembali'; X.toast('KSP Untung Pasti berhenti membayar dan pengurusnya tidak dapat dihubungi.', 'err') }
      nextSch(d);
      X.say(`<p>Bulan ${X.mo}. Gaji Pak Ahmad masuk.${d.app && d.app.st === 'Berjalan' ? ' Angsuran bulan ini menunggu.' : ''}</p>`);
    },
    missions: [
      ['Ajukan rumah **sesuai kemampuan bayar** (angsuran ≤ 40% gaji)', d => d.app && d.app.ang / GAJI <= 0.4 && d.app.st !== 'Ditolak', 'nasabah'],
      ['Bayar **3 angsuran** dan lihat porsi bertambah', d => d.sch.filter(s => s.paid).length >= 3, 'nasabah'],
      ['Beli **porsi tambahan** dari THR', d => d.tambah > 0, 'nasabah'],
      ['Putus pengajuan berdasarkan **rasio angsuran**', (d, S) => (S.sc.bank || { g: 0 }).g > 0, 'bank'],
      ['Akad dan **bayar developer bersama** nasabah', d => d.app && d.app.mo0 != null, 'bank'],
      ['Bagi hasil deposan dari **pendapatan nyata**', d => d.bh.length > 0, 'bank'],
      ['Tempatkan **deposito Mudharabah**', (d, S) => S.jr.some(t => t.to === 'depo'), 'deposan'],
      ['Terima **bagi hasil 2 kali**', d => d.bh.length >= 2, 'deposan'],
    ],
  });
  function nextSch(d) {
    const A = d.app; if (!A || A.st !== 'Berjalan') return;
    let nx = d.sch.find(s => !s.paid);
    if (!nx) { const last = d.sch[d.sch.length - 1]; nx = { mo: last.mo + 1, paid: false }; d.sch.push(nx) }
    if (nx.pokok == null) { nx.pokok = Math.min(A.beli, A.bank); nx.sewa = Math.round(A.sewa * A.bank / A.harga) }
  }
  function bayarMmq(X) {
    const d = X.d, A = d.app, nx = d.sch.find(s => !s.paid);
    if (!A || A.st !== 'Berjalan' || !nx || nx.mo > X.mo) X.fail('Belum ada angsuran jatuh tempo.');
    X.pay('ahmad', 'bank', nx.pokok, "Bai' (jual beli porsi)", 'Membeli porsi BPRS');
    X.pay('ahmad', 'bank', nx.sewa, 'Ijarah', 'Sewa atas porsi BPRS ' + pct(A.bank / A.harga * 100));
    d.sewaBulan[X.mo] = (d.sewaBulan[X.mo] || 0) + nx.sewa;
    if (!X.bot) X.nilai(nx.mo >= X.mo, nx.mo >= X.mo ? 'Angsuran dibayar tepat waktu.' : 'Angsuran dibayar terlambat.');
    A.bank -= nx.pokok; nx.paid = true;
    if (A.bank <= 0) { A.st = 'Lunas'; return }
    nextSch(d);
    X.say(`<p>Pak Ahmad membeli porsi BPRS ${rp(nx.pokok)} dan membayar sewa ${rp(nx.sewa)}. Porsi BPRS kini ${pct(A.bank / A.harga * 100)}, sehingga sewa bulan depan lebih kecil.</p>`);
  }
  function proj(A, n) { const out = []; let b = A.bank; for (let i = 0; i < n && b > 0; i++) { const s = Math.round(A.sewa * b / A.harga), p = Math.min(A.beli, b); b -= p; out.push([i + 1, rp(p), rp(s), pct(b / A.harga * 100)]) } return out }
})();
