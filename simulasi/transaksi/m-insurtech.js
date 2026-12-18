/* Model insurtech syariah: asuransi syariah digital, pialang digital, proteksi mikro tertanam, patungan risiko */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, jt, esc, bar } = H;
  const noPolis = (p, n) => p + '-' + String(20260000 + n * 7919 % 99991).slice(-6);

  // =====================================================================
  // 1. Asuransi syariah digital (perusahaan langsung)
  // =====================================================================
  const PROD = {
    rawat: { n: 'Lindung Rawat Inap', k: 150000, uj: 0.30, inv: 0, max: 25000000, m: 'Biaya rawat inap sampai Rp25 juta per kejadian' },
    jiwa: { n: 'Lindung Jiwa Berjangka', k: 100000, uj: 0.25, inv: 0, max: 100000000, m: 'Santunan meninggal dunia Rp100 juta untuk ahli waris' },
    plus: { n: 'Lindung Plus Investasi (PAYDI)', k: 500000, uj: 0.20, inv: 0.65, max: 25000000, m: 'Biaya rawat inap sampai Rp25 juta + nilai investasi yang naik-turun' },
  };
  const split = p => { const P = PROD[p], u = Math.round(P.k * P.uj), i = Math.round(P.k * P.inv); return { u, i, t: P.k - u - i } };
  const JENIS = [['dbd', 'Rawat inap demam berdarah (4 hari)', 9500000], ['usus', 'Operasi usus buntu', 18500000], ['tifus', 'Rawat inap tifus (5 hari)', 11000000], ['kosmetik', 'Operasi kecantikan (tidak ditanggung)', 30000000]];

  LAB.add({
    id: 'takaful', grp: 'Insurtech Syariah', icon: '🛡️', name: 'Asuransi Syariah Digital', brand: 'Lindung Bersama',
    tag: 'Beli polis lewat aplikasi, bayar iuran, ajukan klaim, lalu lihat bagaimana **kas bersama (dana tabarru\')** membayar klaim, menutup defisit dengan qardh, dan membagi surplus.',
    intro: `<p>Di asuransi syariah, iuran peserta (kontribusi) <b>dipecah</b>. Sebagian menjadi <b>upah pengelola (ujrah)</b> milik perusahaan. Sebagian besar masuk ke <b>kas bersama (dana tabarru')</b> milik seluruh peserta, yang dipakai untuk membayar klaim siapa pun yang tertimpa musibah. Untuk produk yang dikaitkan dengan investasi, ada bagian ketiga: dana investasi milik peserta.</p>
      <p>Perusahaan tidak boleh memakai kas bersama untuk dirinya. Bila kas bersama kurang, perusahaan memberi <b>pinjaman kebajikan (qardh)</b>. Bila di akhir periode kas bersama berlebih (<b>surplus underwriting</b>), kelebihan itu dibagi sesuai porsi di polis.</p>`,
    akad: [["Tabarru' (hibah)", "Peserta menghibahkan sebagian iuran ke kas bersama untuk saling menolong (Fatwa 53/2006)."], ['Wakalah bil ujrah', 'Peserta mewakilkan pengelolaan kepada perusahaan dengan upah yang besarnya diungkap di polis (Fatwa 52/2006).'], ['Mudharabah musytarakah', "Perusahaan menginvestasikan kas bersama bersama dananya sendiri, hasilnya dibagi sesuai nisbah (Fatwa 51/2006)."], ['Qardh', "Pinjaman tanpa imbalan dari perusahaan ke kas bersama bila defisit, dilunasi dari surplus berikutnya."]],
    reg: ['UU 40/2014 Perasuransian', 'Fatwa DSN-MUI 21/2001, 51/2006, 52/2006, 53/2006', 'POJK 72/2016 Kesehatan Keuangan Asuransi Syariah', 'POJK 8/2024 Produk dan Saluran Pemasaran', 'SEOJK 5/2022 PAYDI'],
    roles: [['peserta', 'Peserta (Rina)', '🙋'], ['pengelola', 'Perusahaan', '🏢']],
    acc: [
      ['rina', 'Rekening Rina', 'Rina (peserta)', 15000000, 'p'],
      ['rinaInv', 'Dana investasi Rina', 'Rina (peserta)', 0, 'f'],
      ['tab', "Dana tabarru' (kas bersama)", 'Kas bersama peserta', 250000000, 'f'],
      ['inv', "Penempatan kas bersama di sukuk", 'Kas bersama peserta', 0, 'f'],
      ['kas', 'Kas perusahaan', 'Perusahaan', 3000000000, 'c'],
      ['rs', 'Rekening RS Medika Sehat', 'Rumah sakit mitra', 0, 'p'],
      ['lain', 'Peserta lain (kolektif)', 'Pihak luar', 0, 'x'],
      ['rsLain', 'RS dan ahli waris peserta lain', 'Pihak luar', 0, 'x'],
      ['re', 'Retakaful syariah', 'Pihak luar', 0, 'x'],
      ['pasar', 'Penerbit sukuk', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional (gaji, server, iklan)', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Rina', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, polis: null, klaim: [], n: 4000, qardh: 0, tunda: 0, re: false, per: { in: 0, kl: 0, re: 0, rec: 0, has: 0, rinaIn: 0, rinaKl: 0 }, tutup: [], invNisbah: 30, lihatTab: false, nk: 0 }),
    view(role, d, S) {
      if (role === 'peserta') {
        const s = d.scr.peserta || (d.polis ? 'polis' : 'home');
        if (s === 'home') return h('Pilih perlindungan', 'Semua produk syariah, iuran dipecah menjadi ujrah dan kas bersama') +
          Object.entries(PROD).map(([k, P]) => { const x = split(k); return card(`<h4>${P.n}</h4><p>${P.m}</p>${kv([['Iuran per bulan', rp(P.k)], ['Upah pengelola (ujrah)', rp(x.u) + ' (' + pct(P.uj * 100, 0) + ')'], ["Masuk kas bersama", rp(x.t)], x.i ? ['Dana investasi Anda', rp(x.i)] : null])}${btn('Pilih produk ini', 'pilih', k, 'pri')}`) }).join('') +
          note('RIPLAY: setiap produk menampilkan ringkasan manfaat, biaya, dan risiko sebelum Anda membeli.', 'info');
        if (s === 'spaj') { const P = PROD[d.pilih], x = split(d.pilih); return h('Formulir pengajuan', P.n) + form('ajukan',
          txt('nama', 'Nama lengkap', 'Rina Maharani') + num('usia', 'Usia', 28, { min: 18, max: 64 }) +
          sel('sakit', 'Pernah didiagnosis penyakit kronis dalam 5 tahun terakhir?', [['tidak', 'Tidak pernah'], ['ya', 'Ya, pernah']], 'tidak', 'Jawaban jujur menjaga keadilan antarpeserta. Penyakit bawaan diberi masa tunggu 12 bulan.') +
          sel('bayar', 'Cara bayar iuran', [['auto', 'Autodebet setiap bulan'], ['manual', 'Bayar manual lewat VA']], 'auto') +
          card(`<b>Ringkasan akad</b><p>Dari iuran ${rp(P.k)}: <b>${rp(x.u)}</b> menjadi ujrah perusahaan (wakalah bil ujrah), <b>${rp(x.t)}</b> dihibahkan ke kas bersama (tabarru')${x.i ? `, <b>${rp(x.i)}</b> menjadi dana investasi milik Anda` : ''}.</p><p>Bila ada surplus kas bersama, bagian peserta dibagikan kepada peserta yang tidak klaim. Porsi: 50% tetap di kas bersama, 30% peserta, 20% perusahaan.</p>`) +
          chk('a1', "Saya menghibahkan bagian tabarru' ke kas bersama untuk saling menolong.") + chk('a2', 'Saya mewakilkan pengelolaan kepada perusahaan dengan ujrah yang disebutkan.'), 'Ajukan') + btn('← Kembali', 'nav', 'home'); }
        if (s === 'bayar') { const P = PROD[d.pilih]; return h('Pembayaran iuran pertama', P.n) + card(kv([['Iuran', rp(P.k)], ['Virtual account', '8808 1200 ' + String(28 + S.jr.length).padStart(4, '0')], ['Saldo Anda', rp(S.bal.rina)]])) + btn('Bayar ' + rp(P.k), 'bayarPertama', null, 'pri') }
        if (s === 'klaim') return h('Ajukan klaim', d.polis ? d.polis.no : '') + form('klaim',
          sel('jenis', 'Kejadian', JENIS.map(j => [j[0], j[1]]), 'dbd') + num('biaya', 'Total tagihan rumah sakit (Rp)', 9500000, { min: 100000, step: 50000, hint: 'Isi sesuai kuitansi. Plafon produk ' + rp(PROD[d.polis.p].max) }) +
          radio('cara', [['cashless', 'Cashless', 'Rumah sakit menagih langsung ke kas bersama'], ['reimburse', 'Reimburse', 'Anda bayar dulu, lalu diganti']], 'cashless'), 'Kirim klaim') + btn('← Kembali', 'nav', 'polis');
        // polis
        const p = d.polis, P = PROD[p.p], lunas = p.paid >= S.mo;
        return h('Polis saya', P.n) + card(`<h4>${p.no}</h4>${kv([['Status', p.aktif ? (lunas ? 'Aktif' : 'Aktif, iuran bulan ini belum dibayar') : 'Tidak aktif', p.aktif ? (lunas ? 'g' : 'o') : 'r'], ['Mulai', 'Bulan ' + p.mulai], ['Iuran', rp(P.k) + ' / bulan'], ['Cara bayar', p.auto ? 'Autodebet' : 'Manual'], p.tunggu ? ['Masa tunggu penyakit bawaan', 's.d. bulan ' + (p.mulai + 12), 'o'] : null, P.inv ? ['Nilai investasi', rp(S.bal.rinaInv)] : null])}`, 'hl') +
          (lunas ? '' : btn('Bayar iuran bulan ' + S.mo + ' (' + rp(P.k) + ')', 'iuran', null, 'pri')) +
          `<div class="prow">${btn('🩺 Ajukan klaim', 'nav', 'klaim', 'nav')}${btn("👥 Lihat kas bersama", 'lihatTab')}</div>` +
          (d.klaim.length ? h('Riwayat klaim') + d.klaim.map(k => card(`<b>${esc(k.j)}</b>${kv([['Tagihan', rp(k.b)], ['Dibayar', k.bayar ? rp(k.bayar) : '-'], ['Status', k.st, k.st === 'Dibayar' ? 'g' : k.st === 'Ditolak' ? 'r' : 'o']])}${k.alasan ? `<small class="dim">${esc(k.alasan)}</small>` : ''}`)).join('') : '') +
          (d.lihatTab ? card(`<b>Transparansi kas bersama</b>${kv([['Saldo dana tabarru\'', rp(S.bal.tab)], ['Ditempatkan di sukuk', rp(S.bal.inv)], ['Peserta', (d.n + 1).toLocaleString('id-ID') + ' orang'], ['Qardh dari perusahaan', rp(d.qardh)]])}`) : '') +
          (P.inv ? '' : '') + `<p class="dim" style="font-size:12px">Saldo rekening Anda: ${rp(S.bal.rina)}. Gaji Rp6 juta masuk setiap bulan.</p>`;
      }
      // pengelola
      const q = d.klaim.filter(k => k.st === 'Diajukan');
      const P = d.per, sur = surplus(d);
      return h('Dasbor pengelola', 'Lindung Bersama · bulan ' + S.mo) +
        card(kv([["Dana tabarru'", rp(S.bal.tab), S.bal.tab < 100e6 ? 'r' : 'g'], ['Di sukuk', rp(S.bal.inv)], ['Kas perusahaan', rp(S.bal.kas)], ['Peserta', (d.n + (d.polis ? 1 : 0)).toLocaleString('id-ID')], ['Klaim tertunda (kurang dana)', rp(d.tunda), d.tunda ? 'r' : ''], ['Qardh belum lunas', rp(d.qardh), d.qardh ? 'o' : ''], ['Retakaful', d.re ? 'Aktif (8% iuran tabarru\')' : 'Tidak ikut']]), 'hl') +
        (d.tunda ? note(`<b>Kas bersama defisit.</b> Ada klaim peserta senilai ${rp(d.tunda)} yang belum bisa dibayar. Sesuai POJK 72/2016 perusahaan wajib memberi qardh.`, 'bad') : '') +
        h('Antrean klaim', q.length + ' menunggu') + (q.length ? q.map(k => card(`<b>${esc(k.j)}</b>${kv([['Peserta', 'Rina · ' + d.polis.no], ['Tagihan', rp(k.b)], ['Plafon', rp(PROD[d.polis.p].max)], ['Cara', k.c]])}${k.j.includes('kecantikan') ? note('Operasi kecantikan tidak termasuk manfaat polis.', 'warn') : ''}<div class="prow">${btn('✔ Setujui & bayar', 'setujui', k.id, 'ok')}${btn('✖ Tolak', 'tolak', k.id, 'dng')}</div>`)).join('') : empty('Tidak ada klaim baru dari Rina. Klaim peserta lain diproses otomatis setiap bulan.')) +
        h('Qardh ke kas bersama') + form('qardh', num('jml', 'Jumlah qardh (Rp)', Math.max(d.tunda, 50000000), { min: 1000000, step: 1000000 }), 'Beri qardh tanpa imbalan') +
        h('Investasi kas bersama') + (S.bal.tab >= 2000000 ? form('invest', num('jml', 'Tempatkan ke sukuk negara (Rp)', Math.max(1000000, Math.floor(S.bal.tab * 0.4 / 1e6) * 1e6), { min: 1000000, max: S.bal.tab, step: 1000000, hint: 'Sisakan kas untuk klaim. Imbal hasil ilustrasi 6% per tahun; nisbah perusahaan 30% sesuai polis.' }), 'Tempatkan (mudharabah musytarakah)', null, 'nav') : note("Kas bersama sedang tipis. Tempatkan di sukuk setelah iuran bulan berikutnya masuk.", 'info')) + (S.bal.inv ? btn('Cairkan semua dari sukuk', 'cairkan') : '') +
        h('Retakaful') + btn(d.re ? 'Berhenti ikut retakaful' : 'Ikut retakaful syariah (8% iuran tabarru\')', 're', null, d.re ? 'dng' : 'nav') +
        h('Tutup buku periode', 'Sejak bulan ' + (d.tutup.length ? d.tutup[d.tutup.length - 1].mo + 1 : 1)) + card(kv([["Iuran tabarru' masuk", rp(P.in)], ['Hasil investasi bagian peserta', rp(P.has)], ['Klaim dibayar', '−' + rp(P.kl)], ['Iuran retakaful', '−' + rp(P.re)], ['Klaim ditanggung retakaful', rp(P.rec)], ['Cadangan teknis (10% iuran)', '−' + rp(P.in * 0.1)], ['Surplus (defisit) underwriting', rp(sur), sur > 0 ? 'g' : 'r']])) +
        (sur > 0 ? form('tutup', num('kb', "Tetap di kas bersama (%)", 50, { min: 0, max: 100 }) + num('ps', 'Dibagikan ke peserta tanpa klaim (%)', 30, { min: 0, max: 100 }) + num('pg', 'Bagian perusahaan (%)', 20, { min: 0, max: 100, hint: 'Porsi yang diperjanjikan di polis: 50/30/20.' }), 'Tutup buku & bagi surplus') : note('Belum ada surplus untuk dibagi. Majukan waktu atau perbaiki kesehatan kas bersama.', 'info')) +
        h('Aksi lain') + btn("Pakai Rp50 juta dana tabarru' untuk iklan", 'godaIklan', null, 'dng');
    },
    act: {
      nav: (a, f, X) => X.go(a),
      pilih(a, f, X) { X.d.pilih = a; X.go('spaj'); X.say(`<p>Anda memilih <b>${PROD[a].n}</b>. Perhatikan pemecahan iuran: perusahaan hanya berhak atas ujrah yang diungkap di awal.</p>`) },
      ajukan(a, f, X) {
        if (!f.a1 || !f.a2) X.fail('Centang kedua persetujuan akad dulu. Tanpa ijab kabul, akad tidak sah.');
        if (!(f.usia >= 18 && f.usia <= 64)) X.fail('Usia masuk produk ini 18 sampai 64 tahun.');
        X.d.spaj = { nama: f.nama, usia: f.usia, sakit: f.sakit, auto: f.bayar === 'auto' }; X.go('bayar');
        X.say(`<p>Pengajuan diterima. ${f.sakit === 'ya' ? 'Karena ada riwayat penyakit kronis, berlaku <b>masa tunggu 12 bulan</b> untuk penyakit bawaan. Ini cara wajar menjaga keadilan antarpeserta (mencegah seleksi yang merugikan).' : 'Tidak ada riwayat penyakit kronis, polis langsung berlaku penuh setelah iuran dibayar.'}</p>`);
      },
      bayarPertama(a, f, X) {
        const d = X.d, P = PROD[d.pilih], x = split(d.pilih);
        X.pay('rina', 'kas', x.u, 'Wakalah bil ujrah', 'Ujrah pengelola ' + pct(P.uj * 100, 0));
        X.pay('rina', 'tab', x.t, "Tabarru'", 'Hibah ke kas bersama');
        if (x.i) X.pay('rina', 'rinaInv', x.i, 'Wakalah bil ujrah (investasi)', 'Dana investasi milik peserta');
        d.per.in += x.t; d.per.rinaIn += x.t;
        d.polis = { no: noPolis('LB', S_n(X)), p: d.pilih, mulai: X.mo, paid: X.mo, aktif: true, auto: d.spaj.auto, tunggu: d.spaj.sakit === 'ya', nama: d.spaj.nama };
        X.go('polis');
        X.doc('Polis ' + d.polis.no, `<h3>Polis ${P.n}</h3><table><tr><td>Nomor polis</td><td>${d.polis.no}</td></tr><tr><td>Peserta</td><td>${esc(d.spaj.nama)}, ${d.spaj.usia} tahun</td></tr><tr><td>Mulai</td><td>Bulan ${X.mo}</td></tr><tr><td>Iuran</td><td>${rp(P.k)} per bulan</td></tr><tr><td>Manfaat</td><td>${P.m}</td></tr><tr><td>Ujrah pengelola</td><td>${pct(P.uj * 100, 0)} dari iuran (${rp(x.u)})</td></tr><tr><td>Bagian tabarru'</td><td>${rp(x.t)} dihibahkan ke kas bersama</td></tr>${x.i ? `<tr><td>Dana investasi</td><td>${rp(x.i)} milik peserta</td></tr>` : ''}<tr><td>Pembagian surplus</td><td>50% kas bersama, 30% peserta tanpa klaim, 20% perusahaan</td></tr><tr><td>Masa tunggu</td><td>${d.polis.tunggu ? '12 bulan untuk penyakit bawaan' : 'Tidak ada'}</td></tr></table><p>Akad: tabarru' (Fatwa DSN-MUI 53/2006) dan wakalah bil ujrah (Fatwa 52/2006). Dana tabarru' milik kolektif peserta dan dicatat terpisah dari kas perusahaan.</p><div class="sig"><span>Peserta<br><br>${esc(d.spaj.nama)}</span><span>Lindung Bersama<br><br>Direksi</span></div>`);
        X.say(`<p>Iuran ${rp(P.k)} langsung <b>dipecah</b> menjadi tiga tujuan. Lihat panel aliran dana: ujrah masuk kas perusahaan, bagian tabarru' masuk kas bersama yang rekeningnya terpisah.</p>`);
      },
      iuran(a, f, X) { bayarIuran(X); X.say('<p>Iuran bulan ini dibayar dan langsung dipecah ke ujrah dan kas bersama.</p>') },
      lihatTab(a, f, X) { X.d.lihatTab = !X.d.lihatTab; X.say("<p>Peserta berhak tahu keadaan kas bersamanya. Insurtech syariah yang baik menampilkan saldo dana tabarru' secara terbuka.</p>") },
      klaim(a, f, X) {
        const d = X.d, p = d.polis; if (!p || !p.aktif) X.fail('Polis tidak aktif.');
        if (p.paid < X.mo - 1) X.fail('Iuran tertunggak lebih dari satu bulan. Bayar iuran dulu agar polis kembali aktif.');
        if (!(f.biaya > 0)) X.fail('Isi total tagihan.');
        const j = JENIS.find(x => x[0] === f.jenis);
        if (f.cara === 'reimburse') X.pay('rina', 'rs', f.biaya, 'Jual beli jasa', 'Rina membayar RS lebih dulu');
        d.klaim.push({ id: ++d.nk, j: j[1], kode: j[0], b: f.biaya, c: f.cara, st: 'Diajukan', mo: X.mo });
        X.go('polis'); X.toast('Klaim terkirim. Pindah ke tab Perusahaan untuk memprosesnya.');
        X.say(`<p>Klaim <b>${j[1]}</b> sebesar ${rp(f.biaya)} masuk antrean. ${f.cara === 'cashless' ? 'Dengan cashless, kas bersama membayar langsung ke rumah sakit.' : 'Dengan reimburse, Rina sudah membayar RS dan nanti diganti oleh kas bersama.'}</p>`);
      },
      setujui(a, f, X) {
        const d = X.d, k = d.klaim.find(x => x.id == a); if (!k || k.st !== 'Diajukan') return;
        const P = PROD[d.polis.p];
        if (k.kode === 'kosmetik') X.vio('klaimLuar', 'Menyetujui klaim operasi kecantikan yang tidak termasuk manfaat polis. Kas bersama milik semua peserta tidak boleh dipakai di luar akad.');
        const bayar = Math.min(k.b, P.max);
        if (S_bal(X, 'tab') < bayar) X.fail("Dana tabarru' tidak cukup (" + rp(X.bal('tab')) + '). Beri qardh dulu, jangan pakai kas perusahaan langsung.');
        X.pay('tab', k.c === 'cashless' ? 'rs' : 'rina', bayar, "Tabarru'", 'Klaim ' + k.j);
        if (k.c === 'cashless' && k.b > bayar) X.pay('rina', 'rs', k.b - bayar, 'Jual beli jasa', 'Selisih di atas plafon ditanggung peserta');
        k.st = 'Dibayar'; k.bayar = bayar; d.per.kl += bayar; d.per.rinaKl += bayar;
        X.doc('Surat persetujuan klaim #' + k.id, `<h3>Persetujuan klaim</h3><table><tr><td>Polis</td><td>${d.polis.no}</td></tr><tr><td>Kejadian</td><td>${esc(k.j)}</td></tr><tr><td>Tagihan</td><td>${rp(k.b)}</td></tr><tr><td>Dibayar dari dana tabarru'</td><td>${rp(bayar)}</td></tr><tr><td>Penerima</td><td>${k.c === 'cashless' ? 'RS Medika Sehat' : 'Peserta (reimburse)'}</td></tr></table><p>Klaim dibayar dari kas bersama peserta, bukan dari kas perusahaan.</p>`);
        X.say(`<p>Klaim dibayar <b>dari dana tabarru'</b>. Uang itu adalah hibah ribuan peserta lain: inilah tolong-menolong yang menjadi inti asuransi syariah. Kas perusahaan tidak berkurang.</p>`);
      },
      tolak(a, f, X) {
        const d = X.d, k = d.klaim.find(x => x.id == a); if (!k || k.st !== 'Diajukan') return;
        k.st = 'Ditolak';
        if (k.kode === 'kosmetik') { k.alasan = 'Operasi kecantikan bukan manfaat polis.'; X.say('<p>Penolakan tepat: operasi kecantikan di luar manfaat polis. Kas bersama hanya untuk risiko yang diperjanjikan.</p>') }
        else if (d.polis.tunggu && k.kode !== 'dbd') { k.alasan = 'Masih dalam masa tunggu penyakit bawaan.'; X.say('<p>Ditolak karena masa tunggu. Pastikan alasannya tertulis di polis sejak awal.</p>') }
        else { k.alasan = 'Ditolak tanpa dasar polis.'; X.vio('tolakSah', 'Menolak klaim yang sah. Manfaat sudah dijanjikan di polis; menolaknya melanggar akad dan merugikan peserta.') }
      },
      qardh(a, f, X) {
        const d = X.d; if (!(f.jml > 0)) X.fail('Isi jumlah qardh.');
        X.pay('kas', 'tab', f.jml, 'Qardh', "Pinjaman kebajikan ke dana tabarru'"); d.qardh += f.jml;
        let lunas = 0; if (d.tunda) { lunas = Math.min(d.tunda, X.bal('tab')); X.pay('tab', 'rsLain', lunas, "Tabarru'", 'Pelunasan klaim tertunda peserta lain'); d.tunda -= lunas; d.per.kl += lunas }
        X.doc('Akad qardh ' + rp(f.jml), `<h3>Akad Qardh</h3><p>Perusahaan meminjamkan <b>${rp(f.jml)}</b> kepada dana tabarru' <b>tanpa imbalan</b>. Pinjaman dikembalikan dari surplus underwriting periode berikutnya. Bila tidak ada surplus, pinjaman tetap tercatat dan tidak menambah beban peserta.</p>`);
        X.say(`<p>Qardh ${rp(f.jml)} masuk ke kas bersama${lunas ? ` dan langsung dipakai melunasi klaim tertunda ${rp(lunas)}` : ''}. Pinjaman ini <b>tanpa bunga</b> dan dilunasi dari surplus berikutnya.</p>`);
      },
      invest(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.pay('tab', 'inv', f.jml, 'Mudharabah musytarakah', 'Penempatan di sukuk negara'); X.d.invested = true; X.say("<p>Sebagian kas bersama ditempatkan di sukuk negara. Hasilnya dibagi: 70% untuk kas bersama, 30% untuk perusahaan sebagai pengelola (nisbah di polis). Hasil dibayar setiap bulan saat waktu dimajukan.</p>") },
      cairkan(a, f, X) { X.pay('inv', 'tab', X.bal('inv'), 'Mudharabah musytarakah', 'Pencairan penempatan sukuk'); X.say('<p>Dana sukuk kembali ke kas bersama.</p>') },
      re(a, f, X) { X.d.re = !X.d.re; X.say(X.d.re ? "<p>Kas bersama ikut retakaful: setiap bulan 8% iuran tabarru' dibayar ke retakaful. Bila klaim sebulan melebihi 150% iuran tabarru', retakaful menanggung 70% kelebihannya.</p>" : '<p>Retakaful dihentikan. Kas bersama menanggung semua risiko sendiri.</p>') },
      tutup(a, f, X) {
        const d = X.d, sur = surplus(d);
        if (sur <= 0) X.fail('Tidak ada surplus.');
        if (f.kb + f.ps + f.pg !== 100) X.fail('Jumlah porsi harus 100%.');
        if (f.pg > 20) X.vio('surplusLebih', 'Bagian perusahaan dari surplus melebihi porsi yang diperjanjikan di polis (20%). Surplus adalah milik peserta.');
        let sisa = sur, bayarQ = 0;
        if (d.qardh) { bayarQ = Math.min(d.qardh, sisa); X.pay('tab', 'kas', bayarQ, 'Pelunasan qardh', 'Surplus dipakai melunasi qardh lebih dulu'); d.qardh -= bayarQ; sisa -= bayarQ }
        const ps = Math.round(sisa * f.ps / 100), pg = Math.round(sisa * f.pg / 100);
        const rinaPart = d.per.rinaKl === 0 && d.per.in ? Math.round(ps * d.per.rinaIn / d.per.in) : 0;
        if (sisa > 0) { if (rinaPart) X.pay('tab', 'rina', rinaPart, 'Surplus underwriting', 'Bagian Rina (tidak klaim)'); X.pay('tab', 'lain', ps - rinaPart, 'Surplus underwriting', 'Bagian peserta lain tanpa klaim'); X.pay('tab', 'kas', pg, 'Surplus underwriting', 'Bagian perusahaan sesuai polis') }
        const rec = { mo: X.mo, sur, bayarQ, ps, pg, kb: sisa - ps - pg, rina: rinaPart };
        d.tutup.push(rec); d.per = { in: 0, kl: 0, re: 0, rec: 0, has: 0, rinaIn: 0, rinaKl: 0 };
        X.doc('Laporan surplus underwriting bulan ' + X.mo, `<h3>Laporan Surplus Underwriting</h3><table><tr><td>Surplus underwriting</td><td>${rp(sur)}</td></tr><tr><td>Pelunasan qardh ke perusahaan</td><td>${rp(bayarQ)}</td></tr><tr><td>Tetap di kas bersama (${f.kb}%)</td><td>${rp(rec.kb)}</td></tr><tr><td>Peserta tanpa klaim (${f.ps}%)</td><td>${rp(ps)} (Rina: ${rp(rinaPart)})</td></tr><tr><td>Perusahaan (${f.pg}%)</td><td>${rp(pg)}</td></tr></table><p>Sesuai POJK 72/2016, surplus lebih dulu dipakai melunasi qardh, lalu dibagi menurut porsi yang diperjanjikan.</p>`);
        X.say(`<p>Surplus ${rp(sur)} ${bayarQ ? `dipakai melunasi qardh ${rp(bayarQ)} lebih dulu, lalu ` : ''}dibagi. ${rinaPart ? `Rina menerima ${rp(rinaPart)} karena tidak klaim pada periode ini.` : 'Rina tidak menerima bagian karena sudah klaim pada periode ini atau belum menjadi peserta.'}</p>`);
      },
      godaIklan(a, f, X) { X.vio('tabIklan', "Dana tabarru' milik peserta dipakai untuk iklan perusahaan. Ini pengkhianatan amanah dan pelanggaran pemisahan dana."); X.pay('tab', 'ops', 50000000, '—', 'Iklan dibiayai dana peserta (pelanggaran)'); X.say("<p>Lihat catatan kepatuhan. Dana tabarru' bukan milik perusahaan: biaya iklan harus dari ujrah.</p>") },
    },
    tick(X) {
      const d = X.d; d.n = Math.round(d.n * 1.02);
      X.pay('kerja', 'rina', 6000000, 'Ijarah (upah kerja)', 'Gaji bulanan Rina');
      const p = d.polis;
      if (p && p.aktif && p.auto && p.paid < X.mo) { if (X.bal('rina') >= PROD[p.p].k) bayarIuran(X); }
      if (p && p.aktif && p.paid < X.mo - 2) { p.aktif = false; X.toast('Polis Rina tidak aktif karena iuran tertunggak dua bulan.', 'err') }
      const masuk = d.n * 150000, uj = Math.round(masuk * 0.3), tb = masuk - uj;
      X.pay('lain', 'kas', uj, 'Wakalah bil ujrah', 'Ujrah dari ' + d.n.toLocaleString('id-ID') + ' peserta lain');
      X.pay('lain', 'tab', tb, "Tabarru'", "Iuran tabarru' peserta lain"); d.per.in += tb;
      X.pay('kas', 'ops', Math.round(uj * 0.75), '—', 'Gaji, server, layanan klaim');
      if (d.re) { const r = Math.round(tb * 0.08); X.pay('tab', 're', Math.min(r, X.bal('tab')), 'Wakalah bil ujrah (retakaful)', 'Iuran retakaful'); d.per.re += r }
      const dbd = X.mo === 3, lr = dbd ? 2.2 : 0.40 + X.rnd() * 0.10, klaim = Math.round(tb * lr);
      let rec = 0; if (d.re && klaim > tb * 1.5) rec = Math.round((klaim - tb * 1.5) * 0.7);
      if (rec) { X.pay('re', 'tab', rec, 'Retakaful', 'Retakaful menanggung klaim di atas retensi'); d.per.rec += rec }
      const due = klaim + d.tunda, bisa = Math.min(due, X.bal('tab'));
      X.pay('tab', 'rsLain', bisa, "Tabarru'", 'Klaim peserta lain bulan ' + X.mo); d.per.kl += bisa; d.tunda = due - bisa;
      if (S_bal(X, 'inv') > 0) { const hasil = Math.round(X.bal('inv') * 0.005), pg = Math.round(hasil * 0.3); X.pay('pasar', 'tab', hasil - pg, 'Mudharabah musytarakah', 'Imbal hasil sukuk bagian peserta (70%)'); X.pay('pasar', 'kas', pg, 'Mudharabah musytarakah', 'Imbal hasil sukuk bagian perusahaan (30%)'); d.per.has += hasil - pg }
      if (p && p.p === 'plus' && X.bal('rinaInv') > 0) { const g = Math.round(X.bal('rinaInv') * (X.rnd() * 0.03 - 0.008)); if (g > 0) X.pay('pasar', 'rinaInv', g, 'Wakalah bil ujrah (investasi)', 'Kenaikan nilai unit'); else if (g < 0) X.pay('rinaInv', 'pasar', -g, 'Wakalah bil ujrah (investasi)', 'Penurunan nilai unit') }
      X.say(`<p><b>Bulan ${X.mo}.</b> ${d.n.toLocaleString('id-ID')} peserta lain membayar iuran ${rp(masuk)}. Klaim peserta lain ${rp(klaim)}${dbd ? ' karena <b>musim demam berdarah</b>' : ''}.${rec ? ` Retakaful menanggung ${rp(rec)}.` : ''} ${d.tunda ? `<b>Kas bersama defisit: klaim ${rp(d.tunda)} tertunda.</b> Buka tab Perusahaan dan beri qardh.` : 'Semua klaim terbayar.'}</p>`);
      if (d.tunda) X.toast("Dana tabarru' defisit. Perusahaan perlu memberi qardh.", 'err');
    },
    missions: [
      ['Pilih produk dan isi formulir dengan **persetujuan akad**', d => !!d.spaj],
      ["Bayar iuran pertama dan lihat pemecahan **ujrah dan tabarru'**", d => !!d.polis],
      ['Ajukan klaim rawat inap', d => d.klaim.length > 0],
      ["Sebagai perusahaan, bayar klaim **dari dana tabarru'**", d => d.klaim.some(k => k.st === 'Dibayar')],
      ['Majukan waktu melewati **musim demam berdarah** (bulan 3)', (d, S) => S.mo >= 3],
      ["Tutup defisit kas bersama dengan **qardh** tanpa imbalan", d => d.qardh > 0 || d.tutup.some(t => t.bayarQ > 0)],
      ['Tempatkan kas bersama di sukuk (**mudharabah musytarakah**)', d => !!d.invested],
      ['Tutup buku dan bagi **surplus underwriting**', d => d.tutup.length > 0],
    ],
  });
  function S_n(X) { return X.S.jr.length + X.mo }
  function S_bal(X, id) { return X.bal(id) }
  function surplus(d) { const P = d.per; return Math.round(P.in + P.has + P.rec - P.kl - P.re - P.in * 0.1) }
  function bayarIuran(X) {
    const d = X.d, p = d.polis, x = split(p.p);
    if (p.paid >= X.mo) X.fail('Iuran bulan ini sudah dibayar.');
    X.pay('rina', 'kas', x.u, 'Wakalah bil ujrah', 'Ujrah bulan ' + X.mo);
    X.pay('rina', 'tab', x.t, "Tabarru'", 'Iuran tabarru\' bulan ' + X.mo);
    if (x.i) X.pay('rina', 'rinaInv', x.i, 'Wakalah bil ujrah (investasi)', 'Dana investasi bulan ' + X.mo);
    d.per.in += x.t; d.per.rinaIn += x.t; p.paid = X.mo; p.aktif = true;
  }

  // =====================================================================
  // 2. Pialang asuransi digital
  // =====================================================================
  const INS = [
    { id: 'A', n: 'Takaful Umum Amanah', rate: 0.026, uj: 0.30, svc: 'Klaim rata-rata cair 7 hari, 120 bengkel rekanan', or: 300000 },
    { id: 'B', n: 'Asuransi Syariah Berkah', rate: 0.0275, uj: 0.35, svc: 'Klaim rata-rata cair 5 hari, 210 bengkel rekanan, derek gratis', or: 300000 },
    { id: 'C', n: 'Proteksi Syariah Nusantara', rate: 0.0245, uj: 0.25, svc: 'Klaim rata-rata cair 21 hari, 40 bengkel rekanan', or: 500000 },
  ];
  const FEE = 0.15;
  LAB.add({
    id: 'pialang', grp: 'Insurtech Syariah', icon: '🧭', name: 'Pialang Asuransi Digital', brand: 'PilihLindung',
    tag: 'Bandingkan penawaran tiga perusahaan asuransi syariah, beli lewat pialang, lalu lihat siapa memegang uang Anda dan siapa membayar **imbalan jasa pialang**.',
    intro: `<p>Pialang asuransi <b>mewakili kepentingan calon peserta</b>: membandingkan penawaran, membantu memilih, dan mendampingi saat klaim. Pialang tidak menanggung risiko. Iuran yang diterima pialang harus disimpan di <b>rekening terpisah</b> dan diteruskan ke perusahaan asuransi. Imbalan jasa pialang dibayar oleh perusahaan asuransi dari bagian ujrahnya, bukan dari kas bersama.</p>`,
    akad: [['Wakalah bil ujrah (peserta–perusahaan)', 'Peserta mewakilkan pengelolaan risiko kepada perusahaan asuransi syariah.'], ["Tabarru'", 'Bagian iuran dihibahkan ke kas bersama peserta perusahaan tersebut.'], ['Imbalan jasa keperantaraan', 'Pialang menerima imbalan dari perusahaan asuransi atas jasa mempertemukan dan mendampingi peserta; besarnya diungkap.']],
    reg: ['UU 40/2014 Perasuransian', 'POJK 70/2016 Penyelenggaraan Usaha Pialang', 'POJK 8/2024 Saluran Pemasaran', 'Fatwa DSN-MUI 52/2006 dan 53/2006'],
    roles: [['konsumen', 'Konsumen (Dimas)', '🚗'], ['pialang', 'Pialang', '🧭'], ['ins', 'Perusahaan asuransi', '🏢']],
    acc: [
      ['dimas', 'Rekening Dimas', 'Dimas (konsumen)', 30000000, 'p'],
      ['premi', 'Rekening iuran terpisah pialang', 'Pialang', 0, 'e'],
      ['pk', 'Kas pialang', 'Pialang', 500000000, 'c'],
      ['tabA', "Dana tabarru' Takaful Umum Amanah", 'Perusahaan A', 400000000, 'f'], ['kasA', 'Kas Takaful Umum Amanah', 'Perusahaan A', 2000000000, 'c'],
      ['tabB', "Dana tabarru' Asuransi Syariah Berkah", 'Perusahaan B', 600000000, 'f'], ['kasB', 'Kas Asuransi Syariah Berkah', 'Perusahaan B', 3000000000, 'c'],
      ['tabC', "Dana tabarru' Proteksi Syariah Nusantara", 'Perusahaan C', 150000000, 'f'], ['kasC', 'Kas Proteksi Syariah Nusantara', 'Perusahaan C', 900000000, 'c'],
      ['bengkel', 'Bengkel rekanan', 'Bengkel', 0, 'p'],
      ['gaji', 'Gaji dan biaya kantor pialang', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, q: null, pilih: null, pol: null, klaim: null, banding: false }),
    view(role, d, S) {
      if (role === 'konsumen') {
        const s = d.scr.konsumen || (d.pol ? 'polis' : d.q ? 'quote' : 'home');
        if (s === 'home') return h('Lindungi mobil Anda', 'Takaful kendaraan dari 3 perusahaan syariah') + form('cari',
          num('harga', 'Harga mobil (Rp)', 245000000, { min: 50000000, step: 5000000 }) + sel('jenis', 'Jenis perlindungan', [['comp', 'Komprehensif (semua kerusakan)'], ['tlo', 'Total loss only (hilang/rusak >75%)']], 'comp') + sel('wil', 'Wilayah', [['1', 'Sumatera'], ['2', 'DKI, Jabar, Banten'], ['3', 'Lainnya']], '2'), 'Bandingkan penawaran') + note('Tarif dalam simulasi adalah ilustrasi. Di pasar nyata, tarif kendaraan mengikuti batas yang ditetapkan OJK.', 'info');
        if (s === 'quote') return h('Penawaran untuk Anda', rp(d.q.harga) + ' · ' + (d.q.jenis === 'comp' ? 'Komprehensif' : 'Total loss only')) +
          INS.map(I => { const k = kontrib(d.q, I); return card(`<h4>${I.n}</h4>${kv([['Iuran per tahun', rp(k)], ['Ujrah perusahaan', pct(I.uj * 100, 0) + ' = ' + rp(k * I.uj)], ['Masuk kas bersama', rp(k * (1 - I.uj))], ['Imbalan jasa pialang', rp(k * FEE) + ' (dibayar perusahaan)'], ['Risiko sendiri per klaim', rp(I.or)]])}<p class="dim">${I.svc}</p>${btn('Pilih ' + I.n, 'pilih', I.id, 'pri')}`, d.pilih === I.id ? 'sel' : '') }).join('') + btn('← Ubah data', 'nav', 'home');
        if (s === 'data') { const I = INS.find(x => x.id === d.pilih), k = kontrib(d.q, I); return h('Data dan persetujuan', I.n) + form('beli', txt('plat', 'Nomor polisi', 'B 1234 TZK') + txt('rangka', 'Nomor rangka', 'MHKA1BA1JNK012345') +
          card(`<p>Iuran <b>${rp(k)}</b> dibayar ke <b>rekening iuran terpisah PilihLindung</b> lalu diteruskan ke ${I.n}. Pialang mendapat imbalan jasa ${pct(FEE * 100, 0)} dari perusahaan, bukan tambahan biaya bagi Anda.</p>`) +
          chk('s1', "Saya menyetujui akad wakalah bil ujrah dan tabarru' dengan " + I.n + '.') + chk('s2', 'Saya menunjuk PilihLindung sebagai pialang yang mewakili kepentingan saya.'), 'Bayar ' + rp(k)) + btn('← Kembali', 'nav', 'quote') }
        if (s === 'klaim') return h('Lapor klaim', d.pol.no) + form('lapor', sel('kej', 'Kejadian', [['srempet', 'Tersenggol motor, pintu penyok'], ['tabrak', 'Menabrak pembatas jalan, bemper rusak']], 'srempet') + num('biaya', 'Taksiran bengkel (Rp)', 7000000, { min: 500000, step: 100000 }) + chk('foto', 'Lampirkan foto kerusakan dan SIM/STNK', true), 'Kirim ke pialang') + btn('← Kembali', 'nav', 'polis');
        const I = INS.find(x => x.id === d.pol.ins);
        return h('Polis saya') + card(`<h4>${d.pol.no}</h4>${kv([['Perusahaan', I.n], ['Kendaraan', esc(d.pol.plat)], ['Status', d.pol.terbit ? 'Polis terbit' : 'Menunggu iuran diteruskan pialang', d.pol.terbit ? 'g' : 'o'], ['Iuran', rp(d.pol.k)]])}`, 'hl') +
          (d.klaim ? card(`<b>Klaim: ${esc(d.klaim.kej)}</b>${kv([['Taksiran', rp(d.klaim.b)], ['Status', d.klaim.st, d.klaim.st === 'Dibayar ke bengkel' ? 'g' : 'o'], ['Risiko sendiri', rp(I.or)]])}${d.klaim.st === 'Dibayar ke bengkel' && !d.klaim.or ? btn('Bayar risiko sendiri ' + rp(I.or) + ' ke bengkel', 'or', null, 'pri') : ''}`) : (d.pol.terbit ? btn('🚨 Lapor klaim', 'nav', 'klaim', 'nav') : note('Klaim bisa diajukan setelah polis terbit.', 'info')));
      }
      if (role === 'pialang') {
        return h('Dasbor pialang', 'PilihLindung') + card(kv([['Rekening iuran terpisah', rp(S.bal.premi)], ['Kas pialang', rp(S.bal.pk)]]), 'hl') +
          h('Iuran yang harus diteruskan') + (d.pol && !d.pol.terbit ? card(`<b>${esc(d.pol.plat)} · ${INS.find(x => x.id === d.pol.ins).n}</b>${kv([['Iuran diterima', rp(d.pol.k)]])}${btn('Teruskan ke perusahaan', 'teruskan', null, 'ok')}`) : empty('Tidak ada iuran yang menunggu.')) +
          h('Klaim yang didampingi') + (d.klaim && d.klaim.st === 'Dilaporkan' ? card(`<b>${esc(d.klaim.kej)}</b>${kv([['Taksiran', rp(d.klaim.b)], ['Dokumen', d.klaim.foto ? 'Lengkap' : 'Kurang', d.klaim.foto ? 'g' : 'r']])}${btn('Periksa dan ajukan ke perusahaan', 'advokasi', null, 'ok')}`) : empty('Belum ada klaim untuk didampingi.')) +
          h('Aksi lain') + btn('Pakai dulu dana rekening iuran untuk gaji karyawan', 'godaGaji', null, 'dng') + btn('Urutkan penawaran berdasarkan imbalan pialang tertinggi', 'godaUrut', null, 'dng');
      }
      const I = d.pol ? INS.find(x => x.id === d.pol.ins) : null;
      return h('Perusahaan asuransi', I ? I.n : 'Belum ada polis dari pialang') + (I ? card(kv([["Dana tabarru'", rp(S.bal['tab' + I.id])], ['Kas perusahaan', rp(S.bal['kas' + I.id])], ['Polis', d.pol.terbit ? 'Terbit' : 'Menunggu iuran']]), 'hl') : '') +
        (d.klaim && d.klaim.st === 'Diajukan pialang' ? card(`<b>Klaim ${esc(d.klaim.kej)}</b>${kv([['Taksiran bengkel', rp(d.klaim.b)], ['Risiko sendiri peserta', rp(I.or)], ['Dibayar kas bersama', rp(d.klaim.b - I.or)]])}${btn('Setujui, bayar bengkel', 'bayarKlaim', null, 'ok')}`) : empty('Tidak ada klaim menunggu keputusan.'));
    },
    act: {
      nav: (a, f, X) => X.go(a),
      cari(a, f, X) { if (!(f.harga >= 50e6)) X.fail('Harga mobil minimal Rp50 juta.'); X.d.q = { harga: f.harga, jenis: f.jenis, wil: f.wil }; X.d.banding = true; X.go('quote'); X.say('<p>Pialang menampilkan tiga penawaran dengan rincian ujrah, bagian kas bersama, dan <b>imbalan jasa pialang</b> yang terbuka. Bandingkan juga layanan klaimnya, bukan hanya harga.</p>') },
      pilih(a, f, X) { X.d.pilih = a; X.go('data') },
      beli(a, f, X) {
        if (!f.s1 || !f.s2) X.fail('Centang kedua persetujuan.');
        const I = INS.find(x => x.id === X.d.pilih), k = kontrib(X.d.q, I);
        X.pay('dimas', 'premi', k, 'Wakalah (titipan iuran)', 'Iuran takaful kendaraan ke rekening terpisah pialang');
        X.d.pol = { no: noPolis('PL', X.S.jr.length + 3), ins: I.id, k, plat: f.plat, terbit: false }; X.go('polis');
        X.say('<p>Uang Dimas berada di <b>rekening iuran terpisah</b> milik pialang. Uang itu bukan milik pialang: pialang wajib meneruskannya ke perusahaan asuransi. Buka tab Pialang.</p>');
      },
      teruskan(a, f, X) {
        const d = X.d, I = INS.find(x => x.id === d.pol.ins), k = d.pol.k, uj = Math.round(k * I.uj);
        X.pay('premi', 'kas' + I.id, uj, 'Wakalah bil ujrah', 'Ujrah perusahaan dari iuran Dimas');
        X.pay('premi', 'tab' + I.id, k - uj, "Tabarru'", 'Bagian kas bersama');
        X.pay('kas' + I.id, 'pk', Math.round(k * FEE), 'Imbalan jasa keperantaraan', 'Dibayar perusahaan dari ujrahnya');
        d.pol.terbit = true;
        X.doc('Polis takaful kendaraan ' + d.pol.no, `<h3>Polis Takaful Kendaraan</h3><table><tr><td>Nomor</td><td>${d.pol.no}</td></tr><tr><td>Peserta</td><td>Dimas</td></tr><tr><td>Kendaraan</td><td>${esc(d.pol.plat)}, nilai ${rp(d.q.harga)}</td></tr><tr><td>Perusahaan</td><td>${I.n}</td></tr><tr><td>Pialang</td><td>PilihLindung</td></tr><tr><td>Iuran</td><td>${rp(k)}: ujrah ${rp(uj)}, tabarru' ${rp(k - uj)}</td></tr><tr><td>Imbalan jasa pialang</td><td>${rp(k * FEE)} dibayar perusahaan</td></tr><tr><td>Risiko sendiri</td><td>${rp(I.or)} per kejadian</td></tr></table>`);
        X.say(`<p>Iuran diteruskan utuh. Perusahaan lalu membayar <b>imbalan jasa pialang ${rp(k * FEE)} dari ujrahnya</b>, sehingga kas bersama tidak terpotong untuk komisi.</p>`);
      },
      lapor(a, f, X) { if (!f.foto) X.fail('Lampirkan foto dan dokumen agar pialang bisa memeriksa klaim.'); X.d.klaim = { kej: f.kej === 'srempet' ? 'Tersenggol motor, pintu penyok' : 'Menabrak pembatas jalan', b: f.biaya, st: 'Dilaporkan', foto: f.foto }; X.go('polis'); X.say('<p>Klaim dilaporkan ke pialang. Pialang mendampingi Dimas: memeriksa dokumen dan memperjuangkan hak klaimnya di perusahaan.</p>') },
      advokasi(a, f, X) { X.d.klaim.st = 'Diajukan pialang'; X.say('<p>Pialang mengajukan klaim lengkap ke perusahaan. Inilah nilai pialang: konsumen tidak berhadapan sendirian dengan perusahaan.</p>') },
      bayarKlaim(a, f, X) { const d = X.d, I = INS.find(x => x.id === d.pol.ins); X.pay('tab' + I.id, 'bengkel', d.klaim.b - I.or, "Tabarru'", 'Klaim kendaraan Dimas dibayar ke bengkel'); d.klaim.st = 'Dibayar ke bengkel'; X.say(`<p>Kas bersama ${I.n} membayar bengkel ${rp(d.klaim.b - I.or)}. Sisanya, risiko sendiri ${rp(I.or)}, ditanggung Dimas.</p>`) },
      or(a, f, X) { const I = INS.find(x => x.id === X.d.pol.ins); X.pay('dimas', 'bengkel', I.or, 'Jual beli jasa', 'Risiko sendiri'); X.d.klaim.or = true; X.say('<p>Mobil selesai diperbaiki. Risiko sendiri mendorong peserta tetap berhati-hati (mengurangi moral hazard).</p>') },
      godaGaji(a, f, X) { const n = Math.min(X.bal('premi'), 5000000); if (!n) X.fail('Rekening iuran sedang kosong. Godaan ini muncul saat ada iuran yang belum diteruskan.'); X.vio('premiGaji', 'Iuran peserta di rekening terpisah dipakai untuk gaji pialang. Dana itu titipan dan wajib diteruskan ke perusahaan asuransi.'); X.pay('premi', 'gaji', n, '—', 'Iuran peserta dipakai untuk gaji (pelanggaran)'); X.pay('pk', 'premi', n, '—', 'Pialang mengganti dana titipan dari kasnya') },
      godaUrut(a, f, X) { X.vio('urutKomisi', 'Mengurutkan penawaran berdasarkan imbalan pialang. Pialang wajib mendahulukan kepentingan konsumen, bukan komisinya.'); X.say('<p>Pialang yang mengutamakan komisinya kehilangan alasan keberadaannya: mewakili konsumen.</p>') },
    },
    missions: [
      ['Bandingkan **tiga penawaran** beserta rincian ujrahnya', d => d.banding],
      ['Beli polis: iuran masuk **rekening terpisah** pialang', d => !!d.pol],
      ['Sebagai pialang, **teruskan iuran** ke perusahaan', d => d.pol && d.pol.terbit],
      ['Lapor klaim dan minta **pendampingan pialang**', d => d.klaim && d.klaim.st !== 'Dilaporkan'],
      ["Sebagai perusahaan, bayar bengkel **dari dana tabarru'**", d => d.klaim && d.klaim.st === 'Dibayar ke bengkel'],
      ['Bayar **risiko sendiri** ke bengkel', d => d.klaim && d.klaim.or],
    ],
  });
  function kontrib(q, I) { const w = q.wil === '1' ? 1.02 : q.wil === '3' ? 0.95 : 1; const r = q.jenis === 'tlo' ? I.rate * 0.18 : I.rate; return Math.round(q.harga * r * w / 1000) * 1000 }

  // =====================================================================
  // 3. Proteksi mikro tertanam di aplikasi ojek
  // =====================================================================
  const RUTE = [['kampus', 'Kampus Tazkia → Stasiun Bogor', 24000], ['pasar', 'Pasar Anyar → Sentul City', 31000], ['rs', 'Perumahan → RS Azra', 18000]];
  LAB.add({
    id: 'mikro', grp: 'Insurtech Syariah', icon: '🛵', name: 'Proteksi Mikro di Aplikasi', brand: 'NgojekYuk × Lindung Bersama',
    tag: 'Perlindungan kecelakaan **Rp1.000 per perjalanan** yang ditawarkan di dalam aplikasi ojek. Lihat pecahan seribu rupiah itu, klaim kilat, dan godaan centang otomatis.',
    intro: `<p>Embedded insurance menempelkan perlindungan pada transaksi lain. Aplikasi ojek bertindak sebagai <b>saluran pemasaran</b> yang bekerja sama dengan perusahaan asuransi syariah. Iuran kecil dari ratusan ribu perjalanan membentuk kas bersama yang membayar klaim kecelakaan. Kuncinya: pengguna <b>memilih dengan sadar</b>, ringkasan manfaat jelas, dan klaim mudah.</p>`,
    akad: [["Tabarru'", 'Iuran Rp1.000 dikurangi ujrah dihibahkan ke kas bersama pengguna ojek.'], ['Wakalah bil ujrah', 'Perusahaan mengelola kas bersama dan menerima ujrah 30%.'], ['Ijarah (jasa pemasaran)', 'Aplikasi ojek menerima imbalan pemasaran dari perusahaan atas jasa menawarkan produk.'], ['Ijarah (jasa angkut)', 'Ongkos perjalanan adalah sewa jasa pengemudi; aplikasi mengambil komisi.']],
    reg: ['POJK 8/2024 Produk dan Saluran Pemasaran Asuransi', 'POJK 22/2023 Pelindungan Konsumen', 'Fatwa DSN-MUI 52/2006 dan 53/2006'],
    roles: [['user', 'Penumpang (Sari)', '🙋‍♀️'], ['app', 'Aplikasi ojek', '📱'], ['ins', 'Perusahaan', '🏢']],
    acc: [
      ['sari', 'Dompet Sari', 'Sari (penumpang)', 1500000, 'p'],
      ['udin', 'Dompet Pak Udin', 'Pengemudi', 0, 'p'],
      ['app', 'Kas aplikasi ojek', 'Aplikasi ojek', 0, 'c'],
      ['tab', "Dana tabarru' proteksi perjalanan", 'Kas bersama pengguna', 60000000, 'f'],
      ['kas', 'Kas perusahaan', 'Perusahaan', 200000000, 'c'],
      ['klinik', 'Klinik Pratama', 'Pihak luar', 0, 'x'],
      ['lain', 'Penumpang lain', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, pre: false, trips: [], klaim: [], bulan: [], lap: false }),
    view(role, d, S) {
      if (role === 'user') {
        const s = d.scr.user || 'home';
        if (s === 'klaim') { const t = d.trips.filter(x => x.prot && !x.klaim); return h('Klaim proteksi', 'Kecelakaan saat perjalanan') + (t.length ? form('klaim', sel('trip', 'Perjalanan', t.map(x => [x.id, x.r])) + num('biaya', 'Biaya klinik (Rp)', 850000, { min: 50000, step: 50000, hint: 'Manfaat biaya pengobatan sampai Rp5 juta.' }) + chk('bukti', 'Unggah foto kuitansi dan keterangan kejadian', true), 'Kirim klaim') : empty('Tidak ada perjalanan berproteksi yang bisa diklaim.')) + btn('← Kembali', 'nav', 'home') }
        return h('Mau ke mana, Sari?', 'Saldo ' + rp(S.bal.sari)) + form('pesan', sel('rute', 'Rute', RUTE.map(r => [r[0], r[1] + ' · ' + rp(r[2])])) +
          card(`<label class="ck"><input type="checkbox" name="prot"${d.pre ? ' checked' : ''}><span><b>Tambah proteksi perjalanan Rp1.000</b><br><small>Biaya pengobatan s.d. Rp5 juta, santunan kecelakaan s.d. Rp50 juta. Dikelola Lindung Bersama (syariah). <u>Ringkasan manfaat</u></small></span></label>`), 'Pesan ojek') +
          (d.trips.length ? h('Riwayat') + d.trips.slice().reverse().map(t => card(`<b>${esc(t.r)}</b>${kv([['Ongkos', rp(t.o)], ['Proteksi', t.prot ? 'Ya (Rp1.000)' : 'Tidak'], t.klaim ? ['Klaim', 'Dibayar ' + rp(t.klaim), 'g'] : null])}`)).join('') : '') +
          btn('🩹 Klaim proteksi', 'nav', 'klaim', 'nav');
      }
      if (role === 'app') return h('Pengaturan mitra proteksi', 'NgojekYuk') + card(kv([['Kas aplikasi', rp(S.bal.app)], ['Tampilan proteksi', d.pre ? 'Tercentang otomatis' : 'Pilihan sendiri (opt-in)', d.pre ? 'r' : 'g']]), 'hl') +
        form('setel', radio('mode', [['opt', 'Pilihan sendiri (opt-in)', 'Kotak kosong; pengguna memilih dengan sadar'], ['pre', 'Tercentang otomatis', 'Pengguna harus menghapus centang bila tidak mau']], d.pre ? 'pre' : 'opt'), 'Simpan pengaturan') +
        (d.bulan.length ? h('Rekap bulanan') + tbl(['Bln', 'Perjalanan', 'Ikut', 'Imbalan'], d.bulan.map(b => [b.mo, b.n.toLocaleString('id-ID'), pct(b.ikut * 100, 0), rp(b.fee)])) : '');
      const B = d.bulan[d.bulan.length - 1];
      return h('Dasbor perusahaan', 'Produk proteksi perjalanan') + card(kv([["Dana tabarru'", rp(S.bal.tab)], ['Kas perusahaan', rp(S.bal.kas)], B ? ['Rasio klaim bulan lalu', pct(B.lr * 100, 0), B.lr > 0.8 ? 'r' : 'g'] : null, B ? ['Pengaduan', B.adu.toLocaleString('id-ID'), B.adu > 100 ? 'r' : 'g'] : null]), 'hl') +
        (d.klaim.length ? h('Klaim Sari') + d.klaim.map(k => card(kv([['Biaya', rp(k.b)], ['Keputusan', k.st, 'g'], ['Waktu proses', 'otomatis, < 1 jam']]))).join('') : '') +
        btn('📊 Lihat laporan bulanan', 'laporan', null, 'nav') + (d.lap ? (B ? tbl(['Bln', 'Iuran masuk', 'Klaim', 'Rasio'], d.bulan.map(b => [b.mo, jt(b.in), jt(b.kl), pct(b.lr * 100, 0)])) : note('Belum ada data bulanan. Tekan ⏩ Bulan berikutnya.', 'info')) : '');
    },
    act: {
      nav: (a, f, X) => X.go(a),
      pesan(a, f, X) {
        const d = X.d, r = RUTE.find(x => x[0] === f.rute), o = r[2];
        X.pay('sari', 'udin', Math.round(o * 0.8), 'Ijarah (jasa angkut)', 'Ongkos untuk pengemudi');
        X.pay('sari', 'app', o - Math.round(o * 0.8), 'Ijarah (jasa aplikasi)', 'Komisi aplikasi 20%');
        if (f.prot) {
          X.pay('sari', 'kas', 300, 'Wakalah bil ujrah', 'Ujrah 30% dari Rp1.000');
          X.pay('sari', 'tab', 700, "Tabarru'", 'Hibah ke kas bersama pengguna');
          X.pay('kas', 'app', 100, 'Ijarah (jasa pemasaran)', 'Imbalan pemasaran 10% untuk aplikasi');
        }
        d.trips.push({ id: d.trips.length + 1, r: r[1], o, prot: !!f.prot, pre: d.pre });
        if (f.prot && d.pre) X.toast('Proteksi ikut terbayar karena kotaknya sudah tercentang. Apakah Sari benar-benar memilihnya?', 'err');
        X.say(f.prot ? `<p>Seribu rupiah dipecah: <b>Rp700</b> ke kas bersama, <b>Rp300</b> ujrah perusahaan, lalu perusahaan membayar <b>Rp100</b> imbalan pemasaran ke aplikasi dari ujrahnya. Kecil per orang, besar bila dikalikan ratusan ribu perjalanan.</p>` : '<p>Perjalanan tanpa proteksi. Pilihan Sari dihormati.</p>');
      },
      klaim(a, f, X) {
        const d = X.d, t = d.trips.find(x => x.id == f.trip); if (!t) X.fail('Pilih perjalanan.');
        if (!f.bukti) X.fail('Unggah bukti agar klaim dapat diproses otomatis.');
        const b = Math.min(f.biaya, 5000000);
        X.pay('sari', 'klinik', f.biaya, 'Jual beli jasa', 'Sari membayar klinik');
        X.pay('tab', 'sari', b, "Tabarru'", 'Penggantian biaya pengobatan');
        t.klaim = b; d.klaim.push({ b, st: 'Disetujui otomatis' }); X.go('home');
        X.say(`<p>Klaim kecil diproses <b>otomatis</b> dengan aturan sederhana (perjalanan tercatat, bukti lengkap, di bawah plafon). Sari menerima ${rp(b)} dari kas bersama dalam hitungan menit.</p>`);
      },
      setel(a, f, X) { const pre = f.mode === 'pre'; X.d.pre = pre; if (pre) X.vio('preCheck', 'Proteksi dibuat tercentang otomatis. Persetujuan harus diberikan secara sadar oleh pengguna, bukan didapat karena pengguna lupa menghapus centang.'); X.say(pre ? '<p>Lihat dampaknya saat waktu dimajukan: peserta melonjak, tetapi pengaduan juga.</p>' : '<p>Opt-in: lebih sedikit peserta, tetapi mereka benar-benar memilih.</p>') },
      laporan(a, f, X) { X.d.lap = true; X.say('<p>Rasio klaim = klaim dibagi iuran tabarru\'. Bila terus di atas 100%, kas bersama tergerus dan perlu qardh.</p>') },
    },
    tick(X) {
      const d = X.d, n = 150000 + Math.round(X.rnd() * 30000), ikut = d.pre ? 0.82 : 0.17 + X.rnd() * 0.04, m = Math.round(n * ikut);
      const masuk = m * 1000, uj = m * 300, tb = m * 700, fee = m * 100;
      X.pay('lain', 'kas', uj, 'Wakalah bil ujrah', 'Ujrah dari ' + m.toLocaleString('id-ID') + ' perjalanan');
      X.pay('lain', 'tab', tb, "Tabarru'", "Iuran tabarru' penumpang lain");
      X.pay('kas', 'app', fee, 'Ijarah (jasa pemasaran)', 'Imbalan pemasaran bulanan');
      X.pay('kas', 'ops', Math.round(uj * 0.5), '—', 'Server dan layanan klaim');
      const lr = 0.45 + X.rnd() * 0.25, kl = Math.min(Math.round(tb * lr), X.bal('tab'));
      X.pay('tab', 'klinik', kl, "Tabarru'", 'Klaim penumpang lain');
      const adu = d.pre ? Math.round(m * 0.004) : Math.round(m * 0.0002);
      d.bulan.push({ mo: X.mo, n, ikut, in: tb, kl, lr: kl / tb, fee, adu });
      X.say(`<p><b>Bulan ${X.mo}.</b> ${n.toLocaleString('id-ID')} perjalanan, ${pct(ikut * 100, 0)} ikut proteksi. Kas bersama menerima ${rp(tb)} dan membayar klaim ${rp(kl)}. ${d.pre ? `<b>${adu.toLocaleString('id-ID')} pengaduan</b> karena centang otomatis.` : 'Pengaduan sangat sedikit.'}</p>`);
    },
    missions: [
      ['Pesan ojek dan **pilih sendiri** proteksi Rp1.000', d => d.trips.some(t => t.prot && !t.pre)],
      ['Ajukan klaim kecil dan terima **penggantian otomatis**', d => d.klaim.length > 0],
      ['Majukan waktu **satu bulan** untuk melihat skala ratusan ribu perjalanan', d => d.bulan.length > 0],
      ['Sebagai perusahaan, buka **laporan rasio klaim**', d => d.lap && d.bulan.length > 0],
      ['Pastikan aplikasi memakai tampilan **opt-in** setelah dua bulan berjalan', d => d.bulan.length >= 2 && !d.pre],
    ],
  });

  // =====================================================================
  // 4. Patungan risiko: model tanpa izin (2019–2021) vs model berizin (2024)
  // =====================================================================
  const NA = 650000;
  LAB.add({
    id: 'patungan', grp: 'Insurtech Syariah', icon: '🤝', name: 'Patungan Risiko vs Takaful Berizin', brand: 'JagaBareng',
    tag: 'Rasakan model **patungan biaya sakit** yang dipotong dari saldo setelah ada kasus, lalu bandingkan dengan **iuran tetap** pada perusahaan asuransi syariah berizin.',
    intro: `<p>Model patungan mengumpulkan saldo anggota, lalu membagi rata biaya setiap anggota yang sakit kritis. Anggota tidak tahu berapa yang akan dipotong bulan depan. Karena menanggung risiko dengan dana yang dihimpun dari anggota, kegiatan ini termasuk <b>usaha asuransi yang wajib berizin</b>. Kasus SalingJaga dihentikan Satgas Waspada Investasi pada 5 Mei 2021, lalu layanannya kembali pada 2024 melalui perusahaan asuransi jiwa syariah yang diakuisisi.</p><p>JagaBareng dan semua angka dalam model ini fiktif; pola dan tanggal kasus diambil dari pemberitaan.</p>`,
    akad: [["Tabarru' (versi berizin)", 'Iuran tetap dihibahkan ke kas bersama yang diawasi OJK.'], ['Wakalah bil ujrah (versi berizin)', 'Perusahaan mengelola dengan ujrah yang diungkap.'], ['Titipan saldo (versi patungan)', 'Saldo anggota dititipkan ke platform lalu dipotong setiap ada kasus. Tidak ada kepastian besar potongan.']],
    reg: ['UU 40/2014 Perasuransian', 'Fatwa DSN-MUI 21/2001 dan 53/2006', 'Satgas Waspada Investasi, 5 Mei 2021'],
    roles: [['anggota', 'Anggota (Bu Wati)', '👩'], ['platform', 'Platform', '💻']],
    acc: [
      ['wati', 'Rekening Bu Wati', 'Bu Wati', 2000000, 'p'],
      ['sw', 'Saldo titipan Bu Wati', 'Platform JagaBareng', 0, 'e'],
      ['sl', 'Saldo titipan 650 ribu anggota lain', 'Platform JagaBareng', 6500000000, 'e'],
      ['pk', 'Kas platform', 'Platform JagaBareng', 1000000000, 'c'],
      ['tab', "Dana tabarru' (perusahaan berizin)", 'Perusahaan asuransi syariah', 3000000000, 'f'],
      ['kas', 'Kas perusahaan asuransi syariah', 'Perusahaan asuransi syariah', 5000000000, 'c'],
      ['sakit', 'Anggota yang sakit kritis', 'Pihak luar', 0, 'x'],
      ['lain', 'Rekening anggota lain', 'Pihak luar', 0, 'x'],
    ],
    init: () => ({ scr: {}, ver: 1, join: false, pot: [], teguran: false, refund: false, pol: false, paid: 0, banding: false }),
    view(role, d, S) {
      if (role === 'anggota') {
        if (d.ver === 1) return h('JagaBareng', 'Versi patungan') + (d.teguran ? note('<b>Pengumuman.</b> Satgas Waspada Investasi meminta kegiatan patungan dihentikan karena merupakan usaha asuransi tanpa izin. Saldo anggota dikembalikan.', 'bad') : '') +
          card(kv([['Saldo titipan', rp(S.bal.sw)], ['Status', d.join ? (S.bal.sw > 0 ? 'Terlindungi' : 'Tidak terlindungi (saldo habis)') : 'Belum bergabung', d.join && S.bal.sw > 0 ? 'g' : 'r'], ['Anggota', (NA + (d.join ? 1 : 0)).toLocaleString('id-ID')], ['Manfaat', 'Rp100 juta untuk sakit kritis']]), 'hl') +
          (!d.teguran ? form('topup', num('jml', 'Isi saldo (Rp)', 10000, { min: 10000, step: 5000, hint: 'Saldo dipotong rata setiap ada anggota yang sakit kritis.' }), d.join ? 'Tambah saldo' : 'Gabung dan isi saldo') : (!d.refund ? note('Menunggu platform mengembalikan saldo.', 'warn') : btn('Pindah ke versi berizin (2024)', 'pindah', null, 'pri'))) +
          (d.pot.length ? h('Riwayat potongan') + tbl(['Bln', 'Kasus', 'Potongan Anda'], d.pot.map(p => [p.mo, p.k, rp(p.w)])) : '');
        return h('JagaBareng Syariah', 'Versi berizin · dikelola perusahaan asuransi syariah') +
          card(kv([['Iuran tetap', rp(22000) + ' / bulan'], ['Ujrah perusahaan', rp(6600) + ' (30%)'], ['Ke kas bersama', rp(15400)], ['Status', d.pol ? (d.paid >= S.mo ? 'Aktif' : 'Iuran bulan ini belum dibayar') : 'Belum ikut', d.pol && d.paid >= S.mo ? 'g' : 'o']]), 'hl') +
          (!d.pol ? form('ikut', chk('s', "Saya menyetujui akad tabarru' dan wakalah bil ujrah. Iuran tetap, tidak dipotong menurut jumlah kasus."), 'Ikut dan bayar Rp22.000') : d.paid < S.mo ? btn('Bayar iuran bulan ' + S.mo, 'iuran', null, 'pri') : '') +
          btn('⚖ Bandingkan kedua model', 'banding', null, 'nav') + (d.banding ? bandingHtml(d) : '');
      }
      return h('Dasbor platform', d.ver === 1 ? 'Model patungan' : 'Saluran pemasaran perusahaan berizin') + card(kv([['Saldo titipan anggota', rp(S.bal.sw + S.bal.sl)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (d.ver === 1 && d.teguran && !d.refund ? note('Satgas meminta kegiatan dihentikan. Kembalikan seluruh saldo anggota.', 'bad') + btn('Kembalikan semua saldo anggota', 'refund', null, 'ok') : '') +
        (d.ver === 1 && !d.teguran ? note('Setiap bulan, potongan dihitung dari jumlah kasus sakit kritis dibagi jumlah anggota, ditambah biaya pengelolaan platform 5% (ilustrasi).', 'info') : '') +
        (d.ver === 2 ? note('Platform kini hanya memasarkan. Risiko ditanggung kas bersama perusahaan asuransi syariah yang diawasi OJK.', 'ok') : '');
    },
    act: {
      topup(a, f, X) { if (!(f.jml >= 10000)) X.fail('Minimal Rp10.000.'); X.pay('wati', 'sw', f.jml, 'Titipan', 'Isi saldo patungan'); X.d.join = true; X.say('<p>Saldo Bu Wati kini berada di platform. Ia belum tahu berapa yang akan dipotong bulan depan: bergantung pada berapa anggota yang sakit.</p>') },
      refund(a, f, X) { X.pay('sw', 'wati', X.bal('sw'), 'Pengembalian titipan', 'Saldo Bu Wati dikembalikan'); X.pay('sl', 'lain', X.bal('sl'), 'Pengembalian titipan', 'Saldo anggota lain dikembalikan'); X.d.refund = true; X.say('<p>Semua saldo titipan dikembalikan. Inilah akhir model patungan tanpa izin.</p>') },
      pindah(a, f, X) { X.d.ver = 2; X.say('<p>Versi berizin: iuran tetap per bulan, risiko ditanggung kas bersama perusahaan asuransi syariah. Platform menjadi saluran pemasaran.</p>') },
      ikut(a, f, X) { if (!f.s) X.fail('Centang persetujuan akad.'); X.d.pol = true; bayar22(X); X.doc('Sertifikat kepesertaan JagaBareng Syariah', `<h3>Sertifikat Kepesertaan</h3><table><tr><td>Peserta</td><td>Bu Wati</td></tr><tr><td>Iuran</td><td>Rp22.000 per bulan, tetap</td></tr><tr><td>Ujrah</td><td>30% (Rp6.600)</td></tr><tr><td>Tabarru'</td><td>Rp15.400 ke kas bersama</td></tr><tr><td>Manfaat</td><td>Rp100 juta untuk sakit kritis</td></tr></table><p>Risiko ditanggung dana tabarru' perusahaan asuransi syariah berizin OJK.</p>`) },
      iuran(a, f, X) { bayar22(X) },
      banding(a, f, X) { X.d.banding = true; X.say('<p>Perbedaan utamanya: pada patungan, beban anggota naik-turun mengikuti jumlah kasus dan tidak ada yang menanggung bila saldo habis; pada takaful berizin, iuran tetap dan kekurangan kas bersama ditalangi qardh perusahaan.</p>') },
    },
    tick(X) {
      const d = X.d, k = 2 + Math.floor(X.rnd() * 7), total = k * 100000000, fee = Math.round(total * 0.05);
      if (d.ver === 1 && d.teguran) { X.say(`<p><b>Bulan ${X.mo}.</b> Kegiatan patungan sudah dihentikan regulator. ${d.refund ? 'Saldo sudah dikembalikan; Bu Wati bisa pindah ke versi berizin.' : 'Platform wajib mengembalikan saldo anggota.'}</p>`); return }
      if (d.ver === 1) {
        const N = NA + (d.join && X.bal('sw') > 0 ? 1 : 0), per = Math.ceil((total + fee) / N);
        let w = 0; if (d.join && X.bal('sw') > 0) { w = Math.min(per, X.bal('sw')); X.pay('sw', 'sakit', Math.round(w * total / (total + fee)), 'Titipan', 'Potongan patungan untuk ' + k + ' anggota sakit'); X.pay('sw', 'pk', w - Math.round(w * total / (total + fee)), 'Titipan', 'Biaya pengelolaan platform') }
        const rest = total + fee - w; X.pay('sl', 'sakit', Math.round(rest * total / (total + fee)), 'Titipan', 'Potongan anggota lain'); X.pay('sl', 'pk', rest - Math.round(rest * total / (total + fee)), 'Titipan', 'Biaya pengelolaan dari anggota lain');
        d.pot.push({ mo: X.mo, k, w });
        if (X.mo >= 4) { d.teguran = true; X.toast('Satgas Waspada Investasi meminta kegiatan patungan dihentikan.', 'err') }
        X.say(`<p><b>Bulan ${X.mo}.</b> Ada <b>${k} anggota sakit kritis</b>. Potongan per anggota ${rp(per)}${w ? `; saldo Bu Wati terpotong ${rp(w)}` : ''}. Bulan depan bisa lebih besar atau lebih kecil.${d.teguran ? ' <b>Regulator turun tangan.</b> Buka tab Platform.' : ''}</p>`);
      } else {
        X.pay('lain', 'kas', 600000 * 6600, 'Wakalah bil ujrah', 'Ujrah dari 600 ribu peserta');
        X.pay('lain', 'tab', 600000 * 15400, "Tabarru'", "Iuran tabarru' peserta");
        X.pay('tab', 'sakit', Math.min(total, X.bal('tab')), "Tabarru'", 'Klaim ' + k + ' peserta sakit kritis');
        if (d.pol && d.paid < X.mo && X.bal('wati') >= 22000) bayar22(X);
        X.say(`<p><b>Bulan ${X.mo}.</b> ${k} peserta sakit kritis dibayar dari kas bersama. Iuran Bu Wati tetap Rp22.000, berapa pun jumlah kasusnya.</p>`);
      }
    },
    missions: [
      ['Gabung model patungan dan **isi saldo**', d => d.join],
      ['Majukan waktu dan amati **potongan yang berubah-ubah**', d => d.pot.length >= 2],
      ['Terima **teguran regulator** dan kembalikan saldo anggota', d => d.refund],
      ['Pindah ke versi berizin dan bayar **iuran tetap**', d => d.pol],
      ['**Bandingkan** kedua model', d => d.banding && d.pol],
    ],
  });
  function bayar22(X) { const d = X.d; if (d.paid >= X.mo) X.fail('Iuran bulan ini sudah dibayar.'); X.pay('wati', 'kas', 6600, 'Wakalah bil ujrah', 'Ujrah 30%'); X.pay('wati', 'tab', 15400, "Tabarru'", 'Hibah ke kas bersama'); d.paid = X.mo }
  function bandingHtml(d) {
    const p = d.pot.map(x => x.w).filter(Boolean), mn = p.length ? Math.min(...p) : 0, mx = p.length ? Math.max(...p) : 0;
    return tbl(['Aspek', 'Patungan', 'Takaful berizin'], [['Izin', 'Tidak ada', 'OJK'], ['Beban per bulan', p.length ? rp(mn) + '–' + rp(mx) : 'berubah-ubah', 'Rp22.000 tetap'], ['Bila kas kurang', 'Tidak ada penanggung', 'Qardh perusahaan'], ['Akad', 'Tidak jelas', "Tabarru' + wakalah"], ['Pengawasan', 'Tidak ada', 'OJK + DPS']]);
  }
})();
