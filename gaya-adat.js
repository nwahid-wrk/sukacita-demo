/* Perilaku khusus tema Adat: pintu sampul, lalu buku yang halamannya dibalik. Satu lembar di HP dan tablet, dua halaman di desktop. Dimuat sebelum undangan.js. */
window.GAYA = (S) => {
  const { D, $, el } = S, main = document.querySelector('main');
  for (const s of ['wanita', 'pria']) { const f = $('foto-' + s); if (D[s].foto) f.classList.add('ada-foto'); else f.textContent = (D[s].panggilan || '').trim()[0] || ''; }
  // sapaan adat dipakai kalau pembukanya bukan basmalah; salam Hindu hanya untuk undangan Hindu
  const om = $('sapa').classList.contains('om');
  if (D.basmalah || (om && D.agama !== 'hindu')) $('sapa').hidden = true;
  if (om && D.agama !== 'hindu') $('kicker').textContent = 'Pawiwahan';
  S.kelopakPelan();

  const LAMA = 950, lebar = matchMedia('(min-width:960px) and (min-height:560px)'), belakang = main.querySelector('.hal.belakang');
  let pages = [], cur = 0, dots = [], leaves = [], mode = '', tiket = null, T = {}, rz = 0;
  const per = () => (mode === 'buku' ? 2 : 1), jumlah = () => Math.ceil(pages.length / per());
  const judul = (v) => pages.slice(v * per(), (v + 1) * per()).map((p) => T[p.dataset.j]).join(' · ');
  const lembar = (kelas, isi) => el('div', { className: 'lembar ' + kelas }, isi);
  function susun() {
    mode = lebar.matches ? 'buku' : 'hp';
    [...pages, belakang].forEach((p) => p.classList.remove('sisi-b'));
    leaves = []; const isi = [];
    if (mode === 'hp') { pages.forEach((p) => { const l = lembar('', [p, el('div', { className: 'punggung sisi-b' })]); leaves.push(l); isi.push(l); }); isi.push(belakang); }
    else {
      const semua = [...pages, belakang]; isi.push(lembar('kiri statis', [semua[0]]));
      let i = 1; for (; i + 1 < semua.length; i += 2) { semua[i + 1].classList.add('sisi-b'); const l = lembar('', [semua[i], semua[i + 1]]); leaves.push(l); isi.push(l); }
      if (i < semua.length) isi.push(lembar('statis kanan', [semua[i]]));
    }
    main.replaceChildren(...isi);
    dots = Array.from({ length: jumlah() }, (_, i) => { const b = el('button', { type: 'button' }); b.onclick = () => ke(i); return b; });
    $('dots').replaceChildren(...dots); atur(false); nama();
  }
  function nama() { $('label').textContent = judul(cur); dots.forEach((d, i) => (d.ariaLabel = judul(i))); }
  /* lembar ke-k sudah dibalik kalau k < cur; urutan tumpukannya seperti buku sungguhan */
  function atur(anim, dari = cur) {
    const n = leaves.length;
    leaves.forEach((l, k) => {
      const balik = k < cur;
      if (anim && balik !== l.classList.contains('balik')) {
        const urut = cur > dari ? k - dari : dari - 1 - k; l.style.transitionDelay = urut * 110 + 'ms'; l.classList.add('gerak');
        clearTimeout(l._t); l._t = setTimeout(() => { l.classList.remove('gerak'); l.style.transitionDelay = ''; }, LAMA + urut * 110 + 50);
      }
      if (!anim) { l.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => (l.style.transition = ''))); }
      l.classList.toggle('balik', balik); l.style.zIndex = balik ? k + 1 : 2 * n - k;
    });
    const tampil = mode === 'buku' ? [2 * cur, 2 * cur + 1] : [cur];
    [...pages, belakang].forEach((p, i) => (p.inert = !tampil.includes(i)));
    dots.forEach((d, i) => d.classList.toggle('on', i === cur));
    $('hal-prev').disabled = cur === 0; $('hal-next').disabled = cur === jumlah() - 1;
  }
  function ke(v, anim = true) {
    v = Math.max(0, Math.min(jumlah() - 1, v)); if (v === cur) return;
    const dari = cur; cur = v; atur(anim, dari); nama(); [...pages, belakang].forEach((p) => { if (!p.inert) p.scrollTop = 0; });
  }
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!mode || (lebar.matches ? 'buku' : 'hp') === mode) return; const h = mode === 'buku' ? cur * 2 : cur; cur = lebar.matches ? Math.floor(h / 2) : h; susun(); }, 150); });
  $('hal-prev').onclick = () => ke(cur - 1); $('hal-next').onclick = () => ke(cur + 1);
  const ketik = (e) => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  addEventListener('keydown', (e) => { if (main.inert || ketik(e) || $('besar').open) return; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); ke(cur + d); } });
  let sx = null, sy = 0;
  main.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  main.addEventListener('touchend', (e) => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && !ketik(e)) ke(cur + (dx < 0 ? 1 : -1)); }, { passive: true });

  return {
    galeriBiasa: true, buka: { hujan: null, usai: 1400, auto: 0 },
    terjemah(bhs, t) {
      T = t;
      // bagian yang kosong (cerita, galeri, video, hadiah) tidak ikut jadi halaman
      if (!tiket) { tiket = S.kartuTiket(); pages = [...main.querySelectorAll('.hal:not(.belakang)')].filter((p) => !p.hidden); susun(); }
      tiket(bhs, T); nama();
    },
    muat() { S.muatNama('#nm-wanita,#nm-pria', () => 0, 12); S.muatNama('#cover h1,.nama,#akhir h2,.belakang h2'); },
    mulai(c) { c.classList.add('buka'); },
    ke(id) { const n = $(id === 'b-galeri' ? 'galeri' : id).closest('.hal'), i = pages.indexOf(n); if (i >= 0) ke(Math.floor(i / per()), false); },
  };
};
