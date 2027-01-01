/* Vintage: kartu pos dicap saat dibuka, lalu dibalik menjadi halaman koran. */
window.GAYA = (S) => window.BASIC(S, {
  usai: 1750,
  susun({ thn, bln, hr }) {
    const ns = 'http://www.w3.org/2000/svg', buat = (t, a, ...isi) => { const n = document.createElementNS(ns, t); for (const k in a) n.setAttribute(k, a[k]); n.append(...isi); return n; };
    const awal = (o) => (o.panggilan || '').trim().split(/\s+/)[0], nama = `${awal(S.D.wanita)} & ${awal(S.D.pria)}`.toUpperCase(), uk = Math.min(14, 190 / nama.length), g = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, dua = (n) => String(n).padStart(2, '0');
    const gelombang = [0, 1, 2, 3, 4].map((i) => buat('path', { ...g, d: `M118 ${34 + i * 13}q12-9 24 0t24 0 24 0 24 0` }));
    S.$('cap').replaceChildren(buat('svg', { viewBox: '0 0 220 120' }, buat('path', { id: 'busur', d: 'M17 60a43 43 0 0 1 86 0', fill: 'none' }), buat('circle', { ...g, cx: 60, cy: 60, r: 57 }), buat('circle', { ...g, cx: 60, cy: 60, r: 38, 'stroke-width': 1.5 }),
      buat('text', { 'font-size': uk, 'text-anchor': 'middle', fill: 'currentColor' }, buat('textPath', { href: '#busur', startOffset: '50%' }, nama)),
      ...(hr ? [buat('text', { x: 60, y: 60, 'font-size': 21, 'text-anchor': 'middle', fill: 'currentColor' }, `${dua(hr)}.${dua(bln)}`), buat('text', { x: 60, y: 80, 'font-size': 16, 'text-anchor': 'middle', fill: 'currentColor' }, String(thn))] : []), ...gelombang));
  },
});
