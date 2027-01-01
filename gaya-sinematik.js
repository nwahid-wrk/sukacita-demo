/* Sinematik: satu layar foto di belakang halaman. Fotonya berganti mengikuti bagian yang sedang dibaca; pembukanya seperti layar film yang menutup lalu terbuka. */
window.GAYA = (S) => {
  const { D, $, el } = S, layar = $('layar'), lapis = new Map();
  const kunci = (f) => f && [f.src, f.pos, f.x, f.y, f.z].join('|');
  /* foto cadangan untuk bagian yang tidak punya foto sendiri: galeri dulu, baru foto sampul */
  const { amplop, utama, akhir } = D.sampul, dipakai = [amplop, utama, akhir, D.wanita.foto, D.pria.foto].filter(Boolean).map((f) => f.src), sisa = D.galeri.filter((f) => !dipakai.includes(f.src));
  const cadangan = [...sisa, amplop, utama, akhir, ...D.galeri].filter((f, i, a) => f && a.findIndex((x) => x && x.src === f.src) === i);
  let n = 0; const giliran = () => (cadangan.length ? cadangan[n++ % cadangan.length] : null);
  function buat(f) {
    const k = kunci(f); if (!k) return null; if (lapis.has(k)) return lapis.get(k);
    const i = el('i'), l = el('div', {}, [i]); i.style.backgroundImage = `url("${f.src}")`; i.style.backgroundPosition = f.x === undefined ? f.pos || '50% 40%' : `${f.x}% ${f.y}%`;
    if (f.z > 1) { l.style.transform = `scale(${f.z})`; l.style.transformOrigin = `${f.x}% ${f.y}%`; }
    layar.append(l); lapis.set(k, l); return l;
  }
  let adegan = [], kini = null;
  function putar() {
    const batas = innerHeight * 0.42; let i = 0; adegan.forEach(([e], j) => { const r = e.getBoundingClientRect(); if (r.height && r.top < batas) i = j; });
    const l = buat(adegan[i]?.[1]); if (adegan[i + 1]) buat(adegan[i + 1][1]); // foto berikutnya dimuat lebih awal
    if (l === kini) return; kini?.classList.remove('main'); l?.classList.add('main'); kini = l;
  }
  const mesin = window.BASIC(S, {
    usai: 2300,
    susun({ thn, bln, hr }) {
      // cap tanggal seperti di kamera analog
      if (hr && document.body.classList.contains('analog')) for (const w of [document.querySelector('#cover .tamu'), $('home')]) w.append(el('span', { className: 'stempel', ariaHidden: 'true', textContent: `'${String(thn).slice(2)} ${bln} ${hr}` }));
      const cerita = [...document.querySelectorAll('#story>li')];
      adegan = [[$('home'), utama || amplop || giliran()], [$('ayat'), giliran()], ...['wanita', 'pria'].map((s) => [$('foto-' + s).closest('.person'), D[s].foto || giliran()]), [$('acara'), giliran()],
        ...cerita.map((li, i) => [li, D.cerita[i]?.foto || giliran()]), [$('rsvp'), giliran()], [$('akhir'), akhir || giliran()]].filter(([e, f]) => e && f);
      let antre = 0; const minta = () => (antre ||= requestAnimationFrame(() => { antre = 0; putar(); })); addEventListener('scroll', minta, { passive: true }); addEventListener('resize', minta); putar();
    },
    mulai(c, W) { const b = document.body.classList; b.add('tutup'); setTimeout(() => { b.remove('tutup'); b.add('lepas'); }, (b.contains('analog') ? 3700 : 2900) * W); },
  });
  return mesin;
};
