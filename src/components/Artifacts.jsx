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

function Detector(){
 return <svg viewBox="0 0 448 316" role="img" aria-label="Vehicle detection illustration. Fourteen times faster inference on Jetson Nano." fontFamily="Inter Variable" fill="#ecf8ff">
   <rect x="2" y="2" width="444" height="312" fill="#0c253a" stroke="#68879a" strokeWidth="3"/>
   <path d="M4 48H444M4 237H444M294 48V237" stroke="#476479" fill="none"/>
   <text x="21" y="31" fontSize="18">Vehicle detection</text>
   <image href={asset('/atos-blue.png')} x="357" y="12" width="68" height="23"/>
   <g transform="translate(22 60)">
    <path d="M0 6H252V165H0Z" fill="#203d52"/>
    <path d="M0 14H252M0 157H252" stroke="#d3dddb" strokeWidth="2"/>
    <path d="M0 85H252" stroke="#d3dddb" strokeWidth="2" strokeDasharray="22 12"/>
    {[[123,51,'#ffb04c'],[68,120,'#ddeef5']].map(([x,y,c],i)=><g key={x} transform={`translate(${x} ${y})`}>
      <g transform={i?'rotate(180)':''}>
       <path d="M-25 -14H23Q37 -14 37 -6V11Q37 17 20 17H-26Q-33 17-33 9V-7Z" fill="#101d2c"/>
       <rect x="-35" y="-16" width="70" height="30" rx="8" fill={c}/>
       <path d="M-25 -11Q-29 -1-25 9L-17 7V-9ZM12 -10V8L21 11Q26 -1 21 -13Z" fill="#102535"/>
       <path d="M-16 -13H10V-10H-16ZM-16 8H10V11H-16Z" fill="#486276"/>
       <path d="M31 -10v5M31 4v5" stroke="white" strokeWidth="4"/>
       <path d="M-32 -11v5m0 9v5" stroke="#ed5636" strokeWidth="3"/>
      </g>
      <rect x="-43" y="-23" width="86" height="46" stroke="#79fac0" strokeWidth="1.5" fill="none"/>
      <path d="M-43-13v-10h10m66 0h10v10m0 26v10h-10m-66 0h-10V13" fill="none" stroke="#79fac0" strokeWidth="3"/>
    </g>)}
    <path className="edge-scan" d="M0 42H252" stroke="#65d5ff" strokeWidth="2" opacity=".62"/>
   </g>
   <text x="310" y="152" fontSize="65" letterSpacing="-5" fontFamily="Geist Variable" fill="#80fac5">14×</text>
   <text x="313" y="180" fontSize="15">faster inference</text>
   <g fontSize="17"><text x="22" y="281">Jetson Nano</text><text x="203" y="281">TensorRT</text><text x="390" y="281">ITS</text></g>
   <path d="M136 275h45l-8-7m8 7-8 7M304 275h56l-8-7m8 7-8 7" fill="none" stroke="#72eecf" strokeWidth="2"/>
 </svg>
}
function Film(){
 return <svg viewBox="0 0 300 285" aria-hidden="true">
  <g transform="rotate(-13 150 140)">
   <path d="M22 30H273V252H22Z" fill="#292724"/>
   <image href={asset('/media/rbfa-defensive-lines.jpg')} x="43" y="39" width="209" height="199" preserveAspectRatio="xMidYMid slice"/>
   {[26,257].map(x=><g key={x}>{Array.from({length:12},(_,i)=><rect key={i} x={x} y={38+i*18} width="12" height="9" rx="1.5" fill="#fff"/>)}</g>)}
   <path d="M47 48H74M47 48v25M247 48H220M247 48v25M47 228h25M47 228v-25M247 228h-25M247 228v-25" stroke="#fff" fill="none" strokeWidth="2"/>
   <text x="60" y="248" fontFamily="Inter Variable" fill="#ffda59" fontSize="9" letterSpacing="3">RBFA   ▶   24</text>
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
   <text x="70" y="59" fontSize="24" fontWeight="700" fontFamily="Inter Variable" letterSpacing="-1.2">ESG Report</text>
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
 return [<Loop/>,<Report/>,<Film/>,<Detector/>][i];
});
export default Art;
