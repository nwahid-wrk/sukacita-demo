/* Mesin undangan SUKACITA: satu kode untuk semua tema. Isi berasal dari dashboard (#isi). */
(() => {
const D = JSON.parse(document.getElementById('isi').textContent);
// Bagian yang tidak ada di sebuah tema diganti elemen kosong, jadi satu kode ini dipakai semua tema.
const tiada = {}, $ = (id) => document.getElementById(id) || (tiada[id] ||= document.createElement('div'));
const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((x) => x != null && x !== false)); return n; };
const reduksi = matchMedia('(prefers-reduced-motion: reduce)').matches;
const simpan = { get(k) { try { return JSON.parse(localStorage.getItem('sukacita-' + D.slug + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sukacita-' + D.slug + k, JSON.stringify(v)); } catch {} } };
const dariUrl = new URLSearchParams(location.search);
// bahasa awal = bahasa tamu dari daftar tamu; pilihan tamu sendiri diingat per link
const kBahasa = '-bahasa' + (D.kode ? '-' + D.kode : '');
const mauBahasa = (D.pratinjau && dariUrl.get('bahasa')) || simpan.get(kBahasa); // ?bahasa=en hanya untuk contoh dan preview
let bhs = D.bahasa.includes(mauBahasa) ? mauBahasa : D.bahasa[0];
let T = D.t[bhs];
// gaya khusus sebuah tema (misalnya /gaya-tirai.js)
const bagi = { D, $, el, reduksi, muatNama, kartuTiket, kelopakPelan }, GY = window.GAYA ? window.GAYA(bagi) : null;
/* kartu acara gaya tiket (Floral, Adat): judul, tanggal kecil, lalu daftar waktu dan tempat. Hasilnya dipakai lagi saat bahasa diganti. */
function kartuTiket() {
  document.querySelectorAll('.bank').forEach((b) => { b.classList.add('card'); b.querySelectorAll('.btn').forEach((n) => n.classList.add('sec')); });
  const K = [...document.querySelectorAll('#events .acara')].map((k, i) => {
    const a = D.acara[i], [h3, tgl, jam, tpt, ...lain] = [...k.children], bulan = el('small'), W = el('dt'), P = el('dt'), maps = k.querySelector('a'), alamat = lain.find((n) => n.tagName === 'P');
    k.className = 'pass acara';
    k.replaceChildren(el('header', {}, [h3, el('div', { className: 'cal' }, [bulan, el('b', { textContent: +a.tanggal.slice(8) })])]), el('dl', {}, [el('div', {}, [W, el('dd', {}, [jam, tgl])]), a.tempat && el('div', {}, [P, el('dd', {}, [tpt, alamat])])]), ...(maps ? [maps] : []));
    return [bulan, new Date(a.tanggal + 'T00:00:00Z'), W, P];
  });
  return (b, t) => { for (const [n, d, W, P] of K) { n.textContent = d.toLocaleDateString(b === 'en' ? 'en-GB' : 'id-ID', { month: 'short', timeZone: 'UTC' }).toUpperCase(); W.textContent = t.waktu; P.textContent = t.tempat; } };
}
function kelopakPelan() { for (let i = 0; i < 12; i++) { const p = el('i', { className: 'petal' }); p.style.cssText = `left:${(i * 83) % 100}%;animation-duration:${9 + (i % 5) * 2}s;animation-delay:${-i * 1.7}s`; document.body.append(p); } }
/* nama panjang dikecilkan supaya tidak terpotong di tengah kata; "sisa" = ruang yang dikosongkan di kiri dan kanan */
function muatNama(pilihan, sisa = () => 0, terkecil = 26) {
  for (const h of document.querySelectorAll(pilihan)) {
    h.style.fontSize = ''; const cs = getComputedStyle(h.parentElement), lebar = h.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - sisa(h); if (!(lebar > 0)) continue;
    const gaya = getComputedStyle(h), uk = parseFloat(gaya.fontSize), c = el('span'); c.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;max-width:none'; Object.assign(c.style, { fontFamily: gaya.fontFamily, fontWeight: gaya.fontWeight, letterSpacing: gaya.letterSpacing, fontSize: uk + 'px' }); document.body.append(c);
    const besar = Math.max(...(h.querySelector('[data-k]') ? [...h.querySelectorAll('[data-k]')] : [h]).flatMap((n) => n.textContent.split(/\s+/)).map((k) => { c.textContent = k; return c.offsetWidth; })); c.remove();
    if (besar > lebar - 12) h.style.fontSize = Math.max(terkecil, (uk * (lebar - 12)) / besar).toFixed(1) + 'px';
  }
}

/* ---------- kunci gambar: klik kanan, tahan lama, seret, salin ---------- */
const isian = (e) => e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
for (const j of ['contextmenu', 'dragstart']) addEventListener(j, (e) => { if (!isian(e)) e.preventDefault(); }, true);
addEventListener('copy', (e) => {
  const s = getSelection(); if (!s.rangeCount || isian(e)) return;
  const d = document.createElement('div'); for (let i = 0; i < s.rangeCount; i++) d.append(s.getRangeAt(i).cloneContents());
  if (d.querySelector('img,svg,canvas,picture')) { e.clipboardData.setData('text/plain', s.toString()); e.preventDefault(); }
}, true);

/* ---------- foto ---------- */
function pasang(n, f) {
  if (!n) return; n.replaceChildren(); if (!f) return;
  if (f.x === undefined) { n.style.backgroundImage = `url("${f.src}")`; if (f.pos) n.style.backgroundPosition = f.pos; if (f.uk) n.style.backgroundSize = f.uk; return; }
  const i = el('i', { className: 'isi-foto' });
  Object.assign(i.style, { backgroundImage: `url("${f.src}")`, backgroundPosition: `${f.x}% ${f.y}%`, transform: f.z > 1 ? `scale(${f.z})` : '', transformOrigin: `${f.x}% ${f.y}%` });
  n.append(i);
}
pasang($('foto-sampul'), D.sampul.amplop); pasang($('foto-utama'), D.sampul.utama); pasang($('foto-akhir'), D.sampul.akhir);
for (const s of ['wanita', 'pria']) {
  const p = D[s], h = $('nm-' + s), ig = $('ig-' + s);
  pasang($('foto-' + s), p.foto);
  h.textContent = p.nama; if (p.gelar) h.append(el('span', { className: 'gelar', textContent: p.gelar }));
  if (p.ig) { ig.textContent = '@' + p.ig; ig.href = 'https://instagram.com/' + p.ig; } else ig.hidden = true;
  $('in-' + s[0]).textContent = (p.panggilan || '').trim()[0] || '';
  document.querySelectorAll(`[data-k="${s}.panggilan"]`).forEach((n) => (n.textContent = p.panggilan || '…'));
}

/* ---------- strip renda di antara bagian ---------- */
const renda = (id, pos) => $(id).prepend(el('div', { className: 'renda-strip renda-' + pos, ariaHidden: 'true' }));
if (!GY) { for (const id of ['gad-ayat', 'b-cerita', 'rsvp']) { renda(id, 'atas'); renda(id, 'bawah'); } renda('akhir', 'akhir'); }

/* ---------- acara ---------- */
const kAcara = D.acara.map((a, i) => {
  let h = null; if (D.hiasan) { const [gaya, gbr] = D.hiasan[i % 2]; h = el('div', { className: 'as' }); h.style.cssText = gaya; h.setAttribute('aria-hidden', 'true'); h.append(el('span', {}, [el('img', { src: gbr, alt: '' })])); }
  const b = { h3: el('h3'), tgl: el('p'), jam: el('p', { className: 'jam' }), maps: el('a', { className: 'btn', target: '_blank', rel: 'noopener', href: a.maps }) };
  const k = el('article', { className: 'kartu acara m' }, [h, b.h3, b.tgl, b.jam, el('p', { className: 'tpt', textContent: a.tempat }), a.alamat && el('p', { textContent: a.alamat }), a.tempat && b.maps]);
  k.style.setProperty('--d', (i % 3) * 0.15 + 's'); $('events').append(k); return b;
});
const utama = D.acara[0];
if (utama) {
  const g = (iso) => iso.replace(/[-:]|\.\d{3}/g, '');
  $('gcal').dataset.url = `https://calendar.google.com/calendar/render?action=TEMPLATE&dates=${g(utama.mulai)}/${g(D.acara.at(-1).selesai)}&location=` + encodeURIComponent([utama.tempat, utama.alamat].filter(Boolean).join(', '));
  const tick = () => { const s = Math.max(0, Math.floor((new Date(utama.mulai) - Date.now()) / 1000)); $('cd-d').textContent = Math.floor(s / 86400); $('cd-h').textContent = Math.floor(s / 3600) % 24; $('cd-m').textContent = Math.floor(s / 60) % 60; $('cd-s').textContent = s % 60; };
  tick(); setInterval(tick, 1000);
} else { document.querySelector('.count').hidden = true; $('gcal').hidden = true; }
if (D.dress) { D.dress.warna.forEach((c) => { const i = el('i'); i.style.background = c; $('dress').append(i); }); } else $('b-dress').hidden = true;

/* ---------- cerita ---------- */
const kCerita = D.cerita.map((c, i) => {
  const w = T.ceritaIsi[i].waktu, b = { waktu: [], h3: el('h3'), p: el('p') }, jam = () => { const n = el('time'); b.waktu.push(n); return n; };
  const li = el('li');
  if (c.foto) { const f = el('div'), p = el('div', { className: 'pol' }, [f, jam()]); p.style.setProperty('--r', (i % 2 ? 3.5 : -3.5) + 'deg'); pasang(f, c.foto); li.append(el('div', { className: 'm' }, [p])); }
  const isi = el('div', { className: 'isi-c m' }, [w && jam(), b.h3, b.p]);
  isi.style.setProperty('--d', '.15s'); li.append(isi); $('story').append(li); return b;
});
if (!D.cerita.length) $('b-cerita').hidden = true;

/* ---------- galeri: berputar tanpa ujung ---------- */
const G = $('gal'), N = D.galeri.length, besar = $('besar');
const salinan = N > 1 && !GY?.galeriBiasa ? [0, 1, 2] : [1]; // galeriBiasa: foto berjajar tanpa diulang
salinan.forEach((set) => D.galeri.forEach((f, i) => {
  const b = el('button', { type: 'button', ariaLabel: `Foto ${i + 1}` }, [el('span')]);
  pasang(b.firstChild, f);
  if (set !== 1) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.onclick = () => { const n = besar.firstElementChild; n.src = f.src; n.alt = `Foto ${i + 1}`; besar.showModal(); };
  G.append(b);
}));
besar.onclick = () => besar.close();
if (!N) $('galeri').hidden = true;
if (N < 2 && document.querySelector('.arrows')) document.querySelector('.arrows').hidden = true;
const posG = (i) => (G.children[i] ? G.children[i].offsetLeft - G.offsetLeft : 0);
const tengahG = () => (G.clientWidth - (G.children[0]?.offsetWidth || 0)) / 2;
let gx = 0;
function fokus() { gx = 0; const c = G.scrollLeft + G.clientWidth / 2; [...G.children].forEach((b, i) => { const s = Math.max(-1, Math.min(1, (posG(i) + b.offsetWidth / 2 - c) / b.offsetWidth)); b.style.setProperty('--s', s.toFixed(3)); b.style.setProperty('--j', Math.abs(s).toFixed(3)); }); }
function loopG() { if (N < 2) return; const L = posG(N) - posG(0); if (!L) return; const k = L / N, lo = posG(N) - tengahG(), hi = posG(2 * N - 1) - tengahG(); if (G.scrollLeft < lo - k / 2) G.scrollLeft += L; else if (G.scrollLeft > hi + k / 2) G.scrollLeft -= L; }
G.addEventListener('scroll', () => (gx ||= requestAnimationFrame(() => { loopG(); fokus(); })), { passive: true });
addEventListener('resize', fokus);
function awalGaleri() { if (!N) return; const a = N > 1 ? N + (innerWidth >= 760 ? Math.floor((N - 1) / 2) : 0) : 0; G.style.scrollSnapType = 'none'; G.scrollLeft = posG(a) - tengahG(); G.style.scrollSnapType = ''; fokus(); }
awalGaleri();
const geser = (d) => G.scrollBy({ left: d * ((G.firstElementChild?.offsetWidth || 0) + 6), behavior: reduksi ? 'auto' : 'smooth' });
$('prev').onclick = () => geser(-1); $('next').onclick = () => geser(1);

/* ---------- video YouTube, dimuat setelah diketuk ---------- */
if (D.video) {
  $('b-video').hidden = false;
  const b = el('button', { type: 'button' }); b.style.backgroundImage = `url("https://i.ytimg.com/vi/${D.video}/hqdefault.jpg")`;
  b.onclick = () => { setMusic(false); $('vid').replaceChildren(el('iframe', { src: `https://www.youtube-nocookie.com/embed/${D.video}?autoplay=1&rel=0&playsinline=1`, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowFullscreen: true, title: T.video, referrerPolicy: 'strict-origin-when-cross-origin' })); };
  $('vid').append(b);
  if (!N) $('b-video').style.marginTop = '0';
} else if (!N) $('b-galeri').hidden = true;

/* ---------- amplop digital ---------- */
const kartuBank = [];
const salin = (kunci, teks) => { const b = el('button', { className: 'btn', type: 'button' }); b.dataset.t = kunci; b.onclick = async () => { try { await navigator.clipboard.writeText(teks); b.textContent = T.tersalin; } catch { b.textContent = T.tekanLama; } setTimeout(() => (b.textContent = T[kunci]), 2200); }; return b; };
const tt = (tag, kunci, cls) => { const n = el(tag, { className: cls || '' }); n.dataset.t = kunci; return n; };
const bank = (isi) => $('banks').append(el('article', { className: 'kartu bank' }, isi));
D.rekening.forEach((r) => {
  const an = el('p'); an.dataset.an = r.nama; kartuBank.push(an);
  bank([r.qris && el('small', { textContent: 'QRIS' }), r.qris && el('img', { className: 'qris', src: r.qris, alt: 'QRIS ' + r.nama }), r.bank && el('small', { textContent: r.bank }), r.nomor && el('b', { textContent: r.nomor }), r.nama && an, r.nomor && salin('salinNomor', r.nomor),
    r.qris && Object.assign(tt('a', 'unduhQris', 'btn'), { href: r.qris, download: 'QRIS-' + r.nama.replace(/\W+/g, '-') + '.webp' })]);
});
if (D.kado) { const k = D.kado; bank([tt('small', 'kirimKado'), k.nama && el('b', { textContent: k.nama }), el('p', { textContent: k.alamat + (k.telp ? ' · ' + k.telp : '') }), salin('salinAlamat', [k.nama, k.alamat, k.telp].filter(Boolean).join('\n'))]); }
if (!D.rekening.length && !D.kado) { $('hadiah').hidden = true; }
$('kado').onclick = () => {
  const a = $('kado'); if (a.getAttribute('aria-expanded') === 'true') return;
  a.setAttribute('aria-expanded', 'true'); $('petunjuk').hidden = true;
  setTimeout(() => { $('banks').hidden = false; if (!reduksi) [...$('banks').children].forEach((k, i) => k.animate([{ opacity: 0, transform: `translateY(-90px) scale(.5) rotate(${i % 2 ? 8 : -8}deg)` }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: i * 130, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })); }, reduksi ? 0 : 420);
};

/* ---------- ayat, turut mengundang ---------- */
if (D.basmalah) { $('basmalah').textContent = D.basmalah; $('basmalah').hidden = false; }
if (D.arab) { $('ayat-ar').textContent = D.arab.ayat; $('ayat-ar').hidden = false; }
const kTurut = el('ul');
if (D.turut) { $('turut').hidden = false; $('turut').append(tt('p', 'turut'), kTurut); }

/* ---------- QR check-in ---------- */
if (D.qr) {
  const kotak = el('div', { className: 'qr-kotak' });
  const q = window.qrcode(0, 'M'); q.addData(D.qr); q.make(); kotak.innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  (document.querySelector('#rsvp .wrap') || $('rsvp')).append(el('div', { id: 'b-qr', className: 'm' }, [tt('h2', 'qrJudul'), tt('p', 'qrSub', 'sub'), kotak]));
}

/* ---------- RSVP ---------- */
let U = D.ucapan || { stat: [0, 0, 0, 0], daftar: [] };
function gambarRsvp() {
  const L = [T.respons, T.hadir, T.totalTamu, T.tidakHadir];
  $('stats').replaceChildren(...U.stat.map((v, i) => el('div', {}, [el('b', { textContent: v }), el('span', { textContent: L[i] })])));
  document.querySelector('.rs')?.classList.toggle('ada', U.daftar.length > 0);
  const st = { hadir: T.hadir, tidak: T.tidak, ragu: T.ragu };
  $('wishes').replaceChildren(...(U.daftar.length ? U.daftar.map((u) => el('div', {}, [el('b', { textContent: u.nama }), el('small', { textContent: st[u.hadir] }), el('p', { textContent: u.ucapan })])) : [el('p', { className: 'kosong', textContent: T.kosong })]));
}
$('jumlah').replaceChildren(...Array.from({ length: D.maks }, (_, i) => el('option', { textContent: i + 1 })));
const nm = $('nama'); nm.value = D.tamu || simpan.get('-nama') || '';
const pilih = () => document.querySelector('[name=hadir]:checked')?.value || 'hadir';
const sinkron = () => ($('jumlah').disabled = pilih() === 'tidak');
$('form').addEventListener('change', sinkron);
if (D.jawaban) { const r = document.querySelector(`[name=hadir][value=${D.jawaban.hadir}]`); if (r) r.checked = true; if (D.jawaban.jumlah) $('jumlah').value = D.jawaban.jumlah; }
sinkron();
$('form').onsubmit = async (e) => {
  e.preventDefault();
  const st = $('status'), nama = nm.value.trim().replace(/\s+/g, ' '), tb = document.querySelector('#form [type=submit]');
  if (nama.length < 2) { st.textContent = T.isiNama; nm.focus(); return; }
  if (D.pratinjau) { st.textContent = T.pratinjau; return; }
  tb.disabled = true; st.textContent = T.mengirim;
  try {
    const r = await fetch('/api/rsvp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: D.slug, kode: D.kode, izin: D.izin, nama, hadir: pilih(), jumlah: +$('jumlah').value, ucapan: $('ucapan').value.trim(), situs: document.querySelector('.jebakan').value }) });
    const j = await r.json(); if (!r.ok) throw j;
    U = j; simpan.set('-nama', nama); $('ucapan').value = ''; gambarRsvp(); st.textContent = T.terima;
  } catch (x) { st.textContent = (bhs === 'id' && x && x.pesan) || T.gagal; }
  tb.disabled = false;
};

/* ---------- bahasa ---------- */
const amb = (() => { if (D.bahasa.length < 2) return null; const b = el('button', { type: 'button', className: 'ganti-bahasa' }, [el('span', { textContent: 'ID', lang: 'id' }), el('span', { textContent: 'EN', lang: 'en' })]); $('cover').append(b); $('bahasa').hidden = false; b.onclick = $('bahasa').onclick = () => { bhs = bhs === 'id' ? 'en' : 'id'; simpan.set(kBahasa, bhs); terjemah(); }; return b; })();
function terjemah() {
  T = D.t[bhs]; document.documentElement.lang = bhs;
  document.querySelectorAll('[data-t]').forEach((n) => (n.textContent = T[n.dataset.t] ?? ''));
  document.querySelectorAll('[data-tp]').forEach((n) => (n.placeholder = T[n.dataset.tp]));
  kAcara.forEach((b, i) => { b.h3.textContent = T.acara[i].nama; b.tgl.textContent = T.acara[i].tgl; b.jam.textContent = T.acara[i].jam; b.maps.textContent = T.maps; });
  kCerita.forEach((b, i) => { const c = T.ceritaIsi[i]; b.waktu.forEach((n) => (n.textContent = c.waktu)); b.h3.textContent = c.judul; b.p.textContent = c.isi; });
  if (D.dress) $('teks-dress').textContent = T.dressTeks;
  kTurut.replaceChildren(...T.turutNama.map((n) => el('li', { textContent: n })));
  if (utama) $('gcal').href = $('gcal').dataset.url + '&text=' + encodeURIComponent(`${bhs === 'en' ? 'The Wedding of' : 'Pernikahan'} ${D.wanita.panggilan} & ${D.pria.panggilan}`);
  kartuBank.forEach((n) => (n.textContent = `${T.atasNama} ${n.dataset.an}`));
  $('tgl').textContent = T.tgl; $('guest').textContent = D.tamu || (dariUrl.get('to') || '').replace(/\+/g, ' ').trim().slice(0, 60) || T.tamu;
  document.querySelector('cite').hidden = !T.sumber;
  if (amb) { [...amb.children].forEach((n) => n.classList.toggle('aktif', n.lang === bhs)); amb.setAttribute('aria-label', T.bahasa); $('bahasa').textContent = bhs === 'id' ? 'EN' : 'ID'; $('bahasa').setAttribute('aria-label', T.bahasa); }
  GY?.terjemah?.(bhs, T); gambarRsvp(); muat();
}

/* ---------- nama selalu muat satu baris ---------- */
function muat() {
  if (GY) return GY.muat?.();
  document.querySelectorAll('.c-atas h1,#home h2,#akhir h2').forEach((h) => {
    h.style.whiteSpace = ''; h.style.fontSize = '';
    if (h.closest('#home') && innerWidth >= 1000 && innerHeight >= 600) return;
    const p = h.parentElement, cs = getComputedStyle(p);
    const lebar = Math.min(p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), document.documentElement.clientWidth - 44);
    if (!(lebar > 0) || h.closest('.selesai')) return;
    h.style.whiteSpace = 'nowrap';
    const r = document.createRange(); r.selectNodeContents(h);
    const isi = r.getBoundingClientRect().width, uk = parseFloat(getComputedStyle(h).fontSize);
    if (isi > lebar - 8) { const b = (uk * (lebar - 8)) / isi; if (b >= 36) h.style.fontSize = b.toFixed(1) + 'px'; else { h.style.whiteSpace = ''; h.style.fontSize = '42px'; } }
  });
}
let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(muat, 120); });
terjemah(); document.fonts?.load('40px Pinyon').then(muat, muat); document.fonts?.ready.then(muat);

/* ---------- musik ---------- */
let audio, main_ = false, lanjut = false;
function setMusic(on) {
  if (!D.musik) return; main_ = on; $('music').setAttribute('aria-pressed', on);
  audio ||= Object.assign(new Audio(D.musik), { loop: true });
  if (on) audio.play().catch((e) => { if (e.name !== 'AbortError') setMusic(false); }); else audio.pause();
}
$('music').hidden = !D.musik; $('music').onclick = () => setMusic(!main_);
document.addEventListener('visibilitychange', () => { if (document.hidden) { lanjut = main_; if (main_) setMusic(false); } else if (lanjut) { lanjut = false; setMusic(true); } });

/* ---------- gulir otomatis ---------- */
const main = document.querySelector('main'), apung = document.querySelector('.apung');
let sentuh = false, auto = false, posisi = 0, lalu = 0;
function setAuto(on) { auto = on; $('gulir').setAttribute('aria-pressed', on); if (on) { posisi = scrollY; lalu = 0; requestAnimationFrame(jalan); } }
function jalan(t) { if (!auto) return; if (lalu && Math.abs(scrollY - posisi) > 6) return setAuto(false); if (lalu) { posisi += Math.min(50, t - lalu) * (innerHeight / 15000); scrollTo(0, posisi); } lalu = t; if (innerHeight + posisi >= document.documentElement.scrollHeight - 1) return setAuto(false); requestAnimationFrame(jalan); }
$('gulir').onclick = () => setAuto(!auto);
for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, (v) => { if (main.inert) return; sentuh = true; if (auto && !v.target.closest?.('#gulir')) setAuto(false); }, { passive: true });

/* ---------- kelopak jatuh ---------- */
const kv = $('kelopak'), g = kv.getContext('2d'), kel = [], warnaKel = Array.isArray(D.kelopak) ? D.kelopak : null, kp = new Image(); if (!warnaKel) kp.src = D.kelopak; let kjalan = false;
function ukur() { const d = Math.min(devicePixelRatio || 1, 2); kv.width = innerWidth * d; kv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
ukur(); addEventListener('resize', ukur);
const baru = (x, y, vx, vy, tetap) => ({ x, y, vx, vy, r: tetap ? 16 + Math.random() * 16 : 18 + Math.random() * 24, a: Math.random() * 6.3, b: Math.random() * 6.3, va: (Math.random() - 0.5) * 0.03, vb: 0.012 + Math.random() * 0.025, tetap, c: warnaKel && warnaKel[Math.random() * warnaKel.length | 0] });
function lukis(k) { const r = k.r * 0.42; g.globalAlpha = 0.92; g.fillStyle = k.c; g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.25, r * 0.3, -r, -r, -r * 0.15, -r * 0.8); g.quadraticCurveTo(0, -r * 0.62, r * 0.15, -r * 0.8); g.bezierCurveTo(r, -r, r * 1.25, r * 0.3, 0, r); g.fill(); g.globalAlpha = 0.22; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * 0.25, -r * 0.2, r * 0.35, r * 0.6, 0.4, 0, 7); g.fill(); }
function hujan() {
  if (reduksi) return; const kecil = innerWidth < 700;
  for (let i = 0; i < (kecil ? 22 : 40); i++) { const s = -Math.PI * Math.random(), v = 4 + Math.random() * 10; kel.push(baru(innerWidth / 2, innerHeight * 0.55, Math.cos(s) * v, Math.sin(s) * v - 2, false)); }
  for (let i = 0; i < (kecil ? 6 : 11); i++) kel.push(baru(Math.random() * innerWidth, -Math.random() * innerHeight, 0, 1, true));
  if (!kjalan) { kjalan = true; requestAnimationFrame(gambar); }
}
function gambar() {
  g.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = kel.length; i--; ) { const k = kel[i]; k.vx *= 0.972; k.vy = k.vy * 0.965 + 0.04; k.a += k.va; k.b += k.vb; k.x += k.vx + Math.sin(k.b) * 0.8; k.y += k.vy;
    if (k.y > innerHeight + 30) { if (k.tetap) { k.y = -30; k.x = Math.random() * innerWidth; } else { kel.splice(i, 1); continue; } }
    if (!warnaKel && (!kp.complete || !kp.naturalWidth)) continue;
    g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(k.b))); if (warnaKel) lukis(k); else g.drawImage(kp, -k.r / 2, -k.r * 0.35, k.r, k.r * 0.7); g.restore(); }
  if (kel.length) requestAnimationFrame(gambar); else kjalan = false;
}

/* ---------- muncul saat digulir + paralaks ---------- */
document.body.classList.add('siap');
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampak'); io.unobserve(e.target); } }), { threshold: 0.06 });
const par = reduksi ? [] : [...document.querySelectorAll('.as[data-p]')].filter((n) => +n.dataset.p); let px = 0;
function paralaks() { px = 0; const h = innerHeight; for (const n of par) { const r = n.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > h + 200) continue; n.style.setProperty('--py', ((r.top + n.offsetTop + n.offsetHeight / 2 - h / 2) * n.dataset.p).toFixed(1)); } }
addEventListener('scroll', () => (px ||= requestAnimationFrame(paralaks)), { passive: true }); paralaks();

/* ---------- buka undangan ---------- */
const gulirBadan = (v) => (document.documentElement.style.overflow = document.body.style.overflow = v);
main.inert = apung.inert = true; gulirBadan('hidden'); history.scrollRestoration = 'manual';
const MUNCUL = '.m,.as,.mekar,[data-io]', amati = () => document.querySelectorAll(MUNCUL).forEach((n) => { if (!n.classList.contains('tampak')) io.observe(n); });
Object.assign(bagi, { setAuto, amati }); window.KADO?.(bagi);
function terbuka() { $('cover').classList.add('selesai'); main.inert = apung.inert = false; gulirBadan(''); amati(); awalGaleri(); }
$('openBtn').onclick = $('openBtn2').onclick = () => {
  const c = $('cover'); if (c.classList.contains('buka') || c.classList.contains('pecah')) return;
  const W = reduksi ? 0 : 1, jeda = GY?.buka || { hujan: 1500, usai: 5200, auto: 10500 };
  if (GY) GY.mulai(c, W); else c.classList.add('buka');
  setMusic(true);
  if (D.kode && !D.pratinjau) fetch('/api/buka', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: D.slug, kode: D.kode }) }).catch(() => {});
  if (jeda.hujan != null) setTimeout(hujan, jeda.hujan * W);
  setTimeout(() => { scrollTo(0, 0); terbuka(); }, jeda.usai * W);
  if (!reduksi && jeda.auto) setTimeout(() => { if (!sentuh && scrollY < 5) setAuto(true); }, jeda.auto);
};
/* pratinjau dashboard: langsung ke bagian yang sedang diisi */
const bagian = dariUrl.get('bagian');
if (D.pratinjau && bagian) { $('cover').style.transition = 'none'; $('cover').classList.add('buka'); terbuka(); document.querySelectorAll(MUNCUL).forEach((n) => n.classList.add('tampak')); const ke = () => { const n = $(bagian); if (GY?.ke) return GY.ke(bagian); if (n && !n.hidden) scrollTo(0, n.getBoundingClientRect().top + scrollY); }; ke(); addEventListener('load', ke); }
})();
/* Live Demo: kembali ke halaman asal pengunjung (landing page atau detail template) */
(() => { const k = document.querySelector('.kembali'); if (!k || !document.referrer) return; const r = new URL(document.referrer), a = new URL(k.href), dasar = a.pathname.replace(/template\/[^/]+\/?$/, ''); if (r.origin === a.origin && r.pathname.startsWith(dasar) && r.pathname !== location.pathname) k.href = r.href; })();
