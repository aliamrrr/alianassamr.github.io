import {useEffect, useRef, useState} from 'react';
import {asset} from '../utils/asset';
import {href} from '../hooks/useRoute';
import {profile} from '../data/content';
import {svg} from './Playground';


const object = name => asset('/objects/'+name+'.svg');
// Centre and diameter as percentages, followed by rotation and the compact layout.
const objects = [
  ['Bab Mansour',svg('bab-mansour'),8,26,10,-10,14,24,21],
  ['Panenka',svg('panenka'),27,20,7,10,49,21,16],
  ['Chrome star',object('star'),40,31,3.8,14,31,32,8],
  ['Croissant',svg('croissant'),52,15,9,-14,31,8.5,20],
  ['Code',object('keys'),69,22,10,12,76,10,25],
  ['Dima Maroc',object('shirt'),88,17,10,14,85,28,18],
  ['Zellige',object('tile'),94,41,5,-12],
  ['Hackathon',svg('hack-pixel'),84,54,7,9,87,68,14],
  ['Atay',svg('atay'),93,77,9,-12,84,83,18],
  ['Match day',asset('/media/stadium-allianz-arena.jpg'),71,79,8,-11,48,79,19],
  ['Silver star',object('star'),58,71,4,-10,66,69,8],
  ['AI',svg('ai'),35,78,8,-10,17,70,19],
  ['Football boot',object('boot'),14,78,12,12,19,84,24],
  ['AliLLM',svg('alillm'),6,57,5,14],
];
const clamp=(v,min,max)=>Math.max(min, Math.min(v,max));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function throwObject(el,dx,dy,vx,vy) {
  el.getAnimations().forEach(a=>a.cancel());
  el.style.translate='';
  if (reduced()) return;
  const x=el.offsetLeft, y=el.offsetTop, r=el.offsetWidth/2;
  const {clientWidth:w,clientHeight:h}=el.parentElement;
  if (Math.abs(vx)+Math.abs(vy)<.12) {
    vx=(x<w/2?1:-1)*.86;
    vy=y<h*.4?-.5:-1;
  }
  let xx=x+dx, yy=y+dy, v=clamp(vx,-2.6,2.6), u=clamp(vy,-2.6,2.6), angle=0;
  const frames=[];
  // Reflect at the edges, then blend the arc back to its original position.
  for(let j=0;j<=96;j++){
    const q=clamp((j-36)/60,0,1), k=1-q*q*(3-2*q);
    frames.push({translate:(xx-x)*k+'px '+(yy-y)*k+'px',rotate:(angle*k)+'deg'});
    xx+=v*14; yy+=u*14; u+=.052; v*=.985; angle+=v*6;
    if(xx<r||xx>w-r){v*=-.7;xx=clamp(xx,r,w-r)}
    if(yy<r||yy>h-r){u*=-.72;yy=clamp(yy,r,h-r)}
  }
  el.animate(frames,{duration:1360});
}

function Piece({item,onPlay}) {
 const [title,src,x,y,d,a,mx,my,md]=item;
 const drag=useRef(null);
 function start(e) {
   if(!e.isPrimary || e.button!==0) return;
   const el=e.currentTarget;
   const old=el.getBoundingClientRect();
   el.getAnimations().forEach(anim=>anim.cancel());
   el.setPointerCapture(e.pointerId);
   const dx=old.left+old.width/2-el.parentElement.getBoundingClientRect().left-el.offsetLeft;
   const dy=old.top+old.height/2-el.parentElement.getBoundingClientRect().top-el.offsetTop;
   drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,vx:0,vy:0,dx,dy};
   el.style.translate=dx+'px '+dy+'px';
   onPlay();
 }
 function move(e) {
   const p=drag.current;
   if(!p||p.id!==e.pointerId) return;
   const dt=Math.max(e.timeStamp-p.t,5);
   p.vx=(e.clientX-p.x)/dt;
   p.vy=(e.clientY-p.y)/dt;
   p.dx+=e.clientX-p.x; p.dy+=e.clientY-p.y;
   p.x=e.clientX; p.y=e.clientY; p.t=e.timeStamp;
   e.currentTarget.style.translate=p.dx+'px '+p.dy+'px';
 }
 function end(e) {
   const p=drag.current;
   if(!p||p.id!==e.pointerId) return;
   drag.current=null;
   if(e.timeStamp-p.t>120)p.vx=p.vy=0;
   throwObject(e.currentTarget,p.dx,p.dy,p.vx,p.vy);
 }
 const pic=<img draggable="false" alt="" src={src}/>;
 return <button className={'piece'+(md?'':' desktop-only')}
   aria-label={'Throw '+title}
   style={{'--x':x+'%','--y':y+'%','--d':d,'--angle':a+'deg','--mx':mx+'%','--my':my+'%','--md':md}}
   onPointerDown={start} onPointerMove={move} onPointerUp={end}
   onLostPointerCapture={e=>{drag.current=null;e.currentTarget.style.translate=''}}
   onClick={e=>{if(!e.detail){onPlay();throwObject(e.currentTarget,0,0,0,0)}}}>
     {title==='Match day'?<span className="stadium-snap">{pic}</span>:pic}
 </button>;
}

export default function Collage({openOrbit}){
 const [hint,setHint]=useState(true);
 const [toss,setToss]=useState(0);
 const box=useRef(null);
 useEffect(()=>{
   if(!toss)return;
   box.current.querySelectorAll('.piece').forEach((el,i)=>{
     if(el.offsetWidth) throwObject(el,0,0,Math.sin(i*1.72)*1.3,-1.05);
   });
 },[toss]);
 return <section className="collage" aria-label="Introduction" ref={box}>
   <div className="hello">
     <h1>Yo! I’m <br/>Ali Anass</h1>
     <p data-askable><em>AI engineer</em> from <a href={href.about}>Meknès</a>, based in Nantes.</p>
   </div>
   {objects.map(item=><Piece item={item} key={item[0]} onPlay={()=>setHint(false)}/>)}
   <svg className="dashes" viewBox="0 0 100 100" aria-hidden="true"><path d="M22 76L36 24M34 79L65 32M46 86L87 58" stroke="currentColor" fill="none" strokeWidth="5"/></svg>
   {hint&&<button className="hand-note" onClick={()=>{setHint(false);setToss(t=>t+1)}} aria-label="Toss all objects">
      <svg viewBox="0 0 45 30" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" aria-hidden="true"><path d="M39 21Q14 29 5 5M3 16L5 5L15 10"/></svg> Throw me!
   </button>}
   <div className="quick-links">
    <button className="see-orbit" onClick={openOrbit}><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.45" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="15" cy="4" r="2" fill="currentColor"/></svg>Orbit</button>
    <a className="see-work" href={href.work} onClick={e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      const work=document.getElementById('home-projects');
      work.focus({preventScroll:true});
      work.scrollIntoView({behavior:reduced()?'instant':'smooth'});
    }}>Selected work <svg width="16" height="19" viewBox="0 0 16 19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 1V17M1 10L8 17L15 10"/></svg></a>
    <a className="see-cv" href={profile.resume} target="_blank" rel="noopener noreferrer">Résumé <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 14L14 2M4 2H14V12"/></svg></a>
   </div>
 </section>;
}
