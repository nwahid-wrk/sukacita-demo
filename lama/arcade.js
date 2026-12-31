/* ===== Ubah bagian ini untuk menyesuaikan cerita =====
   lokasi: "taman" | "kedai" | "stasiun" | "rumah" | "gedung"
   cuaca: "cerah" | "senja" | "hujan" | "bintang" | "kelopak"
   gabung:true = Alya menunggu di titik ini lalu ikut berjalan; akhir:true = titik terakhir */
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


const $=id=>document.getElementById(id);
const el=(t,p={},k=[])=>{const n=Object.assign(document.createElement(t),p);n.append(...k);return n};
const A=DATA.wanita.panggilan,B=DATA.pria.panggilan;
const fmt=(iso,o)=>new Intl.DateTimeFormat("id-ID",{timeZone:DATA.zona,...o}).format(new Date(iso));
const tgl=iso=>fmt(iso,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const jam=iso=>fmt(iso,{hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
DATA.tanggalPanjang=tgl(DATA.acara[0].mulai);
document.querySelectorAll("[data-k]").forEach(n=>n.textContent=n.dataset.k.split(".").reduce((o,k)=>o[k],DATA));
const tamu=new URLSearchParams(location.search).get("to");
if(tamu){$("guest").hidden=false;$("guest").textContent="Untuk "+tamu.slice(0,60);$("fto").hidden=false;$("fto").textContent="Kepada Yth. "+tamu.slice(0,60);$("nama").value=tamu.slice(0,60)}

/* ----- Sprite pixel ----- */
const BODY={
  raka:["..hhhh..",".hhhhhh.",".ssssss.",".sesses.",".ssssss.","..bbbb..",".bbbbbb.","sbbbbbbs","sbbbbbbs",".bbbbbb.",".pppppp."],
  alya:["..hhhh..",".hhhhhh.",".hssssh.",".hesseh.",".hssssh.",".hhhhhh.","hhbbbbhh","hbbbbbbh",".bbbbbb.","bbbbbbbb","bbbbbbbb"]};
const LEGS={
  raka:[[".pp..pp.",".pp..pp.",".kk..kk."],["..pppp..","..pppp..","..kkkk.."]],
  alya:[[".bbbbbb.",".bbbbbb.",".kk..kk."],["..bbbb..","..bbbb..","..kkkk.."]]};
const PAL={
  raka:{h:"#2b2d42",s:"#ffd2a8",e:"#1b1f3b",b:DATA.pria.baju,p:"#2f3e6b",k:"#2a2a2a"},
  alya:{h:DATA.wanita.rambut,s:"#ffd2a8",e:"#1b1f3b",b:DATA.wanita.baju,k:"#2a2a2a"}};
function spr(g,who,x,y,sc,fr,flip){
  BODY[who].concat(LEGS[who][fr]).forEach((r,j)=>{for(let i=0;i<8;i++){const c=r[i];if(c===".")continue;g.fillStyle=PAL[who][c];g.fillRect(Math.round(x+(flip?7-i:i)*sc),Math.round(y+j*sc),sc,sc)}});
}
const HT=[".xx.xx.","xxxxxxx","xxxxxxx",".xxxxx.","..xxx..","...x..."];
function heart(g,x,y,sc,c){HT.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==="x"){g.fillStyle=(j===1&&i===1)?"#fff":c;g.fillRect(Math.round(x+i*sc),Math.round(y+j*sc),sc,sc)}})}

/* Layar judul */
(function(){const g=$("tc").getContext("2d"),k=g.createLinearGradient(0,0,0,100);k.addColorStop(0,"#7ec8ff");k.addColorStop(1,"#ffe2b0");
  g.fillStyle=k;g.fillRect(0,0,240,100);g.fillStyle="#8fd07a";g.fillRect(0,100,240,40);g.fillStyle="#d9c9a0";g.fillRect(0,112,240,16);
  spr(g,"raka",40,44,6,0,false);spr(g,"alya",152,44,6,0,true);heart(g,109,52,3,"#ff6b9d")})();

/* ----- Dunia ----- */
const S=DATA.bab.map((b,i)=>({...b,x:520+i*540}));
const N=S.length,END=S[N-1].x+240,SPEED=95,GI=S.findIndex(b=>b.gabung);
const cvs=$("cv"),g=cvs.getContext("2d");
let W=360,H=520,GY=410,cam=0,tt=0;
const st={px:60,ax:0,dir:1,mode:"auto",hold:0,fr:0,ft:0,dlg:false,seen:[],joined:true,got:0,run:false,last:0,rain:0,pet:0,tx:0};
let HS=[],fx=[];
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const cs=a=>`rgb(${a.map(Math.round)})`;
function colorAt(){
  const p=st.px;let i=S.findIndex(b=>b.x>p);
  if(i<=0)i=i<0?N-1:0;
  const a=S[Math.max(0,i-1)],b=S[i],t=a===b?0:Math.max(0,Math.min(1,(p-a.x)/(b.x-a.x)));
  return{top:mx(hx(a.langit[0]),hx(b.langit[0]),t),bot:mx(hx(a.langit[1]),hx(b.langit[1]),t),gr:mx(hx(a.tanah),hx(b.tanah),t)};
}
const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x-cam),Math.round(y),w,h)};
const T=(s,x,y,c,z)=>{g.fillStyle=c;g.font=`${z}px "Press Start 2P",monospace`;g.textAlign="center";g.fillText(s,Math.round(x-cam),y)};
const L={
  taman(x){
    R(x-200,GY-80,12,80,"#7a4b2a");R(x-224,GY-130,60,56,"#2f9e57");R(x-214,GY-146,40,24,"#3fb96a");
    R(x-70,GY-38,140,38,"#b5651d");R(x-76,GY-110,152,20,"#ff6b9d");for(let i=0;i<7;i++)R(x-76+i*22,GY-110,11,20,"#fff");
    R(x-70,GY-92,6,56,"#6b4423");R(x+64,GY-92,6,56,"#6b4423");R(x-40,GY-138,80,20,"#1b1f3b");T("LITERASI",x,GY-123,"#ffd23f",7);
    ["#4d8bff","#ffd23f","#ff6b6b","#4ecdc4"].forEach((c,i)=>R(x-56+i*14,GY-54,10,16,c));
    R(x+92,GY-34,34,34,"#c98f4f");R(x+98,GY-66,28,32,"#d9a066");R(x+104,GY-66,16,4,"#8a5a2b");
  },
  kedai(x){
    R(x-90,GY-160,180,160,"#7b4a3a");R(x-100,GY-120,200,22,"#ff6b6b");for(let i=0;i<9;i++)if(i%2)R(x-100+i*22,GY-120,22,22,"#fff");
    R(x-72,GY-92,60,64,"#ffe08a");R(x-72,GY-62,60,3,"#b5801f");R(x+12,GY-86,44,86,"#3a2a2a");R(x+46,GY-44,4,4,"#ffd23f");
    R(x-56,GY-156,112,28,"#1b1f3b");T("KOPI",x,GY-135,"#ffd23f",10);
    R(x+120,GY-96,70,6,"#4d8bff");R(x+124,GY-90,4,90,"#8a99b8");R(x+184,GY-90,4,90,"#8a99b8");R(x+130,GY-30,50,6,"#a0643a");
    R(x-130,GY-70,4,70,"#333");R(x-138,GY-78,20,10,"#ffd23f");
  },
  stasiun(x){
    const tx=x-520+((tt*70)%1100);
    R(tx,GY-96,260,64,"#e34a4a");R(tx,GY-70,260,8,"#fff");for(let i=0;i<6;i++)R(tx+14+i*40,GY-88,26,16,"#bfe3ff");R(tx+250,GY-90,14,50,"#b83a3a");
    R(x-130,GY-140,260,14,"#5a6b8c");R(x-120,GY-126,8,126,"#8a99b8");R(x+112,GY-126,8,126,"#8a99b8");
    R(x-58,GY-186,116,32,"#2b6cb0");T("STASIUN",x,GY-164,"#fff",9);R(x-2,GY-154,4,14,"#2b6cb0");
    R(x+36,GY-34,56,6,"#a0643a");R(x+40,GY-28,6,28,"#6b4423");R(x+84,GY-28,6,28,"#6b4423");
  },
  rumah(x){
    R(x-80,GY-100,160,100,"#ffd9a8");for(let i=0;i<10;i++)R(x-100+i*10,GY-108-i*8,200-i*20,8,"#c0392b");
    R(x-14,GY-64,28,64,"#7a4b2a");R(x-64,GY-78,34,32,"#9ad0ff");R(x+30,GY-78,34,32,"#9ad0ff");R(x-64,GY-62,34,3,"#fff");R(x+30,GY-62,34,3,"#fff");
    for(let i=0;i<7;i++)R(x-190+i*10,GY-28,6,28,"#fff");R(x-192,GY-20,72,4,"#fff");
    for(let i=0;i<5;i++)R(x+90+i*12,GY-12+(i%2)*4,8,8,"#ff6b9d");R(x+110,GY-100,4,100,"#333");R(x+104,GY-106,16,10,"#ffd23f");
  },
  gedung(x){
    R(x-130,GY-150,260,150,"#fff3df");R(x-130,GY-150,260,10,"#ffd23f");for(let i=0;i<5;i++)R(x-120+i*50,GY-136,12,136,"#f0dfc0");
    R(x-72,GY-132,16,132,"#ffd23f");R(x+56,GY-132,16,132,"#ffd23f");R(x-72,GY-148,144,16,"#ffd23f");
    for(let i=0;i<9;i++){R(x-62+i*15,GY-132,5,14+(i%2)*8,"#4caf50");R(x-64+i*15,GY-112+(i%2)*8,8,6,"#ff6b9d")}
    R(x-56,GY-186,112,28,"#1b1f3b");T(A[0]+" & "+B[0],x,GY-166,"#ffd23f",10);
  }
};
function hills(par,amp,dk,per,k){g.fillStyle=cs(mx(k.gr,[0,0,0],dk));for(let x=0;x<W;x+=6){const h=amp*.55+amp*.35*Math.sin((x+cam*par)/per)+amp*.2*Math.sin((x+cam*par)/23);g.fillRect(x,Math.round(GY-h),6,Math.round(h)+1)}}
function draw(){
  cam=Math.max(0,Math.min(END+60-W,st.px-130));
  const k=colorAt(),gr=g.createLinearGradient(0,0,0,GY);gr.addColorStop(0,cs(k.top));gr.addColorStop(1,cs(k.bot));
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  if((k.top[0]+k.top[1]+k.top[2])/3<120){g.fillStyle="#fff";for(let i=0;i<46;i++)if((i+(tt*2|0))%5)g.fillRect((i*97)%W,(i*53)%Math.max(60,GY-140),2,2)}
  else{g.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<6;i++){const x=((i*210-cam*.3)%(W+160)+W+160)%(W+160)-80,y=36+(i*37)%90;g.fillRect(x,y,70,14);g.fillRect(x+12,y-10,40,12);g.fillRect(x+50,y+10,26,8)}}
  hills(.25,90,.35,70,k);hills(.5,60,.2,40,k);
  g.fillStyle=cs(k.gr);g.fillRect(0,GY,W,H-GY);g.fillStyle=cs(mx(k.gr,[255,255,255],.25));g.fillRect(0,GY,W,6);
  g.fillStyle=cs(mx(k.gr,[217,201,160],.6));g.fillRect(0,GY+22,W,58);
  g.fillStyle=cs(mx(k.gr,[0,0,0],.2));for(let x=Math.floor(cam/40)*40;x<cam+W+40;x+=40)R(x,GY+6+((x/40)*7%12),4,4,g.fillStyle);
  S.forEach(b=>{if(Math.abs(b.x-cam-W/2)<380)(L[b.lokasi]||L.taman)(b.x)});
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-cam-W/2)<260)heart(g,h.x-cam-10,h.y+Math.sin(tt*4+h.x)*4,3,"#ff6b9d")});
  const FY=GY+68,mv=!st.dlg&&(st.mode==="auto"||st.hold!==0),afr=((st.joined&&mv)||Math.abs(st.ax-st.tx)>3)?st.fr:0;
  [["alya",st.ax,afr,st.joined?st.dir<0:true],["raka",st.px,st.fr,st.dir<0]].sort((a,b)=>a[1]-b[1]).forEach(([w,x,f,fp])=>{
    g.fillStyle="rgba(0,0,0,.2)";g.fillRect(Math.round(x-cam-14),FY-3,28,5);spr(g,w,x-cam-16,FY-56,4,f,fp)});
  if(st.rain>.02){g.fillStyle="rgba(40,60,100,"+st.rain*.15+")";g.fillRect(0,0,W,H);g.fillStyle="#d6e8ff";fx.slice(0,Math.floor(st.rain*60)).forEach(p=>g.fillRect(p.x,p.y,2,10))}
  if(st.pet>.02){g.fillStyle="#ff9fc0";fx.slice(0,Math.floor(st.pet*40)).forEach(p=>g.fillRect(p.x+Math.sin(tt*2+p.s)*14,p.y,5,5))}
}
function update(dt){
  tt+=dt;let v=0;
  if(!st.dlg)v=st.mode==="auto"?1:st.hold;
  if(v){st.px=Math.max(30,Math.min(END,st.px+v*SPEED*dt));st.dir=v;st.ft+=dt;if(st.ft>.16){st.ft=0;st.fr^=1}}else st.fr=0;
  S.forEach((b,i)=>{if(!st.dlg&&!st.seen[i]&&st.px>=b.x-30){st.px=b.x-30;st.fr=0;openDlg(i)}});
  st.tx=st.joined?st.px-st.dir*34:S[GI].x+34;st.ax+=(st.tx-st.ax)*Math.min(1,dt*4);
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-st.px)<26){h.got=true;st.got++;hud();if(mus)blip(1319,.1,.05)}});
  const near=S.reduce((m,b)=>Math.abs(b.x-st.px)<Math.abs(m.x-st.px)?b:m),wx=Math.abs(near.x-st.px)<430?near.cuaca:"";
  st.rain+=((wx==="hujan"?1:0)-st.rain)*Math.min(1,dt*2);st.pet+=((wx==="kelopak"?1:0)-st.pet)*Math.min(1,dt*2);
  fx.forEach(p=>{p.y+=p.v*dt;if(p.y>H){p.y=-12;p.x=Math.random()*W}});
}
function loop(n){if(!st.run)return;const dt=Math.min(.05,(n-st.last)/1000);st.last=n;update(dt);draw();requestAnimationFrame(loop)}
function size(){const r=$("view").getBoundingClientRect();H=Math.round(Math.max(420,Math.min(760,W*r.height/Math.max(1,r.width))));cvs.width=W;cvs.height=H;GY=H-118}
function hud(){
  $("hc").textContent=`♥ ${st.got}/${HS.length}`;
  $("lv").textContent=`BAB ${Math.min(N,st.seen.filter(Boolean).length+1)}/${N}`;
  $("pf").style.width=Math.min(100,st.px/END*100)+"%";
}
function reset(){
  Object.assign(st,{px:60,dir:1,mode:"auto",hold:0,fr:0,ft:0,dlg:false,seen:[],joined:GI<0,got:0,rain:0,pet:0});
  st.ax=GI<0?30:S[GI].x+34;
  HS=[];for(let x=200;x<END-140;x+=130)if(!S.some(b=>Math.abs(b.x-x)<110))HS.push({x,y:GY-90-(x/130%2)*20,got:false});
  fx=Array.from({length:60},(_,i)=>({x:Math.random()*W,y:Math.random()*H,v:i%2?260:150+Math.random()*60,s:i}));
  $("pb").querySelectorAll("i").forEach(i=>i.remove());S.forEach(b=>{const i=el("i");i.style.left=b.x/END*100+"%";$("pb").append(i)});
  $("ba").setAttribute("aria-pressed","true");talk(false);clearInterval(ty);ty=null;hud();
}

/* ----- Dialog ----- */
let ci=0,li=0,ty=null,full="";
const lbl=()=>$("dl-b").textContent=li<S[ci].dialog.length-1?"LANJUT ▶":S[ci].akhir?"BUKA UNDANGAN ▶":"JALAN ▶";
function talk(on){$("pad").classList.toggle("talk",on);$("dl-b").hidden=!on;$("dlg").hidden=!on}
function openDlg(i){st.dlg=true;ci=i;li=0;$("dl-hh").textContent=`${S[i].tahun} · ${S[i].judul}`;talk(true);line()}
function line(){
  full=S[ci].dialog[li];let n=0;$("dl-t").textContent="";$("dl-b").textContent="▶▶ PERCEPAT";$("dl-n").textContent=`${li+1}/${S[ci].dialog.length}`;clearInterval(ty);
  ty=setInterval(()=>{n++;$("dl-t").textContent=full.slice(0,n);if(n>=full.length){clearInterval(ty);ty=null;lbl()}},24);
}
function adv(){
  if(!st.dlg)return;
  if(ty){clearInterval(ty);ty=null;$("dl-t").textContent=full;lbl();return}
  if(li<S[ci].dialog.length-1){li++;line();return}
  talk(false);st.dlg=false;st.seen[ci]=true;if(S[ci].gabung)st.joined=true;hud();
  if(S[ci].akhir)goFinal();
}
$("dlg").onclick=adv;$("dl-b").onclick=adv;

/* ----- Kontrol ----- */
const hold=(id,d)=>{const b=$(id),on=e=>{e.preventDefault();st.mode="manual";st.hold=d;$("ba").setAttribute("aria-pressed","false")},off=()=>{if(st.hold===d)st.hold=0};
  b.addEventListener("pointerdown",on);["pointerup","pointerleave","pointercancel"].forEach(t=>b.addEventListener(t,off))};
hold("bl",-1);hold("br",1);
$("ba").onclick=()=>{st.mode="auto";st.hold=0;$("ba").setAttribute("aria-pressed","true")};
addEventListener("keydown",e=>{
  if(!$("s-play").classList.contains("on"))return;
  if(e.code==="Space"||e.code==="Enter"){if(st.dlg){e.preventDefault();adv()}}
  if(e.code==="ArrowRight"||e.code==="ArrowLeft"){e.preventDefault();st.mode="manual";st.hold=e.code==="ArrowRight"?1:-1;$("ba").setAttribute("aria-pressed","false")}});
addEventListener("keyup",e=>{if(e.code==="ArrowRight"||e.code==="ArrowLeft")st.hold=0});
addEventListener("resize",()=>{if(st.run)size()});

/* ----- Musik chiptune ----- */
let au,ctx,timer,mus=false,step=0;const NT=[523,659,784,659,587,740,880,740,523,659,784,1047,988,784,659,784];
function blip(f,d,v){if(!ctx)return;try{const o=ctx.createOscillator(),gn=ctx.createGain(),t=ctx.currentTime;o.type="square";o.frequency.value=f;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(ctx.destination);o.start(t);o.stop(t+d)}catch{}}
function setMus(on){mus=on;["mus","mus2"].forEach(i=>$(i).setAttribute("aria-pressed",on));clearInterval(timer);if(DATA.musik){au||=Object.assign(new Audio(DATA.musik),{loop:true,volume:.6});on?au.play().catch(()=>setMus(false)):au.pause();return}try{if(on){ctx||=new AudioContext();ctx.resume();timer=setInterval(()=>blip(NT[step++%NT.length]/2,.2,.025),230)}}catch{mus=false;["mus","mus2"].forEach(i=>$(i).setAttribute("aria-pressed",false))}}
$("mus").onclick=$("mus2").onclick=()=>setMus(!mus);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&mus)setMus(false)});

/* ----- Layar undangan ----- */
const show=id=>{document.querySelectorAll(".scr").forEach(s=>s.classList.toggle("on",s.id===id));$("app").classList.toggle("wide",id==="s-final");scrollTo(0,0)};
function confetti(){for(let i=0;i<26;i++){const f=el("span",{className:"fx",textContent:["💗","✨","🌸","💍","🎉"][i%5]});f.style.left=Math.random()*100+"%";f.style.animationDuration=3+Math.random()*3+"s";f.style.animationDelay=Math.random()*1.5+"s";document.body.append(f);setTimeout(()=>f.remove(),7000)}}
const pad2=n=>String(Math.max(0,n)).padStart(2,"0");
const STAGES=[["st-salam","✉","SALAM"],["st-mempelai","♥","YANG BERBAHAGIA"],["st-waktu","⏱","WAKTU"],["st-acara","⚑","ACARA"],["st-dress","♦","DRESS"],["st-kisah","★","KISAH"],["st-galeri","▣","GALERI"],["st-rsvp","●","RSVP"],["st-ucapan","✎","UCAPAN"],["st-amplop","✚","AMPLOP"]];
let built=false,cdT=null;

function chest(open){const c=$("chc").getContext("2d");c.clearRect(0,0,24,20);
  const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  r(2,10,20,9,"#a0643a");r(2,10,20,2,"#c98f4f");r(2,18,20,1,"#6b4423");r(10,10,4,9,"#ffd23f");
  if(open){r(2,2,20,5,"#7a4b2a");r(2,6,20,2,"#c98f4f");r(6,7,12,4,"#ffd23f");r(8,6,2,2,"#fff");r(14,7,2,2,"#fff");}
  else{r(2,5,20,6,"#b5763f");r(2,5,20,2,"#c98f4f");r(10,5,4,6,"#ffd23f");r(11,9,2,2,"#6b4423")}}

function renderHS(list){
  const rk=i=>i===0?"1ST":i===1?"2ND":i===2?"3RD":(i+1)+"TH";
  $("hs").replaceChildren(...(list.length?list:[{nama:"-",pesan:"Belum ada ucapan. Jadilah yang pertama!"}]).map((u,i)=>el("li",{},[
    el("span",{className:"rk",textContent:rk(i)}),
    el("div",{},[el("b",{textContent:u.nama},u.hadir?[el("small",{textContent:u.hadir.toUpperCase()})]:[]),el("p",{textContent:u.pesan})])])));
}

function tick(){
  const t=new Date(DATA.acara[0].mulai)-Date.now();
  if(t<=0){["d","h","m","s"].forEach(k=>$("cd-"+k).textContent="00");$("cdx").textContent="GAME ON! HARI BAHAGIA TELAH TIBA";clearInterval(cdT);return}
  const s=Math.floor(t/1000);
  $("cd-d").textContent=pad2(Math.floor(s/86400));$("cd-h").textContent=pad2(Math.floor(s%86400/3600));
  $("cd-m").textContent=pad2(Math.floor(s%3600/60));$("cd-s").textContent=pad2(s%60);
  $("cdx").textContent="PRESS START PADA "+fmt(DATA.acara[0].mulai,{day:"numeric",month:"long",year:"numeric"}).toUpperCase();
}

function openLB(src,label){
  $("lbc").replaceChildren(src?el("img",{src,alt:label}):el("div",{className:"ph",textContent:label}));
  if($("lb").showModal)$("lb").showModal();else $("lb").setAttribute("open","");
}
$("lbx").onclick=()=>$("lb").close?$("lb").close():$("lb").removeAttribute("open");
$("lb").addEventListener("click",e=>{if(e.target===$("lb"))$("lbx").onclick()});

function buildFinal(){
  /* stage yang dimatikan dihapus, nomor stage disusun ulang */
  if(PLUS.R.ucapan===false&&$("st-ucapan"))$("st-ucapan").remove();
  if(DATA.dress&&DATA.dress.aktif===false&&$("st-dress"))$("st-dress").remove();
  document.querySelectorAll(".map .stg").forEach((g,i)=>{const n=String(i+1).padStart(2,"0");g.querySelector(".node").textContent=n;g.querySelector("header small").textContent="STAGE "+n});
  STAGES.splice(0,STAGES.length,...STAGES.filter(x=>$(x[0])));
  const a0=DATA.acara[0],a1=DATA.acara.at(-1),W2=DATA.wanita,P2=DATA.pria;
  /* sampul */
  const c=$("cc").getContext("2d");
  c.fillStyle="#ffd23f";c.fillRect(30,24,8,86);c.fillRect(162,24,8,86);c.fillRect(30,18,140,8);
  for(let i=0;i<12;i++){c.fillStyle=i%2?"#ff6b9d":"#4caf50";c.fillRect(40+i*10,26,6,6+(i%3)*3)}
  spr(c,"alya",58,40,5,0,false);spr(c,"raka",102,40,5,0,true);heart(c,93,36,2,"#ff6b9d");
  $("cdate").textContent=fmt(a0.mulai,{day:"2-digit",month:"2-digit",year:"numeric"}).replace(/\D+/g," · ");
  /* salam & ayat */
  $("salam").textContent=DATA.salam;$("pembuka").textContent=DATA.pembuka;
  $("ayat-ar").textContent=DATA.ayat.ar;$("ayat-id").textContent="“"+DATA.ayat.arti+"”";$("ayat-src").textContent=DATA.ayat.sumber;
  /* pilih pemain */
  const card=(p,who,tag,cls)=>{const cv=el("canvas",{width:64,height:112});spr(cv.getContext("2d"),who,0,0,8,0,false);
    return el("article",{className:"pl "+cls},[el("span",{className:"tag",textContent:tag}),cv,el("b",{textContent:p.nama}),
      el("p",{className:"par",textContent:`${p.anak} dari Bapak ${p.ayah} & Ibu ${p.ibu}`}),
      ...(p.ig?[el("a",{href:"https://instagram.com/"+p.ig,target:"_blank",rel:"noopener",textContent:"@"+p.ig})]:[]),
      el("div",{className:"bars"},p.stat.map(([k,v])=>el("span",{},[k,el("i",{textContent:"■".repeat(v)+"□".repeat(5-v),ariaLabel:v+" dari 5"})])))])};
  $("sel").append(card(W2,"alya","P1","p1"),el("span",{className:"vs",textContent:"♥"}),card(P2,"raka","P2","p2"));
  /* kalender & acara */
  const gd=iso=>new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g,"");
  $("gcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(`Pernikahan ${A} & ${B}`)+`&dates=${gd(a0.mulai)}/${gd(a1.selesai)}&location=`+encodeURIComponent(a0.tempat+", "+a0.alamat);
  DATA.acara.forEach((a,i)=>$("events").append(el("article",{className:"pc lv"},[
    el("span",{className:"no",textContent:"1-"+(i+1)}),
    el("div",{style:"display:grid;gap:4px"},[el("h3",{textContent:a.judul.toUpperCase()}),el("b",{textContent:tgl(a.mulai)}),
      el("span",{textContent:`${jam(a.mulai)} – ${jam(a.selesai)} ${DATA.labelZona}`}),
      el("span",{className:"mute",textContent:a.tempat+", "+a.alamat}),
      el("a",{className:"px w",textContent:"BUKA MAPS",target:"_blank",rel:"noopener",href:a.maps||"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a.tempat+", "+a.alamat)})])])));
  /* dress code */
  if($("st-dress")){DATA.dress.warna.forEach(([h,n])=>{const d=el("div");d.style.background=h;$("inv").append(el("figure",{},[d,el("figcaption",{textContent:n})]))});
  $("dress").textContent=DATA.dress.teks;}
  /* kisah */
  DATA.bab.forEach((b,i)=>$("saves").append(el("details",{open:i===0},[
    el("summary",{},[el("em",{textContent:"FILE "+(i+1)}),el("span",{textContent:`${b.tahun} · ${b.judul}`}),el("i",{textContent:"▶",ariaHidden:"true"})]),
    el("p",{textContent:b.dialog.join(" ")})])));
  /* galeri */
  const cols=["#ff6b9d","#4d8bff","#4ecdc4","#ffd23f","#8a6fb5","#ff9a6b"];
  const fotos=DATA.galeri.length?DATA.galeri:Array(6).fill("");
  fotos.forEach((src,i)=>{const lab="FOTO "+(i+1),b=el("button",{type:"button",ariaLabel:"Lihat "+lab,textContent:src?"":lab});
    b.style.backgroundImage=src?`url("${src}")`:`repeating-linear-gradient(45deg,${cols[i%6]} 0 12px,${cols[(i+2)%6]} 12px 24px)`;
    b.onclick=()=>openLB(src,lab);$("gal").append(b)});
  /* amplop */
  $("amplop-t").textContent=DATA.amplop;chest(false);
  PLUS.rekening().forEach(r=>{const num=el("b",{textContent:r.nomor});
    const btn=PLUS.salin(el("button",{className:"px g",type:"button",textContent:"SALIN NOMOR"}),r.nomor,"SALIN NOMOR","TERSALIN ✓","TEKAN LAMA UNTUK SALIN",num);
    $("loot").append(el("article",{className:"pc bank "+r.jenis},[el("span",{className:"mute",textContent:(r.jenis==="ewallet"?"E-WALLET · ":"")+r.bank}),num,el("span",{className:"mute",textContent:"a.n. "+r.nama}),btn]))});
  const qr=PLUS.qris();
  if(qr)$("loot").append(el("article",{className:"pc qris"},[el("h3",{textContent:"QRIS"}),el("img",{src:qr.src,alt:"Kode QRIS"+(qr.nama?" a.n. "+qr.nama:""),loading:"lazy"}),
    el("span",{className:"mute",textContent:qr.nama?"a.n. "+qr.nama:"Pindai dengan aplikasi bank atau e-wallet"}),el("a",{className:"px w",href:qr.src,download:"QRIS",target:"_blank",rel:"noopener",textContent:"UNDUH QRIS"})]));
  const kd=PLUS.kado();
  if(kd){const al=el("span",{className:"mute",textContent:kd.alamat+(kd.telp?" · "+kd.telp:"")});
    $("loot").append(el("article",{className:"pc"},[el("h3",{textContent:"KIRIM KADO"}),el("b",{textContent:kd.nama}),al,
      PLUS.salin(el("button",{className:"px w",type:"button",textContent:"SALIN ALAMAT"}),kd.nama+"\n"+kd.alamat+(kd.telp?"\n"+kd.telp:""),"SALIN ALAMAT","TERSALIN ✓","TEKAN LAMA UNTUK SALIN",al)]))}
  /* live streaming & video */
  const lv=PLUS.live();
  if(lv){$("live").hidden=false;$("live").append(el("article",{className:"pc live"},[el("h3",{},[el("span",{className:"dot",textContent:"● LIVE"})," "+(lv.judul||"SIARAN LANGSUNG").toUpperCase()]),
    el("p",{textContent:lv.ket||"Tidak bisa datang? Tonton hari bahagia kami secara online."}),
    el("a",{className:"px",href:lv.url,target:"_blank",rel:"noopener",textContent:(lv.platform?"TONTON DI "+lv.platform:"TONTON SIARAN").toUpperCase()})]))}
  const vd=PLUS.vid(),vEl=vd&&PLUS.video(vd.url,vd.judul);
  if(vEl){$("video").hidden=false;$("video").append(el("h3",{className:"vh",textContent:"▶ "+(vd.judul||"VIDEO").toUpperCase()}),vEl)}
  $("chest").onclick=()=>{const o=$("loot").hidden;$("loot").hidden=!o;$("chest").setAttribute("aria-expanded",o);chest(o);$("chest").querySelector("span").textContent=o?"▼ TUTUP PETI":"▶ BUKA PETI";if(o&&mus)blip(1568,.15,.05)};
  /* penutup */
  $("penutup").textContent=DATA.penutup;$("salam2").textContent=DATA.salamPenutup;
  $("credits").append(el("p",{},[el("small",{textContent:"KAMI YANG BERBAHAGIA"}),`${W2.panggilan} & ${P2.panggilan}`]),
    ...DATA.keluarga.map((k,i)=>el("p",{},[el("small",{textContent:i?"KELUARGA MEMPELAI PRIA":"KELUARGA MEMPELAI WANITA"}),k])));
  const tm=PLUS.turut();
  if(tm)$("credits").append(el("p",{},[el("small",{textContent:"TURUT MENGUNDANG"}),...tm.flatMap((n,i)=>i?[el("br"),n]:[n])]));
  /* navigasi + penanda stage */
  STAGES.forEach(([id,ic,lab])=>$("snav").append(el("a",{href:"#"+id},[el("b",{textContent:ic,ariaHidden:"true"}),lab])));
  $("snav").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();$(a.getAttribute("href").slice(1)).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const i=STAGES.findIndex(s=>s[0]===e.target.id);
    e.target.classList.add("seen");$("fst").textContent=`STAGE ${pad2(i+1)}/${STAGES.length}`;
    $("snav").querySelectorAll("a").forEach((a,j)=>a.classList.toggle("cur",j===i));
    const cur=$("snav").children[i];cur.scrollIntoView({block:"nearest",inline:"center"})}),{rootMargin:"-40% 0px -55% 0px"});
  STAGES.forEach(([id])=>io.observe($(id)));
}
function goFinal(){
  st.run=false;talk(false);
  $("fh").textContent=HS.length&&st.got?`KENANGAN TERKUMPUL ♥ ${st.got}/${HS.length}`:"";
  if(!built){built=true;buildFinal()}
  clearInterval(cdT);tick();cdT=setInterval(tick,1000);
  show("s-final");confetti();
}
/* Ucapan & RSVP: tersimpan di server bila undangan dibuka dari dashboard online */
PLUS.pasang({ render:renderHS, qr:{judul:"PLAYER PASS",warna:"#1b1f3b",ket:"Tunjukkan QR ini ke penerima tamu saat datang. Simpan tangkapan layarnya."},
  teks:{kirim:"MENGIRIM…",nama:"Isi nama kamu terlebih dahulu.",ok:"+1 COIN! Konfirmasi kamu sudah kami terima.",okWa:"+1 COIN! Konfirmasi diterima. Bila perlu, kabari juga lewat WhatsApp.",
    lokal:"+1 COIN! Satu langkah lagi: kirim konfirmasi lewat WhatsApp.",pratinjau:"PRATINJAU: konfirmasi tidak dikirim ke server.",waOk:"KABARI LEWAT WHATSAPP",waLokal:"LANJUT DI WHATSAPP"},
  terkirim:()=>{if(mus)blip(1319,.12,.05)} });

/* ----- Alur ----- */
function play(){clearInterval(cdT);show("s-play");size();reset();st.run=true;st.last=performance.now();requestAnimationFrame(loop);setMus(true)}
$("start").onclick=play;
document.querySelectorAll("[data-replay]").forEach(b=>b.onclick=play);
document.querySelectorAll("[data-final]").forEach(b=>b.onclick=goFinal);
