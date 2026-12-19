// A 3½ inch shell, with a different screen print for each project.
export const labels=['AI agents','Table QA','Vision','Fraud detection'];
export const inks=['#ee4215','#ffbd00','#00aba4','#344ee9'];
const palettes=[
 ['#ff8752','#f42d03','#9d1300'],['#ffed59','#ffbb00','#a86400'],
 ['#6bfce2','#00afa0','#00675f'],['#799bff','#354fef','#171a96']
];
function Print({i}) {
 const ink='#1c211f',c=inks[i];
 return <g transform="translate(48 208)">
  <rect width="224" height="66" fill={i===3?ink:c}/>
  {i===0&&Array.from({length:10},(_,k)=><g key={k} transform={'translate('+(11+k*22.4)+' 33)'}>
   <path d="M0 -33V33" stroke={ink} strokeWidth="1.5"/>
   <ellipse rx={3+k*.86} ry={7+24*Math.abs(Math.cos(k*.51))} fill={ink}/>
   <circle r="2.7" fill="#fff5db"/>
  </g>)}
  {i===1&&Array.from({length:40},(_,k)=>{
    const x=k%10,y=Math.floor(k/10);
    return <rect key={k} x={x*22.4+1} y={y*16.5+1} width="20.4" height="14.5" fill={x===4||y===2?'#fff9dc':ink} opacity={Math.sin(x*.67+y*.8)*.32+.68}/>
  })}
  {i===2&&<>
    {Array.from({length:13},(_,k)=><ellipse key={k} cx="112" cy="33" rx={17+6*k} ry={28-k*1.6} stroke={ink} strokeWidth="1.35" fill="none"/>)}
    <circle cx="112" cy="33" r="15" fill={ink}/><circle cx="116" cy="29" r="5" fill="white"/>
    <path d="M9 22V8h16m174 0h16v14M9 44v14h16m174 0h16V44" stroke="#fff" fill="none" strokeWidth="3"/>
  </>}
  {i===3&&Array.from({length:25},(_,k)=><path key={k} d={'M0 '+(k*2.7)+'q45 -6 71 0t45 -1l12 -'+(k*1.2)+' 13 '+(k*1.6)+' 13 -'+(k*.55)+' 11 3h59'} stroke={k===20?'#ff633a':'#7798ff'} strokeWidth={k===20?3:1.55} fill="none"/>)}
 </g>
}
export default function Disk({i,job}){
 const [light,mid,dark]=palettes[i],id='disk'+i,ref=name=>'url(#'+id+name+')';
 const shape='M12 5H284L310 31V307Q310 314 302 314H12Q6 314 6 307V12Q6 5 12 5Z';
 return <svg viewBox="0 0 318 324" aria-hidden="true">
  <defs>
   <linearGradient id={id+'case'} x2=".82" y2="1">
    {[light,mid,light,mid,dark].map((c,k)=><stop key={k} offset={k*.25} stopColor={c}/>)}
   </linearGradient>
   <linearGradient id={id+'steel'} x2="1" y2=".13">
    {['#686a68','#d9dad9','#fafafa','#c6c7c7','#979795','#d0d1d1','#f5f5f5','#a0a09b','#676863'].map((c,k)=><stop key={k} offset={k/8} stopColor={c}/>)}
   </linearGradient>
   <linearGradient id={id+'paper'} x2=".16" y2="1"><stop stopColor="#fffef2"/><stop offset=".8" stopColor="#f4f1de"/><stop offset="1" stopColor="#e0decb"/></linearGradient>
   <pattern id={id+'grain'} width="5" height="7" patternUnits="userSpaceOnUse"><path d="M0 1h5M0 3h2m1 2h2" stroke="#1b1212" strokeWidth=".55" opacity=".23"/></pattern>
   <pattern id={id+'rib'} width="5" height="6" patternUnits="userSpaceOnUse"><path d="M1 0v6" stroke={dark} strokeWidth="2"/><path d="M2 0v6" stroke="#fff" opacity=".62"/></pattern>
  </defs>
  <path d={shape} transform="translate(0 4)" fill={dark} stroke={dark} strokeWidth="3"/>
  <path d={shape} stroke={dark} strokeWidth="2" fill={ref('case')}/>
  <path d={shape} transform="translate(2 2) scale(.987)" stroke={light} strokeWidth="2.7" fill="none"/>
  <path d="M16 141V60H58V9H267V40H300V139M16 106H35M282 99H300M13 145H303V280H13Z" stroke={dark} strokeWidth="3" fill="none" opacity=".38"/>
  <circle cx="158" cy="166" r="141" fill={dark} opacity=".57" stroke={light} strokeWidth="3"/>
  {Array.from({length:24},(_,j)=><circle key={j} cx="158" cy="166" r={137-j*4.1} stroke={j%4?mid:light} opacity=".29" fill="none"/>)}
  <circle cx="158" cy="166" r="48" stroke={dark} strokeWidth="4" fill={mid}/>
  <path d="M52 6H252V109Q252 116 245 116H59Q52 116 52 109Z" stroke={dark} strokeWidth="2" fill={dark} fillOpacity=".42"/>
  <path d="M56 16H240M56 106H240" stroke={light} strokeWidth="2.5"/>
  <g className="shutter">
   <path fill={ref('steel')} stroke="#555552" d="M92 4H250V107Q250 113 244 113H98Q92 113 92 107ZM186 19V100H222V19Z" fillRule="evenodd"/>
   <path d="M94 111V6H248M187 99H221V20" fill="none" stroke="white" opacity=".87" strokeWidth="2"/>
   <path d="M93 7H249V111H93ZM186 19V100H222V19Z" fill={ref('grain')} fillRule="evenodd"/>
   <text x="104" y="60" fontFamily="Arial,sans-serif" fontStyle="italic" fontWeight="900" fontSize="42" letterSpacing="-4" fill="#111" opacity=".77">HD</text>
   <text x="107" y="75" fontFamily="monospace" fontSize="9" fill="#41423f">MF  2HD</text>
  </g>
  <path d="M19 36L31 16L43 36H36V47H26V36Z" fill={dark} stroke={light}/>
  {[17,282].map((x,j)=><g key={x}>
    <rect x={x-3} y="160" width="21" height="111" fill={ref('rib')} opacity=".8"/>
    <rect x={x-2} y="282" width="22" height="24" rx="2" fill={dark} stroke={light}/>
    <rect x={x+1} y="285" width="16" height="18" fill={j?'#fff':'#242326'}/>
    {!j&&<path d="M19 291h14m-14 3h14m-14 3h14" stroke="#575757"/>}
    {[61,130].map(y=><g key={y}><circle cx={x+8} cy={y} r="5" fill={dark} stroke={light}/><circle cx={x+8} cy={y} r="3" fill={mid}/></g>)}
  </g>)}
  <rect x="39" y="128" width="239" height="184" rx="5" stroke={light} strokeWidth="2" fill={dark}/>
  <g transform="rotate(-.45 159 210)">
   <rect x="42" y="131" width="233" height="179" rx="3" fill={ref('paper')} stroke="#242518" strokeOpacity=".4"/>
   <text x="52" y="151" fontSize="12" fontFamily="monospace" fill="#292923" letterSpacing="1.2">AA / DISK 0{i+1}</text>
   <text x="265" y="151" fontSize="12" textAnchor="end" fontFamily="monospace" fill="#292923">{job.date.toUpperCase()}</text>
   <path d="M49 159H269M49 202H269" stroke="#858177"/>
   <text x="55" y="196" transform="rotate(-2 56 196)" fontFamily="Kalam,cursive" fontSize={i===3?31:38} letterSpacing="-1" fill="#13294d">{labels[i]}</text>
   <Print i={i}/>
   <text x="51" y="296" fill="#1d201e" fontFamily="Arial,sans-serif" fontSize="11" fontWeight="bold" letterSpacing=".4">3.5″  ·  1.44 MB</text>
   {Array.from({length:33},(_,k)=><rect key={k} x={165+k*3} y="282" width={1+(k*i+k*k)%3*.7} height="17" fill="#292821"/>)}
   <rect x="42" y="131" width="233" height="179" fill={ref('grain')} opacity=".26"/>
  </g>
 </svg>
}
