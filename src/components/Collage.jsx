import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {asset} from '../utils/asset';
import {socials} from '../data/content';
import {href} from '../hooks/useRoute';
import {startScene} from './elastic';

// Label, sprite, desktop and mobile centres & sizes, angle, collision radius.
const items=[
 ['Leather football',0,[9,15,11.3],[13,13,22],-12,.43],
 ['Croissant in France',3,[28,25,9.3],[39,24,17],-8,.38],
 ['CatchBall robot hand',7,[62,22,10],[79,22,20],27,.4],
 ['Morocco number ten',15,[83,15,10.2],[15,33,16],14,.49],
 ['Bab Mansour in Meknès',4,[9,51,10.9],[14,76,21],-10,.41],
 ['Sticker MacBook',9,[89,52,13.2],[82,80,25],-9,.47],
 ['Hackathon pass',11,[22,80,10.1],[37,87,18],-17,.44],
 ['Munich stadium',10,[46,82,13.3],[58,72,23],-4,.42],
 ['Mint tea',16,[84,83,8.4],[61,91,12],10,.43],
 ['Ali Decodes tactics','play',[35,68,5.2],[32,69,11],11,.42],
 ['Neural network','nodes',[71,72,6.5],[84,36,12],-8,.45],
 ['Return key',14,[44,12,5.6],[52,10,11],-4,.49],
 ['Voice message','note',[18,35,5.5],[65,30,10],-11,.38],
 ['Git branches','branch',[73,35,3.8],[13,88,8],13,.42],
 ['Paper plane','plane',[60,79,4.5],null,-12,.42]
];
export function Token({id}){
 if(typeof id==='number'&&id>=9){
   const i=id-9;
   return <span aria-hidden="true" className="cut lab" style={{backgroundPosition:(i%4)*100/3+'% '+Math.floor(i/4)*100+'%'}}/>;
 }
 if(id==='branch')return <svg className="diagram" viewBox="0 0 90 90" fill="white" stroke="#181d17" strokeWidth="4" strokeLinecap="round">
    <path d="M20 14Q23 43 20 74M21 57C22 34 68 61 67 21" fill="none"/>
    <circle cx="20" cy="14" r="9"/><circle cx="21" cy="74" r="9" fill="#fd8e46"/><circle cx="67" cy="22" r="9" fill="#fbdd52"/>
 </svg>;
 if(id==='plane')return <svg className="diagram" viewBox="0 0 100 100" fill="white" stroke="#2455ae" strokeWidth="3" strokeLinejoin="round">
   <path d="M7 43L93 10L70 85L46 66L30 82L29 55Z"/><path d="M30 82L29 55L93 10L39 61Z" fill="#a5cbfb"/>
   <path d="M39 61L46 66M19 67L5 78M23 77L9 89"/>
 </svg>;
 if(id==='nodes')return <svg className="diagram" viewBox="0 0 104 90" stroke="#282c32" fill="#fff" strokeWidth="1.9" strokeLinejoin="round">
  <path d="M11 22Q29 19 50 9L93 22L49 45L93 67L48 81L11 66L50 9L93 67M11 22L49 45L11 66M11 22L48 81L93 22" fill="none"/>
  {[[11,22],[11,66],[50,9],[49,45],[48,81],[93,22],[93,67]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="6.8" ry="7.5" fill={i===3?'#ffc93b':i>4?'#97d1ca':'#fff'}/>)}
 </svg>;
 if(id==='note')return <svg className="diagram" viewBox="0 0 122 90" strokeLinecap="round" strokeLinejoin="round" stroke="#0f735e" fill="none">
   <path d="M7 26Q8 14 25 14L96 16Q116 16 115 34L113 50Q113 65 96 65L41 66L23 80L24 65Q5 65 6 49Z" fill="#e1f7e9" strokeWidth="3"/>
   {[8,21,30,13,28,21,11,26,10].map((h,i)=><path key={i} d={'M'+(26+i*8)+' '+(41-h/2)+'v'+h} strokeWidth="4"/>)}
 </svg>;

 if(id==='play')return <svg viewBox="0 0 100 100" aria-hidden="true" className="diagram" fill="none" stroke="#1b3576" strokeLinecap="round" strokeWidth="3.1">
   <path d="M22 84Q6 63 17 51T44 52Q64 68 76 14m-12 8 13-9 5 15" strokeDasharray="4 6"/>
   <path d="M36 17l11 12m-12 0 11-13M64 73l11 11m-12 0 12-11M64 22l13-10 6 14"/><circle cx="23" cy="82" r="8" fill="#1b3576"/><circle cx="54" cy="55" r="9"/>
 </svg>;
 return <span className="cut" aria-hidden="true" style={{backgroundPosition:(id%3)*50+'% '+Math.floor(id/3)*50+'%'}}/>;
}

// Five seams out of one pentagon: enough to read as a football, even at the size of a full stop.
const spoke=(i,r)=>{const a=(i*72-90)*Math.PI/180;return [(50+r*Math.cos(a)).toFixed(1),(50+r*Math.sin(a)).toFixed(1)]};
const patch=i=>[[-11,36],[11,36],[14,60],[-14,60]].map(([d,r])=>{const a=(i*72-90+d*1.25)*Math.PI/180;return (50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}).join('L');
function Marble(){
 return <svg className="marble" viewBox="0 0 100 100" aria-hidden="true">
   <circle cx="50" cy="50" r="50" fill="#ff4b24"/>
   <g className="skin" clipPath="url(#marble-edge)">
     <path d={'M'+[0,1,2,3,4].map(i=>spoke(i,17).join(' ')).join('L')+'Z'} fill="#a3210a"/>
     <path d={[0,1,2,3,4].map(i=>'M'+patch(i)+'Z').join('')} fill="#a3210a"/>
     <path d={[0,1,2,3,4].map(i=>'M'+spoke(i,17).join(' ')+'L'+spoke(i,37).join(' ')).join('')} stroke="#a3210a" strokeWidth="3" fill="none"/>
   </g>
   <circle cx="50" cy="50" r="50" fill="url(#marble-light)"/>
 </svg>;
}

// The dot of the exclamation mark carries the gravity of the page. Pull it and let go:
// it falls, lands on the line, and everything else follows. It only comes back when you shoot it.
function GravityMark({gravity,engine}){
 const ref=useRef(null),gesture=useRef(null);
 function moveDot(x,y,k=1){ref.current.querySelector('.planet').style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')'}
 function fire(x=0,y=0){
   if(gravity){engine.current.recall();return}
   const box=ref.current.closest('.sky').getBoundingClientRect(),over=box.bottom+48-innerHeight; // room to draw the line back
   if(over>1)window.scrollBy({top:over,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   engine.current.drop({x,y});
   moveDot(0,0);
 }
 function start(e){
   if(!e.isPrimary||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   if(!gravity)e.currentTarget.classList.add('aiming');
   gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0};
 }
 function aim(e){
   const g=gesture.current;
   if(!g||e.pointerId!==g.id||gravity)return;
   g.dx=Math.tanh((e.clientX-g.x)/140)*46;
   g.dy=Math.tanh((e.clientY-g.y)/135)*103;
   engine.current.lean(-g.dx*.25);
   const el=e.currentTarget;
   el.style.setProperty('--stretch',Math.max(.7,1+g.dy*.003));
   el.querySelector('.tether').setAttribute('d','M0 0 Q'+g.dx*.15+' '+g.dy*.76+' '+g.dx+' '+g.dy);
   moveDot(g.dx,g.dy,1.08);
 }
 function release(e){
   const g=gesture.current;
   if(!g||e.pointerId!==g.id)return;
   gesture.current=null;
   const el=e.currentTarget;
   el.classList.remove('aiming');
   el.style.removeProperty('--stretch');
   el.querySelector('.tether').removeAttribute('d');
   if(e.type==='pointerup')fire(g.dx,g.dy);
   else moveDot(0,0);
 }
 return <button type="button" className="bang" ref={ref} aria-label="Gravity" aria-pressed={gravity}
    title={gravity?'Shoot the dot back':'Drop the dot'}
    onPointerDown={start} onPointerMove={aim} onPointerUp={release} onPointerCancel={release}
    onLostPointerCapture={release} onClick={e=>{if(e.detail===0)fire()}}>
    <svg className="stem" viewBox="0 0 266 716" aria-hidden="true">
      <path d="M114 486L75 73Q73 47 87.5 23.5Q102 0 133 0Q165 0 178.5 23.5Q192 47 190 73L151 486Z" fill="currentColor"/>
    </svg>
    <span className="axis" aria-hidden="true">
      <svg className="trace"><path className="tether"/></svg>
      <svg className="gap" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg>
      <span className="planet"><Marble/>
        <svg className="orbit-line" viewBox="0 0 64 64" fill="none">
          <g transform="rotate(-28 32 32)">
           <path d="M18 25C-7 29-3 43 32 42S73 28 46 25" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
           <circle cx="7" cy="37" r="3.9" fill="currentColor"/>
          </g>
        </svg>
      </span>
    </span>
    <span className="ink-note" aria-hidden="true">
      <span>{gravity?'Aim here':'Drop it!'}</span>
      <svg viewBox="0 0 70 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 38C15 49 40 42 39 31C38 21 24 31 33 36C47 43 62 25 64 5M55 14L64 4L68 16"/>
      </svg>
    </span>
 </button>;
}

const Letters=({children})=>[...children].map((c,i)=>c===' '?' ':<span className="ltr" key={i}>{c}</span>);
export default function Collage({gravity,toggle}){
 const host=useRef(null),engine=useRef(null),dropped=useRef(gravity);
 useLayoutEffect(()=>{
   engine.current=startScene(host.current,items,{dropped,onChange:toggle});
   return ()=>engine.current.stop();
 },[]);
 return <section className="sky" ref={host} aria-label="Ali’s floating collection">
   <svg width="0" height="0" className="defs" aria-hidden="true"><defs>
     <clipPath id="marble-edge"><circle cx="50" cy="50" r="50"/></clipPath>
     <radialGradient id="marble-light" cx=".36" cy=".28" r=".82"><stop stopColor="#fff" stopOpacity=".5"/><stop offset=".22" stopColor="#fff" stopOpacity=".1"/><stop offset=".6" stopColor="#7d1300" stopOpacity="0"/><stop offset="1" stopColor="#5e0d00" stopOpacity=".5"/></radialGradient>
   </defs></svg>
   <h1 aria-label="Yo! I’m Ali Anass"><Letters>Yo</Letters><GravityMark gravity={gravity} engine={engine}/> <Letters>I’m</Letters> <br/><Letters>Ali Anass</Letters></h1>
   {items.map(([name,id])=><button type="button" className="relic" key={name} title={name} aria-label={'Move or throw '+name}><Token id={id}/></button>)}
   <svg className="filament" preserveAspectRatio="none">
     <path className="aim"/>
     <path className="strand" />
     <circle cx="4" r="3.6"/><circle cx="99.65%" r="3.6"/>
     <circle className="shock" r="0"/>
     <path className="pull" tabIndex="0" role="button" aria-label="Pluck the elastic line"/>
   </svg>
   <button type="button" className="dot-ball" hidden title="Pull me down, then let go" aria-label="Shoot the dot back to float the collection again"><Marble/></button>
   <span className="ball-note" aria-hidden="true"><svg viewBox="0 0 44 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M41 33C23 37 12 26 13 5M5 14L13 4L21 13"/></svg><span>Pull me down, let go</span></span>
 </section>;
}

const notes=[
 {title:'About me',photo:'stadium-allianz-arena.jpg',cap:'A day in Munich',stamp:4,mark:'MEKNÈS',code:'MA',label:'Home',
  story:<>Salam, I’m Ali Anass Amradouch. I grew up in <i>Meknès</i> and now live in <i>Nantes</i>. I build AI agents at Sopra Steria Next and study football through data.</>,link:href.work,action:'My work'},
 {title:'Match days',photo:'stadium-metropolitano.jpg',cap:'Madrid, match day',stamp:0,mark:'MADRID',code:'ES',label:'Football',
  story:<>The first time I saw Barça play was at the Metropolitano in Madrid. On <i>Ali Decodes</i> I break down what happens between passes, from defensive lines to the spaces teams leave open.</>,link:socials[3].href,action:'Ali Decodes'},
 {title:'Hackathons',photo:'codmai-talent-arena.jpg',cap:'On stage in Barcelona',stamp:11,mark:'BARCELONA',code:'ES',label:'Building',
  story:<>At Talent Arena in Barcelona, my teammates and I presented <i>CodmAI</i>. You can ask a question in everyday language and get an answer from football data. We placed second.</>,link:href.project('codmai'),action:'See CodmAI'},
 {title:'After hours',photo:'paris-ai-hackathon.jpg',cap:'Paris AI Hackathon',stamp:9,mark:'PARIS',code:'FR',label:'Radio',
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

// The last stroke of the n becomes the launch ramp for a free kick.
export function FunRibbon(){
 const host=useRef(null),ball=useRef(null),path=useRef(null),net=useRef(null),raf=useRef(0);
 function kick(){
   cancelAnimationFrame(raf.current);
   const length=path.current.getTotalLength(),now=performance.now();
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function draw(t){
     const u=still?1:Math.min(1,Math.max(0,(t-now)/1950));
     const f=u<.3?.24*(u/.3)**1.5:.24+.76*(u-.3)/.7;
     const pt=path.current.getPointAtLength(f*length);
     ball.current.setAttribute('transform','translate('+pt.x+' '+pt.y+') rotate('+f*720+')');
     if(u<1)raf.current=requestAnimationFrame(draw);
     else if(!still){
       net.current.animate([{transform:'scaleX(1)'},{transform:'scaleX(1.23)',offset:.18},{transform:'scaleX(.97)',offset:.46},{transform:'scaleX(1)'}],{duration:540,easing:'ease-out'});
       host.current.querySelector('.burst').animate([{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.2)'}],{duration:740});
     }
   }
   draw(now);
 }
 useEffect(()=>{
   const timer=setTimeout(kick,900);
   return ()=>{clearTimeout(timer);cancelAnimationFrame(raf.current)}
 },[]);
 return <div className="fair">
   <h1 aria-label="Fun"><button className="free-kick" ref={host} onClick={kick} title="Replay the free kick" aria-label="Fun · Replay the free kick">
     <svg viewBox="0 0 676 223" aria-hidden="true">
       <text x="0" y="173" className="fun-type" textLength="268" lengthAdjust="spacingAndGlyphs">Fun</text>
       <g strokeLinejoin="round" strokeLinecap="round" fill="none">
         <path d="M259 168Q298 199 341 143" stroke="#77c9c4" strokeWidth="10"/>
         <path d="M257 167Q299 195 340 142" stroke="#133d39" strokeWidth="2"/>
         <path d="M259 174Q301 207 345 148" stroke="#21524f" strokeWidth="1.6"/>
         <path d="M342 119Q407 19 474 58C547 97 430 149 450 79Q480 3 584 139" stroke="#334043" strokeDasharray="5 9" strokeWidth="2.4"/>
         <path ref={path} d="M247 83 C262 129 262 162 288 161 Q320 159 342 119 Q407 19 474 58 C547 97 430 149 450 79 Q480 3 584 139 Q596 158 609 161"/>
         <g ref={net} className="net" stroke="#184656" strokeWidth="2.4">
          <defs><pattern id="twine" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V12M0 0H12" stroke="#33998d" strokeWidth="1.6"/></pattern></defs>
          <path d="M552 180L552 94L606 82L643 167L595 182Z" fill="url(#twine)"/>
          <path d="M551 94L590 103L595 182M590 103L606 82M552 180L595 182L643 167L606 82" strokeWidth="4"/>
          <path d="M538 184Q589 189 655 171" stroke="#1b2728" strokeWidth="2"/>
         </g>
         <path className="burst" d="M629 99l19-20M637 116l26-5M614 84l6-25" stroke="#fa6334" strokeWidth="4"/>
       </g>
       <g ref={ball} transform="translate(247 83)"><svg x="-22" y="-22" width="44" height="44" viewBox="0 0 418 418" overflow="hidden"><image href={asset('/objects/collection.webp')} width="1254" height="1254"/></svg></g>
     </svg>
   </button></h1>
   <p>Side projects, hackathons and experiments.</p>
 </div>;
}
