// A taut line between two fixed pins. Each node exchanges impulses with
// its neighbours and with the objects it supports, at a fixed simulation step.
const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
const N=54;
// Opaque extents of the cutouts at 15° intervals (% of sprite width).
// Support height follows the actual silhouette as the object spins.
const edges=[
  [42,42,42,42,42,42,42,42,42,42,42,42,42,42,41,41,40,41,41,42,41,42,43,43],
  [45,44,40,34,41,45,46,44,40,32,39,43,44,43,39,32,40,44,46,45,41,34,40,44],
  [44,44,43,43,43,44,44,44,45,45,45,46,45,46,46,46,46,46,45,45,45,45,45,45],
  [37,27,33,40,45,48,47,45,41,38,38,38,37,35,33,33,36,40,44,49,53,53,50,45],
  [31,41,49,53,54,51,45,49,50,48,44,43,38,43,44,49,51,50,47,53,55,54,49,42],
  [35,31,38,44,47,47,44,52,57,57,55,49,42,41,46,49,51,49,44,49,51,51,48,43],
  [42,43,41,39,41,42,41,44,48,50,50,47,45,48,49,48,46,42,44,44,43,41,43,44],
  [42,33,24,28,33,40,45,51,57,59,58,54,47,41,38,35,33,39,47,51,54,54,54,50],
  [40,49,55,57,55,50,42,51,57,59,59,56,48,56,61,62,59,53,42,51,56,57,55,49],
  [35,39,42,43,48,49,47,42,43,43,40,35,35,45,52,56,56,53,47,50,50,47,40,32],
  [31,28,32,37,42,45,47,47,46,43,40,36,31,28,33,38,43,46,47,47,46,43,39,35],
  [47,50,50,46,40,31,32,36,38,45,48,49,47,44,38,34,31,27,32,41,47,50,50,47],
  [47,47,47,47,47,46,46,46,46,46,47,47,47,47,46,46,45,46,47,47,47,47,48,48],
  [47,47,44,39,30,20,12,16,27,36,43,47,47,47,43,37,28,17,13,21,31,39,45,47],
  [44,52,58,61,60,55,47,46,48,50,51,49,45,45,47,49,50,49,47,55,60,61,59,53],
  [47,52,55,54,49,42,46,47,46,47,47,48,47,48,47,46,47,48,46,42,50,54,55,52],
  [47,47,46,43,38,31,30,37,41,42,45,48,47,45,47,46,43,37,31,33,40,45,48,48]
];
function edge(p,offset=0){
  const u=((p.a+offset)%360+360)%360/15;
  if(p.id==='keys'){
    const a=u*Math.PI/12;
    return p.size*(.48*Math.abs(Math.sin(a))+.16*Math.abs(Math.cos(a)))
  }
  const arr=edges[p.id],i=Math.floor(u),f=u-i;
  return arr?p.size*(arr[i]*(1-f)+arr[(i+1)%24]*f)*.01:p.r;
}
export function startScene(stage,items,gravity){
 const els=[...stage.querySelectorAll('.relic')],rope=stage.querySelector('.filament'),
 hit=stage.querySelector('.pull'),curve=stage.querySelector('.strand');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const z=new Float64Array(N+1),speed=new Float64Array(N+1);
 let w,h,rest,bodies=[],drag=null,mode=gravity.current,frameId,stamp=0,remain=0,age=0,visible=true,quiet=0;
 function shape(){
   const width=stage.clientWidth,height=stage.clientHeight;
   if(!width||!height||(width===w&&height===h))return;
   w=width;h=height;
   rest=h-Math.min(84,Math.max(58,h*.098));
   rope.setAttribute('viewBox','0 0 '+w+' '+h);
   const dots=rope.querySelectorAll('circle');
   dots[1].setAttribute('cx',w-4);
   for(const dot of dots)dot.setAttribute('cy',rest);
   z.fill(0);speed.fill(0);
   const saved=new Map(bodies.filter(p=>p.parked).map(p=>[p.i,p.parked]));
   drag=null;
   bodies=els.flatMap((el,i)=>{
     const [label,id,desktop,phone,angle,radius]=items[i];
     const small=innerWidth<720;
     const pos=small?phone:desktop;
     el.hidden=!pos;
     if(!pos)return [];
     const [u,v,d]=pos;
     const size=Math.round(Math.min(w*d/100,rest*d/(small?142:46)));
     const r=size*radius;
     el.style.width=size+'px';
     const parked=saved.get(i);
     const x=limit(w*(parked?.x??u/100),size*.51,w-size*.51),y=limit(rest*(parked?.y??v/100),size*.52,rest-size*.55);
     return [{el,id,i,x,y,r,size,parked,x0:x,y0:y,angle,a:angle,vx:0,vy:0,spin:0}];
   });
   paint();wake()
 }
 function paint(){
   for(const p of bodies)p.el.style.transform='translate3d('+(p.x-p.size/2).toFixed(2)+'px,'+(p.y-p.size/2).toFixed(2)+'px,0) rotate('+p.a.toFixed(2)+'deg)';
   let d='M0 '+rest;
   for(let j=1;j<N;j++)d+=' Q'+(j*w/N).toFixed(1)+' '+(rest+z[j]).toFixed(1)+' '+((j+.5)*w/N).toFixed(1)+' '+(rest+(z[j]+z[j+1])*.5).toFixed(1);
   d+=' L'+w+' '+rest;
   curve.setAttribute('d',d);hit.setAttribute('d',d);

 }
 function touchLine(x,impulse){
   const c=Math.round(x/w*N);
   for(let j=Math.max(1,c-3);j<=Math.min(N-1,c+3);j++) speed[j]+=impulse*(1-Math.abs(j-c)*.25);
 }
 function step(){
   age++;
   for(let j=1;j<N;j++)speed[j]=limit((speed[j]+.27*(z[j-1]+z[j+1]-2*z[j])-.011*z[j])*.936,-9,9);
   for(let j=1;j<N;j++)z[j]=limit(z[j]+speed[j],-75,h-rest-9);
   if(drag?.line){
     for(let j=1;j<N;j++){
       const pull=Math.max(0,1-Math.abs(j-drag.x/w*N)/7);
       z[j]+=(limit(drag.y-rest,-72,h-rest-10)-z[j])*pull*.55;
       speed[j]*=1-pull;
     }
   }
   for(const p of bodies){
     if(p===drag?.p)continue;
     if(mode){
       p.vy+=.46;p.vx*=.994;p.spin*=.989;
     }else{
       const idle=reduced.matches?0:1;
       const tx=p.x0+Math.cos(age*.012+p.i*3)*4*idle,ty=p.y0+Math.sin(age*.018+p.i*4)*6*idle;
       p.vx=(p.vx+(tx-p.x)*.006)*.904;
       p.vy=(p.vy+(ty-p.y)*.006)*.904;
       p.spin=(p.spin+(p.angle+2*Math.cos(age*.015+p.i)*idle-p.a)*.009)*.87;
     }
     p.x+=p.vx;p.y+=p.vy;p.a+=p.spin;
     if(p.x<p.r||p.x>w-p.r){p.x=limit(p.x,p.r,w-p.r);p.vx*=-.78;p.spin*=.6}
     if(p.y<edge(p,180)){p.y=edge(p,180);p.vy=Math.abs(p.vy)*.7}
   }
   for(let k=0;k<3;k++){
     for(let i=0;i<bodies.length;i++){
       const p=bodies[i];
       for(let j=i+1;j<bodies.length;j++){
         const q=bodies[j],dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy)||.01;
         const overlap=p.r+q.r-dist;
         if(overlap<=0)continue;
         const nx=dx/dist,ny=dy/dist,u=drag?.p===p?0:1,v=drag?.p===q?0:1;
         const move=overlap/(u+v),hit=Math.max(0,((p.vx-q.vx)*nx+(p.vy-q.vy)*ny)*1.58/(u+v));
         p.x-=nx*move*u;p.y-=ny*move*u;q.x+=nx*move*v;q.y+=ny*move*v;
         p.vx-=hit*nx*u;p.vy-=hit*ny*u;q.vx+=hit*nx*v;q.vy+=hit*ny*v;
         p.spin-=ny*hit*.17*u;q.spin+=ny*hit*.17*v;
       }
     }
     for(const p of bodies){
       if(p===drag?.p)continue;
       p.x=limit(p.x,edge(p,-90)+1,w-edge(p,90)-1);
       const t=p.x/w*N,j=Math.floor(t),f=t-j;
       const bottom=rest+z[j]*(1-f)+z[j+1]*f-edge(p);
       if(p.y>=bottom){
          const impact=Math.max(0,p.vy-speed[j]);
          if(impact>.1)touchLine(p.x,Math.min(3,impact*.32));
          p.y=bottom;
          p.vy=impact>2?Math.min(-1,speed[j]-impact*.62):Math.min(.6,speed[j]);
          p.vx*=.966;p.spin=p.spin*.8+p.vx*.11;
       }
     }
   }
 }
 function frame(t){
   frameId=0;
   if(!visible||document.hidden)return;
   remain+=Math.min(48,t-stamp);stamp=t;
   while(remain>=1000/60){step();remain-=1000/60}
   paint();
   if(++quiet<(reduced.matches&&!mode?120:420)||drag||(!mode&&!reduced.matches))frameId=requestAnimationFrame(frame);
 }
 function wake(){
   quiet=0;
   if(!frameId&&visible&&!document.hidden){stamp=performance.now();frameId=requestAnimationFrame(frame)}
 }
 function coords(e){
   const rect=stage.getBoundingClientRect();
   return {x:e.clientX-rect.left,y:e.clientY-rect.top}
 }
 function down(e){
   if(!e.isPrimary||e.button!==0||drag)return;
   const p=bodies.find(b=>b.el===e.target),line=e.target===hit;
   if(!p&&!line)return;
   const {x,y}=coords(e);
   e.target.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,p,line,x,y,ox:p?p.x-x:0,oy:p?p.y-y:0,time:e.timeStamp,moved:0};
   if(p){p.el.classList.add('held');p.vx=p.vy=p.spin=0}
   wake();
 }
 function move(e){
   if(!drag||drag.id!==e.pointerId)return;
   const {x,y}=coords(e),{p}=drag,dt=Math.max(6,e.timeStamp-drag.time);
   drag.moved+=Math.abs(x-drag.x)+Math.abs(y-drag.y);
   if(p){
     const x1=limit(x+drag.ox,edge(p,-90),w-edge(p,90)),y1=limit(y+drag.oy,edge(p,180),rest-edge(p)+22);
     p.vx=limit((x1-p.x)*16/dt,-29,29);p.vy=limit((y1-p.y)*16/dt,-30,30);
     p.x=x1;p.y=y1;p.a+=p.vx*.17;
   }
   Object.assign(drag,{x,y,time:e.timeStamp});
 }
 function toss(p){p.vy=p.y<rest*.4?10:-18;p.vx=p.x<w/2?9:-9;p.spin=p.vx*.68;wake()}
 function pluck(x,strength){
   touchLine(x,-8);
   for(const p of bodies)if(p.y+p.r>rest-80){
     const gain=Math.max(0,1-Math.abs(p.x-x)/w*2);
     p.vy-=gain*strength;p.vx+=(p.x-x)/w*8*gain;p.spin=(p.x<x?-1:1)*gain*6;
   }
   wake();
 }
 function end(e){
   if(!drag||drag.id!==e.pointerId)return;
   const {p,moved,x,y,time}=drag;
   if(p){
     p.el.classList.remove('held');
     if(moved<6)toss(p);
     else{
       if(e.timeStamp-time>90)p.vx=p.vy=0;
       if(!mode){
         // Keep the new centre when floating. Quick flicks carry on a little.
         park(p,p.x,p.y);
         if(Math.hypot(p.vx,p.vy)<8){p.vx*=.16;p.vy*=.16}
       }
       p.spin=p.vx*.46;
     }
   }else pluck(x,Math.min(26,12+Math.abs(y-rest)*.25));
   drag=null;wake()
 }
 function park(p,x,y){
   p.x0=limit(x,p.size*.51,w-p.size*.51);
   p.y0=limit(y,p.size*.51,rest-p.size*.51);
   p.parked={x:p.x0/w,y:p.y0/rest};
 }
 function key(e){
   if(e.detail!==0)return;
   const p=bodies.find(b=>b.el===e.target);
   if(p)toss(p);
 }
 function lineKey(e){
   const p=bodies.find(b=>b.el===e.target);
   if(p&&!mode&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();
     const d=e.shiftKey?48:16;
     park(p,p.x0+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),p.y0+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')));wake()
   }
   if(e.target===hit&&['Enter',' '].includes(e.key)){e.preventDefault();pluck(w*.5,23)}
 }
 const events={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end,click:key,keydown:lineKey};
 for(const [k,v] of Object.entries(events))stage.addEventListener(k,v);
 const resize=new ResizeObserver(shape);resize.observe(stage);
 const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)wake()});view.observe(stage);
 document.addEventListener('visibilitychange',wake);shape();
 return {
   surface(x){
     const u=limit(x/w*N,0,N-1e-5),i=Math.floor(u);
     return rest+z[i]+(z[i+1]-z[i])*(u-i);
   },
   bounce(x){touchLine(x,11);wake()},
   toggle(on){
   if(mode===on)return;
   mode=on;
   for(const p of bodies){
     p.spin=on?(p.i%2?1:-1)*1.5:0;
     if(on){
       p.vx=Math.cos(p.i)*1.5;
       p.vy=reduced.matches?0:-1.5-2*Math.sin(p.i*2.9);
     }else{
       p.a=(p.a%360+540)%360-180;
       if(!reduced.matches)p.vy=-5;
     }
   }
   wake()
 },stop(){
   view.disconnect();resize.disconnect();cancelAnimationFrame(frameId);
   for(const [k,v] of Object.entries(events))stage.removeEventListener(k,v);
   document.removeEventListener('visibilitychange',wake)
 }};
}
