import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {asset} from '../utils/asset';
import {socials} from '../data/content';
import {href} from '../hooks/useRoute';
import {startScene} from './elastic';

// Label, sprite, desktop and mobile centres & sizes, angle, collision radius.
const items=[
 ['Leather football',0,[9,17,11.8],[13,17,22],-12,.43],
 ['Croissant',3,[28,26,10],[39,27,19],-9,.38],
 ['Chrome star',1,[42,12,7],[56,11,13],12,.40],
 ['Robot hand',7,[65,20,10],[81,22,22],28,.405],
 ['Moroccan ceramics',2,[89,16,9.5],null,12,.445],
 ['Bab Mansour',4,[10,52,10.6],[14,78,22],-10,.396],
 ['Code keys','keys',[88,52,11.6],[83,70,23],-16,.34],
 ['Camera',5,[25,80,11],[43,82,20],-13,.43],
 ['Floppy disk',8,[52,77,6.6],[15,34,11],14,.46],
 ['Audio cable',6,[75,80,11.2],[76,88,18],14,.43],
 ['Match plan','play',[38,67,5.6],null,13,.44],
 ['North star',1,[79,35,3.8],null,-8,.39]
];
export function Token({id}){
 if(id==='play')return <svg viewBox="0 0 100 100" aria-hidden="true" className="diagram" fill="none" stroke="#1b3576" strokeLinecap="round" strokeWidth="3.1">
   <path d="M22 84Q6 63 17 51T44 52Q64 68 76 14m-12 8 13-9 5 15" strokeDasharray="4 6"/>
   <path d="M36 17l11 12m-12 0 11-13M64 73l11 11m-12 0 12-11M64 22l13-10 6 14"/><circle cx="23" cy="82" r="8" fill="#1b3576"/><circle cx="54" cy="55" r="9"/>
 </svg>;
 if(id==='keys')return <img alt="" draggable="false" src={asset('/objects/keys.svg')}/>;
 return <span className="cut" aria-hidden="true" style={{backgroundPosition:(id%3)*50+'% '+Math.floor(id/3)*50+'%'}}/>;
}

export default function Collage({gravity}){
 const host=useRef(null),engine=useRef(null),initial=useRef(gravity);
 useLayoutEffect(()=>{
   engine.current=startScene(host.current,items,initial);
   return ()=>engine.current.stop();
 },[]);
 useEffect(()=>{engine.current.toggle(gravity)},[gravity]);
 return <section className="sky" ref={host} aria-label="Ali’s floating collection">
   <h1>Yo! I’m <br/>Ali Anass</h1>
   {items.map(([name,id])=><button type="button" className="relic" key={name} aria-label={'Throw '+name}><Token id={id}/></button>)}
   <svg className="filament" preserveAspectRatio="none">
     <path className="strand" />
     <circle cx="4" r="3.6"/><circle cx="99.65%" r="3.6"/>
     <path className="pull" tabIndex="0" role="button" aria-label="Pluck the elastic line"/>
   </svg>
 </section>;
}

const notes=[
 {title:'About me',photo:'stadium-allianz-arena.jpg',cap:'A day in Munich',stamp:4,mark:'MEKNÈS',code:'MA',label:'Home',
  story:<>Salam, I’m Ali Anass Amradouch. I grew up in <i>Meknès</i> and now live in <i>Nantes</i>. I build AI agents at Sopra Steria Next and study football through data.</>,link:href.work,action:'My work'},
 {title:'Match days',photo:'stadium-metropolitano.jpg',cap:'Madrid, match day',stamp:0,mark:'MADRID',code:'ES',label:'Football',
  story:<>The first time I saw Barça play was at the Metropolitano in Madrid. On <i>Ali Decodes</i> I break down what happens between passes, from defensive lines to the spaces teams leave open.</>,link:socials[3].href,action:'Ali Decodes'},
 {title:'Hackathons',photo:'codmai-talent-arena.jpg',cap:'On stage in Barcelona',stamp:8,mark:'BARCELONA',code:'ES',label:'Building',
  story:<>At Talent Arena in Barcelona, my teammates and I presented <i>CodmAI</i>. You can ask a question in everyday language and get an answer from football data. We placed second.</>,link:href.project('codmai'),action:'See CodmAI'},
 {title:'After hours',photo:'paris-ai-hackathon.jpg',cap:'Paris AI Hackathon',stamp:6,mark:'PARIS',code:'FR',label:'Radio',
  story:<>What if AI agents ran a radio station? Adnane and I built <i>Next Radio</i> at the Paris AI Hackathon. It’s one of the projects I make away from the day job.</>,link:href.fun,action:'Side projects'}
];
export function Postcard({ask}){
 const [index,show]=useState(0),n=notes[index];
 const turn=dir=>show(v=>(v+notes.length+dir)%notes.length);
 return <section className="correspondence" id="about" aria-label="About Me" tabIndex="-1">
  <article className="postcard">
   <button className="film" onClick={()=>turn(1)} aria-label="Next photograph">
    <span className="print" key={n.photo}><img loading="lazy" src={asset('/media/'+n.photo)} alt={n.cap}/><span>{n.cap}</span></span>
   </button>
   <div className="post-text" aria-live="polite">
    <div key={index}><h2>{n.title}</h2><p>{n.story}</p>
    <a className="script-link" href={n.link}>{n.action}</a></div>
    <div className="turn"><button aria-label="Previous postcard" onClick={()=>turn(-1)}>←</button><span>0{index+1} / 04</span><button aria-label="Next postcard" onClick={()=>turn(1)}>→</button></div>
   </div>
   <div className="postmarks">
    <button className="franc" onClick={()=>turn(1)} aria-label="Next stamp"><span>{n.mark}</span><Token id={n.stamp}/><b>{n.code} • {index+1}</b></button>
    <svg viewBox="0 0 202 108" className="postmark" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
     <circle cx="54" cy="54" r="49"/><circle cx="54" cy="54" r="44"/><path id="post-circle" d="M19 54a35 35 0 0 1 70 0" stroke="none"/>
     <text fill="currentColor" stroke="none" fontSize="12" letterSpacing="2"><textPath href="#post-circle" startOffset="50%" textAnchor="middle">NANTES</textPath></text>
     <text x="54" y="61" fill="currentColor" stroke="none" fontSize="16" textAnchor="middle">44 000</text>
     <path d="M12 43H96M12 68H96M51 83l3-6 3 6 6 1-5 4 1 6-5-3-6 3 2-6-5-4Z"/>
     {[26,37,48,59,70].map(y=><path key={y} d={'M98 '+y+'q21 13 47 0t55 0'}/>)}
    </svg>
    <button className="stub" onClick={ask} aria-label="Ask AliLLM about Ali"><span>ADMIT ONE</span><strong>Ask AliLLM ↗</strong><i/></button>
   </div>
  </article>
 </section>;
}

export function FunRibbon(){
 const [pause,setPause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const line=useRef(null);
 useLayoutEffect(()=>{pause?line.current.pauseAnimations():line.current.unpauseAnimations()},[pause]);
 return <div className="fair">
  <h1 className="word-wave" aria-label="Fun" onPointerMove={e=>{
    if(e.pointerType!=='mouse'||pause||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const rect=e.currentTarget.getBoundingClientRect();
    line.current.style.transform='translateX('+((.5-(e.clientX-rect.left)/rect.width)*85)+'px)';
  }} onPointerLeave={()=>line.current.style.transform=''}>
   <svg ref={line} viewBox="0 -22 1500 283" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><path id="track" d="M-750 141 Q-562.5 31 -375 141 T0 141 T375 141 T750 141 T1125 141 T1500 141 T1875 141 T2250 141 T2625 141"/></defs>
    <use href="#track" transform="translate(0 22)" fill="none" stroke="#62bfc2" strokeWidth="3"/>
    <use href="#track" transform="translate(0 27)" fill="none" stroke="#62bfc2" strokeWidth="1"/>
    {Array.from({length:16},(_,i)=><text key={i} className="ride" fontStyle={i%2?'italic':'normal'} fill={i%2?'#10797b':'#1d2121'}>
       <textPath href="#track" startOffset={i*228}>Fun<animate attributeName="startOffset" values={i*228+';'+(i-2)*228} dur="7s" repeatCount="indefinite"/></textPath>
      </text>)}
   </svg>
  </h1>
  <div className="fair-note"><p>Side projects, hackathons and experiments.</p>
   <button aria-label={pause?'Play Fun animation':'Pause Fun animation'} onClick={()=>{setPause(!pause)}}><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d={pause?'M3 1L15 8L3 15Z':'M3 2H6V14H3ZM10 2H13V14H10Z'}/></svg></button>
  </div>
 </div>;
}
