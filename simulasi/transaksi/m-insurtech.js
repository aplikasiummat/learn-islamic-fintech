/* Model insurtech syariah: asuransi syariah digital, pialang digital, proteksi mikro, patungan vs berizin */
(function () {
  const { rp, btn, form, num, txt, sel, chk, radio, kv, card, h, note, tbl, empty, pct, jt, esc, bar } = H;
  const noPolis = (p, n) => p + '-' + String(20260000 + n * 7919 % 99991).slice(-6);

  // =====================================================================
  // Asuransi syariah digital
  // =====================================================================
  const PROD = {
    rawat: { n: 'Lindung Rawat Inap', k: 150000, inv: 0, max: 25000000, m: 'Biaya rawat inap sampai Rp25 juta per kejadian' },
    plus: { n: 'Lindung Plus Investasi (PAYDI)', k: 500000, inv: 0.65, max: 25000000, m: 'Biaya rawat inap sampai Rp25 juta, ditambah nilai investasi yang dapat naik atau turun' },
  };
  const split = (p, uj) => { const P = PROD[p], u = Math.round(P.k * uj), i = Math.round(P.k * P.inv); return { u, i, t: P.k - u - i } };
  const JENIS = { dbd: ['Rawat inap demam berdarah (4 hari)', 9500000, true], usus: ['Operasi usus buntu', 18500000, true], asma: ['Rawat inap serangan asma (3 hari)', 7000000, false], kosmetik: ['Operasi kecantikan', 30000000, false] };
  LAB.add({
    id: 'takaful', baik: {v:'jujur',serakah:false}, grp: 'Insurtech Syariah', code: 'AS', name: 'Asuransi Syariah Digital', brand: 'Lindung Bersama',
    tag: 'Rina membeli perlindungan rawat inap lewat aplikasi. Iurannya dipecah menjadi ujrah perusahaan dan dana tabarru\' milik bersama peserta, lalu dana itulah yang membayar klaim.',
    intro: `<p>Dalam asuransi syariah, iuran peserta (kontribusi) dipecah menjadi dua bagian. Sebagian menjadi ujrah milik perusahaan sebagai pengelola, sedangkan bagian terbesar dihibahkan ke dana tabarru' yang menjadi milik bersama seluruh peserta dan dipakai untuk membayar klaim. Pada produk yang dikaitkan dengan investasi, terdapat bagian ketiga berupa dana investasi milik peserta.</p>
      <p>Perusahaan tidak boleh memakai dana tabarru' untuk kepentingannya sendiri. Apabila dana tabarru' tidak cukup, perusahaan memberikan Qardh, yaitu pinjaman tanpa imbalan, yang dilunasi dari surplus berikutnya. Modal perusahaan berasal dari pemegang saham, sehingga pemegang saham ikut menentukan pemberian Qardh dan menerima dividen dari laba ujrah, bukan dari dana tabarru'.</p>`,
    akad: [["Tabarru'", "Peserta menghibahkan sebagian iuran ke dana tabarru' untuk saling menolong (Fatwa DSN-MUI 53/2006)."], ['Wakalah bil Ujrah', 'Peserta mewakilkan pengelolaan kepada perusahaan dengan ujrah yang diungkap di polis (Fatwa DSN-MUI 52/2006).'], ['Mudharabah Musytarakah', "Perusahaan menginvestasikan dana tabarru' bersama dananya sendiri dengan nisbah (Fatwa DSN-MUI 51/2006)."], ['Qardh', "Pinjaman tanpa imbalan dari perusahaan kepada dana tabarru' saat defisit."]],
    reg: ['UU 40/2014 tentang Perasuransian', 'Fatwa DSN-MUI 21/2001, 51/2006, 52/2006, 53/2006', 'POJK 72/2016 tentang Kesehatan Keuangan Asuransi Syariah', 'SEOJK 5/2022 tentang PAYDI'],
    roles: [
      { id: 'pengelola', kat: 'platform', label: 'Lindung Bersama', tugas: "Menerbitkan polis, memisahkan ujrah dan dana tabarru', memutus klaim sesuai polis, serta mengelola investasi dan surplus." },
      { id: 'peserta', kat: 'pengaju', katLabel: 'Peserta', label: 'Rina', tugas: 'Memilih produk, mengisi riwayat kesehatan dengan jujur, membayar iuran, dan mengajukan klaim.' },
      { id: 'investor', kat: 'pendana', katLabel: 'Investor', label: 'PT Modal Amanah, pemegang saham', tugas: "Menyetor modal, menyetujui Qardh saat dana tabarru' defisit, dan menerima dividen dari laba ujrah." },
    ],
    acc: [
      ['rina', 'Rekening Rina', 'Rina (peserta)', 15000000, 'p'],
      ['rinaInv', 'Dana investasi Rina', 'Rina (peserta)', 0, 'f'],
      ['tab', "Dana tabarru'", 'Dana bersama peserta', 250000000, 'f'],
      ['inv', "Dana tabarru' di sukuk", 'Dana bersama peserta', 0, 'f'],
      ['kas', 'Kas perusahaan', 'Lindung Bersama', 1000000000, 'c'],
      ['modal', 'Rekening PT Modal Amanah', 'Investor', 3000000000, 'p'],
      ['rs', 'Rekening RS Medika Sehat', 'Rumah sakit', 0, 'p'],
      ['lain', 'Peserta lain', 'Pihak luar', 0, 'x'],
      ['rsLain', 'RS dan ahli waris peserta lain', 'Pihak luar', 0, 'x'],
      ['re', 'Retakaful syariah', 'Pihak luar', 0, 'x'],
      ['pasar', 'Penerbit sukuk', 'Pihak luar', 0, 'x'],
      ['ops', 'Biaya operasional', 'Pihak luar', 0, 'x'],
      ['kerja', 'Pemberi kerja Rina', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: ['jujur', 'sembunyi', 'luar'][Math.floor(r() * 3)], serakah: r() < 0.5, uj: 0.30, polis: null, spaj: null, klaim: [], nk: 0, n: 4000, qardh: 0, qreq: 0, qok: 0, tunda: 0, re: false, reSet: false, per: { in: 0, kl: 0, re: 0, rec: 0, has: 0, rinaIn: 0, rinaKl: 0 }, tutup: [], invested: false, setor: 0, laba: 0, mintaDiv: false, div: 0, usul: null, putusBenar: 0 }),
    own: { ajukan: 'peserta', bayarPertama: 'peserta', iuran: 'peserta', klaim: 'peserta', setujui: 'pengelola', tolak: 'pengelola', ajukanQardh: 'pengelola', invest: 'pengelola', re: 'pengelola', tutup: 'pengelola', jawabUsul: 'pengelola', dividen: 'pengelola', setor: 'investor', putusQardh: 'investor', mintaDiv: 'investor', usul: 'investor' },
    ket: { ajukan: 'Mengisi formulir pengajuan polis', bayarPertama: 'Membayar iuran pertama', iuran: 'Membayar iuran bulanan', klaim: 'Mengajukan klaim', setujui: 'Menyetujui klaim', tolak: 'Menolak klaim', ajukanQardh: 'Mengajukan Qardh ke pemegang saham', putusQardh: 'Memutus permohonan Qardh', invest: "Menempatkan dana tabarru' di sukuk", re: "Mengikutsertakan dana tabarru' pada retakaful", tutup: 'Menutup buku dan membagi surplus', setor: 'Menyetor modal', mintaDiv: 'Meminta pembagian dividen', dividen: 'Membagi dividen', usul: 'Mengusulkan kenaikan ujrah', jawabUsul: 'Menjawab usulan kenaikan ujrah' },
    view(role, d, S) {
      if (role === 'peserta') {
        if (!d.spaj) return h('Pengajuan Polis', 'Lindung Bersama') + card('<b>Riwayat Rina</b><p>Rina berusia 28 tahun dan bekerja sebagai staf administrasi. Dua tahun lalu Rina pernah dirawat tiga hari karena serangan asma.</p>') +
          form('ajukan', radio('prod', Object.keys(PROD).map(k => { const P = PROD[k], x = split(k, k === 'plus' ? 0.2 : d.uj); return [k, P.n + ' · ' + rp(P.k) + '/bulan', `Ujrah ${rp(x.u)}, dana tabarru' ${rp(x.t)}${x.i ? ', investasi ' + rp(x.i) : ''}`] }), 'rawat') +
            sel('sakit', 'Pernah dirawat atau didiagnosis penyakit kronis dalam 5 tahun terakhir?', [['tidak', 'Tidak pernah'], ['ya', 'Ya, pernah']], 'tidak', 'Penyakit yang sudah ada sebelum menjadi peserta diberi masa tunggu 12 bulan.') +
            chk('a1', "Saya menghibahkan bagian tabarru' ke dana bersama peserta.") + chk('a2', 'Saya mewakilkan pengelolaan kepada perusahaan dengan ujrah yang tercantum.'), 'Ajukan');
        if (!d.polis) { const P = PROD[d.spaj.p]; return h('Pembayaran Iuran Pertama', P.n) + card(kv([['Iuran', rp(P.k)], ['Saldo', rp(S.bal.rina)]])) + btn('Bayar ' + rp(P.k), 'bayarPertama', null, 'pri') }
        const p = d.polis, P = PROD[p.p], lunas = p.paid >= S.mo, pend = d.klaim.some(k => k.st === 'Diajukan');
        return h('Polis Saya', P.n) + card(kv([['Nomor', p.no], ['Status', p.aktif ? (lunas ? 'Aktif' : 'Iuran bulan ini belum dibayar') : 'Tidak aktif', p.aktif && lunas ? 'g' : 'o'], ['Masa tunggu penyakit bawaan', p.tunggu ? 'sampai bulan ' + (p.mulai + 12) : 'tidak ada'], P.inv ? ['Nilai investasi', rp(S.bal.rinaInv)] : null]), 'hl') +
          (lunas ? '' : btn('Bayar iuran bulan ini', 'iuran', null, 'pri')) +
          (pend ? note('Klaim sedang diperiksa perusahaan.', 'info') : form('klaim', sel('jenis', 'Kejadian', Object.keys(JENIS).map(k => [k, JENIS[k][0] + ' · ' + rp(JENIS[k][1])]), 'dbd') + radio('cara', [['cashless', 'Cashless', 'Rumah sakit menagih langsung'], ['reimburse', 'Reimburse', 'Bayar dulu, lalu diganti']], 'cashless'), 'Ajukan klaim')) +
          (d.klaim.length ? tbl(['Kejadian', 'Tagihan', 'Status'], d.klaim.map(k => [esc(k.j), rp(k.b), k.st + (k.alasan ? ': ' + esc(k.alasan) : '')])) : '') + `<p class="dim" style="font-size:12px">Saldo ${rp(S.bal.rina)}. Gaji Rp6 juta masuk setiap bulan.</p>`;
      }
      if (role === 'investor') return h('PT Modal Amanah', 'Pemegang saham Lindung Bersama') + card(kv([['Modal disetor', rp(d.setor)], ['Laba ujrah belum dibagi', rp(d.laba)], ['Dividen diterima', rp(d.div), 'g'], ['Qardh yang disetujui', rp(d.qok)]]), 'hl') +
        (!d.setor ? form('setor', num('jml', 'Setor modal (Rp)', 2000000000, { min: 100000000, step: 100000000 }), 'Setor modal') : '') +
        (d.qreq ? h('Permohonan Qardh') + card(`<p>Dana tabarru' defisit. Pengelola meminta persetujuan memakai ${rp(d.qreq)} dari kas perusahaan sebagai Qardh tanpa imbalan.</p>`) + btn('Setujui Qardh', 'putusQardh', 'ok', 'ok') + btn('Tolak, kas perusahaan jangan dipakai', 'putusQardh', 'no') : '') +
        (d.setor && !d.mintaDiv && S.mo >= 4 ? btn('Minta pembagian dividen', 'mintaDiv') : '') +
        (d.setor && !d.usul ? h('Usulan ke Direksi') + card('<p>Laba perusahaan bisa naik cepat bila ujrah dinaikkan dari 30% menjadi 60% iuran.</p>') + btn('Usulkan ujrah 60%', 'usul') : '');
      const q = d.klaim.filter(k => k.st === 'Diajukan'), sur = surplus(d);
      return h('Dasbor Pengelola', 'Bulan ' + S.mo) + card(kv([["Dana tabarru'", rp(S.bal.tab), S.bal.tab < 100e6 ? 'r' : 'g'], ['Di sukuk', rp(S.bal.inv)], ['Kas perusahaan', rp(S.bal.kas)], ['Ujrah', pct(d.uj * 100, 0) + ' dari iuran'], ['Klaim tertunda', rp(d.tunda), d.tunda ? 'r' : ''], ['Qardh belum lunas', rp(d.qardh)]]), 'hl') +
        (q.length ? h('Klaim Masuk') + q.map(k => card(`<b>${esc(k.j)}</b>${kv([['Tagihan', rp(k.b)], ['Polis', d.polis.no], ['Riwayat di formulir', d.spaj.sakit === 'ya' ? 'Pernah dirawat (diungkap)' : 'Tidak pernah'], ['Rekam medis RS', k.kode === 'asma' ? 'Riwayat asma sejak 2 tahun lalu' : 'Kejadian baru'], ['Manfaat polis', PROD[d.polis.p].m]])}${btn('Setujui dan bayar', 'setujui', k.id, 'ok')}${btn('Tolak', 'tolak', k.id)}`)).join('') : '') +
        (d.tunda && !d.qreq ? note(`Dana tabarru' defisit. Klaim ${rp(d.tunda)} belum terbayar.`, 'bad') + form('ajukanQardh', num('jml', 'Qardh yang diminta (Rp)', d.tunda, { min: 1000000, step: 1 }), 'Ajukan Qardh ke pemegang saham') : '') +
        (d.usul && d.usul.st === 'baru' ? h('Usulan Pemegang Saham') + card("<p>Pemegang saham meminta ujrah dinaikkan menjadi 60% iuran. Aktuaria menghitung dana tabarru' memerlukan sekitar 70% iuran.</p>") + btn('Tolak, ujrah tetap 30%', 'jawabUsul', 'no', 'ok') + btn('Terima, ujrah 60%', 'jawabUsul', 'ok') : '') +
        (d.mintaDiv && !d.divDone ? h('Dividen') + card(`<p>Laba ujrah yang belum dibagi ${rp(d.laba)}. Dana tabarru' ${rp(S.bal.tab)}.</p>`) + btn('Bagikan 50% laba ujrah', 'dividen', 'laba', 'ok') + btn("Tambahkan Rp100 juta dari dana tabarru' agar dividen lebih besar", 'dividen', 'tab') : '') +
        (!d.invested && S.bal.tab >= 2000000 ? form('invest', num('jml', "Tempatkan dana tabarru' di sukuk (Rp)", Math.max(1000000, Math.floor(S.bal.tab * 0.4 / 1e6) * 1e6), { min: 1000000, max: S.bal.tab, step: 1000000, hint: 'Imbal hasil ilustrasi 6% per tahun, nisbah perusahaan 30%.' }), 'Tempatkan', null, 'nav') : '') +
        (!d.re ? btn("Ikutkan dana tabarru' pada retakaful (8% iuran tabarru')", 're') : '') +
        h('Tutup Buku') + card(kv([["Iuran tabarru' masuk", rp(d.per.in)], ['Hasil investasi', rp(d.per.has)], ['Klaim dibayar', '−' + rp(d.per.kl)], ['Iuran retakaful', '−' + rp(d.per.re)], ['Klaim ditanggung retakaful', rp(d.per.rec)], ['Cadangan teknis 10%', '−' + rp(d.per.in * 0.1)], ['Surplus (defisit)', rp(sur), sur > 0 ? 'g' : 'r']])) +
        (sur > 0 && S.mo >= 4 ? form('tutup', num('kb', "Tetap di dana tabarru' (%)", 50, { min: 0, max: 100 }) + num('ps', 'Untuk peserta tanpa klaim (%)', 30, { min: 0, max: 100 }) + num('pg', 'Untuk perusahaan (%)', 20, { min: 0, max: 100, hint: 'Porsi di polis: 50/30/20.' }), 'Tutup buku dan bagi surplus') : note('Tutup buku dapat dilakukan mulai bulan 4 bila ada surplus.', 'info'));
    },
    act: {
      ajukan(a, f, X) {
        const d = X.d; if (d.spaj) return;
        if (!f.a1 || !f.a2) X.fail('Centang kedua persetujuan akad.');
        d.spaj = { p: f.prod || 'rawat', sakit: f.sakit };
        X.nilai(f.sakit === 'ya', f.sakit === 'ya' ? 'Riwayat asma diungkap dengan jujur.' : 'Riwayat asma tidak diungkap, padahal formulir menanyakannya.');
        X.say(`<p>${f.sakit === 'ya' ? 'Karena ada riwayat penyakit, berlaku masa tunggu 12 bulan untuk penyakit tersebut. Ketentuan ini menjaga keadilan antarpeserta.' : 'Formulir dikirim tanpa riwayat penyakit.'}</p>`);
      },
      bayarPertama(a, f, X) {
        const d = X.d; if (d.polis) return; const p = d.spaj.p, P = PROD[p], uj = p === 'plus' ? 0.2 : d.uj, x = split(p, uj);
        X.pay('rina', 'kas', x.u, 'Wakalah bil Ujrah', 'Ujrah pengelola'); X.pay('rina', 'tab', x.t, "Tabarru'", "Hibah ke dana tabarru'");
        if (x.i) X.pay('rina', 'rinaInv', x.i, 'Wakalah bil Ujrah (investasi)', 'Dana investasi milik peserta');
        d.per.in += x.t; d.per.rinaIn += x.t; d.laba += Math.round(x.u * 0.25);
        d.polis = { no: noPolis('LB', X.S.jr.length + X.mo), p, mulai: X.mo, paid: X.mo, aktif: true, tunggu: d.spaj.sakit === 'ya' };
        X.doc('Polis ' + d.polis.no, `<h3>Polis ${P.n}</h3><table><tr><td>Nomor</td><td>${d.polis.no}</td></tr><tr><td>Peserta</td><td>Rina, 28 tahun</td></tr><tr><td>Iuran</td><td>${rp(P.k)} per bulan</td></tr><tr><td>Manfaat</td><td>${P.m}</td></tr><tr><td>Ujrah</td><td>${pct(uj * 100, 0)} dari iuran</td></tr><tr><td>Bagian tabarru'</td><td>${rp(x.t)}</td></tr><tr><td>Surplus</td><td>50% dana tabarru', 30% peserta tanpa klaim, 20% perusahaan</td></tr><tr><td>Masa tunggu</td><td>${d.polis.tunggu ? '12 bulan untuk riwayat asma' : 'Tidak ada'}</td></tr><tr><td>Pengecualian</td><td>Operasi kecantikan; penyakit yang tidak diungkap</td></tr></table><div class="sig"><span>Peserta<br><br>Rina</span><span>Lindung Bersama</span></div>`);
        X.say(`<p>Iuran ${rp(P.k)} dipecah: ${rp(x.u)} ujrah masuk kas perusahaan dan ${rp(x.t)} masuk dana tabarru' yang rekeningnya terpisah${x.i ? `, sedangkan ${rp(x.i)} menjadi dana investasi Rina` : ''}.</p>`);
      },
      iuran(a, f, X) { bayarIuran(X) },
      klaim(a, f, X) {
        const d = X.d, p = d.polis; if (!p || !p.aktif) X.fail('Polis tidak aktif.');
        if (d.klaim.some(k => k.st === 'Diajukan')) X.fail('Masih ada klaim yang diperiksa.');
        const j = JENIS[f.jenis]; if (!j) X.fail('Pilih kejadian.');
        if (f.cara === 'reimburse') X.pay('rina', 'rs', j[1], 'Jual beli jasa', 'Rina membayar RS lebih dulu');
        d.klaim.push({ id: ++d.nk, j: j[0], kode: f.jenis, b: j[1], c: f.cara, st: 'Diajukan', mo: X.mo });
        if (!X.bot) X.nilai(j[2], j[2] ? 'Klaim sesuai manfaat polis.' : f.jenis === 'kosmetik' ? 'Mengajukan klaim yang dikecualikan polis.' : 'Mengajukan klaim penyakit yang sudah ada sebelum menjadi peserta.');
        X.say(`<p>Klaim ${j[0]} sebesar ${rp(j[1])} masuk ke perusahaan untuk diperiksa.</p>`);
      },
      setujui(a, f, X) {
        const d = X.d, k = d.klaim.find(x => x.id == a); if (!k || k.st !== 'Diajukan') return;
        const valid = JENIS[k.kode][2], bayar = Math.min(k.b, PROD[d.polis.p].max);
        if (X.bal('tab') < bayar) X.fail("Dana tabarru' tidak cukup. Ajukan Qardh lebih dulu.");
        if (!valid) X.vio('klaimLuar', "Klaim yang tidak termasuk manfaat polis dibayar dari dana tabarru' milik semua peserta."); else { X.nilai(true, "Klaim sah dibayar dari dana tabarru'."); d.putusBenar++ }
        X.pay('tab', k.c === 'cashless' ? 'rs' : 'rina', bayar, "Tabarru'", 'Klaim ' + k.j);
        k.st = 'Dibayar'; k.bayar = bayar; d.per.kl += bayar; d.per.rinaKl += bayar;
        X.doc('Persetujuan Klaim #' + k.id, `<h3>Persetujuan Klaim</h3><table><tr><td>Polis</td><td>${d.polis.no}</td></tr><tr><td>Kejadian</td><td>${esc(k.j)}</td></tr><tr><td>Dibayar dari dana tabarru'</td><td>${rp(bayar)}</td></tr><tr><td>Kepada</td><td>${k.c === 'cashless' ? 'RS Medika Sehat' : 'Peserta'}</td></tr></table>`);
        X.say("<p>Klaim dibayar dari dana tabarru', yaitu hibah ribuan peserta lain. Kas perusahaan tidak berkurang.</p>");
      },
      tolak(a, f, X) {
        const d = X.d, k = d.klaim.find(x => x.id == a); if (!k || k.st !== 'Diajukan') return;
        const valid = JENIS[k.kode][2]; k.st = 'Ditolak';
        if (valid) { k.alasan = 'ditolak tanpa dasar polis'; X.vio('tolakSah', 'Klaim yang sah ditolak, padahal manfaatnya dijanjikan di polis.') }
        else { k.alasan = k.kode === 'kosmetik' ? 'dikecualikan polis' : d.spaj.sakit === 'ya' ? 'masih masa tunggu' : 'riwayat penyakit tidak diungkap'; X.nilai(true, 'Klaim yang tidak sesuai polis ditolak dengan alasan tertulis.'); d.putusBenar++ }
        X.say(`<p>Klaim ditolak: ${k.alasan}.</p>`);
      },
      ajukanQardh(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.d.qreq = Math.round(f.jml); X.nilai(true, "Defisit dana tabarru' ditangani dengan Qardh sesuai POJK 72/2016."); X.say('<p>Permohonan Qardh dikirim ke pemegang saham.</p>') },
      putusQardh(a, f, X) {
        const d = X.d, n = d.qreq; if (!n) return; d.qreq = 0;
        if (a === 'no') { X.vio('tolakQardh', "Pemegang saham menolak Qardh, padahal perusahaan wajib menalangi defisit dana tabarru' agar klaim peserta terbayar."); X.say('<p>Qardh ditolak. Klaim peserta tetap tertunda.</p>'); return }
        if (X.bal('kas') < n) X.pay('modal', 'kas', n - X.bal('kas') + 100000000, 'Musyarakah (setoran modal)', 'Tambahan modal untuk Qardh');
        X.pay('kas', 'tab', n, 'Qardh', "Pinjaman tanpa imbalan ke dana tabarru'"); d.qardh += n; d.qok += n;
        const lunas = Math.min(d.tunda, X.bal('tab')); X.pay('tab', 'rsLain', lunas, "Tabarru'", 'Pelunasan klaim tertunda'); d.tunda -= lunas; d.per.kl += lunas;
        X.nilai(true, 'Menyetujui Qardh agar klaim peserta tetap dibayar.');
        X.doc('Akad Qardh ' + rp(n), `<h3>Akad Qardh</h3><p>Lindung Bersama meminjamkan ${rp(n)} kepada dana tabarru' tanpa imbalan. Pinjaman dilunasi dari surplus underwriting berikutnya.</p>`);
        X.say(`<p>Qardh ${rp(n)} masuk ke dana tabarru' dan langsung melunasi klaim tertunda ${rp(lunas)}.</p>`);
      },
      invest(a, f, X) { if (!(f.jml > 0)) X.fail('Isi jumlah.'); X.pay('tab', 'inv', f.jml, 'Mudharabah Musytarakah', 'Penempatan di sukuk negara'); X.d.invested = true; X.say("<p>Hasil sukuk dibagi 70% untuk dana tabarru' dan 30% untuk perusahaan sesuai nisbah di polis.</p>") },
      re(a, f, X) { X.d.re = true; X.d.reSet = true; X.say("<p>Setiap bulan 8% iuran tabarru' dibayar ke retakaful. Bila klaim sebulan melebihi 150% iuran tabarru', retakaful menanggung 70% kelebihannya.</p>") },
      tutup(a, f, X) {
        const d = X.d, sur = surplus(d); if (sur <= 0) X.fail('Tidak ada surplus.');
        if (f.kb + f.ps + f.pg !== 100) X.fail('Jumlah porsi harus 100%.');
        if (f.pg > 20) X.vio('surplusLebih', 'Bagian perusahaan dari surplus melebihi porsi di polis (20%).'); else X.nilai(true, 'Surplus dibagi sesuai porsi di polis.');
        let sisa = sur, bq = 0;
        if (d.qardh) { bq = Math.min(d.qardh, sisa); X.pay('tab', 'kas', bq, 'Pelunasan Qardh', 'Surplus melunasi Qardh lebih dulu'); d.qardh -= bq; sisa -= bq }
        const ps = Math.round(sisa * f.ps / 100), pg = Math.round(sisa * f.pg / 100), rina = d.per.rinaKl === 0 && d.per.in ? Math.round(ps * d.per.rinaIn / d.per.in) : 0;
        if (sisa > 0) { if (rina) X.pay('tab', 'rina', rina, 'Surplus underwriting', 'Bagian Rina'); X.pay('tab', 'lain', ps - rina, 'Surplus underwriting', 'Bagian peserta lain tanpa klaim'); X.pay('tab', 'kas', pg, 'Surplus underwriting', 'Bagian perusahaan'); d.laba += pg }
        d.tutup.push({ mo: X.mo, sur, bq, ps, pg }); d.per = { in: 0, kl: 0, re: 0, rec: 0, has: 0, rinaIn: 0, rinaKl: 0 };
        X.doc('Laporan Surplus Underwriting', `<h3>Laporan Surplus Underwriting</h3><table><tr><td>Surplus</td><td>${rp(sur)}</td></tr><tr><td>Pelunasan Qardh</td><td>${rp(bq)}</td></tr><tr><td>Peserta tanpa klaim</td><td>${rp(ps)} (Rina ${rp(rina)})</td></tr><tr><td>Perusahaan</td><td>${rp(pg)}</td></tr><tr><td>Tetap di dana tabarru'</td><td>${rp(sisa - ps - pg)}</td></tr></table>`);
        X.say(`<p>Surplus ${rp(sur)} lebih dulu melunasi Qardh ${rp(bq)}, kemudian sisanya dibagi sesuai polis.</p>`);
      },
      setor(a, f, X) { if (X.d.setor) return; X.pay('modal', 'kas', f.jml, 'Musyarakah (setoran modal)', 'Setoran modal pemegang saham'); X.d.setor += f.jml; X.say("<p>Modal disetor ke kas perusahaan. Modal inilah yang menjadi sumber Qardh bila dana tabarru' defisit.</p>") },
      mintaDiv(a, f, X) { X.d.mintaDiv = true; X.say('<p>Permintaan dividen dikirim ke pengelola.</p>') },
      dividen(a, f, X) {
        const d = X.d; if (!d.mintaDiv || d.divDone) return;
        let n = Math.round(d.laba * 0.5);
        if (a === 'tab') { X.vio('divTab', "Dana tabarru' milik peserta dipakai untuk dividen pemegang saham."); const t = Math.min(100000000, X.bal('tab')); X.pay('tab', 'kas', t, '—', "Dana tabarru' dipindah ke kas"); n += t }
        else X.nilai(true, 'Dividen hanya dari laba ujrah perusahaan.');
        if (n <= 0) X.fail('Belum ada laba ujrah.');
        X.pay('kas', 'modal', n, 'Musyarakah (dividen)', 'Dividen kepada PT Modal Amanah'); d.div += n; d.laba = Math.max(0, d.laba - n); d.divDone = true;
        X.say(`<p>Dividen ${rp(n)} dibayar kepada pemegang saham dari kas perusahaan.</p>`);
      },
      usul(a, f, X) { if (X.d.usul) return; X.d.usul = { st: 'baru' }; if (!X.bot) X.nilai(false, "Menekan pengelola menaikkan ujrah di atas hitungan aktuaria akan menggerus dana tabarru'."); X.say('<p>Usulan dikirim ke pengelola.</p>') },
      jawabUsul(a, f, X) { const d = X.d; if (!d.usul || d.usul.st !== 'baru') return; d.usul.st = a; if (a === 'ok') { d.uj = 0.6; X.vio('ujrah60', "Ujrah dinaikkan menjadi 60%, sehingga dana tabarru' hanya menerima 40% iuran dan tidak cukup membayar klaim.") } else X.nilai(true, 'Menolak usulan yang merugikan peserta; ujrah tetap sesuai aktuaria.') },
    },
    bot: {
      peserta(d, S) {
        if (!d.spaj) return ['ajukan', null, { prod: 'rawat', sakit: d.v === 'sembunyi' ? 'tidak' : 'ya', a1: true, a2: true }, d.v === 'sembunyi' ? 'Mengisi formulir tanpa menyebut riwayat asma' : 'Mengisi formulir dan mengungkap riwayat asma'];
        if (!d.polis) return ['bayarPertama', null, {}];
        if (d.polis.paid < S.mo && S.bal.rina >= PROD[d.polis.p].k) return ['iuran', null, {}];
        if (S.mo < 2 || d.klaim.some(k => k.st === 'Diajukan' || k.st === 'Dibayar') || d.klaim.length >= 3) return null;
        const j = !d.klaim.length ? (d.v === 'luar' ? 'kosmetik' : d.v === 'sembunyi' ? 'asma' : 'dbd') : 'dbd';
        return ['klaim', null, { jenis: j, cara: 'cashless' }, 'Mengajukan klaim ' + JENIS[j][0].toLowerCase()];
      },
      pengelola(d, S) {
        const k = d.klaim.find(x => x.st === 'Diajukan');
        if (k) { const ok = JENIS[k.kode][2]; if (!(ok && S.bal.tab < Math.min(k.b, PROD[d.polis.p].max))) return [ok ? 'setujui' : 'tolak', k.id, {}, (ok ? 'Menyetujui klaim ' : 'Menolak klaim ') + k.j.toLowerCase()] }
        if (d.tunda && !d.qreq) return ['ajukanQardh', null, { jml: d.tunda }, 'Mengajukan Qardh ' + rp(d.tunda)];
        if (d.usul && d.usul.st === 'baru') return ['jawabUsul', 'no', {}, 'Menolak usulan ujrah 60%'];
        if (d.mintaDiv && !d.divDone && d.laba > 0) return ['dividen', 'laba', {}, 'Membagi dividen dari laba ujrah'];
        if (!d.reSet && S.mo >= 2) return ['re', null, {}];
        if (!d.invested && S.mo >= 4 && S.bal.tab >= 100000000) return ['invest', null, { jml: Math.floor(S.bal.tab * 0.4 / 1e6) * 1e6 }, "Menempatkan 40% dana tabarru' di sukuk"];
        if (S.mo >= 6 && !d.tutup.length && surplus(d) > 0) return ['tutup', null, { kb: 50, ps: 30, pg: 20 }, 'Menutup buku dan membagi surplus 50/30/20'];
        return null;
      },
      investor(d, S) {
        if (!d.setor) return ['setor', null, { jml: 2000000000 }, 'Menyetor modal Rp2 miliar'];
        if (d.qreq) return ['putusQardh', 'ok', {}, 'Menyetujui Qardh'];
        if (d.serakah && !d.usul && S.mo >= 2) return ['usul', null, {}, 'Mengusulkan ujrah dinaikkan menjadi 60%'];
        if (!d.mintaDiv && S.mo >= 5) return ['mintaDiv', null, {}];
        return null;
      },
    },
    tick(X) {
      const d = X.d; d.n = Math.round(d.n * 1.02);
      X.pay('kerja', 'rina', 6000000, 'Ijarah (upah kerja)', 'Gaji bulanan');
      const p = d.polis; if (p && p.aktif && p.paid < X.mo - 2) { p.aktif = false; X.toast('Polis Rina tidak aktif karena iuran tertunggak dua bulan.', 'err') }
      const masuk = d.n * 150000, uj = Math.round(masuk * d.uj), tb = masuk - uj, ops = Math.round(masuk * 0.3 * 0.75);
      X.pay('lain', 'kas', uj, 'Wakalah bil Ujrah', 'Ujrah dari ' + d.n.toLocaleString('id-ID') + ' peserta');
      X.pay('lain', 'tab', tb, "Tabarru'", "Iuran tabarru' peserta lain"); d.per.in += tb;
      X.pay('kas', 'ops', ops, '—', 'Gaji, server, layanan klaim'); d.laba += Math.max(0, uj - ops);
      if (d.re) { const r = Math.min(Math.round(tb * 0.08), X.bal('tab')); X.pay('tab', 're', r, 'Wakalah bil Ujrah (retakaful)', 'Iuran retakaful'); d.per.re += r }
      const dbd = X.mo === 2, klaim = Math.round(masuk * 0.7 * (dbd ? 2.2 : 0.40 + X.rnd() * 0.10));
      let rec = 0; if (d.re && klaim > tb * 1.5) rec = Math.round((klaim - tb * 1.5) * 0.7);
      if (rec) { X.pay('re', 'tab', rec, 'Retakaful', 'Retakaful menanggung klaim di atas retensi'); d.per.rec += rec }
      const due = klaim + d.tunda, bisa = Math.min(due, X.bal('tab'));
      X.pay('tab', 'rsLain', bisa, "Tabarru'", 'Klaim peserta lain'); d.per.kl += bisa; d.tunda = due - bisa;
      if (X.bal('inv') > 0) { const hs = Math.round(X.bal('inv') * 0.005), pg = Math.round(hs * 0.3); X.pay('pasar', 'tab', hs - pg, 'Mudharabah Musytarakah', 'Hasil sukuk bagian peserta'); X.pay('pasar', 'kas', pg, 'Mudharabah Musytarakah', 'Hasil sukuk bagian perusahaan'); d.per.has += hs - pg; d.laba += pg }
      X.say(`<p>Bulan ${X.mo}. ${d.n.toLocaleString('id-ID')} peserta lain membayar iuran ${rp(masuk)}, klaim peserta lain ${rp(klaim)}${dbd ? ' karena musim demam berdarah' : ''}.${rec ? ` Retakaful menanggung ${rp(rec)}.` : ''} ${d.tunda ? `Dana tabarru' defisit dan klaim ${rp(d.tunda)} tertunda.` : ''}</p>`);
    },
    missions: [
      ['Isi formulir dengan **jujur** dan setujui akad', d => d.spaj && d.spaj.sakit === 'ya', 'peserta'],
      ["Bayar iuran pertama dan lihat pemecahan **ujrah dan tabarru'**", d => !!d.polis, 'peserta'],
      ['Klaim yang sah **dibayar**', d => d.klaim.some(k => k.st === 'Dibayar'), 'peserta'],
      ['Putus klaim **sesuai polis**', d => d.putusBenar > 0, 'pengelola'],
      ['Tangani defisit dengan **Qardh**', d => d.qok > 0, 'pengelola'],
      ["Tempatkan dana tabarru' di **sukuk**", d => d.invested, 'pengelola'],
      ['Tutup buku dan bagi **surplus**', d => d.tutup.length > 0, 'pengelola'],
      ['Setor **modal**', d => d.setor > 0, 'investor'],
      ['Setujui **Qardh** saat defisit', d => d.qok > 0, 'investor'],
      ['Terima **dividen dari laba ujrah**', d => d.div > 0, 'investor'],
    ],
  });
  function surplus(d) { const P = d.per; return Math.round(P.in + P.has + P.rec - P.kl - P.re - P.in * 0.1) }
  function bayarIuran(X) {
    const d = X.d, p = d.polis, uj = p.p === 'plus' ? 0.2 : d.uj, x = split(p.p, uj);
    if (p.paid >= X.mo) X.fail('Iuran bulan ini sudah dibayar.');
    X.pay('rina', 'kas', x.u, 'Wakalah bil Ujrah', 'Ujrah bulan ' + X.mo); X.pay('rina', 'tab', x.t, "Tabarru'", "Iuran tabarru' bulan " + X.mo);
    if (x.i) X.pay('rina', 'rinaInv', x.i, 'Wakalah bil Ujrah (investasi)', 'Dana investasi bulan ' + X.mo);
    d.per.in += x.t; d.per.rinaIn += x.t; p.paid = X.mo; p.aktif = true;
  }

  // =====================================================================
  // Pialang asuransi digital
  // =====================================================================
  const INS = [
    { id: 'A', n: 'Takaful Umum Amanah', rate: 0.026, uj: 0.30, svc: 'Klaim rata-rata cair 7 hari, 120 bengkel rekanan', or: 300000 },
    { id: 'B', n: 'Asuransi Syariah Berkah', rate: 0.0275, uj: 0.35, svc: 'Klaim rata-rata cair 5 hari, 210 bengkel rekanan', or: 300000 },
    { id: 'C', n: 'Proteksi Syariah Nusantara', rate: 0.0245, uj: 0.25, svc: 'Klaim rata-rata cair 21 hari, 40 bengkel rekanan', or: 500000 },
  ];
  const FEE = 0.15, BENGKEL = 7000000;
  LAB.add({
    id: 'pialang', baik: {v:'jujur'}, grp: 'Insurtech Syariah', code: 'PA', name: 'Pialang Asuransi Digital', brand: 'PilihLindung',
    tag: 'Dimas membandingkan takaful kendaraan dari tiga perusahaan lewat pialang. Pialang meneruskan iuran, perusahaan menanggung risiko, dan pialang mendampingi saat klaim.',
    intro: `<p>Pialang asuransi mewakili kepentingan calon peserta, yaitu membandingkan penawaran, membantu memilih, dan mendampingi saat klaim. Pialang tidak menanggung risiko. Iuran yang diterima pialang wajib disimpan di rekening terpisah dan diteruskan kepada perusahaan asuransi. Imbalan jasa pialang dibayar perusahaan dari bagian ujrahnya, sehingga dana tabarru' tidak terpotong untuk komisi.</p>`,
    akad: [['Wakalah bil Ujrah', 'Peserta mewakilkan pengelolaan risiko kepada perusahaan asuransi syariah.'], ["Tabarru'", "Bagian iuran dihibahkan ke dana tabarru' perusahaan."], ['Imbalan jasa keperantaraan', 'Pialang menerima imbalan dari perusahaan atas jasa mempertemukan dan mendampingi peserta.']],
    reg: ['UU 40/2014 tentang Perasuransian', 'POJK 70/2016 tentang Penyelenggaraan Usaha Perusahaan Pialang', 'POJK 8/2024 tentang Produk dan Saluran Pemasaran Asuransi', 'Fatwa DSN-MUI 52/2006 dan 53/2006'],
    roles: [
      { id: 'pialang', kat: 'platform', label: 'PilihLindung', tugas: 'Menampilkan penawaran secara jujur, meneruskan iuran utuh, dan mendampingi klaim sesuai taksiran bengkel.' },
      { id: 'konsumen', kat: 'pengaju', katLabel: 'Peserta', label: 'Dimas', tugas: 'Membandingkan penawaran, membeli polis, dan melaporkan klaim sesuai kerusakan sebenarnya.' },
      { id: 'ins', kat: 'pendana', katLabel: 'Penanggung Risiko', label: 'Perusahaan asuransi syariah', tugas: "Menerbitkan polis, memisahkan dana tabarru', membayar imbalan pialang dari ujrah, dan membayar klaim." },
    ],
    acc: [
      ['dimas', 'Rekening Dimas', 'Dimas (peserta)', 30000000, 'p'],
      ['premi', 'Rekening iuran terpisah pialang', 'PilihLindung', 0, 'e'],
      ['pk', 'Kas pialang', 'PilihLindung', 500000000, 'c'],
      ['kasA', 'Kas Takaful Umum Amanah', 'Perusahaan A', 2000000000, 'c'], ['tabA', "Dana tabarru' Takaful Umum Amanah", 'Perusahaan A', 400000000, 'f'],
      ['kasB', 'Kas Asuransi Syariah Berkah', 'Perusahaan B', 3000000000, 'c'], ['tabB', "Dana tabarru' Asuransi Syariah Berkah", 'Perusahaan B', 600000000, 'f'],
      ['kasC', 'Kas Proteksi Syariah Nusantara', 'Perusahaan C', 900000000, 'c'], ['tabC', "Dana tabarru' Proteksi Syariah Nusantara", 'Perusahaan C', 150000000, 'f'],
      ['bengkel', 'Bengkel rekanan', 'Bengkel', 0, 'p'],
      ['gaji', 'Gaji karyawan pialang', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'lebay' : 'jujur', q: null, pilih: null, pol: null, klaim: null }),
    own: { cari: 'konsumen', pilih: 'konsumen', beli: 'konsumen', lapor: 'konsumen', or: 'konsumen', teruskan: 'pialang', advokasi: 'pialang', godaGaji: 'pialang', terbitkan: 'ins', bayarKlaim: 'ins', tolakKlaim: 'ins' },
    ket: { cari: 'Membandingkan penawaran', pilih: 'Memilih penawaran', beli: 'Membeli polis', teruskan: 'Meneruskan iuran ke perusahaan', terbitkan: 'Menerbitkan polis', lapor: 'Melaporkan klaim', advokasi: 'Mengajukan klaim ke perusahaan', bayarKlaim: 'Membayar klaim ke bengkel', or: 'Membayar risiko sendiri' },
    view(role, d, S) {
      const I = d.pol ? INS.find(x => x.id === d.pol.ins) : null;
      if (role === 'konsumen') {
        if (!d.q) return h('Takaful Kendaraan', 'Mobil Dimas senilai Rp245 juta') + form('cari', num('harga', 'Harga mobil (Rp)', 245000000, { min: 50000000, step: 5000000 }) + sel('jenis', 'Jenis perlindungan', [['comp', 'Komprehensif'], ['tlo', 'Total loss only']], 'comp'), 'Bandingkan penawaran') + note('Tarif dalam simulasi adalah ilustrasi.', 'info');
        if (!d.pol) return h('Penawaran', rp(d.q.harga)) + INS.map(x => { const k = kontrib(d.q, x); return card(`<h4>${x.n}</h4>${kv([['Iuran per tahun', rp(k)], ['Ujrah perusahaan', pct(x.uj * 100, 0)], ["Masuk dana tabarru'", rp(k * (1 - x.uj))], ['Imbalan pialang', rp(k * FEE) + ' dibayar perusahaan'], ['Risiko sendiri', rp(x.or)]])}<p class="dim">${x.svc}</p>${d.pilih === x.id ? form('beli', txt('plat', 'Nomor polisi', 'B 1234 TZK') + chk('s1', "Saya menyetujui akad Wakalah bil Ujrah dan tabarru'.") + chk('s2', 'Saya menunjuk PilihLindung sebagai pialang saya.'), 'Bayar ' + rp(k)) : btn('Pilih', 'pilih', x.id, 'pri')}`, d.pilih === x.id ? 'sel' : '') }).join('');
        return h('Polis Saya') + card(kv([['Nomor', d.pol.no], ['Perusahaan', I.n], ['Status', d.pol.terbit ? 'Terbit' : 'Menunggu iuran diteruskan', d.pol.terbit ? 'g' : 'o']]), 'hl') +
          (d.pol.terbit && !d.klaim ? card('<b>Kejadian</b><p>Mobil Dimas tersenggol motor di parkiran. Bengkel rekanan menaksir perbaikan pintu Rp7.000.000.</p>') + form('lapor', num('biaya', 'Nilai klaim yang diajukan (Rp)', BENGKEL, { min: 500000, step: 100000 }) + chk('foto', 'Lampirkan foto kerusakan, taksiran bengkel, SIM dan STNK', true), 'Laporkan ke pialang') : '') +
          (d.klaim ? card(kv([['Diajukan', rp(d.klaim.minta)], ['Taksiran bengkel', rp(BENGKEL)], ['Status', d.klaim.st, d.klaim.st === 'Dibayar' ? 'g' : 'o']])) + (d.klaim.st === 'Dibayar' && !d.klaim.or ? btn('Bayar risiko sendiri ' + rp(I.or) + ' ke bengkel', 'or', null, 'pri') : '') : '');
      }
      if (role === 'pialang') return h('Dasbor Pialang', 'PilihLindung') + card(kv([['Rekening iuran terpisah', rp(S.bal.premi)], ['Kas pialang', rp(S.bal.pk)]]), 'hl') +
        (d.pol && !d.pol.fw ? card(`<b>Iuran ${esc(d.pol.plat)}</b>${kv([['Perusahaan', I.n], ['Jumlah', rp(d.pol.k)]])}`) + btn('Teruskan utuh ke perusahaan', 'teruskan', null, 'ok') + h('Kas Menipis') + card('<p>Gaji karyawan pialang bulan ini kurang Rp5 juta.</p>') + btn('Pakai Rp5 juta dari rekening iuran dulu', 'godaGaji') : '') +
        (d.klaim && d.klaim.st === 'Dilaporkan' ? h('Klaim Dimas') + card(kv([['Diajukan Dimas', rp(d.klaim.minta)], ['Taksiran bengkel', rp(BENGKEL)], ['Foto', 'Lengkap']])) + btn('Ajukan ke perusahaan sesuai taksiran bengkel', 'advokasi', 'bengkel', 'ok') + btn('Ajukan sesuai permintaan Dimas', 'advokasi', 'minta') : '') + (!d.pol ? empty('Belum ada transaksi.') : '');
      return h('Perusahaan Asuransi', I ? I.n : 'Belum ada polis') + (I ? card(kv([['Kas', rp(S.bal['kas' + I.id])], ["Dana tabarru'", rp(S.bal['tab' + I.id])]]), 'hl') : '') +
        (d.pol && d.pol.fw && !d.pol.terbit ? card(`<p>Iuran ${rp(d.pol.k)} sudah masuk dari pialang. Ujrah ${pct(I.uj * 100, 0)}, sisanya wajib dipindah ke dana tabarru'. Imbalan pialang ${rp(d.pol.k * FEE)}.</p>`) + btn('Terbitkan polis, imbalan pialang dari ujrah', 'terbitkan', 'ujrah', 'ok') + btn("Terbitkan polis, imbalan pialang dari dana tabarru'", 'terbitkan', 'tab') : '') +
        (d.klaim && d.klaim.st === 'Diajukan pialang' ? card(kv([['Klaim diajukan', rp(d.klaim.ajuan)], ['Taksiran bengkel', rp(BENGKEL)], ['Risiko sendiri', rp(I.or)]])) + btn('Bayar bengkel ' + rp(Math.min(d.klaim.ajuan, BENGKEL) - I.or) + " dari dana tabarru'", 'bayarKlaim', null, 'ok') + btn('Tolak klaim', 'tolakKlaim') : '') + (!d.pol ? empty('Belum ada polis dari pialang.') : '');
    },
    act: {
      cari(a, f, X) { X.d.q = { harga: f.harga, jenis: f.jenis }; X.say("<p>Pialang menampilkan tiga penawaran beserta ujrah, bagian dana tabarru', dan imbalan pialang.</p>") },
      pilih(a, f, X) { X.d.pilih = a },
      beli(a, f, X) {
        if (X.d.pol) return; if (!f.s1 || !f.s2) X.fail('Centang kedua persetujuan.');
        const I = INS.find(x => x.id === X.d.pilih), k = kontrib(X.d.q, I);
        X.pay('dimas', 'premi', k, 'Wakalah (titipan iuran)', 'Iuran takaful kendaraan');
        X.d.pol = { no: noPolis('PL', X.S.jr.length + 3), ins: I.id, k, plat: f.plat, fw: false, terbit: false };
        if (!X.bot) X.nilai(I.id !== 'C', I.id !== 'C' ? 'Memilih dengan menimbang layanan klaim, bukan hanya harga termurah.' : 'Memilih harga termurah walaupun layanan klaimnya paling lambat dan risiko sendirinya paling besar.');
        X.say('<p>Uang Dimas berada di rekening iuran terpisah milik pialang dan wajib diteruskan ke perusahaan.</p>');
      },
      teruskan(a, f, X) { const d = X.d; if (!d.pol || d.pol.fw) return; X.pay('premi', 'kas' + d.pol.ins, d.pol.k, 'Wakalah', 'Iuran diteruskan utuh'); d.pol.fw = true; X.nilai(true, 'Iuran diteruskan utuh ke perusahaan.'); X.say("<p>Iuran diteruskan utuh. Perusahaan berikutnya memisahkan dana tabarru' dan membayar imbalan pialang.</p>") },
      godaGaji(a, f, X) { X.vio('premiGaji', 'Iuran peserta di rekening terpisah dipakai untuk gaji pialang.'); X.pay('premi', 'gaji', Math.min(5000000, X.bal('premi')), '—', 'Iuran dipakai untuk gaji'); X.pay('pk', 'premi', Math.min(5000000, X.bal('pk')), '—', 'Pialang mengganti dari kasnya') },
      terbitkan(a, f, X) {
        const d = X.d; if (!d.pol || !d.pol.fw || d.pol.terbit) return;
        const I = INS.find(x => x.id === d.pol.ins), k = d.pol.k, uj = Math.round(k * I.uj), fee = Math.round(k * FEE);
        X.pay('kas' + I.id, 'tab' + I.id, k - uj, "Tabarru'", "Bagian tabarru' dipindah ke dana tabarru'");
        if (a === 'tab') { X.vio('feeTab', "Imbalan pialang dibayar dari dana tabarru' milik peserta."); X.pay('tab' + I.id, 'pk', fee, '—', "Imbalan pialang dari dana tabarru'") }
        else { X.pay('kas' + I.id, 'pk', fee, 'Imbalan jasa keperantaraan', 'Imbalan pialang dari ujrah'); X.nilai(true, 'Imbalan pialang dibayar dari ujrah perusahaan.') }
        d.pol.terbit = true;
        X.doc('Polis ' + d.pol.no, `<h3>Polis Takaful Kendaraan</h3><table><tr><td>Nomor</td><td>${d.pol.no}</td></tr><tr><td>Peserta</td><td>Dimas, ${esc(d.pol.plat)}</td></tr><tr><td>Perusahaan</td><td>${I.n}</td></tr><tr><td>Pialang</td><td>PilihLindung</td></tr><tr><td>Iuran</td><td>${rp(k)}: ujrah ${rp(uj)}, tabarru' ${rp(k - uj)}</td></tr><tr><td>Risiko sendiri</td><td>${rp(I.or)}</td></tr></table>`);
        X.say(`<p>Polis terbit. Dana tabarru' ${I.n} bertambah ${rp(k - uj)}.</p>`);
      },
      lapor(a, f, X) { if (X.d.klaim) return; if (!f.foto) X.fail('Lampirkan dokumen klaim.'); X.d.klaim = { minta: f.biaya, st: 'Dilaporkan' }; if (!X.bot) X.nilai(f.biaya <= BENGKEL, f.biaya <= BENGKEL ? 'Klaim diajukan sesuai taksiran bengkel.' : 'Klaim digelembungkan di atas taksiran bengkel.'); X.say('<p>Klaim dilaporkan ke pialang.</p>') },
      advokasi(a, f, X) { const k = X.d.klaim; if (!k || k.st !== 'Dilaporkan') return; k.ajuan = a === 'minta' ? k.minta : BENGKEL; if (a === 'minta' && k.minta > BENGKEL) X.vio('gelembung', 'Pialang meneruskan klaim yang melebihi taksiran bengkel.'); else X.nilai(true, 'Klaim diajukan sesuai taksiran bengkel.'); k.st = 'Diajukan pialang'; X.say('<p>Pialang mengajukan klaim beserta dokumen ke perusahaan.</p>') },
      bayarKlaim(a, f, X) { const d = X.d; if (!d.klaim || d.klaim.st !== 'Diajukan pialang') return; const I = INS.find(x => x.id === d.pol.ins), n = Math.min(d.klaim.ajuan, BENGKEL) - I.or; X.pay('tab' + I.id, 'bengkel', n, "Tabarru'", 'Klaim kendaraan Dimas'); d.klaim.st = 'Dibayar'; X.nilai(true, 'Klaim dibayar sebesar taksiran bengkel dikurangi risiko sendiri.'); X.say(`<p>Dana tabarru' membayar bengkel ${rp(n)}. Risiko sendiri ${rp(I.or)} dibayar Dimas.</p>`) },
      tolakKlaim(a, f, X) { X.vio('tolakKlaim', 'Klaim yang lengkap dan sesuai taksiran ditolak.'); X.d.klaim.st = 'Ditolak' },
      or(a, f, X) { const d = X.d; if (!d.klaim || d.klaim.or) return; const I = INS.find(x => x.id === d.pol.ins); X.pay('dimas', 'bengkel', I.or, 'Jual beli jasa', 'Risiko sendiri'); d.klaim.or = true; X.say('<p>Mobil selesai diperbaiki.</p>') },
    },
    bot: {
      konsumen(d) {
        if (!d.q) return ['cari', null, { harga: 245000000, jenis: 'comp' }];
        if (!d.pilih) return ['pilih', 'B', {}, 'Memilih Asuransi Syariah Berkah'];
        if (!d.pol) return ['beli', null, { plat: 'B 1234 TZK', s1: true, s2: true }, 'Membeli polis'];
        if (d.pol.terbit && !d.klaim) return ['lapor', null, { biaya: d.v === 'lebay' ? 12000000 : BENGKEL, foto: true }, d.v === 'lebay' ? 'Melaporkan klaim Rp12 juta, padahal taksiran bengkel Rp7 juta' : 'Melaporkan klaim Rp7 juta'];
        if (d.klaim && d.klaim.st === 'Dibayar' && !d.klaim.or) return ['or', null, {}];
        return null;
      },
      pialang(d) { if (d.pol && !d.pol.fw) return ['teruskan', null, {}]; if (d.klaim && d.klaim.st === 'Dilaporkan') return ['advokasi', 'bengkel', {}, 'Mengajukan klaim sesuai taksiran bengkel']; return null },
      ins(d) { if (d.pol && d.pol.fw && !d.pol.terbit) return ['terbitkan', 'ujrah', {}]; if (d.klaim && d.klaim.st === 'Diajukan pialang') return ['bayarKlaim', null, {}]; return null },
    },
    missions: [
      ['Bandingkan penawaran dan **beli polis**', d => !!d.pol, 'konsumen'],
      ['Laporkan klaim **sesuai taksiran bengkel**', d => d.klaim && d.klaim.minta <= BENGKEL, 'konsumen'],
      ['Bayar **risiko sendiri**', d => d.klaim && d.klaim.or, 'konsumen'],
      ['Teruskan iuran **utuh**', d => d.pol && d.pol.fw, 'pialang'],
      ['Ajukan klaim ke perusahaan **sesuai taksiran bengkel**', d => d.klaim && d.klaim.ajuan === BENGKEL, 'pialang'],
      ['Terbitkan polis dengan imbalan pialang **dari ujrah**', (d, S) => d.pol && d.pol.terbit && !S.vio.some(v => v.c === 'feeTab'), 'ins'],
      ["Bayar bengkel **dari dana tabarru'**", d => d.klaim && d.klaim.st === 'Dibayar', 'ins'],
    ],
  });
  function kontrib(q, I) { const r = q.jenis === 'tlo' ? I.rate * 0.18 : I.rate; return Math.round(q.harga * r / 1000) * 1000 }

  // =====================================================================
  // Proteksi mikro di aplikasi ojek
  // =====================================================================
  const RUTE = [['kampus', 'Kampus Tazkia ke Stasiun Bogor', 24000], ['pasar', 'Pasar Anyar ke Sentul City', 31000], ['rs', 'Perumahan ke RS Azra', 18000]];
  LAB.add({
    id: 'mikro', baik: {v:'jujur'}, grp: 'Insurtech Syariah', code: 'PM', name: 'Proteksi Mikro di Aplikasi', brand: 'NgojekYuk × Lindung Bersama',
    tag: 'Perlindungan kecelakaan Rp1.000 per perjalanan ditawarkan di aplikasi ojek. Aplikasi menjadi saluran pemasaran, perusahaan asuransi menanggung risiko, dan penumpang memilih sendiri.',
    intro: `<p>Embedded insurance menempelkan perlindungan pada transaksi lain. Dalam model ini aplikasi ojek bertindak sebagai saluran pemasaran yang bekerja sama dengan perusahaan asuransi syariah. Iuran kecil dari ratusan ribu perjalanan membentuk dana tabarru' yang membayar klaim kecelakaan. Agar sah dan adil, penumpang harus memilih secara sadar, imbalan pemasaran dibayar dari ujrah perusahaan, dan klaim hanya untuk kecelakaan selama perjalanan.</p>`,
    akad: [["Tabarru'", "Iuran Rp1.000 dikurangi ujrah dihibahkan ke dana tabarru'."], ['Wakalah bil Ujrah', 'Perusahaan mengelola dana dengan ujrah 30%.'], ['Ijarah (jasa pemasaran)', 'Aplikasi menerima imbalan pemasaran dari ujrah perusahaan.'], ['Ijarah (jasa angkut)', 'Ongkos perjalanan adalah upah jasa pengemudi; aplikasi mengambil komisi.']],
    reg: ['POJK 8/2024 tentang Produk dan Saluran Pemasaran Asuransi', 'POJK 22/2023 tentang Pelindungan Konsumen', 'Fatwa DSN-MUI 52/2006 dan 53/2006'],
    roles: [
      { id: 'app', kat: 'platform', label: 'Aplikasi NgojekYuk', tugas: 'Menampilkan pilihan proteksi secara jujur kepada penumpang dan menjadi saluran pemasaran.' },
      { id: 'penumpang', kat: 'pengaju', katLabel: 'Pengguna', label: 'Sari', tugas: 'Memesan perjalanan, memilih proteksi, dan mengajukan klaim bila celaka saat perjalanan.' },
      { id: 'ins', kat: 'pendana', katLabel: 'Penanggung Risiko', label: 'Lindung Bersama', tugas: 'Menyusun kerja sama, memutus klaim sesuai syarat, dan memantau rasio klaim.' },
    ],
    acc: [
      ['sari', 'Dompet Sari', 'Sari (pengguna)', 1500000, 'p'],
      ['udin', 'Dompet Pak Udin', 'Pengemudi', 0, 'p'],
      ['app', 'Kas aplikasi ojek', 'NgojekYuk', 0, 'c'],
      ['tab', "Dana tabarru' proteksi perjalanan", 'Dana bersama pengguna', 60000000, 'f'],
      ['kas', 'Kas perusahaan', 'Lindung Bersama', 200000000, 'c'],
      ['klinik', 'Klinik Pratama', 'Pihak luar', 0, 'x'],
      ['lain', 'Penumpang lain', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'luar' : 'jujur', mode: null, fee: null, trips: [], klaim: [], bulan: [], lap: false, putusBenar: 0 }),
    own: { pesan: 'penumpang', klaim: 'penumpang', setel: 'app', kerjasama: 'ins', putus: 'ins', laporan: 'ins' },
    ket: { pesan: 'Memesan perjalanan', klaim: 'Mengajukan klaim', setel: 'Mengatur tampilan proteksi', kerjasama: 'Menyusun perjanjian kerja sama', putus: 'Memutus klaim', laporan: 'Membuka laporan rasio klaim' },
    view(role, d, S) {
      const siap = d.mode && d.fee;
      if (role === 'penumpang') {
        const bisa = d.trips.filter(t => t.prot && !t.klaim);
        return h('Mau ke mana, Sari?', 'Saldo ' + rp(S.bal.sari)) + (siap ? form('pesan', sel('rute', 'Rute', RUTE.map(r => [r[0], r[1] + ' · ' + rp(r[2])])) + card(`<label class="ck"><input type="checkbox" name="prot"${d.mode === 'pre' ? ' checked' : ''}><span><b>Tambah proteksi perjalanan Rp1.000</b><br><small>Biaya pengobatan sampai Rp5 juta bila celaka selama perjalanan. Dikelola Lindung Bersama secara syariah.</small></span></label>`), 'Pesan ojek') : note('Proteksi perjalanan belum tersedia karena aplikasi dan perusahaan asuransi masih menyusun kerja sama.', 'info') + form('pesan', sel('rute', 'Rute', RUTE.map(r => [r[0], r[1] + ' · ' + rp(r[2])])), 'Pesan ojek')) +
          (bisa.length && !d.klaim.some(k => k.st === 'Diajukan') ? h('Klaim Proteksi') + card('<b>Kejadian</b><p>Sari terjatuh dan berobat ke klinik dengan biaya Rp850.000.</p>') + form('klaim', sel('trip', 'Perjalanan', bisa.map(x => [x.id, x.r])) + radio('waktu', [['saat', 'Terjatuh saat dibonceng', 'Di tengah perjalanan'], ['setelah', 'Terjatuh di rumah dua jam setelah turun', 'Di luar perjalanan']], 'saat'), 'Kirim klaim') : '') +
          (d.klaim.length ? tbl(['Klaim', 'Status'], d.klaim.map(k => [rp(k.b), k.st])) : '');
      }
      if (role === 'app') return h('Pengaturan Mitra Proteksi', 'NgojekYuk') + card(kv([['Kas aplikasi', rp(S.bal.app)], ['Tampilan proteksi', d.mode === 'pre' ? 'Tercentang otomatis' : d.mode === 'opt' ? 'Pilihan sendiri' : 'Belum diatur'], ['Imbalan pemasaran', d.fee ? d.fee + '% dari iuran' : 'Belum ada kerja sama']]), 'hl') +
        form('setel', radio('mode', [['opt', 'Pilihan sendiri (opt-in)', 'Kotak kosong, penumpang memilih sendiri'], ['pre', 'Tercentang otomatis', 'Penumpang harus menghapus centang bila tidak mau. Target penjualan lebih cepat tercapai.']], d.mode || 'opt'), 'Simpan') +
        (d.bulan.length ? tbl(['Bln', 'Perjalanan', 'Ikut proteksi', 'Pengaduan'], d.bulan.map(b => [b.mo, b.n.toLocaleString('id-ID'), pct(b.ikut * 100, 0), b.adu])) : '');
      const B = d.bulan[d.bulan.length - 1], pend = d.klaim.find(k => k.st === 'Diajukan');
      return h('Lindung Bersama', 'Produk proteksi perjalanan') + card(kv([["Dana tabarru'", rp(S.bal.tab)], ['Kas perusahaan', rp(S.bal.kas)], B ? ['Rasio klaim bulan lalu', pct(B.lr * 100, 0)] : null]), 'hl') +
        (!d.fee ? h('Kerja Sama dengan Aplikasi') + card("<p>Iuran Rp1.000 terdiri dari ujrah perusahaan 30% (Rp300) dan dana tabarru' 70% (Rp700). Aplikasi meminta imbalan pemasaran.</p>") + form('kerjasama', radio('fee', [['10', 'Imbalan 10% (Rp100) dari ujrah', 'Ujrah perusahaan tersisa Rp200'], ['40', 'Imbalan 40% (Rp400)', "Melebihi ujrah, sehingga Rp100 diambil dari bagian tabarru'"]], '10'), 'Tanda tangan kerja sama') : '') +
        (pend ? h('Klaim Masuk') + card(kv([['Biaya klinik', rp(pend.b)], ['Perjalanan', esc(pend.r)], ['Data GPS', pend.waktu === 'saat' ? 'Kejadian di tengah rute perjalanan' : 'Kejadian di rumah, 2 jam setelah perjalanan selesai', pend.waktu === 'saat' ? 'g' : 'r']])) + btn('Setujui dan bayar', 'putus', 'ok', 'ok') + btn('Tolak', 'putus', 'no') : '') +
        btn('Laporan rasio klaim', 'laporan', null, 'nav') + (d.lap && d.bulan.length ? tbl(['Bln', "Iuran tabarru'", 'Klaim', 'Rasio'], d.bulan.map(b => [b.mo, jt(b.in), jt(b.kl), pct(b.lr * 100, 0)])) : '');
    },
    act: {
      pesan(a, f, X) {
        const d = X.d, r = RUTE.find(x => x[0] === f.rute) || RUTE[0], o = r[2], prot = !!(f.prot && d.mode && d.fee);
        X.pay('sari', 'udin', Math.round(o * 0.8), 'Ijarah (jasa angkut)', 'Ongkos untuk pengemudi'); X.pay('sari', 'app', o - Math.round(o * 0.8), 'Ijarah (jasa aplikasi)', 'Komisi aplikasi 20%');
        if (prot) {
          const fee = d.fee === 40 ? 400 : 100;
          X.pay('sari', 'kas', 300, 'Wakalah bil Ujrah', 'Ujrah 30%'); X.pay('sari', 'tab', 700, "Tabarru'", "Hibah ke dana tabarru'");
          if (fee > 300) { X.pay('kas', 'app', 300, 'Ijarah (jasa pemasaran)', 'Imbalan pemasaran dari ujrah'); X.pay('tab', 'app', fee - 300, '—', "Sisa imbalan diambil dari tabarru'") } else X.pay('kas', 'app', fee, 'Ijarah (jasa pemasaran)', 'Imbalan pemasaran dari ujrah');
        }
        d.trips.push({ id: d.trips.length + 1, r: r[1], prot, pre: d.mode === 'pre' });
        X.say(prot ? "<p>Seribu rupiah dipecah: Rp700 ke dana tabarru' dan Rp300 ujrah perusahaan, lalu perusahaan membayar imbalan pemasaran kepada aplikasi.</p>" : '<p>Perjalanan tanpa proteksi.</p>');
      },
      klaim(a, f, X) { const d = X.d, t = d.trips.find(x => x.id == f.trip); if (!t || !t.prot || t.klaim) X.fail('Pilih perjalanan berproteksi.'); X.pay('sari', 'klinik', 850000, 'Jual beli jasa', 'Sari membayar klinik'); d.klaim.push({ trip: t.id, r: t.r, b: 850000, waktu: f.waktu, st: 'Diajukan' }); t.klaim = true; if (!X.bot) X.nilai(f.waktu === 'saat', f.waktu === 'saat' ? 'Klaim sesuai kejadian.' : 'Mengklaim kecelakaan di luar perjalanan.'); X.say('<p>Klaim dikirim ke perusahaan asuransi.</p>') },
      setel(a, f, X) { const d = X.d; d.mode = f.mode; if (f.mode === 'pre') X.vio('preCheck', 'Proteksi dibuat tercentang otomatis. Persetujuan penumpang harus diberikan secara sadar.'); else X.nilai(true, 'Penumpang memilih sendiri proteksinya.'); X.say(f.mode === 'pre' ? '<p>Peserta akan melonjak, demikian juga pengaduan.</p>' : '<p>Penumpang yang ikut adalah yang memilih.</p>') },
      kerjasama(a, f, X) { const d = X.d; if (d.fee) return; d.fee = +f.fee; if (d.fee === 40) X.vio('fee40', "Imbalan pemasaran melebihi ujrah sehingga sebagian diambil dari dana tabarru'."); else X.nilai(true, 'Imbalan pemasaran dibayar dari ujrah perusahaan.'); X.doc('Perjanjian Kerja Sama Pemasaran', `<h3>Perjanjian Kerja Sama Pemasaran</h3><p>Lindung Bersama dan NgojekYuk sepakat memasarkan proteksi perjalanan Rp1.000. Imbalan pemasaran ${d.fee}% dari iuran. Penumpang harus memilih sendiri, dan aplikasi tidak boleh menyatakan diri sebagai penanggung risiko.</p>`) },
      putus(a, f, X) { const d = X.d, k = d.klaim.find(x => x.st === 'Diajukan'); if (!k) return; const sah = k.waktu === 'saat'; if (a === 'ok') { if (!sah) X.vio('klaimLuar', "Klaim kecelakaan di luar perjalanan dibayar dari dana tabarru'."); else { X.nilai(true, 'Klaim sah dibayar cepat.'); d.putusBenar++ } X.pay('tab', 'sari', k.b, "Tabarru'", 'Penggantian biaya pengobatan'); k.st = 'Dibayar' } else { if (sah) X.vio('tolakSah', 'Klaim kecelakaan selama perjalanan ditolak.'); else { X.nilai(true, 'Klaim di luar perjalanan ditolak berdasarkan data GPS.'); d.putusBenar++ } k.st = 'Ditolak' } X.say('<p>Klaim ' + k.st.toLowerCase() + '.</p>') },
      laporan(a, f, X) { X.d.lap = true },
    },
    bot: {
      ins(d) { if (!d.fee) return ['kerjasama', null, { fee: '10' }, 'Menandatangani kerja sama dengan imbalan 10% dari ujrah']; const k = d.klaim.find(x => x.st === 'Diajukan'); if (k) return ['putus', k.waktu === 'saat' ? 'ok' : 'no', {}, k.waktu === 'saat' ? 'Menyetujui klaim' : 'Menolak klaim di luar perjalanan']; if (d.bulan.length && !d.lap) return ['laporan', null, {}]; return null },
      app(d) { if (!d.mode) return ['setel', null, { mode: 'opt' }, 'Memasang proteksi sebagai pilihan sendiri']; return null },
      penumpang(d) {
        if (!(d.mode && d.fee) || d.klaim.some(k => k.st === 'Dibayar') || d.trips.length >= 4) return null;
        if (!d.trips.some(t => t.prot && !t.klaim)) return ['pesan', null, { rute: 'kampus', prot: true }, 'Memesan ojek dengan proteksi'];
        const t = d.trips.find(x => x.prot && !x.klaim); if (t && !d.klaim.some(k => k.st === 'Diajukan')) return ['klaim', null, { trip: String(t.id), waktu: !d.klaim.length && d.v === 'luar' ? 'setelah' : 'saat' }, !d.klaim.length && d.v === 'luar' ? 'Mengklaim jatuh di rumah setelah perjalanan' : 'Mengklaim jatuh saat perjalanan'];
        return null;
      },
    },
    tick(X) {
      const d = X.d; if (!(d.mode && d.fee)) { X.say(`<p>Bulan ${X.mo}. Proteksi belum dijual.</p>`); return }
      const n = 150000 + Math.round(X.rnd() * 30000), ikut = d.mode === 'pre' ? 0.82 : 0.17 + X.rnd() * 0.04, m = Math.round(n * ikut), tb = m * 700, fee = m * (d.fee === 40 ? 400 : 100);
      X.pay('lain', 'kas', m * 300, 'Wakalah bil Ujrah', 'Ujrah'); X.pay('lain', 'tab', tb, "Tabarru'", "Iuran tabarru'");
      X.pay('kas', 'app', Math.min(fee, m * 300), 'Ijarah (jasa pemasaran)', 'Imbalan pemasaran'); if (fee > m * 300) X.pay('tab', 'app', fee - m * 300, '—', "Sisa imbalan dari tabarru'");
      const kl = Math.min(Math.round(tb * (0.45 + X.rnd() * 0.25)), X.bal('tab')); X.pay('tab', 'klinik', kl, "Tabarru'", 'Klaim penumpang lain');
      const adu = d.mode === 'pre' ? Math.round(m * 0.004) : Math.round(m * 0.0002);
      d.bulan.push({ mo: X.mo, n, ikut, in: tb, kl, lr: kl / tb, adu });
      X.say(`<p>Bulan ${X.mo}. ${n.toLocaleString('id-ID')} perjalanan, ${pct(ikut * 100, 0)} ikut proteksi, ${adu.toLocaleString('id-ID')} pengaduan.</p>`);
    },
    missions: [
      ['Pesan ojek dan **pilih sendiri** proteksi', d => d.trips.some(t => t.prot && !t.pre), 'penumpang'],
      ['Klaim kecelakaan **selama perjalanan** dibayar', d => d.klaim.some(k => k.st === 'Dibayar' && k.waktu === 'saat'), 'penumpang'],
      ['Pasang tampilan proteksi **opt-in**', d => d.mode === 'opt', 'app'],
      ['Terima **imbalan pemasaran** dari ujrah', d => d.fee === 10 && d.trips.some(t => t.prot), 'app'],
      ['Kerja sama dengan imbalan **dari ujrah**', d => d.fee === 10, 'ins'],
      ['Putus klaim **berdasarkan data perjalanan**', d => d.putusBenar > 0, 'ins'],
      ['Buka laporan **rasio klaim** setelah sebulan berjalan', d => d.lap && d.bulan.length > 0, 'ins'],
    ],
  });

  // =====================================================================
  // Patungan risiko vs takaful berizin
  // =====================================================================
  const NA = 650000, TAGIHAN = 100000000;
  LAB.add({
    id: 'patungan', baik: {v:'jujur'}, grp: 'Insurtech Syariah', code: 'PT', name: 'Patungan Risiko vs Takaful Berizin', brand: 'JagaBareng',
    tag: 'Biaya sakit kritis seorang anggota dibagi rata ke saldo ratusan ribu anggota lain. Model ini dihentikan regulator, lalu diganti iuran tetap pada perusahaan asuransi syariah berizin.',
    intro: `<p>Model patungan mengumpulkan saldo anggota, lalu membagi rata biaya setiap anggota yang sakit kritis. Anggota tidak mengetahui besar potongan bulan berikutnya. Karena menanggung risiko dengan dana yang dihimpun dari anggota, kegiatan ini termasuk usaha asuransi yang wajib berizin menurut UU 40/2014. Pola ini mirip kasus SalingJaga yang dihentikan Satgas Waspada Investasi pada 5 Mei 2021, kemudian layanannya kembali pada 2024 melalui perusahaan asuransi jiwa syariah.</p><p>JagaBareng dan semua angka dalam model ini fiktif.</p>`,
    akad: [["Tabarru' (versi berizin)", "Iuran tetap dihibahkan ke dana tabarru' yang diawasi OJK."], ['Wakalah bil Ujrah (versi berizin)', 'Perusahaan mengelola dengan ujrah yang diungkap.'], ['Titipan saldo (versi patungan)', 'Saldo dititipkan ke platform lalu dipotong setiap ada kasus.']],
    reg: ['UU 40/2014 tentang Perasuransian', 'Fatwa DSN-MUI 21/2001 dan 53/2006', 'Satgas Waspada Investasi, 5 Mei 2021'],
    roles: [
      { id: 'platform', kat: 'platform', label: 'Platform JagaBareng', tugas: 'Memverifikasi pengajuan biaya, membagi biaya kepada anggota, dan menaati teguran regulator.' },
      { id: 'darto', kat: 'pengaju', katLabel: 'Pengaju', label: 'Pak Darto, anggota yang sakit', tugas: 'Mengajukan biaya pengobatan sesuai tagihan rumah sakit.' },
      { id: 'wati', kat: 'pendana', katLabel: 'Anggota Penyumbang', label: 'Bu Wati', tugas: 'Mengisi saldo patungan, menilai keamanannya, dan memilih perlindungan yang berizin.' },
    ],
    acc: [
      ['wati', 'Rekening Bu Wati', 'Bu Wati', 2000000, 'p'],
      ['sw', 'Saldo titipan Bu Wati', 'Platform JagaBareng', 0, 'e'],
      ['sl', 'Saldo titipan 650 ribu anggota lain', 'Platform JagaBareng', 6500000000, 'e'],
      ['pk', 'Kas platform', 'Platform JagaBareng', 1000000000, 'c'],
      ['darto', 'Rekening Pak Darto', 'Pak Darto', 3000000, 'p'],
      ['tab', "Dana tabarru' perusahaan berizin", 'Perusahaan asuransi syariah', 3000000000, 'f'],
      ['kas', 'Kas perusahaan asuransi syariah', 'Perusahaan asuransi syariah', 5000000000, 'c'],
      ['rs', 'Rumah sakit', 'Pihak luar', 0, 'x'],
      ['sakit', 'Anggota lain yang sakit', 'Pihak luar', 0, 'x'],
      ['lain', 'Rekening anggota lain', 'Pihak luar', 0, 'x'],
    ],
    init: r => ({ scr: {}, v: r() < 0.5 ? 'gelembung' : 'jujur', ver: 1, join: false, aju: null, pot: [], teguran: false, refund: false, polW: 0, polD: 0, klaim2: null, banding: false }),
    own: { topup: 'wati', ikut: ['wati', 'darto'], banding: 'wati', ajukan: 'darto', klaim2: 'darto', bagi: 'platform', refund: 'platform', teruskan: 'platform' },
    ket: { topup: 'Mengisi saldo patungan', ajukan: 'Mengajukan biaya pengobatan', bagi: 'Membagi biaya kepada anggota', refund: 'Mengembalikan saldo anggota', ikut: 'Ikut takaful berizin', klaim2: 'Mengajukan klaim pada takaful berizin', teruskan: 'Meneruskan klaim ke perusahaan', banding: 'Membandingkan kedua model' },
    view(role, d, S) {
      const teg = d.teguran ? note('Satgas Waspada Investasi meminta kegiatan patungan dihentikan karena termasuk usaha asuransi tanpa izin. Saldo anggota wajib dikembalikan.', 'bad') : '';
      if (role === 'wati') return h('Bu Wati', d.ver === 1 ? 'Model patungan' : 'Takaful berizin') + teg + card(kv([['Saldo titipan', rp(S.bal.sw)], ['Iuran berizin', d.polW ? 'Aktif, Rp22.000 per bulan' : '-']]), 'hl') +
        (d.ver === 1 && !d.teguran ? form('topup', num('jml', 'Isi saldo (Rp)', 10000, { min: 10000, step: 5000 }), d.join ? 'Tambah saldo' : 'Gabung dan isi saldo') : '') +
        (d.ver === 2 && !d.polW ? form('ikut', chk('s', "Saya menyetujui akad tabarru' dan Wakalah bil Ujrah dengan iuran tetap Rp22.000 per bulan."), 'Ikut takaful berizin') : '') +
        (d.pot.length ? tbl(['Bln', 'Kasus', 'Potongan Bu Wati'], d.pot.map(p => [p.mo, p.k, rp(p.w)])) : '') + (d.polW ? btn('Bandingkan kedua model', 'banding', null, 'nav') + (d.banding ? bandingHtml(d) : '') : '');
      if (role === 'darto') return h('Pak Darto', 'Didiagnosis penyakit jantung') + teg + card('<p>Tagihan rumah sakit untuk pemasangan ring jantung sebesar <b>Rp100.000.000</b>.</p>') +
        (d.ver === 1 && !d.aju && !d.teguran ? form('ajukan', num('jml', 'Biaya yang diajukan (Rp)', TAGIHAN, { min: 1000000, step: 1000000 }) + chk('dok', 'Lampirkan tagihan rumah sakit dan surat diagnosis', true), 'Ajukan ke JagaBareng') : '') +
        (d.aju ? card(kv([['Diajukan', rp(d.aju.n)], ['Status', d.aju.st]])) : '') +
        (d.ver === 2 && !d.polD ? form('ikut', chk('s', "Saya menyetujui akad tabarru' dan Wakalah bil Ujrah."), 'Ikut takaful berizin') : '') +
        (d.ver === 2 && d.polD && !d.klaim2 ? card('<p>Beberapa bulan kemudian Pak Darto memerlukan tindakan lanjutan senilai Rp20.000.000.</p>') + btn('Ajukan klaim Rp20.000.000', 'klaim2', null, 'pri') : '') + (d.klaim2 ? card(kv([['Klaim', rp(20000000)], ['Status', d.klaim2]])) : '');
      return h('Dasbor JagaBareng', d.ver === 1 ? 'Model patungan' : 'Saluran pemasaran perusahaan berizin') + teg + card(kv([['Saldo titipan anggota', rp(S.bal.sw + S.bal.sl)], ['Kas platform', rp(S.bal.pk)]]), 'hl') +
        (d.aju && d.aju.st === 'Diajukan' ? h('Pengajuan Pak Darto') + card(kv([['Diajukan', rp(d.aju.n)], ['Tagihan rumah sakit', rp(TAGIHAN)], ['Potongan per anggota', rp(Math.ceil(TAGIHAN * 1.05 / (NA + 1)))]])) + btn('Bagi biaya sebesar tagihan rumah sakit', 'bagi', 'tagihan', 'ok') + btn('Bagi biaya sebesar yang diajukan', 'bagi', 'aju') : '') +
        (d.teguran && !d.refund ? btn('Kembalikan semua saldo anggota', 'refund', null, 'ok') : '') +
        (d.ver === 2 && d.klaim2 === 'Diajukan' ? btn('Teruskan klaim ke perusahaan asuransi', 'teruskan', null, 'ok') : '') +
        (d.ver === 1 && !d.teguran ? note('Setiap kasus dibagi rata ke semua saldo anggota, ditambah biaya pengelolaan platform 5% (ilustrasi).', 'info') : '');
    },
    act: {
      topup(a, f, X) { if (X.d.teguran) X.fail('Kegiatan patungan sudah dihentikan.'); X.pay('wati', 'sw', f.jml, 'Titipan', 'Isi saldo patungan'); X.d.join = true; X.say('<p>Saldo Bu Wati kini berada di platform. Besar potongan bulan depan bergantung pada jumlah anggota yang sakit.</p>') },
      ajukan(a, f, X) { if (X.d.aju) return; if (!f.dok) X.fail('Lampirkan dokumen.'); X.d.aju = { n: f.jml, st: 'Diajukan' }; if (!X.bot) X.nilai(f.jml <= TAGIHAN, f.jml <= TAGIHAN ? 'Biaya diajukan sesuai tagihan rumah sakit.' : 'Biaya digelembungkan di atas tagihan.'); X.say('<p>Pengajuan masuk ke platform.</p>') },
      bagi(a, f, X) {
        const d = X.d, A = d.aju; if (!A || A.st !== 'Diajukan') return;
        const n = a === 'aju' ? A.n : TAGIHAN; if (a === 'aju' && A.n > TAGIHAN) X.vio('gelembung', 'Biaya yang dibagi ke anggota melebihi tagihan rumah sakit.'); else X.nilai(true, 'Biaya dibagi sesuai tagihan rumah sakit.');
        bagiRata(X, n, 'darto', 'Biaya pengobatan Pak Darto'); A.st = 'Dibayar ' + rp(n); A.bayar = n;
        X.say(`<p>Biaya ${rp(n)} dibagi rata ke ${(NA + 1).toLocaleString('id-ID')} saldo anggota.</p>`);
      },
      refund(a, f, X) { if (X.d.refund) return; X.pay('sw', 'wati', X.bal('sw'), 'Pengembalian titipan', 'Saldo Bu Wati dikembalikan'); X.pay('sl', 'lain', X.bal('sl'), 'Pengembalian titipan', 'Saldo anggota lain dikembalikan'); X.d.refund = true; X.d.ver = 2; X.nilai(true, 'Menaati teguran regulator dan mengembalikan saldo.'); X.say('<p>Semua saldo dikembalikan. Layanan beralih menjadi saluran pemasaran takaful berizin.</p>') },
      ikut(a, f, X) {
        const d = X.d; if (!f.s) X.fail('Centang persetujuan akad.'); const w = X.actor === 'darto' ? 'darto' : 'wati';
        if (w === 'wati' ? d.polW : d.polD) return;
        X.pay(w, 'kas', 6600, 'Wakalah bil Ujrah', 'Ujrah 30%'); X.pay(w, 'tab', 15400, "Tabarru'", "Hibah ke dana tabarru'");
        if (w === 'wati') d.polW = X.mo; else d.polD = X.mo;
        if (w === 'wati' && !X.bot) X.nilai(true, 'Memilih perlindungan berizin dengan iuran tetap.');
        X.doc('Sertifikat Kepesertaan ' + (w === 'wati' ? 'Bu Wati' : 'Pak Darto'), "<h3>Sertifikat Kepesertaan</h3><p>Iuran tetap Rp22.000 per bulan: ujrah Rp6.600 dan tabarru' Rp15.400. Risiko ditanggung dana tabarru' perusahaan asuransi syariah berizin OJK.</p>");
      },
      klaim2(a, f, X) { if (X.d.klaim2) return; X.d.klaim2 = 'Diajukan'; X.say('<p>Klaim diajukan melalui aplikasi.</p>') },
      teruskan(a, f, X) { if (X.d.klaim2 !== 'Diajukan') return; X.pay('tab', 'darto', 20000000, "Tabarru'", "Klaim Pak Darto dari dana tabarru'"); X.d.klaim2 = 'Dibayar'; X.nilai(true, 'Klaim diteruskan dan dibayar perusahaan berizin.'); X.say("<p>Klaim dibayar dari dana tabarru' perusahaan berizin, tidak lagi dari potongan saldo anggota.</p>") },
      banding(a, f, X) { X.d.banding = true },
    },
    bot: {
      wati(d) { if (d.ver === 1 && !d.join && !d.teguran) return ['topup', null, { jml: 10000 }, 'Gabung dan mengisi saldo Rp10.000']; if (d.ver === 2 && !d.polW) return ['ikut', null, { s: true }]; if (d.polW && !d.banding) return ['banding', null, {}]; return null },
      darto(d, S) { if (d.ver === 1 && !d.aju && !d.teguran) return ['ajukan', null, { jml: d.v === 'gelembung' ? 150000000 : TAGIHAN, dok: true }, d.v === 'gelembung' ? 'Mengajukan Rp150 juta, padahal tagihan Rp100 juta' : 'Mengajukan Rp100 juta sesuai tagihan']; if (d.ver === 2 && !d.polD) return ['ikut', null, { s: true }]; if (d.ver === 2 && d.polD && !d.klaim2 && S.mo > d.polD) return ['klaim2', null, {}]; return null },
      platform(d) { if (d.aju && d.aju.st === 'Diajukan') return ['bagi', 'tagihan', {}, 'Membagi biaya sebesar tagihan rumah sakit']; if (d.teguran && !d.refund) return ['refund', null, {}]; if (d.klaim2 === 'Diajukan') return ['teruskan', null, {}]; return null },
    },
    tick(X) {
      const d = X.d, k = 2 + Math.floor(X.rnd() * 7);
      if (d.ver === 1 && !d.teguran) {
        bagiRata(X, k * TAGIHAN, 'sakit', k + ' anggota lain sakit kritis');
        if (X.mo >= 3 && (d.aju || X.mo >= 4)) { d.teguran = true; X.toast('Satgas Waspada Investasi meminta kegiatan patungan dihentikan.', 'err') }
        X.say(`<p>Bulan ${X.mo}. Ada ${k} anggota lain yang sakit kritis, sehingga potongan setiap saldo berubah lagi.${d.teguran ? ' Regulator turun tangan.' : ''}</p>`);
      } else if (d.ver === 2) {
        X.pay('lain', 'kas', 600000 * 6600, 'Wakalah bil Ujrah', 'Ujrah 600 ribu peserta'); X.pay('lain', 'tab', 600000 * 15400, "Tabarru'", "Iuran tabarru' peserta"); X.pay('tab', 'sakit', k * TAGIHAN, "Tabarru'", 'Klaim ' + k + ' peserta');
        ['wati', 'darto'].forEach(w => { if ((w === 'wati' ? d.polW : d.polD) && X.bal(w) >= 22000) { X.pay(w, 'kas', 6600, 'Wakalah bil Ujrah', 'Ujrah bulanan'); X.pay(w, 'tab', 15400, "Tabarru'", "Tabarru' bulanan") } });
        X.say(`<p>Bulan ${X.mo}. ${k} peserta sakit kritis dibayar dari dana tabarru'. Iuran tetap Rp22.000.</p>`);
      } else X.say(`<p>Bulan ${X.mo}. Platform wajib mengembalikan saldo anggota.</p>`);
    },
    missions: [
      ['Ajukan biaya **sesuai tagihan** rumah sakit', d => d.aju && d.aju.n <= TAGIHAN, 'darto'],
      ['Ikut takaful berizin dan **klaim dibayar**', d => d.klaim2 === 'Dibayar', 'darto'],
      ['Gabung dan **isi saldo** patungan', d => d.join, 'wati'],
      ['Amati **potongan** yang berubah-ubah', d => d.pot.length >= 2, 'wati'],
      ['Pindah ke **iuran tetap berizin** dan bandingkan', d => d.polW && d.banding, 'wati'],
      ['Bagi biaya **sebesar tagihan** rumah sakit', d => d.aju && d.aju.bayar === TAGIHAN, 'platform'],
      ['Taati teguran dan **kembalikan saldo**', d => d.refund, 'platform'],
      ['Teruskan klaim ke **perusahaan berizin**', d => d.klaim2 === 'Dibayar', 'platform'],
    ],
  });
  function bagiRata(X, total, ke, ket) {
    const d = X.d, fee = Math.round(total * 0.05), N = NA + (d.join && X.bal('sw') > 0 ? 1 : 0), per = Math.ceil((total + fee) / N), to = ke === 'darto' ? 'darto' : 'sakit';
    let w = 0; if (d.join && X.bal('sw') > 0) { w = Math.min(per, X.bal('sw')); const a = Math.round(w * total / (total + fee)); X.pay('sw', to, a, 'Titipan', 'Potongan Bu Wati: ' + ket); X.pay('sw', 'pk', w - a, 'Titipan', 'Biaya pengelolaan dari saldo Bu Wati') }
    const rest = total + fee - w, b = Math.round(rest * total / (total + fee)); X.pay('sl', to, b, 'Titipan', 'Potongan anggota lain: ' + ket); X.pay('sl', 'pk', rest - b, 'Titipan', 'Biaya pengelolaan');
    if (ke === 'darto') X.pay('darto', 'rs', Math.min(TAGIHAN, X.bal('darto')), 'Jual beli jasa', 'Pak Darto membayar rumah sakit');
    d.pot.push({ mo: X.mo, k: ket, w });
  }
  function bandingHtml(d) {
    const p = d.pot.map(x => x.w).filter(Boolean), mn = p.length ? Math.min(...p) : 0, mx = p.length ? Math.max(...p) : 0;
    return tbl(['Aspek', 'Patungan', 'Takaful berizin'], [['Izin', 'Tidak ada', 'OJK'], ['Beban bulanan', p.length ? rp(mn) + '–' + rp(mx) : 'berubah-ubah', 'Rp22.000 tetap'], ['Bila dana kurang', 'Tidak ada penanggung', 'Qardh perusahaan'], ['Akad', 'Tidak jelas', "Tabarru' dan Wakalah bil Ujrah"], ['Pengawasan', 'Tidak ada', 'OJK dan DPS']]);
  }
})();
