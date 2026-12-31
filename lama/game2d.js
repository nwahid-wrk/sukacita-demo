/* ===== Ubah bagian ini untuk menyesuaikan undangan =====
   lokasi: "taman" | "kedai" | "stasiun" | "rumah" | "gedung"
   cuaca: "cerah" | "senja" | "hujan" | "bintang" | "kelopak"
   foto mempelai: isi path foto wajah, mis. "foto/alya.jpg" (sebaiknya persegi, wajah di tengah).
          Foto tampil di bingkai bulat bermahkota (ratu untuk wanita, raja untuk pria). Kosongkan untuk menampilkan inisial.
   gabung:true = Alya menunggu di titik ini lalu ikut berjalan; akhir:true = titik terakhir
   musik: kosongkan file untuk memakai musik contoh. Isi file dengan path mp3, mis. "musik/lagu-kami.mp3".
          Tiap bab boleh punya musik sendiri (opsional); lagu berganti saat perjalanan mendekati bab itu. */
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
if(tamu){$("guest").hidden=false;$("guest").textContent="Untuk "+tamu.slice(0,60);$("nama").value=tamu.slice(0,60)}

/* ----- Warna dan bentuk dasar ----- */
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const cs=a=>`rgb(${a.map(Math.round)})`;
const dk=(h,t)=>cs(mx(hx(h),[0,0,0],t));
function rp(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function heartP(c,cx,cy,s,col){c.save();c.translate(cx,cy);c.scale(s,s);c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-14,-4,-8,-14,0,-6);c.bezierCurveTo(8,-14,14,-4,0,6);c.fillStyle=col;c.fill();c.restore()}
/* Foto mempelai: dimuat dari DATA.*.foto; bila kosong atau gagal dimuat, tampil inisial */
const FOTO={};
[["raka",DATA.pria],["alya",DATA.wanita]].forEach(([k,p])=>{FOTO[k]=null;if(p.foto){const im=new Image();im.onload=()=>{FOTO[k]=im;drawTitle()};im.src=p.foto}});
const TEMA={
  raka:{nama:B,cincin:["#fff1a8","#e0a82e","#a8741a"],latar:["#b9d4ff","#5f83d6"],pita:"#2f6fe4"},
  alya:{nama:A,cincin:["#fff0f3","#f2b8c6","#d98ca0"],latar:["#ffd1d9","#e98aa0"],pita:"#ff7a8a"}
};
/* Mahkota raja: lima puncak, beludru merah, permata */
function crownKing(c,s){
  c.save();c.scale(s,s);
  const gold=c.createLinearGradient(0,-34,0,0);gold.addColorStop(0,"#fff1a8");gold.addColorStop(.5,"#ffc94d");gold.addColorStop(1,"#d9921f");
  c.beginPath();c.moveTo(-20,-12);c.quadraticCurveTo(0,-40,20,-12);c.closePath();c.fillStyle="#d6384f";c.fill();
  c.beginPath();c.moveTo(-24,0);c.lineTo(-26,-26);c.lineTo(-15,-15);c.lineTo(-9,-32);c.lineTo(0,-17);c.lineTo(9,-32);c.lineTo(15,-15);c.lineTo(26,-26);c.lineTo(24,0);c.closePath();
  c.fillStyle=gold;c.fill();c.lineWidth=1.6;c.strokeStyle="#a8741a";c.stroke();
  rp(c,-25,-7,50,9,3);c.fillStyle="#e0a82e";c.fill();c.stroke();
  [[-26,-26],[-9,-32],[9,-32],[26,-26]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,3,0,7);c.fillStyle="#fff7d6";c.fill();c.stroke()});
  c.beginPath();c.moveTo(0,-38);c.lineTo(0,-28);c.moveTo(-4,-34);c.lineTo(4,-34);c.strokeStyle="#ffc94d";c.lineWidth=2.4;c.stroke();
  [[-15,"#2f6fe4"],[0,"#d6384f"],[15,"#5ed1b1"]].forEach(([x,col])=>{c.beginPath();c.ellipse(x,-2.5,x?3:4,3,0,0,7);c.fillStyle=col;c.fill()});
  c.restore();
}
/* Mahkota ratu: tiara melengkung, mutiara, permata hati */
function crownQueen(c,s){
  c.save();c.scale(s,s);
  const gold=c.createLinearGradient(0,-30,0,0);gold.addColorStop(0,"#fff6c9");gold.addColorStop(1,"#e6b04a");
  c.beginPath();c.moveTo(-24,0);c.quadraticCurveTo(-24,-12,-16,-14);c.quadraticCurveTo(-10,-14,-8,-20);c.quadraticCurveTo(0,-34,8,-20);c.quadraticCurveTo(10,-14,16,-14);c.quadraticCurveTo(24,-12,24,0);
  c.quadraticCurveTo(0,-6,-24,0);c.closePath();c.fillStyle=gold;c.fill();c.lineWidth=1.4;c.strokeStyle="#b3812a";c.stroke();
  c.beginPath();c.moveTo(-18,-4);c.quadraticCurveTo(-14,-11,-10,-4);c.moveTo(10,-4);c.quadraticCurveTo(14,-11,18,-4);c.strokeStyle="#b3812a";c.lineWidth=1.2;c.stroke();
  [-20,-14,-8,8,14,20].forEach(x=>{c.beginPath();c.arc(x,-1.8-(Math.abs(x)<10?1:0),1.9,0,7);c.fillStyle="#fffaf0";c.fill()});
  [[-16,-17],[16,-17],[0,-32]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,2.6,0,7);c.fillStyle="#fffaf0";c.fill();c.strokeStyle="#d9b26a";c.lineWidth=1;c.stroke()});
  heartP(c,0,-17,.62,"#ff5f7e");
  c.restore();
}
/* Karakter: foto dalam bingkai bulat bermahkota. x = tengah di layar, fy = garis tanah, ph = fase langkah, face = 1 (kanan) / -1 (kiri) */
function person(c,who,x,fy,ph,face,mv,sc){
  const t=TEMA[who],R=28,bob=mv?Math.abs(Math.sin(ph))*6:0,tilt=mv?Math.sin(ph)*.07*face:0;
  c.save();c.translate(x,fy);c.scale(sc,sc);
  c.fillStyle="rgba(0,0,0,"+(.18-bob*.012)+")";c.beginPath();c.ellipse(0,0,22-bob*.6,5,0,0,7);c.fill();
  c.translate(0,-48-bob);c.rotate(tilt);
  /* cahaya lembut di belakang bingkai */
  c.beginPath();c.arc(0,0,R+9,0,7);c.fillStyle="rgba(255,255,255,.35)";c.fill();
  /* bingkai cincin emas */
  const ring=c.createLinearGradient(-R,-R,R,R);ring.addColorStop(0,t.cincin[0]);ring.addColorStop(.5,t.cincin[1]);ring.addColorStop(1,t.cincin[2]);
  c.beginPath();c.arc(0,0,R+5,0,7);c.fillStyle=ring;c.fill();
  c.save();c.beginPath();c.arc(0,0,R,0,7);c.clip();
  const im=FOTO[who];
  if(im){const k=Math.max(2*R/im.naturalWidth,2*R/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;c.drawImage(im,-w/2,-h/2,w,h)}
  else{const lg=c.createLinearGradient(-R,-R,R,R);lg.addColorStop(0,t.latar[0]);lg.addColorStop(1,t.latar[1]);c.fillStyle=lg;c.fillRect(-R,-R,2*R,2*R);
    c.fillStyle="#fff";c.font=`700 ${R*1.25}px "Dancing Script",cursive`;c.textAlign="center";c.textBaseline="middle";c.fillText(t.nama[0],0,2)}
  c.restore();
  c.beginPath();c.arc(0,0,R,0,7);c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1.5;c.stroke();
  c.beginPath();c.arc(0,0,R+5,0,7);c.strokeStyle=t.cincin[2];c.lineWidth=1.2;c.stroke();
  /* permata kecil di bingkai */
  [-.75,-.25].map(a=>a*Math.PI).concat([.25*Math.PI,.75*Math.PI]).forEach(a=>{c.beginPath();c.arc(Math.cos(a)*(R+2.5),Math.sin(a)*(R+2.5),2,0,7);c.fillStyle="#fffaf0";c.fill()});
  /* mahkota */
  c.save();c.translate(0,-R+3);c.rotate(-.12*(who==="alya"?-1:1));(who==="raka"?crownKing(c,1):crownQueen(c,1.3));c.restore();
  /* pita nama */
  c.font='700 11px "Baloo 2",sans-serif';const nw=c.measureText(t.nama).width+16;
  rp(c,-nw/2,R+1,nw,16,8);c.fillStyle=t.pita;c.fill();c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";c.fillText(t.nama,0,R+9.5);
  c.restore();
}

/* Latar: langit, matahari atau bulan, awan, bukit, tanah, jalan */
function hill(c,w,gy,cm,par,amp,col,per,ph){c.beginPath();c.moveTo(0,gy);for(let x=0;x<=w;x+=10)c.lineTo(x,gy-amp*.6-amp*.4*Math.sin((x+cm*par)/per+ph)-amp*.2*Math.sin((x+cm*par)/(per*.43)));c.lineTo(w,gy);c.closePath();c.fillStyle=col;c.fill()}
function bg(c,w,h,gy,k,cm,t){
  const gr=c.createLinearGradient(0,0,0,gy);gr.addColorStop(0,cs(k.top));gr.addColorStop(1,cs(k.bot));c.fillStyle=gr;c.fillRect(0,0,w,h);
  const night=(k.top[0]+k.top[1]+k.top[2])/3<120;
  if(night){c.fillStyle="#fff";for(let i=0;i<40;i++){c.globalAlpha=.5+.5*Math.sin(t*2+i);c.beginPath();c.arc((i*97)%w,(i*53)%Math.max(60,gy-170),1.5,0,7);c.fill()}c.globalAlpha=1;
    c.fillStyle="#fff7d6";c.beginPath();c.arc(w-70,84,22,0,7);c.fill();c.fillStyle=cs(k.top);c.beginPath();c.arc(w-61,78,19,0,7);c.fill()}
  else{const sun=k.top[0]>190&&k.top[2]<170?"#ffb36b":"#fff2a6";c.fillStyle=sun;c.globalAlpha=.3;c.beginPath();c.arc(w-70,92,46,0,7);c.fill();c.globalAlpha=1;c.beginPath();c.arc(w-70,92,26,0,7);c.fill();
    c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<6;i++){const x=((i*210-cm*.3)%(w+160)+w+160)%(w+160)-80,y=44+(i*37)%90;[[0,0,20],[24,-8,17],[46,0,19],[22,6,17]].forEach(([a,b,r])=>{c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()})}}
  hill(c,w,gy,cm,.25,100,cs(mx(k.gr,[0,0,0],.28)),70,0);hill(c,w,gy,cm,.5,64,cs(mx(k.gr,[0,0,0],.14)),40,2);
  const gg=c.createLinearGradient(0,gy,0,h);gg.addColorStop(0,cs(mx(k.gr,[255,255,255],.1)));gg.addColorStop(1,cs(mx(k.gr,[0,0,0],.2)));c.fillStyle=gg;c.fillRect(0,gy,w,h-gy);
  c.fillStyle=cs(mx(k.gr,[232,216,176],.6));c.fillRect(0,gy+26,w,58);
  c.fillStyle="rgba(255,255,255,.5)";for(let x=-(cm%50);x<w;x+=50){rp(c,x,gy+54,26,5,2.5);c.fill()}
  for(let x=Math.floor(cm/60)*60;x<cm+w+60;x+=60){c.fillStyle=["#ff9fb4","#fff","#ffd86b","#b8a4ff","#fff"][(x*7/60|0)%5];c.beginPath();c.arc(x-cm+((x*13)%30),gy+8+((x*3)%12),3,0,7);c.fill()}
}

/* Layar judul */
const S=DATA.bab.map((b,i)=>({...b,x:520+i*540}));
const N=S.length,END=S[N-1].x+240,SPEED=95,GI=S.findIndex(b=>b.gabung);
function drawTitle(){if(typeof S==="undefined")return;const c=$("tc").getContext("2d"),k={top:hx(S[0].langit[0]),bot:hx(S[0].langit[1]),gr:hx(S[0].tanah)};
  bg(c,360,300,200,k,0,0);person(c,"raka",122,262,0,1,false,1.5);person(c,"alya",238,262,0,-1,false,1.5);heartP(c,180,170,2.2,"#ff7a8a")}
drawTitle();if(document.fonts)document.fonts.ready.then(drawTitle);

/* ----- Dunia ----- */
const cvs=$("cv"),g=cvs.getContext("2d");
let W=360,H=520,GY=410,cam=0,tt=0;
const st={px:60,ax:0,tx:0,dir:1,mode:"auto",hold:0,ph:0,dlg:false,seen:[],joined:true,got:0,run:false,last:0,rain:0,pet:0};
let HS=[],fx=[];
function colorAt(){
  const p=st.px;let i=S.findIndex(b=>b.x>p);if(i<=0)i=i<0?N-1:0;
  const a=S[Math.max(0,i-1)],b=S[i],t=a===b?0:Math.max(0,Math.min(1,(p-a.x)/(b.x-a.x)));
  return{top:mx(hx(a.langit[0]),hx(b.langit[0]),t),bot:mx(hx(a.langit[1]),hx(b.langit[1]),t),gr:mx(hx(a.tanah),hx(b.tanah),t)};
}
const rr=(x,y,w,h,r,c)=>{rp(g,Math.round(x-cam),y,w,h,r);g.fillStyle=c;g.fill()};
const ci=(x,y,r,c)=>{g.beginPath();g.arc(x-cam,y,r,0,7);g.fillStyle=c;g.fill()};
const tri=(x1,y1,x2,y2,x3,y3,c)=>{g.beginPath();g.moveTo(x1-cam,y1);g.lineTo(x2-cam,y2);g.lineTo(x3-cam,y3);g.closePath();g.fillStyle=c;g.fill()};
const tx=(s,x,y,c,z)=>{g.fillStyle=c;g.font=`700 ${z}px "Baloo 2",sans-serif`;g.textAlign="center";g.fillText(s,x-cam,y)};
const L={
  taman(x){
    rr(x-206,GY-90,14,90,6,"#8a5a34");ci(x-199,GY-116,36,"#3fae6a");ci(x-220,GY-100,27,"#34a05f");ci(x-178,GY-100,27,"#34a05f");
    rr(x-74,GY-42,148,42,9,"#c9822f");rr(x-84,GY-118,168,26,12,"#ff7a8a");for(let i=0;i<5;i++)rr(x-76+i*34,GY-118,17,26,8,"#fff");
    rr(x-72,GY-98,6,58,3,"#8a5a34");rr(x+66,GY-98,6,58,3,"#8a5a34");rr(x-46,GY-152,92,28,14,"#fff");tx("Literasi",x,GY-132,"#1f2a44",16);
    ["#4d8bff","#ffc94d","#ff7a8a","#5ed1b1"].forEach((c,i)=>rr(x-58+i*15,GY-62,11,20+(i%2)*4,3,c));
    rr(x+98,GY-38,38,38,7,"#d9a066");rr(x+106,GY-72,32,34,7,"#e4b277");rr(x+114,GY-72,16,6,3,"#b27a3c");
  },
  kedai(x){
    rr(x-98,GY-176,196,176,16,"#a8654f");rr(x-110,GY-132,220,26,13,"#ff6b6b");for(let i=0;i<9;i++)ci(x-96+i*24,GY-106,12,i%2?"#fff":"#ff6b6b");
    rr(x-78,GY-98,66,62,12,"#ffe9a8");rr(x-48,GY-98,4,62,0,"#e0b866");rr(x-78,GY-70,66,4,0,"#e0b866");
    rr(x+16,GY-92,50,92,12,"#5a3a30");ci(x+56,GY-48,3,"#ffc94d");rr(x-60,GY-168,120,32,16,"#1f2a44");tx("Kopi",x,GY-146,"#ffc94d",20);
    for(let i=0;i<3;i++)ci(x-46+i*10,GY-110-((tt*14+i*5)%14),3,"rgba(255,255,255,.7)");
    rr(x+126,GY-114,88,10,5,"#5aa0ff");rr(x+132,GY-104,5,104,2,"#8a99b8");rr(x+202,GY-104,5,104,2,"#8a99b8");rr(x+138,GY-36,56,8,4,"#a0643a");
    rr(x-140,GY-80,5,80,2,"#333");ci(x-137,GY-86,10,"rgba(255,201,77,.9)");
  },
  stasiun(x){
    const t0=x-560+((tt*70)%1200);
    rr(t0,GY-108,290,72,20,"#ef5b5b");rr(t0,GY-78,290,9,0,"#fff");for(let i=0;i<6;i++)rr(t0+16+i*44,GY-100,32,24,7,"#cfe9ff");rr(t0+262,GY-100,34,56,14,"#c94545");for(let i=0;i<5;i++)ci(t0+36+i*58,GY-32,10,"#2a2f45");
    rr(x-142,GY-154,284,18,9,"#5a6b8c");rr(x-130,GY-138,10,138,5,"#8a99b8");rr(x+120,GY-138,10,138,5,"#8a99b8");
    rr(x-64,GY-202,128,38,19,"#2b6cb0");tx("Stasiun",x,GY-176,"#fff",20);ci(x,GY-120,16,"#fff");ci(x,GY-120,13,"#e8f0ff");rr(x-1.5,GY-130,3,10,1,"#1f2a44");rr(x,GY-121,8,3,1,"#1f2a44");
    rr(x+40,GY-38,62,9,4,"#a0643a");rr(x+46,GY-30,7,30,3,"#6b4423");rr(x+90,GY-30,7,30,3,"#6b4423");
  },
  rumah(x){
    rr(x-86,GY-106,172,106,8,"#ffd9b0");tri(x-110,GY-102,x,GY-188,x+110,GY-102,"#d65a4a");rr(x+50,GY-176,18,44,3,"#b24a3d");
    rr(x-17,GY-72,34,72,15,"#8a5a34");rr(x-68,GY-86,38,38,9,"#ffe28a");rr(x+30,GY-86,38,38,9,"#ffe28a");rr(x-50,GY-86,3,38,0,"#e0b866");rr(x+48,GY-86,3,38,0,"#e0b866");
    for(let i=0;i<8;i++)rr(x-200+i*11,GY-30,7,30,3,"#fff");rr(x-202,GY-22,86,5,2,"#fff");
    ci(x-120,GY-12,16,"#3fae6a");ci(x+100,GY-12,18,"#34a05f");for(let i=0;i<5;i++)ci(x+88+i*10,GY-18+(i%2)*6,4,"#ff9fb4");
    rr(x+130,GY-110,5,110,2,"#333");ci(x+132,GY-116,11,"rgba(255,201,77,.95)");
  },
  gedung(x){
    rr(x-140,GY-160,280,160,14,"#fff7ec");rr(x-150,GY-176,300,26,13,"#ffc94d");for(let i=0;i<5;i++)rr(x-124+i*52,GY-142,14,142,7,"#f1e3c8");
    rr(x-80,GY-140,18,140,9,"#ffc94d");rr(x+62,GY-140,18,140,9,"#ffc94d");
    g.beginPath();g.arc(x-cam,GY-140,71,Math.PI,0);g.strokeStyle="#ffc94d";g.lineWidth=16;g.stroke();
    for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI,px=x+Math.cos(a)*71,py=GY-140+Math.sin(a)*71;ci(px,py+8,6,i%2?"#4caf50":"#3fae6a");ci(px,py+16,4,"#ff7a8a")}
    rr(x-62,GY-224,124,36,18,"#1f2a44");tx(A[0]+" & "+B[0],x,GY-199,"#ffc94d",20);
    [[x-168,"#ff7a8a"],[x+168,"#5ed1b1"],[x+190,"#ffc94d"]].forEach(([bx,c],i)=>{const by=GY-190-Math.sin(tt*1.5+i)*8;g.strokeStyle="rgba(31,42,68,.4)";g.lineWidth=1.5;g.beginPath();g.moveTo(bx-cam,by+20);g.lineTo(bx-cam,GY-60);g.stroke();g.beginPath();g.ellipse(bx-cam,by,15,19,0,0,7);g.fillStyle=c;g.fill()});
  }
};
function draw(){
  cam=Math.max(0,Math.min(END+60-W,st.px-Math.max(130,W*.32)));
  bg(g,W,H,GY,colorAt(),cam,tt);
  S.forEach(b=>{if(Math.abs(b.x-cam-W/2)<W/2+260)(L[b.lokasi]||L.taman)(b.x)});
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-cam-W/2)<W/2+80){const y=h.y+Math.sin(tt*4+h.x)*5;g.fillStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(h.x-cam,y,15,0,7);g.fill();heartP(g,h.x-cam,y,1.25,"#ff5f7e")}});
  const FY=GY+68,mv=!st.dlg&&(st.mode==="auto"||st.hold!==0),amv=(st.joined&&mv)||Math.abs(st.ax-st.tx)>3;
  [["alya",st.ax,amv,st.joined?st.dir:-1],["raka",st.px,mv,st.dir]].sort((a,b)=>a[1]-b[1]).forEach(([w,x,m,f])=>person(g,w,x-cam,FY,st.ph+(w==="alya"?.6:0),f,m,1.2));
  if(st.joined)heartP(g,(st.px+st.ax)/2-cam,FY-150+Math.sin(tt*3)*4,1,"rgba(255,122,138,.9)");
  if(st.rain>.02){g.fillStyle="rgba(40,60,100,"+st.rain*.15+")";g.fillRect(0,0,W,H);g.strokeStyle="rgba(225,238,255,.85)";g.lineWidth=1.5;g.beginPath();fx.slice(0,Math.floor(st.rain*60)).forEach(p=>{g.moveTo(p.x,p.y);g.lineTo(p.x-3,p.y+13)});g.stroke()}
  if(st.pet>.02){g.fillStyle="#ff9fb4";fx.slice(0,Math.floor(st.pet*40)).forEach(p=>{g.beginPath();g.ellipse(p.x+Math.sin(tt*2+p.s)*14,p.y,6,3.5,tt+p.s,0,7);g.fill()})}
}
function update(dt){
  tt+=dt;let v=0;
  if(!st.dlg)v=st.mode==="auto"?1:st.hold;
  if(v){st.px=Math.max(30,Math.min(END,st.px+v*SPEED*dt));st.dir=v;st.ph+=dt*9}
  S.forEach((b,i)=>{if(!st.dlg&&!st.seen[i]&&st.px>=b.x-30){st.px=b.x-30;openDlg(i)}});
  st.tx=st.joined?st.px-st.dir*88:S[GI].x+88;st.ax+=(st.tx-st.ax)*Math.min(1,dt*4);
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-st.px)<28){h.got=true;st.got++;hud();blip(1319,.12,.05)}});
  const near=S.reduce((m,b)=>Math.abs(b.x-st.px)<Math.abs(m.x-st.px)?b:m),wx=Math.abs(near.x-st.px)<430?near.cuaca:"";
  st.rain+=((wx==="hujan"?1:0)-st.rain)*Math.min(1,dt*2);st.pet+=((wx==="kelopak"?1:0)-st.pet)*Math.min(1,dt*2);
  fx.forEach(p=>{p.y+=p.v*dt;if(p.y>H){p.y=-12;p.x=Math.random()*W}});
  const want=(S[Math.min(N-1,st.seen.filter(Boolean).length)]||{}).musik||DATA.musik.file||"";if(want!==curTrack)setTrack(want);
}
function loop(n){if(!st.run)return;const dt=Math.min(.05,(n-st.last)/1000);st.last=n;update(dt);draw();requestAnimationFrame(loop)}
/* Responsif: dunia melebar di tablet/desktop (lebih banyak pemandangan), tetap 360 di HP */
function size(){const r=$("view").getBoundingClientRect(),ar=Math.max(.3,r.width/Math.max(1,r.height));
  W=Math.round(Math.max(360,Math.min(1200,560*ar)));H=Math.round(Math.max(420,Math.min(760,W/ar)));cvs.width=W;cvs.height=H;GY=H-118;
  if(fx.length)fx.forEach(p=>{if(p.x>W)p.x=Math.random()*W})}
function hud(){
  $("hc").textContent=`♥ ${st.got}/${HS.length}`;
  $("lv").textContent=`Bab ${Math.min(N,st.seen.filter(Boolean).length+1)}/${N}`;
  $("pf").style.width=Math.min(100,st.px/END*100)+"%";
}
function reset(){
  Object.assign(st,{px:60,dir:1,mode:"auto",hold:0,ph:0,dlg:false,seen:[],joined:GI<0,got:0,rain:0,pet:0});
  st.ax=GI<0?30:S[GI].x+88;
  HS=[];for(let x=200;x<END-140;x+=130)if(!S.some(b=>Math.abs(b.x-x)<110))HS.push({x,y:GY-96-(x/130%2)*22,got:false});
  fx=Array.from({length:60},(_,i)=>({x:Math.random()*W,y:Math.random()*H,v:i%2?260:150+Math.random()*60,s:i}));
  $("pb").querySelectorAll("i").forEach(i=>i.remove());S.forEach(b=>{const i=el("i");i.style.left=b.x/END*100+"%";$("pb").append(i)});
  $("ba").setAttribute("aria-pressed","true");$("dlg").hidden=true;hud();
}

/* ----- Dialog ----- */
let ci_=0,li=0,ty=null,full="";
const lbl=()=>$("dl-b").textContent=li<S[ci_].dialog.length-1?"Lanjut ▶":S[ci_].akhir?"Buka undangan ▶":"Jalan ▶";
function line(){
  full=S[ci_].dialog[li];let n=0;$("dl-t").textContent="";$("dl-b").textContent="▶";clearInterval(ty);
  ty=setInterval(()=>{n++;$("dl-t").textContent=full.slice(0,n);if(n>=full.length){clearInterval(ty);ty=null;lbl()}},24);
}
function openDlg(i){st.dlg=true;ci_=i;li=0;$("dl-y").textContent=S[i].tahun;$("dl-j").textContent=S[i].judul;$("dlg").hidden=false;line()}
function adv(){
  if(!st.dlg)return;
  if(ty){clearInterval(ty);ty=null;$("dl-t").textContent=full;lbl();return}
  if(li<S[ci_].dialog.length-1){li++;line();return}
  $("dlg").hidden=true;st.dlg=false;st.seen[ci_]=true;if(S[ci_].gabung)st.joined=true;hud();
  if(S[ci_].akhir)goFinal();
}
$("dlg").onclick=adv;

/* ----- Kontrol ----- */
const hold=(id,d)=>{const b=$(id),on=e=>{e.preventDefault();st.mode="manual";st.hold=d;$("ba").setAttribute("aria-pressed","false")},off=()=>{if(st.hold===d)st.hold=0};
  b.addEventListener("pointerdown",on);["pointerup","pointerleave","pointercancel"].forEach(t=>b.addEventListener(t,off))};
hold("bl",-1);hold("br",1);
$("ba").onclick=()=>{st.mode="auto";st.hold=0;$("ba").setAttribute("aria-pressed","true")};
addEventListener("keydown",e=>{
  if(!$("s-play").classList.contains("on"))return;
  if((e.code==="Space"||e.code==="Enter")&&st.dlg){e.preventDefault();adv()}
  if(e.code==="ArrowRight"||e.code==="ArrowLeft"){e.preventDefault();st.mode="manual";st.hold=e.code==="ArrowRight"?1:-1;$("ba").setAttribute("aria-pressed","false")}});
addEventListener("keyup",e=>{if(e.code==="ArrowRight"||e.code==="ArrowLeft")st.hold=0});
addEventListener("resize",()=>{if(st.run)size()});

/* ----- Musik: file mp3 sendiri, atau contoh romantis (Canon, piano sintetis) ----- */
let ctx,dly,timer,mus=false,step=0,au=null,curTrack="";
const mtof=m=>440*Math.pow(2,(m-69)/12);
const CH=[[36,[60,64,67,72],76],[31,[59,62,67,71],74],[33,[60,64,69,72],72],[40,[59,64,67,71],71],[29,[60,65,69,72],69],[36,[60,64,67,72],67],[29,[60,65,69,72],69],[31,[59,62,67,71],71]];
const PAT=[0,1,2,3,2,1,2,3];
function blip(f,d,v,type){if(!ctx||!mus)return;try{const o=ctx.createOscillator(),gn=ctx.createGain(),t=ctx.currentTime;o.type=type||"square";o.frequency.value=f;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn).connect(ctx.destination);o.start(t);o.stop(t+d)}catch{}}
function piano(m,d,v){if(!ctx)return;const f=mtof(m),t=ctx.currentTime;[["triangle",1,v],["sine",2,v*.35]].forEach(([ty_,k,vv])=>{const o=ctx.createOscillator(),gn=ctx.createGain();o.type=ty_;o.frequency.value=f*k;gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(vv,t+.015);gn.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(gn);gn.connect(ctx.destination);gn.connect(dly);o.start(t);o.stop(t+d+.05)})}
function synthStep(){const c=CH[(step>>3)%CH.length],i=step%8,v=(DATA.musik.volume||.5);
  piano(c[1][PAT[i]]-0,1.6,.09*v);if(i===0){piano(c[0],3,.16*v);piano(c[2],2.6,.1*v)}if(i===4)piano(c[2]-2<60?c[2]:c[2]-2,1.8,.07*v);step++}
function stopAudio(){clearInterval(timer);timer=null;if(au){au.pause();au=null}}
function startAudio(){
  stopAudio();if(!mus)return;
  try{
    if(curTrack){au=new Audio(curTrack);au.loop=true;au.volume=DATA.musik.volume||.5;au.onerror=()=>{au=null;curTrack="";startAudio()};au.play().catch(()=>{});return}
    ctx||=new AudioContext();ctx.resume();
    if(!dly){dly=ctx.createDelay(1);dly.delayTime.value=.34;const fb=ctx.createGain();fb.gain.value=.32;dly.connect(fb);fb.connect(dly);dly.connect(ctx.destination)}
    timer=setInterval(synthStep,450);
  }catch{mus=false;$("mus").setAttribute("aria-pressed","false")}
}
function setTrack(src){curTrack=src;if(mus)startAudio()}
function setMus(on){mus=on;$("mus").setAttribute("aria-pressed",on);on?startAudio():stopAudio()}
$("mus").onclick=()=>setMus(!mus);
$("mus").title=DATA.musik.file?"Musik undangan":DATA.musik.judul;
document.addEventListener("visibilitychange",()=>{if(document.hidden&&mus)setMus(false)});

/* ----- Undangan ----- */
const show=id=>{document.querySelectorAll(".scr").forEach(s=>s.classList.toggle("on",s.id===id));scrollTo(0,0)};
function confetti(){for(let i=0;i<26;i++){const f=el("span",{className:"fx",textContent:["💗","✨","🌸","💍","🎉"][i%5]});f.style.left=Math.random()*100+"%";f.style.animationDuration=3+Math.random()*3+"s";f.style.animationDelay=Math.random()*1.5+"s";document.body.append(f);setTimeout(()=>f.remove(),7000)}}
const pol=(src,ph,cap,sub,ig)=>{const f=el("div",{className:"ph",textContent:src?"":ph});if(src)f.style.backgroundImage=`url("${src}")`;
  return el("figure",{className:"pol"},[el("span",{className:"tape"}),f,...(cap?[el("h3",{textContent:cap})]:[]),...(sub?[el("p",{textContent:sub})]:[]),...(ig?[el("a",{textContent:"@"+ig,href:"https://instagram.com/"+ig,target:"_blank",rel:"noopener"})]:[])])};
let built=false,cdT=null;
function goFinal(){
  st.run=false;
  if(!built){built=true;
    [DATA.wanita,DATA.pria].forEach(p=>$("duo").append(pol(p.foto,p.panggilan[0],p.nama,p.ortu,p.instagram)));
    DATA.acara.forEach(a=>{
      const main=el("div",{className:"main"},[el("h3",{textContent:a.judul}),el("p",{className:"route"},[el("span",{textContent:A}),el("i"),el("span",{textContent:"♥"}),el("i"),el("span",{textContent:B})]),
        el("div",{className:"row"},[el("small",{textContent:"Waktu"}),el("b",{textContent:`${jam(a.mulai)} – ${jam(a.selesai)} ${DATA.labelZona}`})]),
        el("div",{className:"row"},[el("small",{textContent:"Tempat"}),el("b",{textContent:a.tempat}),el("small",{textContent:a.alamat})])]);
      const stub=el("div",{className:"stub"},[el("span",{textContent:fmt(a.mulai,{month:"short"})}),el("b",{textContent:fmt(a.mulai,{day:"numeric"})}),el("span",{textContent:fmt(a.mulai,{year:"numeric"})}),el("i")]);
      $("events").append(el("article",{className:"tk"},[main,stub]),el("div",{className:"tkb"},[el("a",{className:"bt w",textContent:"Buka Google Maps",target:"_blank",rel:"noopener",href:a.maps||"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(a.tempat+", "+a.alamat)})]))});
    const gd=iso=>new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g,""),a0=DATA.acara[0],a1=DATA.acara.at(-1);
    $("gcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(`Pernikahan ${A} & ${B}`)+`&dates=${gd(a0.mulai)}/${gd(a1.selesai)}&location=`+encodeURIComponent(a0.tempat+", "+a0.alamat);
    DATA.dresscode.warna.forEach(c=>{const i=el("i");i.style.background=c;$("dress").append(el("div",{className:"chip"},[i]))});
    DATA.galeri.forEach((o,i)=>$("gal").append(pol(o.src,"",o.ket,"")));
    PLUS.rekening().forEach(r=>{const num=el("b",{textContent:r.nomor});
      const btn=PLUS.salin(el("button",{className:"bt w",type:"button",textContent:"Salin nomor"}),r.nomor,"Salin nomor","Tersalin ✓","Tekan lama untuk menyalin",num);
      $("banks").append(el("article",{className:"bk "+r.jenis},[el("span",{className:"cp"}),el("div",{},[el("span",{textContent:(r.jenis==="ewallet"?"E-wallet · ":"")+r.bank}),num,el("span",{textContent:"a.n. "+r.nama,style:"display:block"})]),btn]))});
    const qr=PLUS.qris();
    if(qr)$("banks").append(el("article",{className:"kartu qris"},[el("span",{className:"tape"}),el("h3",{textContent:"QRIS"}),el("img",{src:qr.src,alt:"Kode QRIS"+(qr.nama?" a.n. "+qr.nama:""),loading:"lazy"}),
      el("p",{textContent:qr.nama?"a.n. "+qr.nama:"Pindai dengan aplikasi bank atau e-wallet"}),el("a",{className:"bt w",href:qr.src,download:"QRIS",target:"_blank",rel:"noopener",textContent:"Unduh QRIS"})]));
    const kd=PLUS.kado();
    if(kd){const al=el("p",{textContent:kd.alamat+(kd.telp?" · "+kd.telp:"")});
      $("banks").append(el("article",{className:"kartu kado"},[el("span",{className:"tape"}),el("h3",{textContent:"Kirim kado"}),el("b",{textContent:kd.nama}),al,
        PLUS.salin(el("button",{className:"bt w",type:"button",textContent:"Salin alamat"}),kd.nama+"\n"+kd.alamat+(kd.telp?"\n"+kd.telp:""),"Salin alamat","Tersalin ✓","Tekan lama untuk menyalin",al)]))}
    if(PLUS.ayatAr()){$("ayat-ar").textContent=PLUS.ayatAr();$("ayat-ar").hidden=false}
    const lv=PLUS.live();
    if(lv){$("live").hidden=false;$("live").append(el("article",{className:"kartu live"},[el("span",{className:"tape"}),el("span",{className:"dot",textContent:"Live"}),el("h3",{textContent:lv.judul||"Siaran langsung"}),
      el("p",{textContent:lv.ket||"Yang berhalangan hadir, ikut saksikan hari bahagia kami secara virtual."}),
      el("a",{className:"bt",href:lv.url,target:"_blank",rel:"noopener",textContent:lv.platform?"Tonton di "+lv.platform:"Tonton siaran"})]))}
    const vd=PLUS.vid(),vEl=vd&&PLUS.video(vd.url,vd.judul);
    if(vEl){$("video").hidden=false;$("video").append(el("h3",{className:"plus-h",textContent:vd.judul||"Video"}),vEl)}
    const tm=PLUS.turut();
    if(tm){$("turut").hidden=false;$("turut").append(el("p",{className:"sub",textContent:"Turut mengundang:"}),el("ul",{},tm.map(n=>el("li",{textContent:n}))))}
    const tick=()=>{const s=Math.max(0,Math.floor((new Date(DATA.acara[0].mulai)-Date.now())/1000));$("cd-d").textContent=Math.floor(s/86400);$("cd-h").textContent=Math.floor(s/3600)%24;$("cd-m").textContent=Math.floor(s/60)%60;$("cd-s").textContent=s%60};tick();cdT=setInterval(tick,1000);
  }
  $("stamp").hidden=!HS.length;$("fh").textContent=`${st.got}/${HS.length}`;
  show("s-final");confetti();
}
/* Ucapan & RSVP: tersimpan di server bila undangan dibuka dari dashboard online */
PLUS.pasang({ teks:{nama:"Isi nama kamu terlebih dahulu."},
  render:list=>$("wishes").replaceChildren(...(list.length?list.map(u=>el("div",{className:"sn"},[el("b",{textContent:u.nama}),el("small",{textContent:u.hadir}),el("p",{textContent:u.pesan})]))
    :[el("div",{className:"sn kosong"},[el("b",{textContent:"Belum ada ucapan"}),el("p",{textContent:"Jadilah yang pertama menempelkan doa di sini."})])])) });
if(PLUS.R.ucapan===false)$("wishes").hidden=true;

/* ----- Alur ----- */
function play(){show("s-play");size();reset();st.run=true;st.last=performance.now();requestAnimationFrame(loop);if(!mus)setMus(true)}
$("start").onclick=play;
$("replay").onclick=play;
document.querySelectorAll("[data-final]").forEach(b=>b.onclick=goFinal);
