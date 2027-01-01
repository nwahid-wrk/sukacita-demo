/* Gaya Petualangan: ilustrasi datar, tokoh memakai foto mempelai dalam bingkai bermahkota. Dimuat setelah gaya-game.js. */
window.GAYA = (S_) => {
const { D, $, el } = S_;
const FOTO = {};
function lukis(w) {
const { st, S, END, hx, mx, cs, g, kata, A, B } = w;
let W, H, GY, tt, cam = 0, HS, fx;
function rp(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function heartP(c,cx,cy,s,col){c.save();c.translate(cx,cy);c.scale(s,s);c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-14,-4,-8,-14,0,-6);c.bezierCurveTo(8,-14,14,-4,0,6);c.fillStyle=col;c.fill();c.restore()}
/* foto mempelai mengikuti posisi dan zoom dari dashboard */
for (const [k, p] of [["raka", D.pria], ["alya", D.wanita]]) if (p.foto) { const im = new Image(); im.onload = () => { FOTO[k] = Object.assign(im, { p: p.foto }); judul(); }; im.src = p.foto.src; }
function potret(c, who, R) {
  const im = FOTO[who], { x = 50, y = 50, z = 1 } = im.p, k = Math.max(2 * R / im.naturalWidth, 2 * R / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k, ox = -R + 2 * R * x / 100, oy = -R + 2 * R * y / 100;
  c.translate(ox, oy); c.scale(z, z); c.translate(-ox, -oy); c.drawImage(im, -R - (w - 2 * R) * x / 100, -R - (h - 2 * R) * y / 100, w, h);
}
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
  if(im){potret(c,who,R)}
  else{const lg=c.createLinearGradient(-R,-R,R,R);lg.addColorStop(0,t.latar[0]);lg.addColorStop(1,t.latar[1]);c.fillStyle=lg;c.fillRect(-R,-R,2*R,2*R);
    c.fillStyle="#fff";c.font=`700 ${R*1.25}px "Dancing Script",cursive`;c.textAlign="center";c.textBaseline="middle";c.fillText((t.nama[0]||""),0,2)}
  c.restore();
  c.beginPath();c.arc(0,0,R,0,7);c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1.5;c.stroke();
  c.beginPath();c.arc(0,0,R+5,0,7);c.strokeStyle=t.cincin[2];c.lineWidth=1.2;c.stroke();
  /* permata kecil di bingkai */
  [-.75,-.25].map(a=>a*Math.PI).concat([.25*Math.PI,.75*Math.PI]).forEach(a=>{c.beginPath();c.arc(Math.cos(a)*(R+2.5),Math.sin(a)*(R+2.5),2,0,7);c.fillStyle="#fffaf0";c.fill()});
  /* mahkota */
  c.save();c.translate(0,-R+3);c.rotate(-.12*(who==="alya"?-1:1));(who==="raka"?crownKing(c,1):crownQueen(c,1.3));c.restore();
  /* pita nama */
  c.font='700 11px "Baloo 2",sans-serif';let nw=c.measureText(t.nama).width+16;if(nw>96){c.font=`700 ${Math.max(6,880/(nw-16)).toFixed(1)}px "Baloo 2",sans-serif`;nw=c.measureText(t.nama).width+16}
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

function judul() {
  const c = $("tc").getContext("2d"), k = { top: hx(S[0].langit[0]), bot: hx(S[0].langit[1]), gr: hx(S[0].tanah) };
  bg(c, 360, 300, 200, k, 0, 0); person(c, "raka", 122, 262, 0, 1, false, 1.5); person(c, "alya", 238, 262, 0, -1, false, 1.5); heartP(c, 180, 170, 2.2, "#ff7a8a");
}
document.fonts?.ready.then(judul);

/* ---------- tempat di tiap bab ---------- */
const rr=(x,y,w,h,r,c)=>{rp(g,Math.round(x-cam),y,w,h,r);g.fillStyle=c;g.fill()};
const ci=(x,y,r,c)=>{g.beginPath();g.arc(x-cam,y,r,0,7);g.fillStyle=c;g.fill()};
const tri=(x1,y1,x2,y2,x3,y3,c)=>{g.beginPath();g.moveTo(x1-cam,y1);g.lineTo(x2-cam,y2);g.lineTo(x3-cam,y3);g.closePath();g.fillStyle=c;g.fill()};
const tx=(s,x,y,c,z)=>{g.fillStyle=c;g.font=`700 ${z}px "Baloo 2",sans-serif`;g.textAlign="center";g.fillText(s,x-cam,y)};
const L={
  taman(x){
    rr(x-206,GY-90,14,90,6,"#8a5a34");ci(x-199,GY-116,36,"#3fae6a");ci(x-220,GY-100,27,"#34a05f");ci(x-178,GY-100,27,"#34a05f");
    rr(x-74,GY-42,148,42,9,"#c9822f");rr(x-84,GY-118,168,26,12,"#ff7a8a");for(let i=0;i<5;i++)rr(x-76+i*34,GY-118,17,26,8,"#fff");
    rr(x-72,GY-98,6,58,3,"#8a5a34");rr(x+66,GY-98,6,58,3,"#8a5a34");rr(x-46,GY-152,92,28,14,"#fff");tx(kata("taman"),x,GY-132,"#1f2a44",16);
    ["#4d8bff","#ffc94d","#ff7a8a","#5ed1b1"].forEach((c,i)=>rr(x-58+i*15,GY-62,11,20+(i%2)*4,3,c));
    rr(x+98,GY-38,38,38,7,"#d9a066");rr(x+106,GY-72,32,34,7,"#e4b277");rr(x+114,GY-72,16,6,3,"#b27a3c");
  },
  kedai(x){
    rr(x-98,GY-176,196,176,16,"#a8654f");rr(x-110,GY-132,220,26,13,"#ff6b6b");for(let i=0;i<9;i++)ci(x-96+i*24,GY-106,12,i%2?"#fff":"#ff6b6b");
    rr(x-78,GY-98,66,62,12,"#ffe9a8");rr(x-48,GY-98,4,62,0,"#e0b866");rr(x-78,GY-70,66,4,0,"#e0b866");
    rr(x+16,GY-92,50,92,12,"#5a3a30");ci(x+56,GY-48,3,"#ffc94d");rr(x-60,GY-168,120,32,16,"#1f2a44");tx(kata("kedai"),x,GY-146,"#ffc94d",20);
    for(let i=0;i<3;i++)ci(x-46+i*10,GY-110-((tt*14+i*5)%14),3,"rgba(255,255,255,.7)");
    rr(x+126,GY-114,88,10,5,"#5aa0ff");rr(x+132,GY-104,5,104,2,"#8a99b8");rr(x+202,GY-104,5,104,2,"#8a99b8");rr(x+138,GY-36,56,8,4,"#a0643a");
    rr(x-140,GY-80,5,80,2,"#333");ci(x-137,GY-86,10,"rgba(255,201,77,.9)");
  },
  stasiun(x){
    const t0=x-560+((tt*70)%1200);
    rr(t0,GY-108,290,72,20,"#ef5b5b");rr(t0,GY-78,290,9,0,"#fff");for(let i=0;i<6;i++)rr(t0+16+i*44,GY-100,32,24,7,"#cfe9ff");rr(t0+262,GY-100,34,56,14,"#c94545");for(let i=0;i<5;i++)ci(t0+36+i*58,GY-32,10,"#2a2f45");
    rr(x-142,GY-154,284,18,9,"#5a6b8c");rr(x-130,GY-138,10,138,5,"#8a99b8");rr(x+120,GY-138,10,138,5,"#8a99b8");
    rr(x-64,GY-202,128,38,19,"#2b6cb0");tx(kata("stasiun"),x,GY-176,"#fff",20);ci(x,GY-120,16,"#fff");ci(x,GY-120,13,"#e8f0ff");rr(x-1.5,GY-130,3,10,1,"#1f2a44");rr(x,GY-121,8,3,1,"#1f2a44");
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
    rr(x-62,GY-224,124,36,18,"#1f2a44");tx((A[0]||"")+" & "+(B[0]||""),x,GY-199,"#ffc94d",20);
    [[x-168,"#ff7a8a"],[x+168,"#5ed1b1"],[x+190,"#ffc94d"]].forEach(([bx,c],i)=>{const by=GY-190-Math.sin(tt*1.5+i)*8;g.strokeStyle="rgba(31,42,68,.4)";g.lineWidth=1.5;g.beginPath();g.moveTo(bx-cam,by+20);g.lineTo(bx-cam,GY-60);g.stroke();g.beginPath();g.ellipse(bx-cam,by,15,19,0,0,7);g.fillStyle=c;g.fill()});
  }
};
function gambar(){
  ({W,H,GY,tt,HS,fx}=w);
  cam=Math.max(0,Math.min(END+60-W,st.px-Math.max(130,W*.32)));
  bg(g,W,H,GY,w.warna(),cam,tt);
  S.forEach(b=>{if(Math.abs(b.x-cam-W/2)<W/2+260)(L[b.lokasi]||L.taman)(b.x)});
  HS.forEach(h=>{if(!h.got&&Math.abs(h.x-cam-W/2)<W/2+80){const y=h.y+Math.sin(tt*4+h.x)*5;g.fillStyle="rgba(255,255,255,.5)";g.beginPath();g.arc(h.x-cam,y,15,0,7);g.fill();heartP(g,h.x-cam,y,1.25,"#ff5f7e")}});
  const FY=GY+68,mv=!st.dlg&&(st.mode==="auto"||st.hold!==0),amv=(st.joined&&mv)||Math.abs(st.ax-st.tx)>3;
  [["alya",st.ax,amv,st.joined?st.dir:-1],["raka",st.px,mv,st.dir]].sort((a,b)=>a[1]-b[1]).forEach(([w,x,m,f])=>person(g,w,x-cam,FY,st.ph+(w==="alya"?.6:0),f,m,1.2));
  if(st.joined)heartP(g,(st.px+st.ax)/2-cam,FY-150+Math.sin(tt*3)*4,1,"rgba(255,122,138,.9)");
  if(st.rain>.02){g.fillStyle="rgba(40,60,100,"+st.rain*.15+")";g.fillRect(0,0,W,H);g.strokeStyle="rgba(225,238,255,.85)";g.lineWidth=1.5;g.beginPath();fx.slice(0,Math.floor(st.rain*60)).forEach(p=>{g.moveTo(p.x,p.y);g.lineTo(p.x-3,p.y+13)});g.stroke()}
  if(st.pet>.02){g.fillStyle="#ff9fb4";fx.slice(0,Math.floor(st.pet*40)).forEach(p=>{g.beginPath();g.ellipse(p.x+Math.sin(tt*2+p.s)*14,p.y,6,3.5,tt+p.s,0,7);g.fill()})}
}
return { gambar, judul };
}

const bulan = (d, b) => d.toLocaleDateString(b === 'en' ? 'en-GB' : 'id-ID', { month: 'short', timeZone: 'UTC' });
let tiket = [];
function susun(w) {
  for (const s of ['wanita', 'pria']) if (!D[s].foto) $('foto-' + s).textContent = (D[s].panggilan || '').trim()[0] || '';
  tiket = [...document.querySelectorAll('#events .acara')].map((k, i) => {
    const a = D.acara[i], d = new Date(a.tanggal + 'T00:00:00Z'), [h3, tgl, jam, tpt, ...lain] = [...k.children], maps = k.querySelector('a'), alamat = lain.find((n) => n.tagName === 'P'), W = el('small'), P = el('small'), bl = el('span');
    const isi = el('div', { className: 'main' }, [h3, el('p', { className: 'route' }, [el('span', { textContent: w.A }), el('i'), el('span', { textContent: '♥' }), el('i'), el('span', { textContent: w.B })]), el('div', { className: 'row' }, [W, jam, tgl]), a.tempat && el('div', { className: 'row' }, [P, tpt, alamat])]);
    maps?.classList.add('w');
    k.replaceWith(el('article', { className: 'tk' }, [isi, el('div', { className: 'stub' }, [bl, el('b', { textContent: d.getUTCDate() }), el('span', { textContent: d.getUTCFullYear() }), el('i')])]), el('div', { className: 'tkb' }, maps ? [maps] : []));
    return [W, P, bl, d];
  });
  document.querySelectorAll('.bank').forEach((b) => {
    const btn = [...b.querySelectorAll('.btn')], biasa = !b.querySelector('.qris') && !b.querySelector('[data-t=kirimKado]'); btn.forEach((n) => n.classList.add('w'));
    if (biasa) { const isi = [...b.children].filter((n) => !btn.includes(n)); b.className = 'bk'; b.replaceChildren(el('span', { className: 'cp' }), el('div', {}, isi), ...btn); }
    else { b.className = 'kartu'; b.prepend(el('span', { className: 'tape' })); }
  });
}
return window.PERMAINAN(S_, {
  jarak: 88, lukis, susun,
  // dunia melebar di tablet dan desktop, tetap 360 di HP
  ukuran(lebar, tinggi) { const ar = Math.max(0.3, lebar / tinggi), W = Math.round(Math.max(360, Math.min(1200, 560 * ar))); return [W, Math.round(Math.max(420, Math.min(760, W / ar)))]; },
  skor(dapat, semua) { $('stamp').hidden = !dapat; $('fh').textContent = `${dapat}/${semua}`; },
  terjemah(bhs, T) { for (const [W, P, bl, d] of tiket) { W.textContent = T.waktu; P.textContent = T.tempat; bl.textContent = bulan(d, bhs); } },
});
};
