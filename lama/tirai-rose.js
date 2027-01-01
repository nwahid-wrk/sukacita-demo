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
  function qrSVG(text, warna = "#111111") {
    const m = window.UQR.encode(text, { ecc: "M", border: 2 }).data, n = m.length;
    let d = "";
    m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x} ${y}h1v1h-1z`; }));
    return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR kehadiran"><rect width="${n}" height="${n}" fill="#ffffff"/><path d="${d}" fill="${warna}"/></svg>`;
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
const akad = DATA.acara[0], reduksi = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-k]").forEach(n => n.textContent = n.dataset.k.split(".").reduce((o,k)=>o?.[k],DATA) ?? "");
$("t-hari").textContent = fmt(akad.mulai,{day:"numeric"});
$("t-nama").textContent = fmt(akad.mulai,{weekday:"long"});
$("t-bulan").textContent = fmt(akad.mulai,{month:"long"})+" "+fmt(akad.mulai,{year:"numeric"});

/* Inisial di segel lilin, otomatis dari huruf pertama panggilan */
const ini = ["wanita","pria"].map(s=>(DATA[s].panggilan||"").trim()[0]||"").join("");
document.querySelectorAll(".segel i").forEach(i=>i.dataset.i=ini);

/* Nama tamu dari link: ?to=Nama%20Tamu */
if (PLUS.tamu) $("guest").textContent = PLUS.tamu;

for (const s of ["wanita","pria"]) {
  const p = DATA[s], f = $("foto-"+s), ig = $("ig-"+s);
  if (p.foto) { f.className="foto"; f.style.backgroundImage = `url("${p.foto}")`; }
  else { f.className="inisial"; f.textContent = (p.panggilan||"")[0]||""; f.ariaHidden="true"; }
  const h = f.nextElementSibling, [nm,...gl] = p.nama.split(/,\s*/);   /* gelar ditulis dengan huruf serif agar mudah dibaca */
  h.textContent = nm; if (gl.length) h.append(el("span",{className:"gelar",textContent:gl.join(", ")}));
  if (p.instagram) { ig.textContent="@"+p.instagram; ig.href="https://instagram.com/"+p.instagram; } else ig.hidden = true;
}

const gDate = iso => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g,"");
$("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(`Pernikahan ${DATA.wanita.panggilan} & ${DATA.pria.panggilan}`)+`&dates=${gDate(akad.mulai)}/${gDate(DATA.acara.at(-1).selesai||DATA.acara.at(-1).mulai)}&location=`+encodeURIComponent(akad.tempat+", "+akad.alamat);

/* Kalender bulan acara, hari H ditandai hati */
{
  const th=+fmt(akad.mulai,{year:"numeric"}), bl=+fmt(akad.mulai,{month:"numeric"}), hr=+fmt(akad.mulai,{day:"numeric"});
  const awal=(new Date(Date.UTC(th,bl-1,1)).getUTCDay()+6)%7, n=new Date(Date.UTC(th,bl,0)).getUTCDate();
  const tb=el("tbody"); let tr;
  for(let i=0;i<Math.ceil((awal+n)/7)*7;i++){ if(i%7===0){tr=el("tr");tb.append(tr);} const d=i-awal+1, td=el("td");
    if(d===hr){td.className="hari";td.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S2.5 15 2.5 8.3A5.2 5.2 0 0112 5.6a5.2 5.2 0 019.5 2.7C21.5 15 12 21 12 21z"/></svg>'+d;}
    else if(d>0&&d<=n)td.textContent=d; tr.append(td);}
  $("kal").append(el("h3",{textContent:fmt(akad.mulai,{month:"long"})+" "+th}),el("table",{},[el("thead",{},[el("tr",{},["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(h=>el("th",{textContent:h,scope:"col"})))]),tb]));
}

DATA.acara.forEach(a => $("events").append(el("article",{className:"acara"},[
  el("h3",{textContent:a.judul}),
  el("p",{textContent:fmt(a.mulai,{weekday:"long",day:"numeric",month:"long",year:"numeric"})}),
  el("p",{className:"jam",textContent:`${jam(a.mulai)}${a.selesai?" – "+jam(a.selesai):""} ${DATA.labelZona}`}),
  el("p",{textContent:a.tempat,style:"font-weight:500;margin-top:10px"}), el("p",{textContent:a.alamat}),
  el("a",{className:"btn",textContent:"Buka Google Maps",target:"_blank",rel:"noopener",href:a.maps||"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a.tempat+", "+a.alamat)})
])));

/* Susunan acara: opsional, bagian hilang bila kosong */
if (DATA.susunan?.length) { $("b-susun").hidden=false; DATA.susunan.forEach(([w,t])=>$("susun").append(el("li",{},[el("time",{textContent:w}),el("p",{textContent:t})]))); }
if ($("dress")) (DATA.dresscode?.warna||[]).forEach(c => { const i=el("i"); i.style.background=c; $("dress").append(i); });
else $("b-dress").hidden = true;
if (DATA.cerita?.length) DATA.cerita.forEach(([t,j,d]) => $("story").append(el("li",{},[el("time",{textContent:t}),el("h3",{textContent:j}),el("p",{textContent:d})])));
else $("b-cerita").hidden = true;

(DATA.galeri||[]).forEach((src,i) => {
  const b = el("button",{type:"button",className:src?"ada":"",textContent:src?"":`Foto ${i+1}`,ariaLabel:`Foto ${i+1}`});
  if (src) { b.style.backgroundImage=`url("${src}")`; b.onclick=()=>{ const g=$("besar").firstElementChild; g.src=src; g.alt=`Foto ${i+1}`; $("besar").showModal(); }; } else b.tabIndex=-1;
  $("gal").append(b);
});
$("besar").onclick = () => $("besar").close();
const geser = d => $("gal").scrollBy({left:d*($("gal").firstElementChild?.offsetWidth+14||0),behavior:reduksi?"auto":"smooth"});
$("prev").onclick = () => geser(-1); $("next").onclick = () => geser(1);

/* Amplop digital */
const bank = (cls, isi) => $("banks").append(el("article",{className:"bank "+cls},isi));
PLUS.rekening().forEach(r => { const num=el("b",{textContent:r.nomor});
  bank("",[el("small",{textContent:(r.jenis==="ewallet"?"E-wallet · ":"")+r.bank}),num,el("p",{textContent:"a.n. "+r.nama}),
    PLUS.salin(el("button",{className:"btn sec",type:"button",textContent:"Salin Nomor"}),r.nomor,"Salin Nomor","Tersalin ✓","Tekan lama untuk menyalin",num)]); });
const qris = PLUS.qris();
if (qris) bank("",[el("small",{textContent:"QRIS"}),el("img",{src:qris.src,alt:"Kode QRIS"+(qris.nama?" a.n. "+qris.nama:"")}),el("p",{textContent:qris.nama?"a.n. "+qris.nama:"Pindai dengan aplikasi bank atau e-wallet"}),el("a",{className:"btn sec",href:qris.src,download:"QRIS",target:"_blank",rel:"noopener",textContent:"Unduh QRIS"})]);
const kado = PLUS.kado();
if (kado) { const al=el("p",{textContent:kado.alamat+(kado.telp?" · "+kado.telp:"")});
  bank("",[el("small",{textContent:"Kirim Kado"}),el("b",{textContent:kado.nama}),al,PLUS.salin(el("button",{className:"btn sec",type:"button",textContent:"Salin Alamat"}),kado.nama+"\n"+kado.alamat+(kado.telp?"\n"+kado.telp:""),"Salin Alamat","Tersalin ✓","Tekan lama untuk menyalin",al)]); }
$("amplop").onclick = () => { const a=$("amplop"), bk=$("banks"); if(a.ariaExpanded==="true")return;
  setAuto(false); a.ariaExpanded="true"; a.classList.add("pecah"); $("petunjuk").classList.add("pergi");
  const tutup=a.querySelector(".a-tutup"), surat=a.querySelector(".a-surat"), naikSurat="translateY(-98%)";
  if(reduksi){ tutup.style.cssText="transform:rotateX(180deg);z-index:1"; surat.style.transform=naikSurat; bk.hidden=false; return; }
  const lembut="cubic-bezier(.45,0,.2,1)";
  tutup.animate([{transform:"perspective(1100px) rotateX(0deg)",filter:"brightness(1)"},{transform:"perspective(1100px) rotateX(90deg)",filter:"brightness(1.35)",offset:.45},{transform:"perspective(1100px) rotateX(180deg)",filter:"brightness(.8)"}],{duration:1100,delay:420,easing:lembut,fill:"both"});
  setTimeout(()=>tutup.style.zIndex=1,1010);          /* tutup sudah tegak: pindah ke belakang kartu */
  setTimeout(()=>{ bk.hidden=false; keluarkan(a,bk,surat,naikSurat); },880); };

/* Kartu diukur di posisi akhirnya, lalu dianimasikan dari dalam amplop (transform saja, jadi tetap mulus di HP) */
function keluarkan(a,bk,surat,naikSurat){
  const E=a.getBoundingClientRect(), kartu=[...bk.children], n=kartu.length, ruang=E.width*.5, tinggi=bk.offsetHeight;
  const kotak=kartu.map(k=>k.getBoundingClientRect()), tMax=Math.max(...kotak.map(r=>r.height)), lMax=Math.max(...kotak.map(r=>r.width));
  const s=Math.min(E.width*.62/lMax,(ruang-4)/tMax,(E.height-24)/tMax), TOTAL=2700, TUNGGU=420, PUNCAK=.40;
  kartu.forEach((k,i)=>{ const r=kotak[i], m=n>1?i/(n-1)*2-1:0, dx=E.left+E.width/2-(r.left+r.width/2);
    const T=(x,bawah,sk,put)=>`translate3d(${dx+x}px,${bawah-r.height*sk/2-(r.top+r.height/2)}px,0) rotate(${put}deg) scale(${sk})`;
    const kipas=E.width*.19*m, atas=E.top-16+Math.abs(m)*5;
    k.animate([
      {transform:T(m*5,E.bottom-12,s,0),zIndex:3,easing:"cubic-bezier(.35,0,.25,1)"},
      {transform:T(kipas,atas,s,m*5),zIndex:3,offset:PUNCAK,easing:"cubic-bezier(.4,0,.6,1)"},
      {transform:T(kipas*1.08,atas-5,s,m*5.6),zIndex:7,offset:PUNCAK+.07,easing:"cubic-bezier(.6,0,.16,1)"},
      {transform:"translate3d(0,0,0) rotate(0deg) scale(1)",zIndex:7}
    ],{duration:TOTAL,delay:TUNGGU,fill:"backwards"}); });
  const jatuh=TUNGGU+TOTAL*(PUNCAK+.07), sisa=TOTAL*(1-PUNCAK-.07);
  /* halaman memanjang dan layar mengikuti kartu dengan irama yang sama */
  const H=bk.parentElement, penuh=H.offsetHeight, awal=penuh-tinggi-34;
  H.animate([{height:awal+"px"},{height:penuh+"px"}],{duration:sisa,delay:jatuh,easing:"cubic-bezier(.6,0,.16,1)",fill:"backwards"});
  surat.animate([{transform:"translateY(0)"},{transform:naikSurat}],{duration:900,delay:jatuh+sisa*.35,easing:"cubic-bezier(.22,.8,.24,1)",fill:"both"});
  const bawah=E.bottom+34+tinggi+24, geser=Math.max(0,Math.min(bawah-innerHeight,E.top-E.width*.42-12));
  if(geser>4) ikuti(geser,sisa,jatuh);
}
function ikuti(jarak,lama,tunda){ const y0=scrollY; let batal=false, t0=0; const stop=()=>batal=true, ev=["wheel","touchstart","keydown","pointerdown"];
  ev.forEach(e=>addEventListener(e,stop,{passive:true,once:true}));
  const f=t=>{ if(batal) return; t0||=t; const p=Math.min(1,(t-t0)/lama), q=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2; scrollTo(0,y0+jarak*q); if(p<1) requestAnimationFrame(f); else ev.forEach(e=>removeEventListener(e,stop)); };
  setTimeout(()=>requestAnimationFrame(f),tunda); }

/* Ayat, siaran langsung, video, turut mengundang */
if (PLUS.ayatAr()) { $("ayat-ar").textContent=PLUS.ayatAr(); $("ayat-ar").hidden=false; } else $("basmalah").hidden=true;
const live = PLUS.live();
if (live) { $("live").hidden=false; $("live").append(el("article",{className:"acara",style:"border-top:1px solid rgba(124,60,68,.3);padding-top:34px;margin-top:20px"},[el("h3",{textContent:live.judul||"Siaran Langsung"}),el("p",{textContent:live.ket||"Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen bahagia kami secara virtual."}),el("a",{className:"btn",href:live.url,target:"_blank",rel:"noopener",textContent:live.platform?"Tonton di "+live.platform:"Tonton Siaran"})])); }
const vd = PLUS.vid(), vEl = vd && PLUS.video(vd.url, vd.judul);
if (vEl) { $("video").hidden=false; $("video").append(el("h3",{className:"plus-h",textContent:vd.judul||"Video"}),vEl); }
if (!DATA.galeri?.length) { $("galeri").hidden=true; if(!vEl)$("b-galeri").hidden=true; }
const turut = PLUS.turut();
if (turut) { $("turut").hidden=false; $("turut").append(el("p",{textContent:"Turut mengundang:"}),el("ul",{},turut.map(n=>el("li",{textContent:n})))); }

function tick(){ const s=Math.max(0,Math.floor((new Date(akad.mulai)-Date.now())/1000));
  $("cd-d").textContent=Math.floor(s/86400); $("cd-h").textContent=Math.floor(s/3600)%24; $("cd-m").textContent=Math.floor(s/60)%60; $("cd-s").textContent=s%60; }
tick(); setInterval(tick,1000);

PLUS.pasang({ qr:{warna:"#3f1e23"}, render: list => $("wishes").replaceChildren(...(list.length
  ? list.map(u => el("div",{},[el("b",{textContent:u.nama}),el("small",{textContent:u.hadir}),el("p",{textContent:u.pesan})]))
  : [el("p",{className:"kosong",textContent:"Belum ada ucapan. Jadilah yang pertama mengirimkan doa."})])) });
if (PLUS.R.ucapan === false) $("wishes").hidden = true;

/* Musik: file sendiri, atau waltz lembut buatan Web Audio */
let audio, ctx, timer, playing=false, step=0;
const nada=[[146.8,440,587.3],[0,554.4,0],[0,440,0],[123.5,493.9,587.3],[0,440,0],[0,370,0],[98,392,493.9],[0,440,0],[0,493.9,0],[110,440,554.4],[0,392,0],[0,329.6,0]];
function bunyi(f,v,d){ const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime; o.type="triangle"; o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.03); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+d+.1); }
function note(){ nada[step++%nada.length].forEach((f,i)=>f&&bunyi(f,i?.05:.09,i?1.7:2.6)); }
function setMusic(on){ playing=on; $("music").setAttribute("aria-pressed",on);
  try { if (DATA.musik) { audio ||= Object.assign(new Audio(DATA.musik),{loop:true}); on ? audio.play().catch(()=>setMusic(false)) : audio.pause(); return; }
    clearInterval(timer); if (on) { ctx ||= new AudioContext(); ctx.resume(); note(); timer=setInterval(note,560); } } catch {} }
$("music").onclick = () => setMusic(!playing);
document.addEventListener("visibilitychange",()=>{ if(document.hidden && playing) setMusic(false); });

/* Gulir otomatis: berhenti begitu tamu menyentuh layar, bisa dinyalakan lagi */
let auto=false, posisi=0, lalu=0;
function setAuto(on){ auto=on; $("gulir").setAttribute("aria-pressed",on); if(on){ posisi=scrollY; lalu=0; requestAnimationFrame(jalan); } }
function jalan(t){ if(!auto) return; if(lalu){ posisi+=Math.min(50,t-lalu)*(innerHeight/15000); scrollTo(0,posisi); }
  lalu=t; if(innerHeight+posisi>=document.documentElement.scrollHeight-1) return setAuto(false); requestAnimationFrame(jalan); }
$("gulir").onclick = () => setAuto(!auto);
for (const e of ["wheel","touchstart","keydown","pointerdown"]) addEventListener(e, v => { if(auto && !v.target.closest?.("#gulir")) setAuto(false); }, {passive:true});

/* Kelopak mawar */
const kv=$("kelopak"), g=kv.getContext("2d"), kel=[]; let kjalan=false;
const warna=["#b3616d","#a86f76","#f9e4e2","#ddadb0"];
function ukur(){ const d=Math.min(devicePixelRatio||1,2); kv.width=innerWidth*d; kv.height=innerHeight*d; g.setTransform(d,0,0,d,0,0); }
ukur(); addEventListener("resize",ukur);
const kelopak = (x,y,vx,vy,tetap) => ({x,y,vx,vy,r:7+Math.random()*9,a:Math.random()*6.3,b:Math.random()*6.3,va:(Math.random()-.5)*.04,vb:.02+Math.random()*.035,c:warna[Math.random()*4|0],tetap});
function hujan(){ if(reduksi) return;
  const n=innerWidth<700?34:60; for(let i=0;i<n;i++){ const s=Math.random()*6.3,v=3+Math.random()*9; kel.push(kelopak(innerWidth/2,innerHeight*.52,Math.cos(s)*v,Math.sin(s)*v-3,false)); }
  for(let i=0;i<(innerWidth<700?7:12);i++) kel.push(kelopak(Math.random()*innerWidth,-Math.random()*innerHeight,0,1,true));
  if(!kjalan){ kjalan=true; requestAnimationFrame(gambar); } }
function gambar(){ g.clearRect(0,0,innerWidth,innerHeight);
  for(let i=kel.length;i--;){ const k=kel[i]; k.vx*=.965; k.vy=k.vy*.965+.045; k.a+=k.va; k.b+=k.vb; k.x+=k.vx+Math.sin(k.b)*.7; k.y+=k.vy;
    if(k.y>innerHeight+20){ if(k.tetap){k.y=-20;k.x=Math.random()*innerWidth;} else {kel.splice(i,1);continue;} }
    g.save(); g.translate(k.x,k.y); g.rotate(k.a); g.scale(1,.35+.65*Math.abs(Math.cos(k.b))); g.globalAlpha=.92; const r=k.r;
    g.fillStyle=k.c; g.beginPath(); g.moveTo(0,r); g.bezierCurveTo(-r*1.25,r*.3,-r,-r,-r*.15,-r*.8); g.quadraticCurveTo(0,-r*.62,r*.15,-r*.8); g.bezierCurveTo(r,-r,r*1.25,r*.3,0,r); g.fill();
    g.globalAlpha=.22; g.fillStyle="#ffffff"; g.beginPath(); g.ellipse(-r*.25,-r*.2,r*.35,r*.6,.4,0,7); g.fill(); g.restore(); }
  if(kel.length) requestAnimationFrame(gambar); else kjalan=false; }

/* Muncul saat digulir */
document.body.classList.add("siap");
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("tampak"); io.unobserve(e.target); } }),{threshold:.08});

/* Buka undangan: segel pecah, tirai tersibak */
const main=document.querySelector("main"), apung=document.querySelector(".apung");
main.inert=apung.inert=true; document.documentElement.style.overflow="hidden";
history.scrollRestoration="manual";
$("openBtn").onclick = () => { const c=$("cover"); if(c.classList.contains("pecah")) return;
  c.classList.add("pecah"); setMusic(true); const T=reduksi?0:1;
  setTimeout(()=>{ scrollTo(0,0); c.classList.add("buka"); hujan(); document.querySelectorAll(".m,.mekar").forEach(n=>io.observe(n)); },450*T);
  setTimeout(()=>{ c.classList.add("usai"); main.inert=apung.inert=false; document.documentElement.style.overflow=""; },2700*T);
  if(!reduksi) setTimeout(()=>{ if(scrollY<5) setAuto(true); },6500); };
