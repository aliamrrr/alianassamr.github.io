import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import {asset} from '../utils/asset';
const {Engine, Bodies, Body, Composite, Sleeping}=Matter;
export const cast = [
  ['bab-mansour','Bab Mansour','The gates of Meknès, my hometown.','about'],
  ['croissant','Beurre salé','A Sunday morning in Nantes, France.','about'],
  ['panenka','Panenka','Computer vision for the Belgian national team.','work/rbfa'],
  ['hackathon','Last commit','A hackathon, three minutes before the demo.','fun'],
  ['ali','Ali','Ali Anass Amradouch, AI engineer.','about'],
  ['atay','Atay','Moroccan mint tea. Always poured from high up.','contact'],
  ['ai','AI','I work on agents, the tools they use, and how to test them.','work'],
  ['dima-maroc','Dima Maroc','You can hear me cheering for Morocco.','about'],
  ['taible','Taible','Describe a football drill and watch it play out.','work/taible'],
  ['sma3ni','Sma3ni','Voice notes in Moroccan Darija for public services.','work/sma3ni'],
  ['next-radio','Next Radio','An AI radio station built at the Paris AI Hackathon.','fun'],
  ['alillm','AliLLM','My conversational double, right here on this site.','chat'],
  ['bab-pixel','Bab Pixel','Zellige, crenellations and a tiny green smile.','about'],
  ['croissant-pixel','Pur beurre','A pixel pastry for my adopted city.','about'],
  ['catchball','CatchBall','A humanoid robot learning how to catch.','work/catchball'],
  ['hack-pixel','Demo mode','One more bug before the deadline.','fun'],
];
export const svg = (slug)=>asset('/avatars/'+slug+'.svg');
export function Face({id,alt='',...props}) {
  return <img alt={alt} draggable="false" className="avatar-img" src={svg(id)} {...props}/>;
}
const limit=(v,min,max)=>Math.max(min,Math.min(v,max));
const order=[8,1,7,3,11,5,14,9,2,12,10,4,0,15,6,13];
const factor=[1.06,1.1,.94,1.05,1.17,1.12,1.12,1.06,.87,.94,.98,1.07,1.11,1.15,1.05,1.08];
const diameter=[.98,.852,1,.928,.76,.83,.94,.75,.98,.93,.91,.85,.82,.8,.82,.76];

export default function Playground({orbit,onPick,shake}){
 const wrap=useRef(null), api=useRef(null);
 const config=useRef({orbit,onPick});
 config.current={orbit,onPick};
 useEffect(()=>{
  const root=wrap.current, nodes=[...root.querySelectorAll('button')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const engine=Engine.create({enableSleeping:true,positionIterations:9,velocityIterations:7});
  engine.gravity.y=1.28;
  let pieces=[],w=0,h=0,raf=0,stamp=0,acc=0,idle=0,drag=null,mode=false,visible=true;
  let current=0, lastDir=-1;
  function paint(p){
    p.el.style.transform='translate3d('+(p.x-p.size/2).toFixed(2)+'px,'+(p.y-p.size/2).toFixed(2)+'px,0) rotate('+p.a.toFixed(3)+'rad)';
  }
  function size(){
    const nw=root.clientWidth,nh=root.clientHeight;
    if(!nw||!nh||(w===nw&&h===nh)) return;
    w=nw;h=nh;drag=null;
    Composite.clear(engine.world,false);
    Engine.clear(engine);
    const walls=[[w/2,h+49,w+280,100],[w/2,-52,w+280,100],[-50,h/2,100,h+240],[w+50,h/2,100,h+240]];
    Composite.add(engine.world,walls.map(a=>Bodies.rectangle(...a,{isStatic:true,friction:.5,restitution:.46})));
    const unit=Math.min(w<640?Math.min(h*.084,Math.max(45,w*.165)):Math.max(68,w*.09),h*.134,155);
    const slots=Math.min(16,Math.max(6,Math.floor(w/unit)));
    pieces=nodes.map((el,i)=>{
      const idx=order[i],size=unit*factor[idx],s=size*diameter[idx];
      el.style.width=el.style.height=size+'px';
      const first=i<slots;
      const col=first?i:(i-slots)%slots;
      let x=(col+.5)*w/slots;
      if(!first)x=(col%2===0 ? 1+Math.floor(col/2) : slots-1-Math.floor(col/2))*w/slots;
      let y=h-(first?.76:1.9+Math.floor(i/slots-1)*1.12)*unit;
      if(!reduced.matches)y-=unit*(.3+.38*Math.cos(2.6*i));
      const opt={angle:(Math.sin(24*i+9))*.33,friction:.58,frictionAir:.009,frictionStatic:1.2,restitution:.52,sleepThreshold:48};
      const bw=[0,3,6,8,9,10,12,15].includes(idx);
      const b=bw?Bodies.rectangle(x,y,s,s*([3,10,12].includes(idx)?.84:.93),{...opt,chamfer:{radius:s*.14}}):Bodies.circle(x,y,s/2,opt,18);
      Composite.add(engine.world,b);
      const p={el,idx,b,size,x,y,a:b.angle};
      if(!reduced.matches)Body.setAngularVelocity(b,Math.sin(11*i)*.013);
      paint(p);return p;
    });
    if(reduced.matches)for(let k=0;k<110;k++)Engine.update(engine,1000/60);
    wake();
  }
  function wake(){
    idle=0;
    if(!raf&&visible&&!document.hidden){stamp=performance.now();raf=requestAnimationFrame(frame)}
  }
  function fling(p,dx,dy){
    if(!p) return;
    Sleeping.set(p.b,false);Body.setVelocity(p.b,{x:dx,y:dy});
    Body.setAngularVelocity(p.b,limit(dx*.012,-.24,.24));wake();
  }
  function pop(p){
    lastDir*=-1;
    const target=limit((w*.5-p.b.position.x)*.02,-8,8);
    fling(p,target+lastDir*3,-Math.min(31,Math.sqrt(h)*1.02));
  }
  function frame(t){
    raf=0;if(!visible||document.hidden)return;
    const elapsed=Math.min(50,t-stamp);stamp=t;
    if(mode!==config.current.orbit){mode=config.current.orbit;if(drag)drag.p.el.classList.remove('caught');drag=null;
      if(!mode && !reduced.matches)pieces.forEach((p,i)=>{
        Body.setPosition(p.b,{x:limit(p.x,p.size*.5,w-p.size*.5),y:p.y});
        Body.setAngle(p.b,p.a);fling(p,Math.sin(i*1.76)*4,-1.7);
      });
    }
    const compact=w<650;
    if(mode){
      current+=reduced.matches?0:elapsed*.000075;
      const rx=Math.min(w*(compact?.388:.34),h*.57),ry=Math.min(h*(compact?.313:.335),w*.62);
      pieces.forEach((p,i)=>{
        const a=i/16*Math.PI*2+current;
        const x=w*.5+rx*Math.cos(a),y=h*.51+ry*Math.sin(a);
        const s=Math.min(1,(compact?.094:.106)*Math.min(h,compact?w*1.14:w)/p.size);
        const k=reduced.matches?1:1-Math.exp(-elapsed*.008);
        p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;p.a+=(.16*Math.sin(a*3)-p.a)*k;
        p.el.style.setProperty('--mini',s.toFixed(3));paint(p);
      });
      if(!reduced.matches)wake();
      return;
    }
    acc+=elapsed;
    while(acc>=1000/60){
      if(drag){
        const {p,x,y,ox,oy}=drag;
        Sleeping.set(p.b,false);
        const dx=limit((x+ox-p.b.position.x)*.45,-31,31),dy=limit((y+oy-p.b.position.y)*.45,-31,31);
        Body.setVelocity(p.b,{x:dx,y:dy});Body.setAngularVelocity(p.b,dx*.005);
      }
      Engine.update(engine,1000/60);acc-=1000/60;
    }
    let moving=false;
    for(const p of pieces){
      const b=p.b;
      if(b.position.y>h+p.size||b.position.x<0||b.position.x>w||b.position.y<0){
        Body.setPosition(b,{x:limit(b.position.x,p.size*.5,w-p.size*.5),y:limit(b.position.y,p.size*.5,h-p.size*.5)});
        Body.setVelocity(b,{x:0,y:0});
      }
      if(!b.isSleeping)moving=true;
      p.x=b.position.x;p.y=b.position.y;p.a=b.angle;
      p.el.style.removeProperty('--mini');paint(p);
    }
    if(moving||drag)idle=0;else idle+=elapsed;
    if(idle<360&&!raf)raf=requestAnimationFrame(frame);
  }
  function local(e){
    const r=root.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
  }
  function down(e){
    if(config.current.orbit||drag||e.button!==0)return;
    const p=pieces.find(p=>p.el===e.target.closest('button')); if(!p)return;
    const [x,y]=local(e);p.el.setPointerCapture(e.pointerId);
    p.el.classList.add('caught');
    drag={p,x,y,id:e.pointerId,x0:x,y0:y,ox:p.b.position.x-x,oy:p.b.position.y-y,vx:0,vy:0,t:e.timeStamp,moved:false};wake();
  }
  function move(e){
    if(e.pointerId!==drag?.id)return;
    const [x,y]=local(e),d=drag;
    const dt=16.67/Math.max(6,e.timeStamp-d.t);
    d.vx=d.vx*.48+.52*(x-d.x)*dt;d.vy=d.vy*.48+.52*(y-d.y)*dt;
    d.t=e.timeStamp;d.x=x;d.y=y;d.moved||=Math.hypot(x-d.x0,y-d.y0)>4;
  }
  function up(e){
    if(e.pointerId!==drag?.id)return;
    const {p,moved,vx,vy,t}=drag;drag=null;p.el.classList.remove('caught');
    if(!moved&&e.type==='pointerup')pop(p);
    else if(e.timeStamp-t<110)fling(p,limit(vx*1.15,-29,29),limit(vy*1.15,-34,28));
    else fling(p,0,0);
  }
  function click(e){
    const p=pieces.find(p=>p.el===e.target.closest('button')); if(!p)return;
    if(config.current.orbit)config.current.onPick(p.idx);
    else if(e.detail===0)pop(p);
  }
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,click};
  for(const [type,fn] of Object.entries(events))root.addEventListener(type,fn);
  const resize=new ResizeObserver(size);resize.observe(root);
  const watch=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()});watch.observe(root);
  document.addEventListener('visibilitychange',wake);
  size();api.current={wake,shake(){pieces.forEach((p,i)=>fling(p,Math.cos(i*13.9)*6,-Math.sqrt(h)*(.48+.42*Math.abs(Math.sin(i*43)))))}};
  return ()=>{
    api.current=null;resize.disconnect();watch.disconnect();
    cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',wake);
    for(const [type,fn] of Object.entries(events))root.removeEventListener(type,fn);
    Composite.clear(engine.world,false);Engine.clear(engine);
  };
 },[]);
 useEffect(()=>{api.current?.wake()},[orbit]);
 useEffect(()=>{if(shake)api.current?.shake()},[shake]);
 return <div ref={wrap} className={'pile'+(orbit?' orbit':'')} role="group" aria-label="Ali's avatars">
   {order.map(i=><button type="button" className="toy" key={i} aria-label={(orbit?'Discover ':'Throw ')+cast[i][1]}>
    <Face id={cast[i][0]}/></button>)}
 </div>;
}
