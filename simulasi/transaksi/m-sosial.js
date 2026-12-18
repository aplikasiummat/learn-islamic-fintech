/* Model sosial: donation-based crowdfunding dan zakat + wakaf uang digital */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, esc, bar } = H;

  // =====================================================================
  // 9. Donation-based crowdfunding
  // =====================================================================
  LAB.add({
    id: 'dbcf', grp: 'Keuangan Sosial', icon: '💝', name: 'Donasi Digital (DBCF)', brand: 'Peduli Bersama',
    tag: 'Yayasan menggalang **biaya sekolah 25 anak yatim**. Buat kampanye berizin, donasi, cairkan bertahap dengan laporan, dan lihat ke mana setiap rupiah pergi.',
    intro: `<p>Platform donasi mempertemukan <b>penggalang</b> (yayasan) dengan <b>donatur</b>. Pengumpulan sumbangan dari masyarakat memerlukan <b>izin pengumpulan uang dan barang (PUB)</b>. Donasi ditampung di <b>rekening kampanye yang terpisah</b>, dicairkan bertahap sesuai rencana anggaran, dan setiap pencairan diikuti laporan. Biaya operasional pengumpulan dibatasi dan harus diungkap.</p>`,
    akad: [['Hibah/sedekah', 'Donatur memberikan dana untuk tujuan kampanye; dana menjadi amanah yang terikat tujuan.'], ['Wakalah', 'Platform dan yayasan bertindak sebagai wakil donatur untuk menyalurkan dana.'], ['Ujrah/biaya operasional', 'Sebagian kecil dana untuk biaya pengumpulan, besarnya diungkap di halaman kampanye.']],
    reg: ['UU 9/1961 Pengumpulan Uang atau Barang', 'PP 29/1980 Pelaksanaan Pengumpulan Sumbangan (biaya paling banyak 10%)', 'Permensos 8/2021 Penyelenggaraan PUB', 'Fatwa DSN-MUI 117/2018 (wakalah)'],
    roles: [['donatur', 'Donatur (Aisyah)', '🙋‍♀️'], ['yayasan', 'Penggalang (Yayasan)', '🏫'], ['platform', 'Platform', '💻']],
    acc: [
      ['aisyah', 'Rekening Aisyah', 'Aisyah (donatur)', 5000000, 'p'],
      ['kamp', 'Rekening kampanye (terpisah)', 'Platform Peduli Bersama', 0, 'e'],
      ['pk', 'Kas platform', 'Platform Peduli Bersama', 100000000, 'c'],
      ['yay', 'Rekening program Yayasan Rumah Harapan', 'Yayasan', 0, 'e'],
      ['ykas', 'Kas operasional yayasan', 'Yayasan', 20000000, 'c'],
      ['sek', 'Rekening sekolah (biaya 25 anak)', 'Penerima manfaat', 0, 'p'],
      ['pg', 'Penyedia payment gateway', 'Pihak luar', 0, 'x'],
      ['dl', 'Donatur lain', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, k: null, don: [], cair: [], lap: [], tahap: 0 }),
    view(role, d, S) {
      const K = d.k;
      if (role === 'yayasan') {
        if (!K) return h('Buat kampanye', 'Yayasan Rumah Harapan') + form('buat', txt('judul', 'Judul', 'Biaya Sekolah 25 Anak Yatim Tahun Ajaran Baru') + num('target', 'Target (Rp)', 150000000, { min: 10000000, step: 1000000, hint: 'RAB: 25 anak × Rp6 juta (SPP, seragam, buku).' }) +
          sel('pub', 'Izin pengumpulan uang dan barang (PUB)', [['ada', 'Ada: izin PUB Kemensos nomor 123/HUK-PS/2026 (fiktif)'], ['belum', 'Belum ada, diurus nanti']], 'ada') + chk('foto', 'Memakai foto anak dengan izin tertulis wali dan wajah disamarkan', true), 'Ajukan kampanye');
        const tersedia = S.bal.yay;
        return h(esc(K.judul), K.st) + card(kv([['Terkumpul', rp(K.terkumpul)], ['Sudah dicairkan', rp(d.cair.reduce((a, c) => a + c.net, 0))], ['Di rekening program', rp(tersedia)], ['Laporan', d.lap.length + ' terbit']]), 'hl') +
          (K.st === 'Tayang' && K.terkumpul > 0 && d.tahap < 2 && !(d.tahap === 1 && d.lap.length < 1) && !K.minta ? btn('Ajukan pencairan tahap ' + (d.tahap + 1) + ' (50% RAB)', 'minta', null, 'pri') : '') +
          (d.tahap === 1 && d.lap.length < 1 ? note('Tahap 2 hanya bisa diajukan setelah laporan tahap 1 terbit.', 'info') : '') + (K.minta ? note('Menunggu persetujuan platform.', 'info') : '') +
          (tersedia > 0 ? form('salur', num('jml', 'Salurkan ke sekolah (Rp)', tersedia, { min: 1, step: 1 }) + chk('lapor', 'Unggah kuitansi sekolah dan foto kegiatan sebagai laporan', true), 'Salurkan & laporkan') : '') +
          h('Aksi lain') + btn('Pakai Rp10 juta dana program untuk renovasi kantor yayasan', 'godaKantor', null, 'dng');
      }
      if (role === 'platform') return h('Dasbor platform', 'Peduli Bersama') + card(kv([['Rekening kampanye', rp(S.bal.kamp)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (K && K.st === 'Menunggu verifikasi' ? h('Verifikasi kampanye') + form('verif', chk('v1', 'Akta yayasan dan SK Kemenkum sah') + chk('v2', 'Izin PUB dicek ke Kemensos') + chk('v3', 'Survei ke 25 anak dan sekolahnya') + num('op', 'Biaya operasional platform (% dari dana dicairkan)', 5, { min: 0, max: 20, step: 0.5, hint: 'Diungkap di halaman kampanye. Batas biaya pengumpulan sumbangan 10%.' }), 'Tayangkan') : '') +
        (K && K.minta ? card(`<b>Permohonan pencairan tahap ${d.tahap + 1}</b>${kv([['Jumlah', rp(K.minta)], ['Biaya operasional ' + K.op + '%', rp(K.minta * K.op / 100)], ['Diterima yayasan', rp(K.minta * (1 - K.op / 100))]])}`) + btn('Setujui pencairan', 'cair', null, 'ok') : '') + (!K ? empty('Belum ada kampanye.') : '') +
        h('Aksi lain') + btn('Tempatkan dana kampanye di deposito atas nama platform', 'godaDepo', null, 'dng');
      // donatur
      return h('Peduli Bersama', 'Saldo ' + rp(S.bal.aisyah)) + (K && K.st === 'Tayang' ? card(`<h4>${esc(K.judul)}</h4><p class="dim">Yayasan Rumah Harapan · izin PUB terverifikasi · biaya operasional ${K.op}%</p>${bar(K.terkumpul, K.target, rp(K.terkumpul) + ' dari ' + rp(K.target))}`) +
        form('donasi', num('jml', 'Donasi (Rp)', 200000, { min: 10000, step: 10000 }) + num('tip', 'Dukungan sukarela untuk operasional platform (Rp)', 0, { min: 0, step: 1000, hint: 'Opsional, terpisah dari donasi.' }) + sel('metode', 'Bayar dengan', [['va', 'Virtual account (biaya Rp4.000)'], ['qris', 'QRIS (biaya 0,7%)']], 'qris'), 'Donasi sekarang') + btn('Donatur lain ikut berdonasi', 'lain', null, 'sm') +
        (d.lap.length ? h('Kabar penyaluran') + d.lap.map(l => card(`<b>Laporan bulan ${l.mo}</b><p>${rp(l.n)} disalurkan ke sekolah untuk ${l.anak} anak. Kuitansi dan foto tersedia.</p>`)).join('') : '') : empty('Belum ada kampanye yang tayang.'));
    },
    act: {
      buat(a, f, X) { if (f.pub !== 'ada') X.vio('pub', 'Menggalang sumbangan dari masyarakat tanpa izin PUB. UU 9/1961 mewajibkan izin.'); if (!f.foto) X.vio('foto', 'Memakai foto anak tanpa izin wali. Martabat penerima manfaat harus dijaga.'); X.d.k = { judul: f.judul, target: f.target, pub: f.pub, st: 'Menunggu verifikasi', terkumpul: 0 }; X.say('<p>Kampanye diajukan. Platform wajib memverifikasi yayasan, izin, dan penerima manfaat sebelum menayangkan.</p>') },
      verif(a, f, X) { const K = X.d.k; if (!f.v1 || !f.v2 || !f.v3) X.fail('Verifikasi belum lengkap.'); if (K.pub !== 'ada') X.fail('Izin PUB tidak ditemukan. Kampanye tidak boleh ditayangkan. Tekan Ulangi model ini lalu buat kampanye dengan izin PUB.'); if (f.op > 10) X.vio('op', 'Biaya operasional melebihi batas 10% biaya pengumpulan sumbangan.'); K.op = f.op; K.st = 'Tayang'; X.d.verif = true; X.say(`<p>Kampanye tayang dengan biaya operasional ${f.op}% yang diungkap kepada donatur.</p>`) },
      donasi(a, f, X) {
        const K = X.d.k, fee = f.metode === 'va' ? 4000 : Math.round(f.jml * 0.007);
        if (!(f.jml >= 10000)) X.fail('Minimal Rp10.000.');
        X.pay('aisyah', 'kamp', f.jml, 'Hibah (melalui wakil)', 'Donasi ' + K.judul.slice(0, 30));
        X.pay('aisyah', 'pg', fee, 'Ijarah', 'Biaya transaksi pembayaran');
        if (f.tip > 0) X.pay('aisyah', 'pk', f.tip, 'Hibah', 'Dukungan operasional platform');
        K.terkumpul += f.jml; X.d.don.push({ mo: X.mo, n: f.jml });
        X.doc('Bukti donasi ' + rp(f.jml), `<h3>Bukti Donasi</h3><table><tr><td>Donatur</td><td>Aisyah</td></tr><tr><td>Kampanye</td><td>${esc(K.judul)}</td></tr><tr><td>Donasi</td><td>${rp(f.jml)}</td></tr><tr><td>Biaya pembayaran</td><td>${rp(fee)} (dibayar donatur)</td></tr><tr><td>Dukungan platform</td><td>${rp(f.tip || 0)}</td></tr><tr><td>Biaya operasional saat pencairan</td><td>${K.op}%</td></tr></table>`);
        X.say(`<p>Donasi ${rp(f.jml)} masuk <b>rekening kampanye terpisah</b>, bukan kas platform. Biaya pembayaran ${rp(fee)} ditanggung donatur dan terlihat jelas.</p>`);
      },
      lain(a, f, X) { const K = X.d.k, s = K.target - K.terkumpul; if (s <= 0) return; X.pay('dl', 'kamp', s, 'Hibah (melalui wakil)', '1.480 donatur lain'); K.terkumpul = K.target; X.say('<p>Target tercapai berkat donatur lain.</p>') },
      minta(a, f, X) { const K = X.d.k, n = Math.min(Math.round(K.target / 2), X.bal('kamp')); if (n <= 0) X.fail('Belum ada dana terkumpul.'); K.minta = n; X.say('<p>Pencairan diajukan bertahap sesuai RAB. Pindah ke tab Platform.</p>') },
      cair(a, f, X) { const d = X.d, K = d.k, op = Math.round(K.minta * K.op / 100); X.pay('kamp', 'pk', op, 'Ujrah', 'Biaya operasional ' + K.op + '%'); X.pay('kamp', 'yay', K.minta - op, 'Wakalah', 'Pencairan tahap ' + (d.tahap + 1)); d.cair.push({ mo: X.mo, net: K.minta - op }); d.tahap++; K.minta = 0; X.say(`<p>Platform memotong biaya operasional ${rp(op)} dan menyalurkan sisanya ke rekening program yayasan. Tahap berikutnya menunggu laporan.</p>`) },
      salur(a, f, X) {
        const d = X.d; if (!(f.jml > 0) || f.jml > X.bal('yay')) X.fail('Jumlah tidak valid.');
        if (!f.lapor) X.fail('Penyaluran harus disertai laporan agar donatur dapat memeriksa.');
        X.pay('yay', 'sek', f.jml, 'Wakalah', 'Biaya sekolah anak yatim'); const anak = Math.round(f.jml / 6000000 * 100) / 100;
        d.lap.push({ mo: X.mo, n: f.jml, anak: Math.floor(anak) });
        X.doc('Laporan penyaluran bulan ' + X.mo, `<h3>Laporan Penyaluran</h3><p>Yayasan Rumah Harapan menyalurkan <b>${rp(f.jml)}</b> ke sekolah untuk biaya ${Math.floor(anak)} anak (SPP, seragam, buku). Kuitansi sekolah dan foto kegiatan terlampir. Wajah anak disamarkan.</p>`);
        X.say('<p>Dana sampai ke tujuan dan laporannya terbit untuk semua donatur. Laporan inilah yang membuka pencairan tahap berikutnya.</p>');
      },
      godaKantor(a, f, X) { if (X.bal('yay') < 10000000) X.fail('Dana program kurang dari Rp10 juta. Godaan ini muncul setelah pencairan.'); X.vio('kantor', 'Dana donasi yang terikat tujuan (biaya sekolah) dipakai untuk renovasi kantor. Ini penyalahgunaan amanah, pola yang terungkap pada kasus ACT 2022.'); X.pay('yay', 'ykas', 10000000, '—', 'Dana program dipindah ke kas yayasan (pelanggaran)') },
      godaDepo(a, f, X) { X.vio('depo', 'Dana kampanye ditempatkan atas nama platform untuk mendapat imbal hasil. Dana donasi adalah titipan yang harus segera disalurkan sesuai tujuan.') },
    },
    missions: [
      ['Sebagai yayasan, buat kampanye **dengan izin PUB**', d => d.k && d.k.pub === 'ada'],
      ['Sebagai platform, **verifikasi** dan ungkap biaya operasional', d => !!d.verif],
      ['Berdonasi: dana masuk **rekening kampanye terpisah**', d => d.don.length > 0],
      ['Cairkan **tahap 1** sesuai RAB', d => d.tahap >= 1],
      ['Salurkan ke sekolah dan terbitkan **laporan**', d => d.lap.length >= 1],
      ['Cairkan **tahap 2** setelah laporan terbit', d => d.tahap >= 2],
    ],
  });

  // =====================================================================
  // 10. Zakat dan wakaf uang digital
  // =====================================================================
  const ASNAF = [['fakir', 'Fakir'], ['miskin', 'Miskin'], ['gharim', 'Gharimin (terlilit utang)'], ['sabil', 'Fi sabilillah (beasiswa)'], ['ibnu', 'Ibnu sabil'], ['mualaf', 'Mualaf'], ['riqab', 'Riqab']];
  LAB.add({
    id: 'ziswaf', grp: 'Keuangan Sosial', icon: '🕌', name: 'Zakat dan Wakaf Uang Digital', brand: 'Sinergi Ummat',
    tag: 'Hitung dan bayar **zakat penghasilan**, lihat batas hak amil, lalu **berwakaf uang** lewat bank syariah: pokok wakaf diinvestasikan di sukuk dan hanya hasilnya yang disalurkan.',
    intro: `<p><b>Zakat</b> wajib dibayar bila penghasilan mencapai nisab, lalu disalurkan kepada delapan golongan (asnaf). Lembaga amil boleh mengambil hak amil <b>paling banyak seperdelapan (12,5%)</b>.</p>
      <p><b>Wakaf uang</b> berbeda: uangnya tidak dibagikan. Wakif menyerahkan uang melalui <b>bank syariah yang ditunjuk sebagai LKS Penerima Wakaf Uang</b>, nazhir menginvestasikannya pada instrumen syariah (misalnya sukuk wakaf), dan <b>hanya hasilnya</b> yang disalurkan. Nazhir berhak paling banyak <b>10% dari hasil bersih</b>. Pokok wakaf harus tetap utuh.</p>`,
    akad: [['Zakat', 'Kewajiban harta; amil menyalurkan kepada asnaf dan berhak atas bagian amil.'], ['Wakaf (uang)', 'Harta pokok ditahan, manfaatnya disalurkan kepada mauquf alaih.'], ['Mudharabah/ijarah (sukuk)', 'Penempatan pokok wakaf pada sukuk syariah oleh nazhir.']],
    reg: ['UU 23/2011 Pengelolaan Zakat', 'UU 41/2004 Wakaf (hak nazhir paling banyak 10%)', 'PP 42/2006 jo. PP 25/2018', 'Fatwa MUI 8/2011 Amil Zakat', 'Fatwa MUI 2002 Wakaf Uang'],
    roles: [['laila', 'Bu Laila (muzakki & wakif)', '👩‍🏫'], ['amil', 'Amil zakat', '📿'], ['nazhir', 'Nazhir wakaf', '🏛️']],
    acc: [
      ['laila', 'Rekening Bu Laila', 'Bu Laila', 60000000, 'p'],
      ['zk', 'Rekening dana zakat (terpisah)', 'Lembaga amil zakat', 0, 'f'],
      ['amil', 'Dana hak amil', 'Lembaga amil zakat', 0, 'c'],
      ['mus', 'Mustahik (8 asnaf)', 'Penerima zakat', 0, 'p'],
      ['wk', 'Rekening wakaf uang di bank syariah (LKS-PWU)', 'Nazhir wakaf', 0, 'f'],
      ['inv', 'Pokok wakaf di sukuk wakaf', 'Nazhir wakaf', 0, 'f'],
      ['hasil', 'Hasil wakaf belum disalurkan', 'Nazhir wakaf', 0, 'f'],
      ['nz', 'Hak nazhir', 'Nazhir wakaf', 0, 'c'],
      ['mauquf', 'Mauquf alaih: beasiswa dan klinik', 'Penerima manfaat wakaf', 0, 'p'],
      ['wl', 'Wakif lain', 'Pihak luar', 0, 'x'],
      ['negara', 'Penerbit sukuk wakaf', 'Pihak luar', 0, 'x'],
      ['kantor', 'Biaya kantor nazhir', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Bu Laila', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, zkt: [], salur: [], wakaf: 0, aiw: false, invest: false, hasilIn: 0, salurW: [], hitung: null }),
    view(role, d, S) {
      if (role === 'laila') {
        return h('Zakat penghasilan') + form('hitung', num('gaji', 'Penghasilan bruto bulan ini (Rp)', 22000000, { min: 0, step: 100000 }) + num('emas', 'Harga emas per gram hari ini (Rp)', 2000000, { min: 100000, step: 10000, hint: 'Isi sesuai harga hari ini. Nisab 85 gram emas per tahun, dibagi 12 untuk bulanan.' }), 'Hitung zakat', null, 'nav') +
          (d.hitung ? card(kv([['Nisab per bulan', rp(d.hitung.nisab)], ['Penghasilan', rp(d.hitung.gaji)], ['Status', d.hitung.wajib ? 'Wajib zakat' : 'Belum wajib (dianjurkan infak)', d.hitung.wajib ? 'o' : 'g'], ['Zakat 2,5%', rp(d.hitung.z)]])) + (d.hitung.wajib ? btn('Bayar zakat ' + rp(d.hitung.z), 'zakat', null, 'pri') : '') : '') +
          h('Wakaf uang') + form('wakaf', num('jml', 'Nominal wakaf (Rp)', 10000000, { min: 10000, step: 10000 }) + sel('tujuan', 'Peruntukan hasil', [['beasiswa', 'Beasiswa santri dan klinik dhuafa'], ['bebas', 'Sesuai kebijakan nazhir']], 'beasiswa') + chk('ikrar', 'Saya berikrar mewakafkan uang ini untuk selamanya. Pokoknya tidak dapat diminta kembali.'), 'Wakafkan melalui bank syariah') +
          (d.wakaf ? card(kv([['Total wakaf Anda', rp(d.wakaf)], ['Pokok wakaf yang dikelola nazhir', rp(S.bal.wk + S.bal.inv)], ['Hasil yang sudah disalurkan', rp(d.salurW.reduce((a, x) => a + x.n, 0)), 'g']])) : '');
      }
      if (role === 'amil') return h('Lembaga amil zakat') + card(kv([['Dana zakat', rp(S.bal.zk)], ['Dana hak amil', rp(S.bal.amil)]]), 'hl') +
        (S.bal.zk > 0 ? form('salurZ', num('amilPct', 'Hak amil (% dari zakat terkumpul)', 12.5, { min: 0, max: 50, step: 0.5, hint: 'Paling banyak seperdelapan (12,5%).' }) + ASNAF.map(a => num('as_' + a[0], 'Untuk ' + a[1] + ' (%)', a[0] === 'fakir' ? 30 : a[0] === 'miskin' ? 30 : a[0] === 'gharim' ? 15 : a[0] === 'sabil' ? 25 : 0, { min: 0, max: 100 })).join(''), 'Salurkan zakat') : empty('Belum ada dana zakat.')) +
        (d.salur.length ? h('Riwayat penyaluran') + tbl(['Bln', 'Hak amil', 'Ke mustahik'], d.salur.map(x => [x.mo, rp(x.amil), rp(x.mus)])) : '');
      const pokok = S.bal.wk + S.bal.inv;
      return h('Nazhir wakaf uang') + card(kv([['Pokok wakaf (harus utuh)', rp(pokok)], ['Di rekening LKS-PWU', rp(S.bal.wk)], ['Di sukuk wakaf', rp(S.bal.inv)], ['Hasil belum disalurkan', rp(S.bal.hasil)], ['Hak nazhir', rp(S.bal.nz)]]), 'hl') +
        (S.bal.wk > 0 ? form('tempat', num('jml', 'Tempatkan di sukuk wakaf (Rp)', S.bal.wk, { min: 1, step: 1, hint: 'Imbal hasil ilustrasi 6% per tahun dibayar bulanan, pokok kembali saat jatuh tempo.' }), 'Tempatkan pokok wakaf', null, 'nav') : '') +
        (S.bal.hasil > 0 ? form('salurW', num('nz', 'Hak nazhir (% dari hasil bersih)', 10, { min: 0, max: 50, step: 0.5, hint: 'Paling banyak 10% menurut UU 41/2004.' }), 'Salurkan hasil wakaf') : note('Hasil wakaf muncul setiap bulan setelah pokok ditempatkan. Tekan ⏩ Bulan berikutnya.', 'info')) +
        h('Aksi lain') + btn('Pakai Rp5 juta pokok wakaf untuk biaya kantor', 'godaPokok', null, 'dng');
    },
    act: {
      hitung(a, f, X) { const nisab = Math.round(85 * f.emas / 12), wajib = f.gaji >= nisab; X.d.hitung = { gaji: f.gaji, nisab, wajib, z: Math.round(f.gaji * 0.025) }; X.say(`<p>Nisab bulanan = 85 gram × ${rp(f.emas)} ÷ 12 = <b>${rp(nisab)}</b>. ${wajib ? 'Penghasilan mencapai nisab, zakatnya 2,5%.' : 'Belum mencapai nisab; zakat belum wajib, infak tetap dianjurkan.'}</p>`) },
      zakat(a, f, X) { const z = X.d.hitung.z; X.pay('laila', 'zk', z, 'Zakat', 'Zakat penghasilan'); X.d.zkt.push({ mo: X.mo, z }); X.doc('Bukti setor zakat ' + rp(z), `<h3>Bukti Setor Zakat</h3><table><tr><td>Muzakki</td><td>Bu Laila</td></tr><tr><td>Jenis</td><td>Zakat penghasilan</td></tr><tr><td>Jumlah</td><td>${rp(z)}</td></tr></table><p>Bukti setor zakat dari lembaga resmi dapat dipakai sebagai pengurang penghasilan kena pajak.</p>`); X.say('<p>Zakat masuk rekening dana zakat yang <b>terpisah</b> dari dana lembaga. Pindah ke tab Amil.</p>') },
      salurZ(a, f, X) {
        const d = X.d, tot = X.bal('zk'), sum = ASNAF.reduce((s, x) => s + (f['as_' + x[0]] || 0), 0);
        if (Math.round(sum) !== 100) X.fail('Jumlah persentase asnaf harus 100% (sekarang ' + sum + '%).');
        if (f.amilPct > 12.5) X.vio('amil', 'Hak amil melebihi seperdelapan (12,5%) dari zakat terkumpul.');
        const am = Math.round(tot * f.amilPct / 100); X.pay('zk', 'amil', am, 'Zakat (bagian amil)', 'Hak amil ' + f.amilPct + '%');
        const sisa = tot - am; let out = 0;
        ASNAF.forEach(x => { const p = f['as_' + x[0]] || 0, n = Math.round(sisa * p / 100); if (n > 0) { const v = Math.min(n, X.bal('zk')); X.pay('zk', 'mus', v, 'Zakat', 'Untuk ' + x[1]); out += v } });
        if (X.bal('zk') > 0 && X.bal('zk') < 100) X.pay('zk', 'mus', X.bal('zk'), 'Zakat', 'Pembulatan');
        d.salur.push({ mo: X.mo, amil: am, mus: out });
        X.say(`<p>Hak amil ${rp(am)} (${f.amilPct}%), sisanya ${rp(out)} sampai ke mustahik sesuai asnaf.</p>`);
      },
      wakaf(a, f, X) {
        if (!f.ikrar) X.fail('Ikrar wakaf diperlukan.');
        X.pay('laila', 'wk', f.jml, 'Wakaf', 'Wakaf uang Bu Laila melalui LKS-PWU');
        X.pay('wl', 'wk', 490000000, 'Wakaf', 'Wakaf uang dari wakif lain');
        X.d.wakaf += f.jml; X.d.aiw = true;
        X.doc('Sertifikat wakaf uang ' + rp(f.jml), `<h3>Sertifikat Wakaf Uang</h3><table><tr><td>Wakif</td><td>Bu Laila</td></tr><tr><td>Nominal</td><td>${rp(f.jml)}</td></tr><tr><td>Diterima</td><td>Bank syariah selaku LKS Penerima Wakaf Uang</td></tr><tr><td>Nazhir</td><td>Sinergi Ummat (fiktif)</td></tr><tr><td>Peruntukan</td><td>${f.tujuan === 'beasiswa' ? 'Beasiswa santri dan klinik dhuafa' : 'Sesuai kebijakan nazhir'}</td></tr><tr><td>Jangka</td><td>Selamanya</td></tr></table><p>Pokok wakaf tidak boleh dikurangi, dijual, atau dihibahkan. Hanya hasil pengelolaannya yang disalurkan.</p>`);
        X.say('<p>Uang wakaf masuk melalui bank syariah yang ditunjuk sebagai LKS-PWU dan tercatat atas nama nazhir. Pokoknya harus tetap utuh selamanya.</p>');
      },
      tempat(a, f, X) { if (!(f.jml > 0) || f.jml > X.bal('wk')) X.fail('Jumlah tidak valid.'); X.pay('wk', 'inv', f.jml, 'Mudharabah/ijarah (sukuk)', 'Pokok wakaf ditempatkan di sukuk wakaf'); X.d.invest = true; X.say('<p>Pokok wakaf kini bekerja di sukuk syariah. Nilainya tetap; yang mengalir adalah imbal hasilnya.</p>') },
      salurW(a, f, X) {
        const d = X.d, hs = X.bal('hasil'); if (f.nz > 10) X.vio('nazhir', 'Hak nazhir melebihi 10% dari hasil bersih pengelolaan wakaf (UU 41/2004).');
        const nz = Math.round(hs * f.nz / 100); X.pay('hasil', 'nz', nz, 'Wakaf (hak nazhir)', 'Hak nazhir ' + f.nz + '%'); X.pay('hasil', 'mauquf', hs - nz, 'Wakaf (manfaat)', 'Beasiswa santri dan klinik dhuafa');
        d.salurW.push({ mo: X.mo, n: hs - nz }); X.say(`<p>Hasil ${rp(hs)}: hak nazhir ${rp(nz)}, sisanya ${rp(hs - nz)} untuk beasiswa dan klinik. <b>Pokok wakaf tidak berkurang sedikit pun.</b></p>`);
      },
      godaPokok(a, f, X) { const src = X.bal('wk') >= 5e6 ? 'wk' : X.bal('inv') >= 5e6 ? 'inv' : null; if (!src) X.fail('Belum ada pokok wakaf.'); X.vio('pokok', 'Pokok wakaf dipakai untuk biaya kantor. Harta wakaf tidak boleh dikurangi; biaya nazhir hanya dari hak nazhir atas hasil.'); X.pay(src, 'kantor', 5000000, '—', 'Pokok wakaf dipakai (pelanggaran)') },
    },
    tick(X) {
      const d = X.d; X.pay('kerja', 'laila', 22000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      if (X.bal('inv') > 0) { const r = Math.round(X.bal('inv') * 0.005); X.pay('negara', 'hasil', r, 'Mudharabah/ijarah (sukuk)', 'Imbal hasil sukuk wakaf'); d.hasilIn += r; X.say(`<p><b>Bulan ${X.mo}.</b> Sukuk wakaf membayar imbal hasil ${rp(r)}. Pokok tetap ${rp(X.bal('inv'))}. Buka tab Nazhir untuk menyalurkan hasil.</p>`) }
      else X.say(`<p><b>Bulan ${X.mo}.</b> Gaji Bu Laila masuk.${X.bal('wk') ? ' Pokok wakaf masih mengendap di rekening; nazhir sebaiknya menempatkannya agar menghasilkan.' : ''}</p>`);
    },
    missions: [
      ['Hitung **nisab** dan bayar zakat penghasilan', d => d.zkt.length > 0],
      ['Sebagai amil, salurkan ke asnaf dengan hak amil **≤ 12,5%**', d => d.salur.some(s => s.amil > 0 || s.mus > 0)],
      ['Berwakaf uang melalui **bank syariah (LKS-PWU)** dan terima sertifikat', d => d.aiw],
      ['Sebagai nazhir, tempatkan pokok wakaf di **sukuk wakaf**', d => d.invest],
      ['Majukan waktu dan terima **imbal hasil**', d => d.hasilIn > 0],
      ['Salurkan hasil dengan hak nazhir **≤ 10%**', d => d.salurW.length > 0],
    ],
  });
})();
