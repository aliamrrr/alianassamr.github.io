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
const contours={
  postgres:[[1,43],[25,10],[66,10],[206,55],[210,191],[18,191]],
  travel:[[73,6],[149,6],[203,59],[193,183],[166,216],[59,216],[32,181],[32,66]],
  prompt:[[45,31],[190,24],[214,103],[204,170],[54,190],[7,170],[5,78]]
};
function edge(p,offset=0){
  const u=((p.a+offset)%360+360)%360/15;
  // Support the angular cutouts at their visible edges, including the handle and logo.
  if(contours[p.id]){
    const a=u*Math.PI/12,s=Math.sin(a),c=Math.cos(a);
    return p.size/220*Math.max(...contours[p.id].map(([x,y])=>(x-110)*s+(y-110)*c));
  }

  if(p.id==='keys'){
    const a=u*Math.PI/12;
    return p.size*(.48*Math.abs(Math.sin(a))+.16*Math.abs(Math.cos(a)))
  }
  const arr=edges[p.id],i=Math.floor(u),f=u-i;
  return arr?p.size*(arr[i]*(1-f)+arr[(i+1)%24]*f)*.01:p.r;
}
export function startScene(stage,items,{dropped,onChange}){
 const els=[...stage.querySelectorAll('.relic')],rope=stage.querySelector('.filament'),
 hit=stage.querySelector('.pull'),curve=stage.querySelector('.strand'),
 dotEl=stage.querySelector('.dot-ball'),skin=dotEl.querySelector('.skin'),hint=stage.querySelector('.ball-note'),
 socket=stage.querySelector('.axis'),stem=stage.querySelector('.bang .stem'),aimLine=stage.querySelector('.aim'),
 shock=stage.querySelector('.shock'),letters=[...stage.querySelectorAll('.ltr')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const z=new Float64Array(N+1),speed=new Float64Array(N+1);
 let w,h,rest,bodies=[],drag=null,mode=false,frameId,stamp=0,remain=0,age=0,visible=true,quiet=0;
 // The dot of the exclamation mark. home: in the headline. fall / loose / wind / fly: on the stage.
 const ball={el:dotEl,ball:true,id:'ball',i:99,state:'home',x:0,y:0,a:0,vx:0,vy:0,spin:0,r:20,d:46,d0:20,size:46,grow:0,fall:true,when:0};
 const lean={a:0,v:0};
 let wave=null;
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
   ball.d=innerWidth<720?40:50;ball.r=ball.size=ball.d*.5;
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
     return [{el,id,i,x,y,r,size,parked,x0:x,y0:y,angle,a:angle,vx:0,vy:0,spin:0,fall:mode,when:0}];
   });
   if(ball.state!=='home'){setState('loose');ball.grow=1;ball.x=limit(ball.x,ball.r,w-ball.r);ball.y=Math.min(ball.y,rest-ball.r);bodies.push(ball)}
   paint();wake()
 }
 function paint(){
   for(const p of bodies)if(!p.ball)p.el.style.transform='translate3d('+(p.x-p.size/2).toFixed(2)+'px,'+(p.y-p.size/2).toFixed(2)+'px,0) rotate('+p.a.toFixed(2)+'deg)';
   let d='M0 '+rest;
   for(let j=1;j<N;j++)d+=' Q'+(j*w/N).toFixed(1)+' '+(rest+z[j]).toFixed(1)+' '+((j+.5)*w/N).toFixed(1)+' '+(rest+(z[j]+z[j+1])*.5).toFixed(1);
   d+=' L'+w+' '+rest;
   curve.setAttribute('d',d);hit.setAttribute('d',d);
   paintBall();
 }
 function paintBall(){
   const out=ball.state!=='home',s=socketAt();
   if(Math.abs(lean.a)+Math.abs(lean.v)>.02||lean.on){
     lean.on=Math.abs(lean.a)+Math.abs(lean.v)>.02;
     stem.style.setProperty('--tilt',lean.a.toFixed(2)+'deg');
   }
   if(wave){
     shock.setAttribute('cx',wave.x);shock.setAttribute('cy',wave.y);shock.setAttribute('r',Math.max(0,wave.r));
     shock.style.opacity=Math.max(0,1-wave.r/wave.far)*.9;
   }
   if(!out)return;
   const size=ball.d0+(ball.d-ball.d0)*ball.grow,fast=Math.hypot(ball.vx,ball.vy),stretch=ball.state==='wind'||drag?.p===ball?0:Math.min(.24,fast*.011);
   const dir=Math.atan2(ball.vy,ball.vx),tense=pullPower();
   dotEl.style.transform='translate3d('+(ball.x-ball.d/2).toFixed(2)+'px,'+(ball.y-ball.d/2).toFixed(2)+'px,0) scale('+(size/ball.d).toFixed(3)+') rotate('+dir.toFixed(3)+'rad) scale('+(1+stretch).toFixed(3)+','+(1-stretch*.7).toFixed(3)+') rotate('+(-dir).toFixed(3)+'rad) scale('+(1+tense*.12).toFixed(3)+','+(1-tense*.13).toFixed(3)+')';
   skin.style.transform='rotate('+ball.a.toFixed(1)+'deg)';
   hint.classList.toggle('leftward',ball.x>w/2);
   hint.style.transform='translate3d('+ball.x.toFixed(1)+'px,'+(Math.max(rest,lineAt(ball.x))).toFixed(1)+'px,0)';
   // Dotted flight path, the same parabola the ball will follow.
   const armed=tense>=SHOT;
   stage.classList.toggle('armed',armed);
   rope.style.setProperty('--tense',tense.toFixed(3));
   if(tense>.04){
     const dots=[];
     for(let u=0;u<=1.001;u+=.05){
       const reach=armed?1:tense/SHOT*.6;
       const k=u*reach;
       dots.push((ball.x+(s.x-ball.x)*k).toFixed(1)+' '+(ball.y+(s.y-ball.y)*(1-(1-k)*(1-k))).toFixed(1));
     }
     aimLine.setAttribute('d','M'+dots.join('L'));
     aimLine.style.opacity=Math.min(1,tense*3);
   }else aimLine.style.opacity=0;
 }
 const SHOT=.38,SLACK=40;
 function lineAt(x){
   const u=limit(x/w*N,0,N-1e-5),i=Math.floor(u);
   return rest+z[i]+(z[i+1]-z[i])*(u-i);
 }
 function socketAt(){
   const a=socket.getBoundingClientRect(),b=stage.getBoundingClientRect();
   return {x:a.left+a.width/2-b.left,y:a.top+a.height/2-b.top,d:a.width};
 }
 // How far the ball has been drawn down into the line, from 0 to 1.
 function pullPower(){
   if(ball.state!=='wind'&&drag?.p!==ball)return 0;
   const from=ball.state==='wind'?ball.from:drag.base;
   return limit((ball.y-from)/Math.max(30,h+SLACK-ball.r-from),0,1);
 }
 function setState(v){
   if(ball.state===v)return;
   ball.state=v;
   stage.dataset.ball=v;
   dotEl.hidden=v==='home';
   onChange(v!=='home');
 }
 // Objects change regime when the ring reaches them, letters hop on the way.
 function ripple(x,y,falls){
   const far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
   wave=reduced.matches?null:{x,y,r:0,far};
   if(!wave)shock.style.opacity=0;
   mode=falls;
   for(const p of bodies)if(!p.ball)p.when=reduced.matches?age+1:age+Math.max(1,(Math.hypot(p.x-x,p.y-y)-p.r)/PACE),p.next=falls;
   if(!reduced.matches){
     const box=stage.getBoundingClientRect();
     for(const l of letters){
       const b=l.getBoundingClientRect(),dx=b.left+b.width/2-box.left-x,dy=b.top+b.height/2-box.top-y;
       const hop=falls?9:-26*Math.max(.35,1-Math.abs(dx)/w);
       l.animate([{top:'0px'},{top:hop+'px',offset:.28,easing:'cubic-bezier(.3,0,.3,1)'},{top:-hop*.28+'px',offset:.62},{top:'0px'}],{duration:640,delay:Math.hypot(dx,dy)/PACE*1000/60,easing:'cubic-bezier(.2,.8,.3,1)'});
     }
   }
   wake();
 }
 const PACE=19;
 function switchBody(p){
   p.when=0;p.fall=p.next;
   if(p===drag?.p)return;
   if(p.fall){p.spin=(p.i%2?1:-1)*1.5;p.vx+=Math.cos(p.i)*1.5;p.vy+=reduced.matches?0:-2.4-1.4*Math.sin(p.i*2.9)}
   else{
     p.a=((p.a%360)+540)%360-180;
     if(!reduced.matches){p.vy=-9-3*Math.abs(Math.sin(p.i*1.7));p.vx+=(p.x0-p.x)*.012;p.spin=(p.i%2?1:-1)*3}
   }
 }
 function drop(from={x:0,y:0}){
   if(ball.state!=='home')return;
   const s=socketAt();
   Object.assign(ball,{x:s.x+from.x,y:s.y+from.y,d0:s.d,grow:0,a:0,vx:limit(-from.x*.05,-2,2),vy:limit(-from.y*.06,-7,0),spin:2.4,hits:0,fall:true});
   bodies.push(ball);
   lean.v+=from.x?Math.sign(from.x)*-2.4:1.8;
   setState('fall');
   if(reduced.matches){ball.grow=1;ball.y=rest-ball.r;ball.vx=ball.vy=0;setState('loose');ripple(ball.x,rest,true)}
   wake();
 }
 // Called by a click: draw the line back, then shoot.
 function wind(){
   if(ball.state!=='loose')return;
   if(reduced.matches){dock(socketAt());return}
   ball.vx=ball.vy=ball.spin=0;ball.from=ball.y;ball.t=0;setState('wind');wake();
 }
 function shoot(power){
   const s=socketAt(),c=limit(Math.round(ball.x/w*N),3,N-3);
   for(let j=1;j<N;j++)speed[j]-=Math.max(0,1-Math.abs(j-c)/9)*8*power;
   for(const p of bodies)if(!p.ball&&p.y+p.size*.5>rest-90){
     const near=Math.max(0,1-Math.abs(p.x-ball.x)/(w*.3));
     p.vy-=near*13*power;p.vx+=Math.sign(p.x-ball.x)*near*4*power;p.spin+=Math.sign(p.x-ball.x)*near*5;
   }
   if(power<SHOT){ball.vy=-power/SHOT*17;ball.vx=(s.x-ball.x)*.006;setState('loose');wake();return}
   Object.assign(ball,{t:0,sx:ball.x,sy:ball.y,ease:limit(Math.hypot(s.x-ball.x,s.y-ball.y)/13,26,56)});
   ball.spin=(s.x<ball.x?-1:1)*13;
   setState('fly');wake();
 }
 function dock(s){
   const i=bodies.indexOf(ball);if(i>=0)bodies.splice(i,1);
   if(!reduced.matches)lean.v+=limit(ball.vx*1.1,-9,9)||4;
   ball.vx=ball.vy=0;
   aimLine.style.opacity=0;stage.classList.remove('armed');rope.style.setProperty('--tense',0);
   setState('home');
   ripple(s.x,s.y,false);
 }
 function stepBall(){
   lean.v=(lean.v-lean.a*.055)*.93;lean.a+=lean.v;
   if(wave){
     const before=wave.r;wave.r+=PACE;
     if(before+wave.y<rest&&wave.r+wave.y>=rest&&!mode)for(let j=1;j<N;j++)speed[j]+=5*Math.sin(j*.55)*Math.max(0,1-Math.abs(j/N*w-wave.x)/w);
     if(wave.r>wave.far){wave=null;shock.style.opacity=0}
   }
   for(const p of bodies)if(p.when&&age>=p.when)switchBody(p);
   const s=ball.state;
   if(s==='home')return;
   ball.grow+=((s==='fly'?1-ball.t/ball.ease:1)-ball.grow)*(s==='fly'?.5:.085);
   if(s==='fall'){
     ball.vy+=.62;ball.x+=ball.vx;ball.y+=ball.vy;ball.a+=ball.spin;
     for(const p of bodies)if(!p.ball&&!p.fall){
       const dx=p.x-ball.x,dy=p.y-ball.y;
       if(Math.hypot(dx,dy)<p.r+ball.r){p.vx+=Math.sign(dx||1)*1.1;p.spin+=Math.sign(dx||1)*.8}
     }
     const floor=lineAt(ball.x)-ball.r;
     if(ball.y>=floor){
       ball.y=floor;
       touchLine(ball.x,ball.hits?4:15);
       if(!ball.hits++)ripple(ball.x,rest,true);
       ball.vy*=-.56;ball.vx=ball.x<w*.5?1.6:-1.6;
       if(ball.hits>1){setState('loose')}
     }
   }else if(s==='wind'){
     const u=Math.min(1,++ball.t/17),deep=h+SLACK-6-ball.r;
     ball.y=ball.from+(deep-ball.from)*(1-(1-u)**3);
     if(ball.t>23)shoot(.9);
   }else if(s==='fly'){
     const to=socketAt(),u=Math.min(1,++ball.t/ball.ease),x=ball.sx+(to.x-ball.sx)*u,y=ball.sy+(to.y-ball.sy)*(1-(1-u)**2);
     ball.vx=x-ball.x;ball.vy=y-ball.y;ball.x=x;ball.y=y;ball.a+=ball.spin;
     if(u>=1)dock(to);
   }else if(s==='loose'&&drag?.p!==ball){
     // A good throw counts too: the gap catches the ball as it goes past.
     const to=socketAt();
     if(Math.hypot(to.x-ball.x,to.y-ball.y)<(innerWidth<720?34:46)){
       Object.assign(ball,{t:0,sx:ball.x,sy:ball.y,ease:9});setState('fly');
     }
   }
 }
 function touchLine(x,impulse){
   const c=Math.round(x/w*N);
   for(let j=Math.max(1,c-3);j<=Math.min(N-1,c+3);j++) speed[j]+=impulse*(1-Math.abs(j-c)*.25);
 }
 function step(){
   age++;
   // A resting load bends the whole cord. Only actual impacts launch waves.
   let weight=0;
   for(const p of bodies)if(p.fall&&!ghost(p)&&drag?.p!==p)
     weight+=p.r*limit((p.y+edge(p)-rest+80)/80,0,1);
   const sag=(h-rest)*.68*Math.min(1,weight/(w*.41));
   for(let j=1;j<N;j++){
     const x=j/N,target=sag*4*x*(1-x);
     speed[j]=limit((speed[j]+.31*(z[j-1]+z[j+1]-2*z[j])-.014*(z[j]-target))*.916,-9,9);
   }
   for(let j=1;j<N;j++)z[j]=limit(z[j]+speed[j],-75,h-rest+SLACK);
   const pressed=pullPower()>0;
   if(drag?.line||pressed){
     const at=pressed?ball.x:drag.x,deep=pressed?ball.y+ball.r-rest:drag.y-rest,span=pressed?11:7;
     for(let j=1;j<N;j++){
       const pull=Math.max(0,1-Math.abs(j-at/w*N)/span);
       z[j]+=(limit(deep,-72,h-rest+SLACK)*(pressed?pull**.8:1)-z[j])*(pressed?Math.min(1,pull*3):pull)*.55;
       speed[j]*=1-pull;
     }
   }
   stepBall();
   for(const p of bodies){
     if(p===drag?.p||(p.ball&&ball.state!=='loose'))continue;
     if(p.fall){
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
       if(ghost(p))continue;
       for(let j=i+1;j<bodies.length;j++){
         const q=bodies[j];if(ghost(q))continue;
         const dx=q.x-p.x,dy=q.y-p.y,dist=Math.hypot(dx,dy)||.01;
         const overlap=p.r+q.r-dist;
         if(overlap<=0)continue;
         const nx=dx/dist,ny=dy/dist,u=drag?.p===p?0:1/(p.ball?2.2:1),v=drag?.p===q?0:1/(q.ball?2.2:1);
         if(!u&&!v)continue;
         const move=overlap/(u+v),hit=Math.max(0,((p.vx-q.vx)*nx+(p.vy-q.vy)*ny)*1.58/(u+v));
         p.x-=nx*move*u;p.y-=ny*move*u;q.x+=nx*move*v;q.y+=ny*move*v;
         p.vx-=hit*nx*u;p.vy-=hit*ny*u;q.vx+=hit*nx*v;q.vy+=hit*ny*v;
         // Static contacts must not convert gravity into angular velocity.
         if(hit>2){
           p.spin-=ny*hit*.17*u;q.spin+=ny*hit*.17*v;
         }else if(p.fall&&q.fall){
           if(u)settle(p);
           if(v)settle(q);
         }
       }
     }
     for(const p of bodies){
       if(p===drag?.p||ghost(p))continue;
       p.x=limit(p.x,edge(p,-90)+1,w-edge(p,90)-1);
       const t=p.x/w*N,j=Math.floor(t),f=t-j;
       const bottom=rest+z[j]*(1-f)+z[j+1]*f-edge(p);
       if(p.y>=bottom){
          const impact=Math.max(0,p.vy-speed[j]);
          if(impact>2.2)touchLine(p.x,Math.min(5.5,(impact-2)*.48));
          p.y=bottom;
          p.vy=impact>2?Math.min(-1,speed[j]-impact*.62):Math.min(.6,speed[j]);
          if(p.ball){p.vx*=.985;p.spin=p.vx*57.3/p.r}
          else{p.vx*=.966;p.spin=p.spin*.8+p.vx*.11}
          if(impact<=2)settle(p);
       }
     }
   }
 }
 function settle(p){
   p.spin*=.69;
   p.vx*=.91;
   if(Math.abs(p.vx)<.18)p.vx=0;
   if(Math.abs(p.spin)<.16)p.spin=0;
 }
 // The ball crosses the collection only while it is loose on the line.
 function ghost(p){return p.ball&&ball.state!=='loose'}
 function frame(t){
   frameId=0;
   if(!visible||document.hidden)return;
   remain+=Math.min(48,t-stamp);stamp=t;
   while(remain>=1000/60){step();remain-=1000/60}
   paint();
   if(++quiet<(reduced.matches&&!mode?120:420)||drag||wave||!['home','loose'].includes(ball.state)||(!mode&&!reduced.matches))frameId=requestAnimationFrame(frame);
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
   if(!p&&!line||p?.ball&&ball.state!=='loose')return;
   if(line)e.preventDefault();
   const {x,y}=coords(e);
   e.target.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,p,line,base:p?p.y:0,x,y,ox:p?p.x-x:0,oy:p?p.y-y:0,time:e.timeStamp,moved:0};
   if(p){p.el.classList.add('held');p.vx=p.vy=p.spin=0}
   wake();
 }
 function move(e){
   if(!drag||drag.id!==e.pointerId)return;
   const {x,y}=coords(e),{p}=drag,dt=Math.max(6,e.timeStamp-drag.time);
   drag.moved+=Math.abs(x-drag.x)+Math.abs(y-drag.y);
   if(p){
     const x1=limit(x+drag.ox,edge(p,-90),w-edge(p,90)),y1=limit(y+drag.oy,edge(p,180),lineAt(x1)-edge(p)+12);
     if(p.ball){
       // The line resists: the deeper the pull, the less it gives.
       const free=drag.base,raw=y+drag.oy,deep=h+SLACK-p.r-free;
       const y2=raw>free?free+deep*Math.tanh((raw-free)/deep*1.15):Math.max(p.r,raw);
       p.vx=limit((x1-p.x)*16/dt,-29,29);p.vy=limit((y2-p.y)*16/dt,-30,30);
       p.x=limit(x1,p.r,w-p.r);p.y=y2;p.a+=p.vx*2;
       Object.assign(drag,{x,y,time:e.timeStamp});
       return;
     }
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
     if(p.ball){
       const power=pullPower();
       drag=null;
       if(moved<6)wind();
       else if(power>.04)shoot(power);
       else if(e.timeStamp-time>90)p.vx=p.vy=0;
       wake();return;
     }
     if(moved<6)toss(p);
     else{
       if(e.timeStamp-time>90)p.vx=p.vy=0;
       if(!p.fall){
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
   if(p?.ball)wind();
   else if(p)toss(p);
 }
 function lineKey(e){
   const p=bodies.find(b=>b.el===e.target);
   if(p&&!p.ball&&!mode&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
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
 if(dropped.current)drop();
 return {
   drop,recall:wind,
   lean(v){lean.a=v;lean.v=0},
   stop(){
   view.disconnect();resize.disconnect();cancelAnimationFrame(frameId);
   for(const [k,v] of Object.entries(events))stage.removeEventListener(k,v);
   document.removeEventListener('visibilitychange',wake)
 }};
}
