/* ============ GANTI DATA UNDANGAN DI SINI ============ */
const DATA = JSON.parse(document.getElementById("data-undangan").textContent);
/* ===================================================== */

/* ===== Fitur tambahan (sama di semua template) =====
   RSVP & ucapan tersimpan di server (bila undangan dari dashboard online), QR kehadiran,
   amplop (rekening, e-wallet, QRIS), kado, live streaming, video, turut mengundang.
   Bila DATA.server kosong (file dibuka langsung), RSVP memakai WhatsApp dan ucapan
   hanya tersimpan di perangkat tamu. */
const PLUS = (() => {
  const S = DATA.server && DATA.server.url ? DATA.server : null;
  const R = Object.assign({ simpan:true, ucapan:true, maks:2 }, DATA.rsvp || {});
  const online = !!(S && R.simpan !== false);
  const KEY = "su-" + (S ? S.id : "lokal" + location.pathname.replace(/\W+/g, "-"));
  const ls = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch {} }
  };
  const tamu = (new URLSearchParams(location.search).get("to") || "").trim().slice(0, 60);
  const q = id => document.getElementById(id);
  const mk = (t, p = {}, k = []) => { const n = Object.assign(document.createElement(t), p); n.append(...k.filter(x => x != null && x !== false)); return n; };

  function token() {
    let t = ls.get("-t", "");
    if (!/^[a-f0-9]{32}$/.test(t)) { t = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, "0")).join(""); ls.set("-t", t); }
    return t;
  }

  /* ---------- Ucapan ---------- */
  async function muat() {
    if (R.ucapan === false) return [];
    const mine = ls.get("-u", []);
    if (!online) return mine;
    try {
      const r = await fetch(S.url + "?a=ucapan&p=" + encodeURIComponent(S.id), { cache: "no-store" });
      const j = await r.json(); if (!r.ok) throw 0;
      return (S.pratinjau ? mine : []).concat(j.ucapan || []);
    } catch { return mine; }
  }
  async function kirim(d) {
    if (DATA.demo) return "pratinjau";
    ls.set("-nama", d.nama);
    if (online && !S.pratinjau) {
      const r = await fetch(S.url + "?a=rsvp&p=" + encodeURIComponent(S.id), {
        method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify({ ...d, token: token(), web: d.web || "" })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Gagal mengirim. Periksa koneksi lalu coba lagi.");
      ls.set("-kirim", 1);
      return "online";
    }
    if (d.pesan) { const m = ls.get("-u", []); m.unshift({ nama: d.nama, hadir: d.hadir, pesan: d.pesan }); ls.set("-u", m.slice(0, 20)); }
    ls.set("-kirim", 1);
    return S && S.pratinjau ? "pratinjau" : "lokal";
  }
  const waLink = d => `https://wa.me/${DATA.whatsapp || ""}?text=` + encodeURIComponent(
    `Konfirmasi kehadiran pernikahan ${DATA.wanita.panggilan} & ${DATA.pria.panggilan}\nNama: ${d.nama}\nKehadiran: ${d.hadir}\nJumlah: ${d.jumlah}\nUcapan: ${d.pesan || "-"}`);

  /* ---------- QR kehadiran (butuh pustaka QR yang disisipkan dashboard) ---------- */
  const qrAktif = () => !!(DATA.checkin && DATA.checkin.aktif && S && window.UQR);
  function qrSVG(text, warna = "#111") {
    const m = window.UQR.encode(text, { ecc: "M", border: 2 }).data, n = m.length;
    let d = "";
    m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kehadiran"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="${warna}"/></svg>`;
  }
  function qrKartu(nama, o = {}) {
    const k = mk("div", { className: "qr-kartu" }, [
      mk("b", { className: "qr-judul", textContent: o.judul || "QR Kehadiran" }),
      mk("div", { className: "qr-svg", innerHTML: qrSVG("SU1|" + S.id + "|" + nama, o.warna) }),
      mk("p", { className: "qr-nama", textContent: nama }),
      mk("p", { className: "qr-ket", textContent: o.ket || "Tunjukkan QR ini kepada penerima tamu saat datang. Simpan tangkapan layar agar mudah dibuka." })
    ]);
    return k;
  }
  function pasangQR(nama, o) {
    const box = q("qr-tamu"); if (!box || !qrAktif() || !nama) return;
    box.replaceChildren(qrKartu(nama, o)); box.hidden = false;
  }

  /* ---------- Form RSVP ---------- */
  function pasang(o = {}) {
    const f = q("form"); if (!f) return;
    const T = Object.assign({
      kirim: "Mengirim…",
      ok: "Terima kasih, konfirmasi Anda sudah kami terima.",
      okWa: "Terima kasih, konfirmasi Anda sudah kami terima. Bila perlu, kabari juga lewat WhatsApp.",
      lokal: "Satu langkah lagi: kirim konfirmasi lewat WhatsApp.",
      pratinjau: "Ini pratinjau, jadi konfirmasi tidak disimpan.",
      nama: "Isi nama Anda terlebih dahulu.",
      waOk: "Kabari juga lewat WhatsApp", waLokal: null
    }, o.teks || {});
    const jm = q("jumlah"), maks = Math.max(1, Math.min(20, +R.maks || 2));
    if (jm) jm.replaceChildren(...Array.from({ length: maks }, (_, i) => mk("option", { textContent: i + 1 })));
    const nm = q("nama"), awal = tamu || ls.get("-nama", "");
    if (nm && awal && !nm.value) nm.value = awal;
    /* kolom jebakan bot, tidak terlihat oleh tamu */
    const hp = mk("input", { type: "text", name: "web", tabIndex: -1, autocomplete: "off", ariaHidden: "true" });
    hp.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    f.append(hp);
    const sinkJumlah = () => { const h = f.querySelector("[name=hadir]:checked"); if (jm) jm.disabled = !!h && h.value === "Tidak hadir"; };
    f.addEventListener("change", sinkJumlah); sinkJumlah();
    const segar = async () => { if (o.render) o.render(await muat()); };
    segar();
    if (awal) pasangQR(awal, o.qr);
    if (R.ucapan === false) { const u = q("ucapan"); if (u) u.closest("div,label").hidden = true; }
    f.onsubmit = async e => {
      e.preventDefault();
      const st = q("status"), wa = q("wa"), btn = f.querySelector("[type=submit]");
      const nama = nm.value.trim().replace(/\s+/g, " "), hadir = (f.querySelector("[name=hadir]:checked") || {}).value || "Hadir";
      const pesan = R.ucapan === false ? "" : (q("ucapan")?.value || "").trim();
      if (nama.length < 2) { st.textContent = T.nama; nm.focus(); return; }
      const d = { nama, hadir, jumlah: hadir === "Tidak hadir" ? 0 : +(jm ? jm.value : 1), pesan, web: hp.value };
      btn.disabled = true; st.textContent = T.kirim;
      try {
        const mode = await kirim(d);
        if (q("ucapan")) q("ucapan").value = "";
        wa.href = waLink(d);
        if (mode === "online") { wa.hidden = !DATA.whatsapp; if (T.waOk) wa.textContent = T.waOk; st.textContent = DATA.whatsapp ? T.okWa : T.ok; }
        else if (mode === "pratinjau") { wa.hidden = true; st.textContent = T.pratinjau; }
        else { wa.hidden = false; if (T.waLokal) wa.textContent = T.waLokal; st.textContent = T.lokal; }
        await segar();
        if (hadir !== "Tidak hadir") pasangQR(nama, o.qr);
        o.terkirim && o.terkirim(mode, d);
      } catch (err) { st.textContent = err.message; }
      finally { btn.disabled = false; }
    };
  }

  /* ---------- Salin ---------- */
  function salin(btn, text, label, ok = "Tersalin ✓", gagal = "Tekan lama untuk menyalin", target) {
    btn.onclick = async () => {
      try { await navigator.clipboard.writeText(text); btn.textContent = ok; }
      catch { if (target) getSelection().selectAllChildren(target); btn.textContent = gagal; }
      setTimeout(() => btn.textContent = label, 2200);
    };
    return btn;
  }

  /* ---------- Video & live ---------- */
  function ytId(u) { const m = String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : ""; }
  function video(url, judul = "Video") {
    url = String(url || "").trim(); if (!url) return null;
    const id = ytId(url);
    if (id) return mk("div", { className: "vid" }, [mk("iframe", { src: "https://www.youtube-nocookie.com/embed/" + id + "?rel=0", title: judul, loading: "lazy", allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen", allowFullscreen: true })]);
    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url) || /^media\//.test(url)) return mk("div", { className: "vid" }, [mk("video", { src: url, controls: true, playsInline: true, preload: "metadata" })]);
    return null;
  }
  const live = () => { const l = DATA.live || {}; return l.aktif && l.url ? l : null; };
  const vid = () => { const v = DATA.video || {}; return v.aktif && v.url ? v : null; };

  /* ---------- Amplop, kado, turut mengundang ---------- */
  const rekening = () => (DATA.rekening || []).filter(r => r && r.nomor).map(r => ({ jenis: r.jenis === "ewallet" ? "ewallet" : "bank", ...r }));
  const qris = () => { const x = DATA.qris || {}; return x.src ? x : null; };
  const kado = () => { const k = DATA.kado || {}; return k.aktif !== false && k.alamat ? k : null; };
  const turut = () => { const t = DATA.turut || {}; return t.aktif && t.daftar && t.daftar.length ? t.daftar : null; };
  const ayatAr = () => (DATA.ayat && DATA.ayat.ar) || "";

  return { S, R, online, tamu, mk, pasang, muat, kirim, salin, video, live, vid, rekening, qris, kado, turut, ayatAr, qrAktif, qrKartu };
})();


const $ = id => document.getElementById(id);
const el = (tag, props={}, kids=[]) => { const n=Object.assign(document.createElement(tag),props); n.append(...kids); return n; };
const fmt = (iso,o) => new Intl.DateTimeFormat("id-ID",{timeZone:DATA.zona,...o}).format(new Date(iso));
const jam = iso => fmt(iso,{hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const akad = DATA.acara[0];
DATA.tanggalPanjang = fmt(akad.mulai,{weekday:"long",day:"numeric",month:"long",year:"numeric"});

document.querySelectorAll("[data-k]").forEach(n => n.textContent = n.dataset.k.split(".").reduce((o,k)=>o[k],DATA));

/* Nama tamu dari link: ?to=Nama%20Tamu */
const tamu = new URLSearchParams(location.search).get("to");
if (tamu) { $("guest").textContent = tamu.slice(0,60); $("nama").value = tamu.slice(0,60); }

for (const s of ["wanita","pria"]) {
  const p = DATA[s], f = $("foto-"+s), ig = $("ig-"+s);
  if (p.foto) { f.style.backgroundImage = `url("${p.foto}")`; f.classList.add("ada-foto"); } else f.textContent = p.panggilan[0];
  if (p.instagram) { ig.textContent="@"+p.instagram; ig.href="https://instagram.com/"+p.instagram; }
}

const gDate = iso => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g,"");
$("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(`Pernikahan ${DATA.wanita.panggilan} & ${DATA.pria.panggilan}`)+`&dates=${gDate(akad.mulai)}/${gDate(DATA.acara.at(-1).selesai)}&location=`+encodeURIComponent(akad.tempat+", "+akad.alamat);

DATA.acara.forEach(a => {
  const card = el("article",{className:"pass"});
  const dd = (t,v,extra) => el("div",{},[el("dt",{textContent:t}),el("dd",{textContent:v},extra?[el("span",{textContent:extra})]:[])]);
  card.append(
    el("header",{},[el("h3",{textContent:a.judul}), el("div",{className:"cal"},[el("small",{textContent:fmt(a.mulai,{month:"short"}).toUpperCase()}),el("b",{textContent:fmt(a.mulai,{day:"numeric"})})])]),
    el("dl",{},[
      dd("Waktu",`${jam(a.mulai)} – ${jam(a.selesai)} ${DATA.labelZona}`,fmt(a.mulai,{weekday:"long",day:"numeric",month:"long",year:"numeric"})),
      dd("Tempat",a.tempat,a.alamat)
    ]),
    el("a",{className:"btn",textContent:"Buka Google Maps",target:"_blank",rel:"noopener",href:a.maps || "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a.tempat+", "+a.alamat)})
  );
  $("events").append(card);
});

DATA.dresscode.warna.forEach(c => { const i=el("i"); i.style.background=c; $("dress").append(i); });
DATA.cerita.forEach(([t,j,d]) => $("story").append(el("li",{},[el("time",{textContent:t}),el("h3",{textContent:j}),el("p",{textContent:d})])));

const grad = ["#4a3f3a,#151214", "#b8924a,#2a2326", "#2f2a2c,#050405", "#6a5a40,#151214"];
DATA.galeri.forEach((src,i) => {
  const d = el("div",{textContent:src?"":`Foto ${i+1}`});
  d.style.backgroundImage = src ? `url("${src}")` : `linear-gradient(160deg,${grad[i%4]})`;
  $("gal").append(d);
});
/* Amplop digital: rekening bank, e-wallet, QRIS, kado */
PLUS.rekening().forEach(r => {
  const num = el("b",{textContent:r.nomor});
  const btn = PLUS.salin(el("button",{className:"btn sec",type:"button",textContent:"Salin Nomor"}), r.nomor, "Salin Nomor", "Tersalin ✓", "Tekan lama untuk menyalin", num);
  $("banks").append(el("article",{className:"card bank "+r.jenis},[el("small",{textContent:(r.jenis==="ewallet"?"E-wallet · ":"")+r.bank}),num,el("p",{textContent:"a.n. "+r.nama}),btn]));
});
const qris = PLUS.qris();
if (qris) $("banks").append(el("article",{className:"card bank qris"},[el("small",{textContent:"QRIS"}),
  el("img",{src:qris.src,alt:"Kode QRIS"+(qris.nama?" a.n. "+qris.nama:""),loading:"lazy"}),
  el("p",{textContent:qris.nama?"a.n. "+qris.nama:"Pindai dengan aplikasi bank atau e-wallet"}),
  el("a",{className:"btn sec",href:qris.src,download:"QRIS",target:"_blank",rel:"noopener",textContent:"Unduh QRIS"})]));
const kado = PLUS.kado();
if (kado) { const al = el("p",{className:"alamat",textContent:kado.alamat+(kado.telp?" · "+kado.telp:"")});
  $("banks").append(el("article",{className:"card bank kado"},[el("small",{textContent:"Kirim Kado"}),el("b",{textContent:kado.nama}),al,
    PLUS.salin(el("button",{className:"btn sec",type:"button",textContent:"Salin Alamat"}), kado.nama+"\n"+kado.alamat+(kado.telp?"\n"+kado.telp:""), "Salin Alamat", "Tersalin ✓", "Tekan lama untuk menyalin", al)])); }

/* Teks Arab ayat, live streaming, video, turut mengundang */
if (PLUS.ayatAr()) { $("ayat-ar").textContent = PLUS.ayatAr(); $("ayat-ar").hidden = false; }
const live = PLUS.live();
if (live) { $("live").hidden = false;
  $("live").append(el("article",{className:"card live"},[el("span",{className:"dot",textContent:"Live"}),el("h3",{textContent:live.judul||"Siaran Langsung"}),
    el("p",{textContent:live.ket||"Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen bahagia kami secara virtual."}),
    el("a",{className:"btn",href:live.url,target:"_blank",rel:"noopener",textContent:live.platform?"Tonton di "+live.platform:"Tonton Siaran"})])); }
const vd = PLUS.vid(), vEl = vd && PLUS.video(vd.url, vd.judul);
if (vEl) { $("video").hidden = false; $("video").append(vEl); $("video-judul").textContent = vd.judul || "Video"; } else $("hal-video").remove();
const turut = PLUS.turut();
if (turut) { $("turut").hidden = false; $("turut").append(el("p",{className:"kicker",textContent:"Turut mengundang"}), el("ul",{},turut.map(n=>el("li",{textContent:n})))); }

/* Hitung mundur */
function tick(){
  let s = Math.max(0, Math.floor((new Date(akad.mulai)-Date.now())/1000));
  $("cd-d").textContent = Math.floor(s/86400);
  $("cd-h").textContent = Math.floor(s/3600)%24;
  $("cd-m").textContent = Math.floor(s/60)%60;
  $("cd-s").textContent = s%60;
}
tick(); setInterval(tick,1000);

/* Ucapan & RSVP: tersimpan di server bila undangan dibuka dari dashboard online */
PLUS.pasang({ render: list => $("wishes").replaceChildren(...(list.length
  ? list.map(u => el("div",{},[el("b",{textContent:u.nama}),el("small",{textContent:u.hadir}),el("p",{textContent:u.pesan})]))
  : [el("p",{className:"kosong",textContent:"Belum ada ucapan. Jadilah yang pertama mengirimkan doa."})])) });
if (PLUS.R.ucapan === false) $("wishes").hidden = true;

/* Musik: file sendiri, atau melodi lembut buatan Web Audio */
let audio, ctx, timer, playing=false, step=0;
const nada=[261.6,329.6,392,493.9,392,329.6, 220,261.6,329.6,392,329.6,261.6, 174.6,220,261.6,329.6,261.6,220, 196,246.9,293.7,392,293.7,246.9];
function note(){
  const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime;
  o.frequency.value = nada[step++%nada.length]*2;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.07,t+.03); g.gain.exponentialRampToValueAtTime(.001,t+1.6);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+1.7);
}
function setMusic(on){
  playing=on; $("music").setAttribute("aria-pressed",on);
  try {
    if (DATA.musik) { audio ||= Object.assign(new Audio(DATA.musik),{loop:true}); on ? audio.play().catch(()=>setMusic(false)) : audio.pause(); return; }
    clearInterval(timer);
    if (on) { ctx ||= new AudioContext(); ctx.resume(); note(); timer=setInterval(note,480); }
  } catch {}
}
$("music").onclick = () => setMusic(!playing);
document.addEventListener("visibilitychange",()=>{ if(document.hidden && playing) setMusic(false); });

/* Kelopak berguguran */
for (let i=0;i<12;i++){
  const p=el("i",{className:"petal"});
  p.style.cssText=`left:${(i*83)%100}%;animation-duration:${9+i%5*2}s;animation-delay:${-i*1.7}s`;
  document.body.append(p);
}

/* Buka undangan */
const main=document.querySelector("main"), nav=document.querySelector("nav");
main.inert = nav.inert = $("music").inert = true;
document.documentElement.style.overflow="hidden";
$("openBtn").onclick = () => {
  $("cover").classList.add("open");
  main.inert = nav.inert = $("music").inert = false;
  document.documentElement.style.overflow="";
  setMusic(true);
};

/* Halaman dibalik seperti buku: 1 lembar di HP/tablet, buku terbuka 2 halaman di desktop */
const pages=[...main.querySelectorAll(".hal:not(.belakang)")];
const belakang=main.querySelector(".hal.belakang");
const spread=matchMedia("(min-width:960px) and (min-height:560px)");
const LAMA=950;
let cur=0, dots=[], leaves=[], rz=0, simpan=null, mode=null;
const perView = () => mode==="buku" ? 2 : 1;
const nViews = () => Math.ceil(pages.length/perView());
const judulView = v => pages.slice(v*perView(),(v+1)*perView()).map(p=>p.dataset.judul).join(" · ");
const lembar = (kelas,isi) => el("div",{className:"lembar "+kelas},isi);
function susun(){
  mode = spread.matches ? "buku" : "hp";
  [...pages,belakang].forEach(p=>p.classList.remove("sisi-b"));
  leaves=[]; const isi=[];
  if (mode==="hp") {
    pages.forEach(p => { const l=lembar("",[p, el("div",{className:"punggung sisi-b"})]); leaves.push(l); isi.push(l); });
    isi.push(belakang);
  } else {
    const semua=[...pages,belakang];
    isi.push(lembar("kiri statis",[semua[0]]));
    let i=1;
    for (; i+1<semua.length; i+=2) { semua[i+1].classList.add("sisi-b"); const l=lembar("",[semua[i],semua[i+1]]); leaves.push(l); isi.push(l); }
    if (i<semua.length) isi.push(lembar("statis kanan",[semua[i]]));
  }
  main.replaceChildren(...isi);
  dots=[...Array(nViews())].map((_,i)=>{ const b=el("button",{type:"button",ariaLabel:judulView(i)}); b.onclick=()=>go(i); return b; });
  $("dots").replaceChildren(...dots);
  atur(false);
}
/* Lembar ke-k sudah dibalik jika k < cur. Urutan tumpukan mengikuti buku sungguhan. */
function atur(anim, dari=cur){
  const n=leaves.length;
  leaves.forEach((l,k)=>{
    const balik=k<cur;
    if (anim && balik!==l.classList.contains("balik")) {
      const urut = cur>dari ? k-dari : dari-1-k;
      l.style.transitionDelay = (urut*110)+"ms";
      l.classList.add("gerak");
      clearTimeout(l._t); l._t=setTimeout(()=>{ l.classList.remove("gerak"); l.style.transitionDelay=""; }, LAMA+urut*110+50);
    }
    if (!anim) { l.style.transition="none"; requestAnimationFrame(()=>requestAnimationFrame(()=>l.style.transition="")); }
    l.classList.toggle("balik",balik);
    l.style.zIndex = balik ? k+1 : 2*n-k;
  });
  const tampil = mode==="buku" ? [2*cur,2*cur+1] : [cur];
  [...pages,belakang].forEach((p,i)=>p.inert=!tampil.includes(i));
  $("label").textContent=judulView(cur);
  dots.forEach((d,i)=>d.classList.toggle("on",i===cur));
  $("prev").disabled=cur===0; $("next").disabled=cur===nViews()-1;
}
function go(v){
  v=Math.max(0,Math.min(nViews()-1,v));
  if (v===cur) return;
  const dari=cur; cur=v; atur(true,dari);
  [...pages,belakang].forEach(p=>{ if(!p.inert) p.scrollTop=0; });
}
susun();
/* Saat layar diputar / jendela diubah ukurannya, tetap di halaman yang sama */
addEventListener("resize",()=>{
  clearTimeout(rz);
  rz=setTimeout(()=>{
    if ((spread.matches?"buku":"hp")===mode) return;
    const page = mode==="buku" ? cur*2 : cur;
    cur = spread.matches ? Math.floor(page/2) : page;
    susun();
  },150);
});
$("prev").onclick=()=>go(cur-1); $("next").onclick=()=>go(cur+1);
addEventListener("keydown",e=>{
  if ($("cover").classList.contains("open") && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    if (e.key==="ArrowRight") { e.preventDefault(); go(cur+1); }
    if (e.key==="ArrowLeft") { e.preventDefault(); go(cur-1); }
  }
});
/* Usap ke kiri/kanan untuk membalik halaman */
let sx=null, sy=0;
main.addEventListener("touchstart",e=>{ const t=e.touches[0]; sx=t.clientX; sy=t.clientY; },{passive:true});
main.addEventListener("touchend",e=>{
  if (sx===null) return; const t=e.changedTouches[0], dx=t.clientX-sx, dy=t.clientY-sy; sx=null;
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.3 && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) go(cur+(dx<0?1:-1));
},{passive:true});

/* Menjaga isian form saat pratinjau diperbarui (boleh dihapus jika dihosting sendiri) */
const hot = window.claude?.hot, isian = ["nama","ucapan","jumlah"];
hot?.snapshot?.(() => Object.fromEntries(isian.map(i=>[i,$(i).value])));
hot?.ready?.(d => isian.forEach(i => { if (d?.[i]) $(i).value = d[i]; }));
