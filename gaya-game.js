/* Perjalanan di tema Game, dipakai gaya-game2d.js dan gaya-arcade.js: tokoh berjalan, berhenti di tiap bab cerita, lalu undangan terbuka.
   Bab dibuat otomatis dari bagian Cerita di dashboard; bab terakhir selalu hari pernikahan. */
window.PERMAINAN = (S, o) => {
  const { D, $, el } = S;
  const KATA = {
    id: {
      perjalanan: 'Perjalanan', mulai: 'Mulai perjalanan', start: 'Mulai', cara: 'Tinggal jalan dan ketuk untuk membaca. Tidak ada yang perlu dimenangkan.', lewati: 'Lewati, langsung ke undangan', lewat: 'Lewati',
      bab: 'Bab', otomatis: 'Otomatis', lanjut: 'Lanjut', buka: 'Buka undangan', jalan: 'Jalan', percepat: 'Percepat', kenangan: 'Kenangan', terkumpul: 'Kenangan terkumpul',
      akhir: ['Hari Bahagia', 'Dua keluarga sepakat menentukan hari bahagia.', 'Kamu sampai di akhir perjalanan kami. Terima kasih sudah ikut berjalan.', 'Sampai jumpa di hari pernikahan kami.'],
      tiket: 'Tiket menuju hari bahagia', album: 'Album perjalanan', karpos: 'Kartu pos untuk kami', lagi: 'Jalan-jalan lagi',
      pembuka: 'Salam pembuka', cinta: 'Cinta', bahagia: 'Bahagia', setia: 'Setia', gulir: '▼ Gulir untuk lanjut ▼', koin: '1 konfirmasi = 1 coin', ulang: 'Mainkan lagi perjalanannya', mainLagi: 'Main lagi',
      bukaPeti: '▶ Buka peti', tutupPeti: '▼ Tutup peti', press: 'Press start pada', tiba: 'Game on! Hari bahagia telah tiba', taman: 'Literasi', kedai: 'Kopi', stasiun: 'Stasiun',
      nav: { ayat: 'Salam', mempelai: 'Mempelai', 'b-hitung': 'Waktu', acara: 'Acara', 'b-dress': 'Dress', 'b-cerita': 'Kisah', 'b-galeri': 'Galeri', rsvp: 'RSVP', 'b-ucapan': 'Ucapan', hadiah: 'Amplop' },
    },
    en: {
      perjalanan: 'The Journey of', mulai: 'Start the journey', start: 'Start', cara: 'Just walk, and tap to read. There is nothing to win.', lewati: 'Skip, go straight to the invitation', lewat: 'Skip',
      bab: 'Part', otomatis: 'Auto', lanjut: 'Next', buka: 'Open invitation', jalan: 'Walk', percepat: 'Faster', kenangan: 'Memories', terkumpul: 'Memories collected',
      akhir: ['The Big Day', 'Our two families chose the day together.', 'You have reached the end of our journey. Thank you for walking with us.', 'See you on our wedding day.'],
      tiket: 'Tickets to our big day', album: 'Our travel album', karpos: 'A postcard for us', lagi: 'Walk again',
      pembuka: 'Greetings', cinta: 'Love', bahagia: 'Joy', setia: 'Loyalty', gulir: '▼ Scroll to continue ▼', koin: '1 RSVP = 1 coin', ulang: 'Play the journey again', mainLagi: 'Play again',
      bukaPeti: '▶ Open the chest', tutupPeti: '▼ Close the chest', press: 'Press start on', tiba: 'Game on! The big day is here', taman: 'Library', kedai: 'Coffee', stasiun: 'Station',
      nav: { ayat: 'Hello', mempelai: 'Couple', 'b-hitung': 'Time', acara: 'Events', 'b-dress': 'Dress', 'b-cerita': 'Story', 'b-galeri': 'Photos', rsvp: 'RSVP', 'b-ucapan': 'Wishes', hadiah: 'Gifts' },
    },
  };
  let K = KATA.id, T = D.t[D.bahasa[0]];

  /* ---------- bab ---------- */
  const LATAR = {
    taman: { cuaca: 'cerah', langit: ['#7ec8ff', '#e3f5ff'], tanah: '#7bc96f' }, kedai: { cuaca: 'senja', langit: ['#ff9a6b', '#ffe2b0'], tanah: '#8fbf6a' },
    stasiun: { cuaca: 'hujan', langit: ['#5d6d8e', '#a9b7cf'], tanah: '#6f8f7a' }, rumah: { cuaca: 'bintang', langit: ['#232a66', '#8a6fb5'], tanah: '#4f8f6a' }, gedung: { cuaca: 'kelopak', langit: ['#ffd57a', '#fff1c9'], tanah: '#8fd07a' },
  };
  const n = D.cerita.length, lokasi = [...D.cerita.map((_, i) => (n > 1 && i === n - 1 ? 'rumah' : ['taman', 'kedai', 'stasiun'][i % 3])), 'gedung'];
  const BAB = lokasi.map((l, i) => ({ lokasi: l, ...LATAR[l], gabung: n > 0 && i === 0, akhir: i === n, x: 520 + i * 540 }));
  // cerita panjang dipecah per beberapa kalimat supaya muat di kotak dialog
  function pecah(t) { const r = []; for (const k of t.split(/(?<=[.!?…”"])\s+|\n+/).flatMap((x) => x.match(/.{1,170}(?:\s|$)|\S{170}/g) || [])) { const s = k.trim(); if (!s) continue; if (r.length && (r.at(-1) + ' ' + s).length <= 125) r[r.length - 1] += ' ' + s; else r.push(s); } return r; }
  function isiBab() { BAB.forEach((b, i) => { if (b.akhir) Object.assign(b, { tahun: D.tanggal.slice(0, 4), judul: K.akhir[0], dialog: K.akhir.slice(1) }); else { const c = T.ceritaIsi[i]; Object.assign(b, { tahun: c.waktu, judul: c.judul, dialog: pecah(c.isi) }); if (!b.dialog.length) b.dialog = [c.judul]; } }); }
  isiBab();

  /* ---------- dunia ---------- */
  const N = BAB.length, END = BAB[N - 1].x + 240, LAJU = 95, GI = BAB.findIndex((b) => b.gabung), cvs = $('cv');
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), cs = (a) => `rgb(${a.map(Math.round)})`;
  const st = { px: 60, ax: 0, tx: 0, dir: 1, mode: 'auto', hold: 0, ph: 0, fr: 0, ft: 0, dlg: false, seen: [], joined: true, got: 0, run: false, last: 0, rain: 0, pet: 0 };
  const w = { W: 360, H: 520, GY: 410, tt: 0, HS: [], fx: [], st, S: BAB, END, hx, mx, cs, g: cvs.getContext('2d'), kata: (k) => K[k], A: D.wanita.panggilan || '', B: D.pria.panggilan || '',
    warna() { const p = st.px; let i = BAB.findIndex((b) => b.x > p); if (i <= 0) i = i < 0 ? N - 1 : 0; const a = BAB[Math.max(0, i - 1)], b = BAB[i], t = a === b ? 0 : Math.max(0, Math.min(1, (p - a.x) / (b.x - a.x))); return { top: mx(hx(a.langit[0]), hx(b.langit[0]), t), bot: mx(hx(a.langit[1]), hx(b.langit[1]), t), gr: mx(hx(a.tanah), hx(b.tanah), t) }; } };
  const R = o.lukis(w);
  function update(dt) {
    w.tt += dt; let v = 0;
    if (!st.dlg) v = st.mode === 'auto' ? 1 : st.hold;
    if (v) { st.px = Math.max(30, Math.min(END, st.px + v * LAJU * dt)); st.dir = v; st.ph += dt * 9; st.ft += dt; if (st.ft > 0.16) { st.ft = 0; st.fr ^= 1; } } else st.fr = 0;
    BAB.forEach((b, i) => { if (!st.dlg && !st.seen[i] && st.px >= b.x - 30) { st.px = b.x - 30; st.fr = 0; bukaDialog(i); } });
    st.tx = st.joined ? st.px - st.dir * o.jarak : BAB[GI].x + o.jarak; st.ax += (st.tx - st.ax) * Math.min(1, dt * 4);
    w.HS.forEach((h) => { if (!h.got && Math.abs(h.x - st.px) < 28) { h.got = true; st.got++; hud(); } });
    const dekat = BAB.reduce((m, b) => (Math.abs(b.x - st.px) < Math.abs(m.x - st.px) ? b : m)), wx = Math.abs(dekat.x - st.px) < 430 ? dekat.cuaca : '';
    st.rain += ((wx === 'hujan' ? 1 : 0) - st.rain) * Math.min(1, dt * 2); st.pet += ((wx === 'kelopak' ? 1 : 0) - st.pet) * Math.min(1, dt * 2);
    w.fx.forEach((p) => { p.y += p.v * dt; if (p.y > w.H) { p.y = -12; p.x = Math.random() * w.W; } });
  }
  function loop(t) { if (!st.run) return; const dt = Math.min(0.05, Math.max(0, (t - st.last) / 1000)); st.last = t; update(dt); R.gambar(); requestAnimationFrame(loop); }
  function ukur() { const r = $('view').getBoundingClientRect(), [W, H] = o.ukuran(r.width, Math.max(1, r.height)); Object.assign(w, { W, H, GY: H - 118 }); cvs.width = W; cvs.height = H; w.fx.forEach((p) => { if (p.x > W) p.x = Math.random() * W; }); }
  function hud() { $('hc').textContent = `♥ ${st.got}/${w.HS.length}`; $('lv').textContent = `${K.bab} ${Math.min(N, st.seen.filter(Boolean).length + 1)}/${N}`; $('pf').style.width = Math.min(100, (st.px / END) * 100) + '%'; }
  function ulang() {
    Object.assign(st, { px: 60, dir: 1, mode: 'auto', hold: 0, ph: 0, fr: 0, ft: 0, dlg: false, seen: [], joined: GI < 0, got: 0, rain: 0, pet: 0 });
    st.ax = GI < 0 ? 30 : BAB[GI].x + o.jarak; w.HS = [];
    for (let x = 200; x < END - 140; x += 130) if (!BAB.some((b) => Math.abs(b.x - x) < 110)) w.HS.push({ x, y: w.GY - 96 - (((x / 130) | 0) % 2) * 22, got: false });
    w.fx = Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * w.W, y: Math.random() * w.H, v: i % 2 ? 260 : 150 + Math.random() * 60, s: i }));
    $('pb').querySelectorAll('i').forEach((i) => i.remove()); BAB.forEach((b) => { const i = el('i'); i.style.left = (b.x / END) * 100 + '%'; $('pb').append(i); });
    $('ba').setAttribute('aria-pressed', 'true'); bicara(false); clearInterval(ty); ty = null; hud();
  }

  /* ---------- dialog ---------- */
  let ci = 0, li = 0, ty = null, penuh = '';
  const bicara = (on) => { $('dlg').hidden = !on; o.bicara?.(on); };
  const label = () => ($('dl-b').textContent = (li < BAB[ci].dialog.length - 1 ? K.lanjut : BAB[ci].akhir ? K.buka : K.jalan) + ' ▶');
  function kepala() { const b = BAB[ci]; if ($('dl-y').isConnected) { $('dl-y').textContent = b.tahun; $('dl-y').hidden = !b.tahun; $('dl-j').textContent = b.judul; } else $('dl-j').textContent = [b.tahun, b.judul].filter(Boolean).join(' · '); $('dl-n').textContent = `${li + 1}/${b.dialog.length}`; }
  const selesai = () => { clearInterval(ty); ty = null; $('dl-t').textContent = penuh; label(); };
  function baris() { penuh = BAB[ci].dialog[li]; let i = 0; kepala(); $('dl-t').textContent = ''; $('dl-b').textContent = o.cepat ? '▶▶ ' + K.percepat : '▶'; clearInterval(ty); if (S.reduksi) return selesai(); ty = setInterval(() => { $('dl-t').textContent = penuh.slice(0, ++i); if (i >= penuh.length) selesai(); }, 24); }
  function bukaDialog(i) { st.dlg = true; ci = i; li = 0; bicara(true); baris(); }
  function maju() {
    if (!st.dlg) return; if (ty) return selesai();
    if (li < BAB[ci].dialog.length - 1) { li++; return baris(); }
    bicara(false); st.dlg = false; st.seen[ci] = true; if (BAB[ci].gabung) st.joined = true; hud(); if (BAB[ci].akhir) keUndangan();
  }
  $('dlg').onclick = maju; if (!$('dlg').contains($('dl-b'))) $('dl-b').onclick = maju;

  /* ---------- kontrol ---------- */
  const manual = (d) => { st.mode = 'manual'; st.hold = d; $('ba').setAttribute('aria-pressed', 'false'); };
  for (const [id, d] of [['bl', -1], ['br', 1]]) { $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); manual(d); }); for (const j of ['pointerup', 'pointerleave', 'pointercancel']) $(id).addEventListener(j, () => { if (st.hold === d) st.hold = 0; }); }
  $('ba').onclick = () => { st.mode = 'auto'; st.hold = 0; $('ba').setAttribute('aria-pressed', 'true'); };
  const main = () => $('s-play').classList.contains('on'), PANAH = { ArrowRight: 1, ArrowLeft: -1 };
  addEventListener('keydown', (e) => { if (!main() || e.target.closest?.('button') && !PANAH[e.code]) return; if ((e.code === 'Space' || e.code === 'Enter') && st.dlg) { e.preventDefault(); maju(); } if (PANAH[e.code]) { e.preventDefault(); manual(PANAH[e.code]); } });
  addEventListener('keyup', (e) => { if (PANAH[e.code]) st.hold = 0; });
  addEventListener('resize', () => { if (st.run) ukur(); });

  /* ---------- alur ---------- */
  const tampil = (id) => { document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('on', s.id === id)); $('app').classList.toggle('wide', id === 's-final'); scrollTo(0, 0); };
  function konfeti() { if (S.reduksi) return; for (let i = 0; i < 26; i++) { const f = el('span', { className: 'fx', textContent: ['💗', '✨', '🌸', '💍', '🎉'][i % 5] }); f.style.left = Math.random() * 100 + '%'; f.style.animationDuration = 3 + Math.random() * 3 + 's'; f.style.animationDelay = Math.random() * 1.5 + 's'; document.body.append(f); setTimeout(() => f.remove(), 7000); } }
  function skor() { o.skor(st.got, w.HS.length, K); }
  function keUndangan(diam) { st.run = false; bicara(false); clearInterval(ty); ty = null; skor(); tampil('s-final'); if (diam !== true) konfeti(); S.amati?.(); muat(); }
  function main_() { tampil('s-play'); ukur(); ulang(); st.run = true; st.last = performance.now(); requestAnimationFrame(loop); }
  document.querySelectorAll('[data-replay]').forEach((b) => (b.onclick = main_));
  let langsung = false;
  document.querySelectorAll('[data-final]').forEach((b) => (b.onclick = () => { if (main()) return keUndangan(); langsung = true; $('openBtn').click(); }));
  const muat = () => { S.muatNama('#nm-wanita,#nm-pria', () => 0, 12); S.muatNama('#cover h1 b,#s-final h1,#s-final .big,#s-final .cover h2 b', () => 0, 13); };

  let siap = false;
  return {
    galeriBiasa: true, buka: { hujan: null, usai: 0, auto: 0 }, muat,
    mulai(c) { c.classList.add('buka'); langsung ? keUndangan() : main_(); },
    ke(id) { if (!$('s-final').classList.contains('on')) keUndangan(true); const n = $(id); if (id === 'home') scrollTo(0, 0); else if (n.isConnected) n.scrollIntoView(); },
    terjemah(bhs, t) {
      T = t; K = KATA[bhs]; isiBab();
      if (!siap) { siap = true; o.susun(w); }
      document.querySelectorAll('[data-g]').forEach((x) => (x.textContent = K[x.dataset.g]));
      o.terjemah(bhs, T, K); R.judul(); skor(); hud();
      if (st.dlg) { li = Math.min(li, BAB[ci].dialog.length - 1); baris(); }
    },
  };
};
