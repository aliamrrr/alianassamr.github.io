// Football kits painted on a 2D canvas, one per job. They become the two sides of the
// cloth in kitrail.js. Units: the shirt lives in a 1080 × 1000 box, centred on x = 540.
import { asset } from '../utils/asset';

export const BOX=[1080,1000];
const C=540;
// Half silhouettes, mirrored around the centre line.
const collar=78;
function outline(c,front){
 c.beginPath();
 c.moveTo(C-collar,40);
 c.bezierCurveTo(C-150,64,C-250,84,C-335,114);
 c.bezierCurveTo(C-384,140,C-404,170,C-420,206);
 c.lineTo(C-504,424);
 c.quadraticCurveTo(C-508,440,C-494,446);
 c.lineTo(C-366,500);
 c.quadraticCurveTo(C-352,504,C-346,490);
 c.lineTo(C-312,398);
 c.bezierCurveTo(C-300,560,C-306,760,C-318,944);
 c.quadraticCurveTo(C-318,960,C-302,962);
 c.quadraticCurveTo(C,986,C+302,962);
 c.quadraticCurveTo(C+318,960,C+318,944);
 c.bezierCurveTo(C+306,760,C+300,560,C+312,398);
 c.lineTo(C+346,490);
 c.quadraticCurveTo(C+352,504,C+366,500);
 c.lineTo(C+494,446);
 c.quadraticCurveTo(C+508,440,C+504,424);
 c.lineTo(C+420,206);
 c.bezierCurveTo(C+404,170,C+384,140,C+335,114);
 c.bezierCurveTo(C+250,84,C+150,64,C+collar,40);
 neck(c,front);
 c.closePath();
}
function neck(c,front){
 if(front)c.bezierCurveTo(C+62,112,C+34,150,C,158),c.bezierCurveTo(C-34,150,C-62,112,C-collar,40);
 else c.quadraticCurveTo(C,74,C-collar,40);
}
function sleeves(c,both=true){
 for(const s of both?[-1,1]:[-1]){
   c.moveTo(C+s*318,100);
   c.bezierCurveTo(C+s*282,200,C+s*286,310,C+s*312,402);
   c.lineTo(C+s*330,560);c.lineTo(C+s*560,500);c.lineTo(C+s*560,60);c.closePath();
 }
}
const clipTo=(c,f,draw)=>{c.save();c.beginPath();f(c);c.clip();draw();c.restore()};
// A small seeded generator, so every visit gets the same shirts.
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function cuffs(c,bands){
 // Bands run parallel to the sleeve hem and stack up towards the shoulder.
 for(const s of [-1,1]){
   let off=0;
   for(const [w,col] of bands){
     const d=off+w/2,x=-.465*s*d,y=-.884*d;
     c.strokeStyle=col;c.lineWidth=w+.8;
     c.beginPath();c.moveTo(C+s*530+x,416+y);c.lineTo(C+s*330+x,521+y);c.stroke();
     off+=w;
   }
 }
}
function collarRib(c,front,col,line){
 c.lineJoin='round';
 c.beginPath();c.moveTo(C+collar,40);neck(c,front);
 c.strokeStyle=col;c.lineWidth=46;c.stroke();
 if(line){c.beginPath();c.moveTo(C+collar+14,36);
  if(front){c.bezierCurveTo(C+80,122,C+42,172,C,182);c.bezierCurveTo(C-42,172,C-80,122,C-collar-14,36)}
  else c.quadraticCurveTo(C,98,C-collar-14,36);
  c.strokeStyle=line;c.lineWidth=5;c.stroke()}
}
function seams(c,tone){
 c.strokeStyle=tone;c.lineWidth=2.5;
 for(const s of [-1,1]){
   c.beginPath();c.moveTo(C+s*318,100);c.bezierCurveTo(C+s*282,200,C+s*286,310,C+s*312,402);c.stroke();
 }
 c.setLineDash([9,5]);c.lineWidth=2;
 c.beginPath();c.moveTo(C-314,938);c.quadraticCurveTo(C,962,C+314,938);c.stroke();
 for(const s of [-1,1]){c.beginPath();c.moveTo(C+s*486,390);c.lineTo(C+s*334,470);c.stroke()}
 c.setLineDash([]);
}
// Block numerals, drawn as one thick folded ribbon each.
const digits={
 2:[[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2]]],
 4:[[[0,0],[0,1],[1,1]],[[1,0],[1,2]]],
 5:[[[1,0],[0,0],[0,1],[1,1],[1,2],[0,2]]],
 6:[[[1,0],[0,0],[0,2],[1,2],[1,1],[0,1]]],
};
function number(c,text,y,main,edge){
 const w=128,h=152,t=66,gap=74,total=text.length*w+(text.length-1)*(gap+t);
 let x=C-total/2;
 c.save();c.lineCap='square';c.lineJoin='bevel';
 for(const pass of edge?[[t+20,edge],[t,main]]:[[t,main]]){
   let px=x;
   for(const d of text){
     for(const run of digits[d]){
       c.beginPath();run.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](px+a*w,y+b*h));
       c.strokeStyle=pass[1];c.lineWidth=pass[0];c.stroke();
     }
     px+=w+gap+t;
   }
 }
 c.restore();
}
function name(c,col,y=262){
 c.save();c.fillStyle=col;c.textAlign='center';c.textBaseline='alphabetic';
 c.font='700 82px "Inter Variable",Arial,sans-serif';
 const text='AMRADOUCH',gap=7,widths=[...text].map(l=>c.measureText(l).width+gap),total=widths.reduce((a,b)=>a+b)-gap;
 const k=430/total;
 c.translate(C-430/2,y);c.scale(k,1.06);c.textAlign='left';
 let x=0;[...text].forEach((l,i)=>{c.fillText(l,x,0);x+=widths[i]});
 c.restore();
}

/* ── The four kits ─────────────────────────────── */
// Shards in the colours of the Sopra Steria mark, rising from the hem like a nineties away shirt.
function sopra(c,front,logo){
 c.fillStyle='#fffdf8';c.fillRect(0,0,1080,1000);
 const rnd=seeded(26),cols=['#ff7a1a','#f7531d','#e8321f','#cf1a2e','#ff9a3c'],s=74;
 for(let r=0;r<15;r++)for(let k=-1;k<17;k++){
   const y=r*s*.87,x=k*s+(r%2?s/2:0);
   for(const up of [1,0]){
     const cx=x+(up?s/2:s),cy=y+s*.45,wave=640+70*Math.sin(cx/170)-cx*.12,p=(cy-wave)/290;
     if(rnd()>p)continue;
     c.fillStyle=cols[Math.min(4,Math.floor(rnd()*3+Math.min(2,p*1.5)))];
     c.beginPath();
     if(up){c.moveTo(x,y+s*.87);c.lineTo(x+s/2,y);c.lineTo(x+s,y+s*.87)}
     else{c.moveTo(x+s/2,y);c.lineTo(x+s*1.5,y);c.lineTo(x+s,y+s*.87)}
     c.closePath();c.fill();
   }
 }
 clipTo(c,sleeves,()=>{
   const g=c.createLinearGradient(0,90,0,500);g.addColorStop(0,'#ff8a24');g.addColorStop(.55,'#ee3f1f');g.addColorStop(1,'#c9172f');
   c.fillStyle=g;c.fillRect(0,0,1080,1000);
 });
 cuffs(c,[[16,'#fffdf8'],[9,'#1a1614']]);
 collarRib(c,front,'#1a1614');
 seams(c,'#00000026');
 if(front)put(c,logo,C,356,506);
 else{name(c,'#1a1614');number(c,'26',352,'#1a1614')}
}
// The table from the thesis: one row, one column, and the cell where they cross.
function alten(c,front,logo){
 c.fillStyle='#ffe100';c.fillRect(0,0,1080,1000);
 const cw=90,ch=62;
 c.fillStyle='#ffcf00';
 for(let y=0;y<17;y++)for(let x=0;x<13;x++)if((x+y)%2)c.fillRect(x*cw-45,y*ch,cw,ch);
 c.strokeStyle='#f2bd0066';c.lineWidth=2;
 for(let x=0;x<13;x++){c.beginPath();c.moveTo(x*cw-45,0);c.lineTo(x*cw-45,1000);c.stroke()}
 c.fillStyle='#0a93d8';c.fillRect(0,ch*12,1080,ch);
 c.fillStyle='#14140f';c.fillRect(cw*8-45,0,cw,1000);
 c.fillStyle='#e5202b';c.fillRect(cw*8-45,ch*12,cw,ch);
 clipTo(c,sleeves,()=>{c.fillStyle='#ffe100';c.fillRect(0,0,1080,1000)});
 cuffs(c,[[26,'#14140f'],[12,'#0a93d8']]);
 collarRib(c,front,'#14140f','#0a93d8');
 seams(c,'#7a640040');
 if(front){
   c.fillStyle='#fffdf2';c.fillRect(C-152,250,304,330);
   put(c,logo,C,415,170,[.355,.155,.28,.685]);
 }else{
   // The stripe would cross the number, so the back keeps the row only.
   c.fillStyle='#ffe100';c.fillRect(cw*8-45,0,cw,ch*12);c.fillRect(cw*8-45,ch*13,cw,400);
   c.fillStyle='#ffcf00';for(let y=0;y<17;y++)if((8+y)%2&&y!==12)c.fillRect(cw*8-45,y*ch,cw,ch);
   name(c,'#14140f');number(c,'25',352,'#14140f');
 }
}
// Four at the back, a midfield line in front: the shape the pipeline reads from the footage.
function belgium(c,front,logo){
 c.fillStyle='#c4142b';c.fillRect(0,0,1080,1000);
 c.strokeStyle='#a30d22';c.fillStyle='#a30d22';c.lineWidth=7;c.lineJoin='round';
 const bend=[0,26,30,4],mid=[-8,18,-14,20];
 for(let r=0;r<9;r++){
   const pts=[0,1,2,3].map(i=>[C+(i-1.5)*188+(r%2?36:-36),110+r*112+(r%2?mid:bend)[i]]);
   c.beginPath();pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke();
   for(const [x,y] of pts){c.beginPath();c.arc(x,y,17,0,7);c.fill()}
 }
 // Side panels
 for(const s of [-1,1]){c.fillStyle='#16120f';c.beginPath();c.moveTo(C+s*330,380);c.quadraticCurveTo(C+s*262,660,C+s*286,1000);c.lineTo(C+s*400,1000);c.lineTo(C+s*400,380);c.fill();
  c.strokeStyle='#f6c500';c.lineWidth=7;c.beginPath();c.moveTo(C+s*330,380);c.quadraticCurveTo(C+s*262,660,C+s*286,1000);c.stroke()}
 clipTo(c,sleeves,()=>{c.fillStyle='#c4142b';c.fillRect(0,0,1080,1000)});
 cuffs(c,[[18,'#16120f'],[14,'#f6c500']]);
 collarRib(c,front,'#16120f','#f6c500');
 seams(c,'#5b001055');
 if(front)put(c,logo,C,432,190);
 else{name(c,'#f6c500');number(c,'25',352,'#f6c500','#16120f')}
}
// Claims as a calm pulse, with the one that does not fit.
function insurance(c,front){
 c.fillStyle='#173a9e';c.fillRect(0,0,1080,1000);
 c.fillStyle='#22489f';
 for(let y=0;y<17;y++)for(let x=0;x<17;x++){
   const px=x*68+(y%2?34:0),py=y*62,k=5+9*Math.min(1,Math.max(0,(py-120)/760));
   c.globalAlpha=.95;c.fillStyle='#2b56c4';
   c.fillRect(px-k*1.5,py-k/2,k*3,k);c.fillRect(px-k/2,py-k*1.5,k,k*3);
 }
 c.globalAlpha=1;
 clipTo(c,sleeves,()=>{c.fillStyle='#122e80';c.fillRect(0,0,1080,1000)});
 cuffs(c,[[15,'#e4283a'],[15,'#ffffff']]);
 collarRib(c,front,'#ffffff','#e4283a');
 seams(c,'#00103a66');
 if(front){
   c.lineWidth=15;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#fff';
   const beat=x=>[[x,0],[x+14,-34],[x+30,26],[x+42,0]];
   const pts=[[215,0],...beat(300),...beat(430)];
   c.save();c.translate(0,372);
   c.beginPath();pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.lineTo(556,0);c.stroke();
   c.beginPath();c.moveTo(700,0);beat(744).forEach(([x,y])=>c.lineTo(x,y));c.lineTo(880,0);c.stroke();
   c.strokeStyle='#ff4557';c.lineWidth=17;
   c.beginPath();c.moveTo(556,0);c.lineTo(586,-148);c.lineTo(640,96);c.lineTo(668,0);c.lineTo(700,0);c.stroke();
   c.fillStyle='#ff4557';c.beginPath();c.arc(586,-176,15,0,7);c.fill();
   c.restore();
   c.fillStyle='#fff';c.textAlign='center';c.font='700 60px "Inter Variable",Arial,sans-serif';
   c.fillText('French Health',C,556,470);c.fillText('Insurance',C,620,470);
 }else{name(c,'#ffffff');number(c,'24',352,'#ffffff','#e4283a')}
}
function put(c,im,x,y,w,crop){
 if(!im)return;
 const iw=im.naturalWidth,ih=im.naturalHeight,[a,b,k,l]=crop||[0,0,1,1],h=w*(ih*l)/(iw*k);
 c.drawImage(im,a*iw,b*ih,k*iw,l*ih,x-w/2,y-h/2,w,h);
}
export const kits=[
 {paint:sopra,logo:'/sopra steria next logo.png',base:[1,.992,.972]},
 {paint:alten,logo:'/alten logo.svg',base:[1,.88,0]},
 {paint:belgium,logo:'/rbfa logo.png',base:[.77,.08,.17]},
 {paint:insurance,base:[.09,.23,.62]},
];
const load=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
function cut(size,front,draw){
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*BOX[1]/BOX[0]);
 const x=c.getContext('2d');x.scale(size/BOX[0],size/BOX[0]);
 draw(x);
 x.globalCompositeOperation='destination-in';x.fillStyle='#000';outline(x,front);x.fill();
 return c;
}
export async function paintKits(size){
 const logos=await Promise.all(kits.map(k=>k.logo?load(asset(k.logo)):null));
 await Promise.all(['700 80px "Inter Variable"'].map(f=>document.fonts.load(f,'AMRADOUCH'))).catch(()=>{});
 return kits.map((k,i)=>[true,false].map(front=>cut(size,front,c=>k.paint(c,front,logos[i]))));
}
export const silhouette=size=>cut(size,false,c=>{c.fillStyle='#000';c.fillRect(0,0,1080,1000)});
// Beech arms and a steel hook, in a 700 × 260 box with the hook's throat at (350, 34).
export function paintHanger(){
 const c=document.createElement('canvas');c.width=1050;c.height=390;
 const x=c.getContext('2d');x.scale(1.5,1.5);x.lineCap='round';x.lineJoin='round';
 for(const [w,col] of [[9,'#6d7173'],[6,'#c6cbcc'],[2,'#fbfcfc']]){
   x.strokeStyle=col;x.lineWidth=w;x.beginPath();
   x.moveTo(327,45);x.arc(350,37,24,Math.PI*.9,Math.PI*2.28);x.quadraticCurveTo(350,72,350,96);x.stroke();
 }
 const arm=new Path2D('M350 92C388 92 404 104 436 116L606 166Q632 176 622 194Q614 206 592 198L424 146C392 136 372 130 350 130C328 130 308 136 276 146L108 198Q86 206 78 194Q68 176 94 166L264 116C296 104 312 92 350 92Z');
 const g=x.createLinearGradient(0,92,0,200);g.addColorStop(0,'#edc489');g.addColorStop(.5,'#d6a05f');g.addColorStop(1,'#a86f35');
 x.fillStyle=g;x.fill(arm);
 x.save();x.clip(arm);x.strokeStyle='#8f592640';x.lineWidth=1.6;
 for(let i=0;i<16;i++){x.beginPath();x.moveTo(60,200-i*8);x.quadraticCurveTo(350,60-i*3,640,200-i*8);x.stroke()}
 x.restore();
 x.strokeStyle='#7e4f2499';x.lineWidth=1.5;x.stroke(arm);
 return c;
}
