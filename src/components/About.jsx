import {useState} from 'react';
import {asset} from '../utils/asset';
import {href} from '../hooks/useRoute';

const files=[
 {label:'Read me',photo:'portrait.jpg',cap:'Ali Anass Amradouch',title:'Salam, I’m Ali',
  text:<>I grew up in <i>Meknès</i> and live in <i>Nantes</i>. I’m an AI engineer at Sopra Steria Next. I build tools for AI agents and test where they break.</>,link:href.work,action:'Explore my work'},
 {label:'Paris',photo:'paris-ai-hackathon.jpg',cap:'Paris AI Hackathon',title:'On the air',
  text:<>Could AI agents run a radio station? Adnane and I spent the <i>Paris AI Hackathon</i> building Next Radio to find out.</>,link:href.fun,action:'More experiments'},
 {label:'Barcelona',photo:'codmai-talent-arena.jpg',cap:'CodmAI at Talent Arena',title:'On stage',
  text:<>My team took second place at <i>Talent Arena</i> in Barcelona with CodmAI. You ask it a question in plain language and it finds the answer in football data.</>,link:href.project('codmai'),action:'See CodmAI'},
 {label:'Darija',photo:'sma3ni-event-driven.png',cap:'Sma3ni architecture',title:'In my language',
  text:<>In Morocco, it’s natural to leave a voice note in <i>Darija</i>. I built Sma3ni to turn those messages into written requests and send each one to the right public service.</>,link:href.project('sma3ni'),action:'Explore Sma3ni'}
];

function Computer({file,next}){
 return <button className="machine" onClick={next} aria-label="Open the next file">
  <svg viewBox="0 0 560 540" role="img" aria-label={file.cap}>
   <defs>
    {[
     ['face','#fffcf0','#ece8db','#d4cebd','#bdb8a7'],
     ['bevel','#807b6c','#b2ac9f','#e3dfd1','#fffdf4'],
     ['side','#ccc6b8','#a8a293','#928d82','#66645c'],
     ['wire','#f5eee4','#bfb9ab','#aba597','#726f63']
    ].map(([id,...colors])=><linearGradient key={id} id={id} x2=".28" y2="1">
     {colors.map((c,k)=><stop key={c} offset={k/3} stopColor={c}/>)}
    </linearGradient>)}
    <radialGradient id="tube" r=".69"><stop stopColor="#0d443b" stopOpacity="0"/><stop offset=".76" stopColor="#163329" stopOpacity=".05"/><stop offset="1" stopColor="#071712" stopOpacity=".93"/></radialGradient>
    <pattern id="scan" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h5" stroke="#010b0d" strokeWidth="1.5" opacity=".57"/></pattern>
    <pattern id="noise" width="7" height="5" patternUnits="userSpaceOnUse"><path d="M1 0h1m1 2h2m1 2h1M1 4h1" stroke="#4d4739" opacity=".14"/></pattern>
    <clipPath id="screen"><path d="M128 77Q244 65 361 77Q378 79 379 93Q386 179 379 249Q378 263 361 265Q239 274 128 265Q113 264 111 247Q104 163 111 94Q113 79 128 77Z"/></clipPath>
   </defs>
   <g transform="rotate(-3 266 262)">
    <path d="M388 361C565 245 549 408 497 401S477 452 488 481M115 424C-28 404 43 496 101 471" stroke="#858072" fill="none" strokeWidth="7"/>
    <path d="M388 359C565 243 549 406 497 399S477 450 488 479M115 422C-28 402 43 494 101 469" stroke="#dfdad0" fill="none" strokeWidth="4"/>
    <path d="M98 410H401L394 445H105Z" fill="#534f47"/>
    <path d="M75 26L126 10H420Q435 10 443 22L464 52V395L421 425H72Z" fill="url(#side)" stroke="#908d81"/>
    <path d="M76 25L125 9H420L452 36L419 48Z" fill="url(#face)"/>
    {Array.from({length:11},(_,i)=><path key={i} d={'M438 '+(81+i*8)+'l21 -9'} stroke="#48483f" strokeWidth="4"/>)}
    <rect x="65" y="24" width="363" height="405" rx="14" fill="url(#side)" stroke="#88867b"/>
    <rect x="66" y="25" width="358" height="398" rx="13" fill="url(#face)" stroke="#fffef0" strokeWidth="3"/>
    <rect x="66" y="25" width="358" height="398" rx="13" fill="url(#noise)"/>
    <rect x="89" y="54" width="312" height="234" rx="21" fill="url(#bevel)" stroke="#c6c1af" strokeWidth="2"/>
    <rect x="101" y="66" width="288" height="211" rx="19" fill="#262b28"/>
    <g clipPath="url(#screen)">
      <image key={file.photo} className="phosphor" x="106" y="69" width="278" height="204" preserveAspectRatio="xMidYMid slice" href={asset('/media/'+file.photo)}/>
      <rect x="104" y="67" width="282" height="210" fill="url(#tube)"/>
      <rect x="104" y="67" width="282" height="210" fill="url(#scan)"/>
      <path d="M94 61H298Q148 102 106 192Z" fill="white" opacity=".12"/>
    </g>
    <path d="M220 336H394" stroke="#f8f6e8" strokeWidth="19"/>
    <path d="M220 333H394" stroke="#888373" strokeWidth="17"/>
    <path d="M222 334H392" stroke="#25241e" strokeWidth="10"/>
    <circle cx="389" cy="355" r="2.6" fill="#26241e"/>
    <rect x="95" y="323" width="41" height="42" fill="#faf7ec" stroke="#a9a495"/>
    <image href={asset('/ali-pixel.png')} x="97" y="325" width="37" height="38"/>
    <text x="146" y="350" fontFamily="Georgia,serif" fontSize="18" letterSpacing="-1" fill="#4a4941">Ali SE</text>
    <path d="M68 387H424" stroke="#777366" strokeWidth="2"/>
    <path d="M68 389H424" stroke="#fffae9"/>
    {Array.from({length:25},(_,j)=><path key={j} d={'M'+(92+j*6)+' 398v17'} stroke="#534f45" strokeWidth="3"/>)}
    <rect x="368" y="402" width="16" height="7" fill="#b3ef58" stroke="#827b69" strokeWidth="1.5"/>
   </g>
   <g transform="translate(39 445) rotate(3 200 30)">
    <path d="M10 9H397L415 65V79H-6V65Z" fill="url(#side)" stroke="#706d64"/>
    <path d="M10 0H397L415 65H-6Z" fill="url(#face)" stroke="#a8a191"/>
    <path d="M20 6H388L399 58H5Z" fill="#4a4941"/>
    {[0,1,2,3].map(r=>Array.from({length:16},(_,k)=>{
     if(r===3&&k>3&&k<11)return null;
     const x=21+k*(23+r*.42)-r*3.1,y=5+r*13;
     return <g key={k}>
      <rect x={x} y={y+2} width={r===3&&k===3?192:22} height="12" rx="2" fill="#8a867c"/>
      <rect x={x} y={y} width={r===3&&k===3?192:22} height="10" rx="2" fill={k===0&&r===0?'#ff602b':k===15||!k?'#beb7a6':'url(#face)'}/>
      {r<3&&<text x={x+8} y={y+7} fontSize="6" fill="#564f49">{['~1234567890-=',' QWERTYUIOP[]',' ASDFGHJKL'][r][k]}</text>}
     </g>
    }))}
    <g transform="translate(443 -7) rotate(-13 30 34)">
     <rect width="57" height="79" rx="13" fill="url(#side)" stroke="#777369"/>
     <rect width="53" height="72" rx="10" fill="url(#face)"/>
     <rect x="5" y="6" width="43" height="24" rx="3" fill="url(#wire)" stroke="#686051"/>
    </g>
   </g>
  </svg>
 </button>
}

export default function About({ask}){
 const [index,show]=useState(0),f=files[index];
 return <section id="about" className="desktop" aria-label="About Me" tabIndex="-1">
  <div className="hardware">
   <Computer file={f} next={()=>show((index+1)%files.length)}/>
   <span className="scribble">next file
    <svg viewBox="0 0 102 60" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.4"><path d="M94 4Q64 2 65 25T83 29C87 12 49 17 10 47M19 30L8 49L28 50"/></svg>
   </span>
  </div>
  <div className="story">
   <div className="files">{files.map((file,i)=><button type="button" key={file.label} aria-pressed={i===index} onClick={()=>show(i)}>
    <span className="folder" style={{'--n':i}}><img src={asset('/media/'+file.photo)} loading="lazy" alt=""/></span>
    <span>{file.label}</span>
   </button>)}</div>
   <div aria-live="polite">
    <div key={index} className="entry"><h2>{f.title}<em>.</em></h2>
     <p>{f.text}</p>
     <div><a className="script-link" href={f.link}>{f.action}</a><button type="button" className="script-link" onClick={ask}>Ask AliLLM</button></div>
    </div>
   </div>
  </div>
 </section>;
}
