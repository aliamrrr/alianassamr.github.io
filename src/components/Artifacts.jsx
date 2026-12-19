import {memo,useEffect,useRef,useId} from 'react';
import {asset} from '../utils/asset';

// Project the feedback loop in depth order. Bake the highlights once per canvas.
function Loop(){
 const ref=useRef(null);
 useEffect(()=>{
  const ctx=ref.current.getContext('2d');
  ctx.clearRect(0,0,640,640);
  const pts=Array.from({length:1200},(_,i)=>{
   const a=i/600*Math.PI;
   return [320+82*(Math.sin(a)+2*Math.sin(2*a)),308+82*(Math.cos(a)-2*Math.cos(2*a)),-Math.sin(3*a)]
  });
  // Depth buffer for a tubular spline. Surface normals catch the studio light.
  const R=56,W=640,zbuf=new Float32Array(W*W).fill(-1000);
  const buffer=ctx.createImageData(W,W),rgba=buffer.data;
  for(const [x,y,z] of pts){
   for(let j=Math.ceil(y-R);j<=y+R;j++){
    const dy=j-y,span=Math.sqrt(R*R-dy*dy);
    for(let k=Math.ceil(x-span);k<=x+span;k++){
      const dx=k-x,p=j*W+k,h=z*91+Math.sqrt(R*R-dx*dx-dy*dy);
      if(h>zbuf[p])zbuf[p]=h;
    }
   }
  }
  for(let p=0;p<W*W;p++){
   const h=zbuf[p];
   if(h===-1000)continue;
   const near=d=>Math.abs(zbuf[p+d]-h)<18?zbuf[p+d]:h;
   const x=(near(-2)-near(2))*.25,y=(near(-2*W)-near(2*W))*.25;
   const m=1/Math.sqrt(x*x+y*y+1),light=Math.max(0,(-.45*x-.7*y+.55)*m);
   const gloss=Math.pow(Math.max(0,(-.23*x-.36*y+.903)*m),22);
   const rim=(1-m)**3,fade=.83+.17*h/150;
   const v=fade*(.53+.67*light),s=gloss*160+rim*82;
   rgba[4*p]=v*316+s;rgba[4*p+1]=v*v*70+s;rgba[4*p+2]=v*12+s;rgba[4*p+3]=255;
  }
  ctx.putImageData(buffer,0,0);
 },[]);
 return <canvas aria-hidden="true" ref={ref} width="640" height="640"/>;
}

function Card(){
 const id=useId().replace(/:/g,'');
 return <svg viewBox="0 0 300 285" aria-hidden="true">
  <defs>
   <linearGradient id={id} x2=".95" y2=".38"><stop stopColor="#0d5549"/><stop offset=".22" stopColor="#168861"/><stop offset=".74" stopColor="#066d51"/><stop offset="1" stopColor="#0c4c43"/></linearGradient>
   <linearGradient id={id+'c'} x2=".92" y2=".7"><stop stopColor="#a3762f"/><stop offset=".5" stopColor="#fff5aa"/><stop offset=".85" stopColor="#cb9030"/><stop offset="1" stopColor="#fce2a4"/></linearGradient>
  </defs>
  <rect x="14" y="58" width="270" height="174" rx="12" fill="#10372c"/>
  <rect x="14" y="54" width="270" height="174" rx="12" fill={'url(#'+id+')'} stroke="#74bea1" strokeWidth="1.5"/>
  {Array.from({length:29},(_,i)=><path key={i} d={'M15 '+(100+i*3.4)+'q58 '+(-45+i*2)+' 136 0T283 '+(110+i*3.4)} fill="none" stroke="#c0eb9c" opacity=".29" strokeWidth=".8"/>)}
  <path d="M25 67H273V91H25Z" fill="#f3d64e"/>
  <text x="34" y="84" fontFamily="DM Sans" fontSize="14" fontWeight="700" fill="#104135">Assurance Maladie</text>
  <path d="M229 106v45m-23-23h46" stroke="white" strokeWidth="15"/>
  <rect x="36" y="113" width="54" height="41" rx="6" fill={'url(#'+id+'c)'} stroke="#9d7538"/>
  <path d="M54 114v10l-4 5H36m53 0H76l-4-5v-10M36 140h14l4 4v10m36-14H76l-4 4v10M50 129v11m26 0v-11m-22-5h18v20H54Z" fill="none" stroke="#805525"/>
  <path d="M34 185h58l9-13 9 23 10-11h23l6-6 7 11 7-5h31l11-19 9 34 8-15h45" fill="none" stroke="#FFF9D1" strokeWidth="3.3"/>
  <path d="M184 201Q170 171 207 161C239 154 243 202 209 206Q179 211 181 186" fill="none" stroke="#ff7451" strokeWidth="4"/>
 </svg>
}

function Film(){
 return <svg viewBox="0 0 300 285" aria-hidden="true">
  <g transform="rotate(-13 150 140)">
   <path d="M22 30H273V252H22Z" fill="#292724"/>
   <image href={asset('/media/rbfa-defensive-lines.jpg')} x="43" y="39" width="209" height="199" preserveAspectRatio="xMidYMid slice"/>
   {[26,257].map(x=><g key={x}>{Array.from({length:12},(_,i)=><rect key={i} x={x} y={38+i*18} width="12" height="9" rx="1.5" fill="#fff"/>)}</g>)}
   <path d="M47 48H74M47 48v25M247 48H220M247 48v25M47 228h25M47 228v-25M247 228h-25M247 228v-25" stroke="#fff" fill="none" strokeWidth="2"/>
   <text x="60" y="248" fontFamily="DM Sans" fill="#ffda59" fontSize="9" letterSpacing="3">RBFA   ▶   24</text>
  </g>
  <g transform="rotate(10 180 140)">
    <path d="M100 121H275V253H100Z" fill="#fffffc" stroke="#cdc7b7"/>
    <image x="106" y="127" width="163" height="119" href={asset('/media/rbfa-tactical-frame.jpg')} preserveAspectRatio="xMidYMid slice"/>
    <path d="M146 113l.6 19 75 1-3-21Z" fill="#eedfb8" opacity=".83"/>
  </g>
 </svg>
}
function Report(){
 const id=useId().replace(/:/g,'');
 return <svg viewBox="0 0 300 285" aria-hidden="true">
  <defs>
   <linearGradient id={id} x2=".6" y2="1"><stop stopColor="#fff"/><stop offset=".5" stopColor="#f9f8f2"/><stop offset="1" stopColor="#e0dfd5"/></linearGradient>
   <linearGradient id={id+'l'} x2=".74" y2=".82"><stop stopColor="#83868a"/><stop offset=".15" stopColor="#272624"/><stop offset=".32" stopColor="#fff"/><stop offset=".56" stopColor="#98958f"/><stop offset=".72" stopColor="#282723"/><stop offset=".95" stopColor="#cbc8c4"/></linearGradient>
  </defs>
  <path d="M40 43L218 8L264 229L85 263Z" fill="#2958cf" stroke="#163186" strokeWidth="2"/>
  {[3,2,1,0].map(k=><rect key={k} x="54" y="24" width="185" height="232" transform={'rotate('+(k*-4+5)+' 150 140)'} fill={'url(#'+id+')'} stroke="#bfbfb9"/>)}
  <g transform="rotate(5 150 140)">
   <text x="70" y="59" fontSize="24" fontWeight="700" fontFamily="DM Sans" letterSpacing="-1.2">ESG Report</text>
   <path d="M71 72H214" stroke="#275be0" strokeWidth="6"/>
   {Array.from({length:9},(_,i)=><g key={i} transform={'translate(70 '+(85+i*14)+')'}>
    {i===4&&<path d="M-3 -1h153v11H-3Z" fill="#ffe44b"/>}
    <path d="M0 11H150" stroke="#c4c6be"/>
    <path d="M1 4h43m15 0h19m13 0h16m19 0h18" stroke={i===4?'#252f42':'#9a9b97'} strokeWidth="3"/>
   </g>)}
   <path d="M70 222h53m-53 7h94" stroke="#a3a39c" strokeWidth="2.6"/>
   <path d="M194 31v32a6 6 0 0012 0V22a10 10 0 00-20 0v38" stroke="#73726e" fill="none" strokeWidth="3"/>
  </g>
  <path d="M215 179L274 247" stroke="#191916" strokeWidth="22" strokeLinecap="round"/>
  <path d="M213 175L238 203" stroke={'url(#'+id+'l)'} strokeWidth="24"/>
  <path d="M237 211L267 246" stroke="#756c5b" strokeWidth="3"/>
  <circle cx="181" cy="145" r="52" fill="#fff9df" stroke="#232425" strokeWidth="13"/>
  <circle cx="181" cy="145" r="54" fill="none" stroke={'url(#'+id+'l)'} strokeWidth="7"/>
  <path d="M132 135H230V155H132Z" fill="#ffe22c"/>
  <path d="M143 124h31m12 0h30m-77 21h34m10 0h38m-74 23h26m11 0h27" stroke="#393e44" strokeWidth="6"/>
  <path d="M142 136Q151 110 175 108" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" opacity=".92"/>
 </svg>
}
const Art=memo(function Art({i}){
 return [<Loop/>,<Report/>,<Film/>,<Card/>][i];
});
export default Art;
