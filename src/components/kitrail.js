// A dressing-room rail. Every shirt is a sheet of cloth (verlet points) on a hanger that can
// slide, swing and turn on its hook. The sheet is drawn twice, puffed out to the front and to
// the back, so a shirt has two printed sides, an inside and some body. WebGL2, no library.
import { kits,paintKits,paintHanger,silhouette,BOX } from './kits';

const NX=24,NY=22,ROW=NX+1,COUNT=ROW*(NY+1),LABEL=74,RAIL=30,DEPTH=1500,FRONT=72;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const VERT=`#version 300 es
in vec3 aPos;in vec3 aNor;in vec2 aUv;
uniform vec2 uView,uEye;uniform vec4 uShift;uniform float uFlip;
out vec3 vN;out vec2 vUv;
void main(){
 vec3 p=aPos;
 p.xy=mix(p.xy,(p.xy-uShift.zw)*1.2+uShift.zw,step(.001,abs(uShift.y)))+uShift.xy;
 float w=1.-p.z/${DEPTH}.;
 vec2 q=p.xy-uEye;
 vec2 c=(uEye*w+q)/uView*2.-w;
 gl_Position=vec4(c.x,-c.y,-p.z/${DEPTH}.*.9,w);
 vN=aNor;vUv=vec2(mix(aUv.x,1.-aUv.x,uFlip),aUv.y);
}`;
const FRAG=`#version 300 es
precision highp float;
in vec3 vN;in vec2 vUv;out vec4 o;
uniform sampler2D uTex,uFold;uniform vec3 uBase;uniform float uFlip,uMode,uSeed;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float folds(vec2 q){
 float a=noise(vec2(q.x*7.5+q.y*1.6,q.y*1.5)+uSeed);
 float b=noise(vec2((q.x-q.y*.55)*6.,(q.y+q.x*.55)*2.1)+uSeed*1.7);
 float c=noise(q*vec2(17.,8.)+uSeed*2.3);
 return a*.62+b*.5+c*.16;}
void main(){
 // Creases are worked out once per shirt, then read back as a height and two slopes.
 if(uMode>2.5){vec2 e=vec2(.004,0.);float h=folds(vUv);o=vec4(h/1.28,(folds(vUv+e.xy)-h)/e.x/32.+.5,(folds(vUv+e.yx)-h)/e.x/32.+.5,1.);return;}
 vec4 t=texture(uTex,vUv);
 if(uMode>1.5){o=vec4(vec3(.16,.1,.06),t.a*.2);return;}
 float a=clamp((t.a-.5)/max(fwidth(t.a),.0001)+.5,0.,1.);
 if(a<.04)discard;
 vec3 col=t.rgb/max(t.a,.01);
 if(uMode>.5){o=vec4(col,a);return;}
 bool outside=uFlip>.5?gl_FrontFacing:!gl_FrontFacing;
 vec3 N=normalize(vN);if(N.z<0.)N=-N;
 vec3 crease=texture(uFold,vec2(vUv.x,1.-vUv.y)).rgb;
 float h=crease.x*1.28,hx=(crease.y-.5)*32.,hy=(crease.z-.5)*32.;
 vec3 T=normalize(cross(vec3(0.,1.,0.),N)),B=cross(N,T);
 vec3 M=normalize(N-(T*hx+B*hy)*.047);
 vec3 L=normalize(vec3(-.5,-.62,.95));
 float d=dot(M,L)*.5+.5;
 float shade=mix(.46,1.1,smoothstep(.2,.97,d))*mix(.7,1.,smoothstep(0.,.5,N.z))*mix(.94,1.03,h);
 float s=pow(max(dot(M,normalize(L+vec3(0.,0.,1.))),0.),22.)*.13;
 // Knitted mesh, only where there are enough pixels to carry it.
 vec2 g=vUv*vec2(190.,176.);float fine=1.-smoothstep(.25,.7,max(fwidth(g.x),fwidth(g.y)));
 shade*=1.-fine*.07*step(.62,sin(g.x*6.283)*sin(g.y*6.283)*.5+.5);
 col=col*shade+s;
 if(!outside)col=mix(col,uBase*shade,.75)*.5;
 o=vec4(col,a);
}`;
function program(gl){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s);
 }
 ['aPos','aNor','aUv'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};for(const n of ['uView','uEye','uShift','uFlip','uTex','uFold','uBase','uMode','uSeed'])u[n]=gl.getUniformLocation(p,n);
 return {p,u};
}
function texture(gl,src){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const any=gl.getExtension('EXT_texture_filter_anisotropic');
 if(any)gl.texParameterf(gl.TEXTURE_2D,any.TEXTURE_MAX_ANISOTROPY_EXT,8);
 return t;
}
// Blurred outline: tells how far a point is from the edge, for the body of the shirt and its shadow.
function blurred(src,radius,pad=1){
 const n=128,c=document.createElement('canvas');c.width=c.height=n;
 const x=c.getContext('2d',{willReadFrequently:true}),k=n/pad,o=(n-k)/2;x.drawImage(src,o,o,k,k);
 let a=new Float32Array(n*n);
 const raw=x.getImageData(0,0,n,n).data;for(let i=0;i<n*n;i++)a[i]=raw[i*4+3]/255;
 for(let pass=0;pass<3;pass++)for(const dir of [1,n]){
   const b=new Float32Array(n*n);
   for(let i=0;i<n;i++){
     const base=dir===1?i*n:i;let sum=0;
     const at=j=>j<0||j>=n?0:a[base+j*dir];
     for(let j=-radius;j<=radius;j++)sum+=at(j);
     for(let j=0;j<n;j++){b[base+j*dir]=sum/(radius*2+1);sum+=at(j+radius+1)-at(j-radius)}
   }
   a=b;
 }
 return {n,a,at:(u,v)=>a[clamp(Math.round(v*(n-1)),0,n-1)*n+clamp(Math.round(u*(n-1)),0,n-1)]};
}
function railTexture(){
 const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,4,0,28);
 for(const [p,col] of [[0,'#5e6467'],[.12,'#aab0b2'],[.3,'#ffffff'],[.42,'#d4d8d9'],[.66,'#7d8487'],[.86,'#4b5154'],[1,'#8b9194']])g.addColorStop(p,col);
 x.fillStyle=g;x.fillRect(0,4,4,24);
 return c;
}

export async function startRack({canvas,cells,cord,eyelet}){
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=innerWidth<720;
 const arts=await paintKits(small?768:1100);
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!gl)return flat({canvas,cells,arts});
 const {p:prog,u}=program(gl),mask=silhouette(256),body=blurred(mask,7),soft=blurred(mask,5,1.2);
 const shade=document.createElement('canvas');shade.width=shade.height=128;
 {const x=shade.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<soft.a.length;i++)d.data[i*4+3]=soft.a[i]*255;x.putImageData(d,0,0)}
 const tex={kits:arts.map(a=>a.map(c=>texture(gl,c))),hanger:texture(gl,paintHanger()),shadow:texture(gl,shade),rail:texture(gl,railTexture())};
 // One index buffer and one set of texture coordinates for every sheet.
 const uv=new Float32Array(COUNT*2),idx=[];
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
   const n=j*ROW+i;uv[n*2]=i/NX;uv[n*2+1]=j/NY;
   if(i<NX&&j<NY)(i+j)%2?idx.push(n,n+1,n+ROW,n+1,n+ROW+1,n+ROW):idx.push(n,n+1,n+ROW+1,n,n+ROW+1,n+ROW);
 }
 const links=[];
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
   const n=j*ROW+i;
   if(i<NX)links.push(n,n+1);if(j<NY)links.push(n,n+ROW);
   if(i<NX&&j<NY)links.push(n,n+ROW+1,n+1,n+ROW);
 }
 const buffer=(data,target=gl.ARRAY_BUFFER,use=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,use);return b};
 const uvBuf=buffer(uv),idxBuf=buffer(new Uint16Array(idx),gl.ELEMENT_ARRAY_BUFFER);
 const quadUv=buffer(new Float32Array([0,0,1,0,0,1,1,1]));
 function sheet(){
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);
   const buf=buffer(new Float32Array(COUNT*6),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
   gl.bindBuffer(gl.ARRAY_BUFFER,uvBuf);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idxBuf);gl.bindVertexArray(null);
   return {vao,buf,data:new Float32Array(COUNT*6)};
 }
 const quad=gl.createVertexArray();gl.bindVertexArray(quad);
 const quadBuf=buffer(new Float32Array(12),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.vertexAttrib3f(1,0,0,1);
 gl.bindBuffer(gl.ARRAY_BUFFER,quadUv);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,0);
 gl.bindVertexArray(null);

 tex.folds=kits.map((_,i)=>{
   const n=512,t=gl.createTexture(),f=gl.createFramebuffer();
   gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
   gl.viewport(0,0,n,n);gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,null);
   gl.uniform2f(u.uView,1,1);gl.uniform2f(u.uEye,0,0);gl.uniform4f(u.uShift,0,0,0,0);gl.uniform1f(u.uFlip,0);gl.uniform1f(u.uMode,3);gl.uniform1f(u.uSeed,3.7+i*5.3);
   gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]));
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);
   return t;
 });

 let W=0,H=0,dpr=1,active=0,turned=-1,frameId=0,visible=true,last=0,left=0,time=0,grab=null,breeze={x:-999,y:-999,vx:0,vy:0},dead=false,entered=still;
 const lean=[-.2,.15,-.13,.2];
 const shirts=cells.map((el,i)=>({el,i,x:0,vx:0,th:0,vth:0,yaw:lean[i],vyaw:0,z:0,wait:still?0:(cells.length-1-i)*9,
   pos:new Float32Array(COUNT*3),old:new Float32Array(COUNT*3),rest:new Float32Array(COUNT*3),goal:new Float32Array(COUNT),pin:new Uint8Array(COUNT),
   len:new Float32Array(links.length/2),puff:new Float32Array(COUNT),sheets:[sheet(),sheet(),sheet()]}));

 function layout(){
   const box=canvas.getBoundingClientRect();
   if(!box.width||!box.height)return;
   dpr=Math.min(2,devicePixelRatio||1);W=box.width;H=box.height;
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   for(const s of shirts){
     const r=s.el.getBoundingClientRect(),room=r.height-LABEL-RAIL-12;
     s.slot=r.left+r.width/2-box.left;s.cellW=r.width;s.row=Math.round(r.top);s.rail=r.top-box.top+RAIL;
     s.k=Math.min(room/(BOX[1]+36),r.width*1.06/BOX[0]);
     s.w=BOX[0]*s.k;s.h=BOX[1]*s.k;
     for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
       const n=j*ROW+i,x=(i/NX-.5)*BOX[0],y=j/NY*BOX[1],v=j/NY,ax=Math.abs(x);
       const pleat=(Math.sin(x*.021+s.i*2.1+v*1.3)*.6+Math.sin(x*.037+s.i)*.4)*Math.max(0,v-.2)*30;
       s.rest[n*3]=x*s.k;s.rest[n*3+1]=(y+36)*s.k;s.rest[n*3+2]=pleat*s.k;
       const shoulder=40+Math.max(0,ax-78)*.285;
       s.pin[n]=ax<300&&y<=shoulder+34?1:0;
       s.goal[n]=ax>318?.05:.052-.036*Math.min(1,v*1.25);
       s.puff[n]=(2+86*Math.sqrt(clamp((body.at(i/NX,v)-.5)*2.1,0,1)))*s.k;
     }
     for(let q=0;q<links.length;q+=2){
       const a=links[q]*3,b=links[q+1]*3,r3=s.rest;
       s.len[q/2]=Math.hypot(r3[a]-r3[b],r3[a+1]-r3[b+1],r3[a+2]-r3[b+2]);
     }
     s.x=entered?s.slot:s.slot-W*1.05;s.vx=0;
     place(s);
   }
   if(still)settle();
   draw();wake();
 }
 const frameOf=(s,lx,ly,lz,out)=>{
   const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),ct=Math.cos(s.th),st=Math.sin(s.th),x=lx*cy+lz*sy;
   out[0]=s.x+x*ct+ly*st;out[1]=s.rail+ly*ct-x*st;out[2]=s.z-lx*sy+lz*cy;
   return out;
 };
 const tmp=[0,0,0];
 function place(s){for(let n=0;n<COUNT;n++){frameOf(s,s.rest[n*3],s.rest[n*3+1],s.rest[n*3+2],tmp);for(let a=0;a<3;a++)s.pos[n*3+a]=s.old[n*3+a]=tmp[a]}}
 function settle(){for(const s of shirts){s.yaw=aim(s);s.z=s.i===active?FRONT:0;s.x=s.slot;s.th=0;place(s)}for(let i=0;i<90;i++)step()}
 const aim=s=>s.i===turned?Math.PI+lean[s.i]*.6:lean[s.i];

 function step(){
   time++;
   for(const s of shirts){
     if(s.wait>0){s.wait--;continue}
     // Hanger: slides on the rail, swings under it, turns on its hook.
     const held=grab?.s===s?grab:null,dx=held?held.dx/s.h:0,far=s.slot-s.x;
     const ax=clamp(far*.011,-1.7,1.7)-s.vx*.085+dx*s.h*.0035;
     s.vx=clamp(s.vx+ax,-46,46);
     s.vth+=-.0125*s.th-.034*s.vth+dx*.005-ax*.0016;
     const turn=aim(s)-s.yaw;
     s.vyaw+=turn*.019-s.vyaw*.145+(held?held.lx/s.w*dx*.03:0);
     const px=s.x,pyaw=s.yaw,pz=s.z;
     s.x+=s.vx;s.th=clamp(s.th+s.vth,-.6,.6);s.yaw+=s.vyaw;
     s.z+=((s.i===active?FRONT:0)-s.z)*.07;
     const slide=(s.x-px)*.86,dyaw=(s.yaw-pyaw)*.8,cy=Math.cos(dyaw),sy=Math.sin(dyaw),lift=(s.z-pz)*.95;
     const {pos,old,rest,goal,pin}=s;
     for(let n=0;n<COUNT;n++){
       const q=n*3;
       frameOf(s,rest[q],rest[q+1],rest[q+2],tmp);
       if(pin[n]){for(let a=0;a<3;a++)pos[q+a]=old[q+a]=tmp[a];continue}
       // Carry the sheet along with its hanger; what is left over is the lag you see.
       for(const arr of [pos,old]){
         const lx=arr[q]+slide-s.x,lz=arr[q+2]+lift-s.z;
         arr[q]=s.x+lx*cy+lz*sy;arr[q+2]=s.z-lx*sy+lz*cy;
       }
       const x=pos[q],y=pos[q+1],z=pos[q+2],g=goal[n],v=n/COUNT;
       let wx=0,wy=.1,wz=still?0:(Math.sin(x*.012+y*.008-time*.021+s.i)+.6*Math.sin(x*.023-y*.011-time*.037))*.085*v*v;
       const bx=x-breeze.x,by=y-breeze.y,near=bx*bx+by*by;
       if(near<9000){const f=1-near/9000;wz-=f*Math.min(1.1,Math.hypot(breeze.vx,breeze.vy)*.05);wx+=f*breeze.vx*.028;wy+=f*breeze.vy*.012}
       pos[q]=x+(x-old[q])*.955+(tmp[0]-x)*g+wx;
       pos[q+1]=y+(y-old[q+1])*.955+(tmp[1]-y)*g+wy;
       pos[q+2]=z+(z-old[q+2])*.955+(tmp[2]-z)*g+wz;
       old[q]=x;old[q+1]=y;old[q+2]=z;
     }
     if(held)for(const [n,ox,oy,f] of held.points){
       if(pin[n])continue;
       const q=n*3;
       pos[q]+=(held.x0+held.dx+ox-pos[q])*f;pos[q+1]+=(held.y0+held.dy+oy-pos[q+1])*f;pos[q+2]+=(s.z+46-pos[q+2])*f*.12;
     }
     for(let it=0;it<4;it++)for(let l=0,m=0;l<links.length;l+=2,m++){
       const a=links[l]*3,b=links[l+1]*3,pa=pin[links[l]],pb=pin[links[l+1]];
       if(pa&&pb)continue;
       const ex=pos[b]-pos[a],ey=pos[b+1]-pos[a+1],ez=pos[b+2]-pos[a+2],d=Math.sqrt(ex*ex+ey*ey+ez*ez)||.01;
       const f=(d-s.len[m])/d*(pa||pb?.9:.45);
       if(!pa){pos[a]+=ex*f;pos[a+1]+=ey*f;pos[a+2]+=ez*f}
       if(!pb){pos[b]-=ex*f;pos[b+1]-=ey*f;pos[b+2]-=ez*f}
     }
   }
   // Hangers knock into each other.
   for(let i=1;i<shirts.length;i++){
     const a=shirts[i-1],b=shirts[i];
     if(a.row!==b.row||a.wait||b.wait||!entered)continue;
     const over=a.cellW*.8-(b.x-a.x);
     if(over>0){a.x-=over*.5;b.x+=over*.5;const hit=(a.vx-b.vx)*.6;if(hit>0){a.vx-=hit;b.vx+=hit;a.vth+=hit*.0016;b.vth-=hit*.0016}}
   }
   if(!entered&&shirts.every(s=>!s.wait&&Math.abs(s.slot-s.x)<3))entered=true;
   breeze.vx*=.9;breeze.vy*=.9;
   stepCord();
 }

 // The string between the shirt in front and its tag.
 const knots=Array.from({length:9},()=>({x:0,y:0,ox:0,oy:0}));let tied=false;
 function hem(){
   const s=shirts[active],row=NY-1;let best=null;
   for(const i of [5,NX-5]){
     const q=(row*ROW+i)*3,w=1-s.pos[q+2]/DEPTH,x=s.slot+(s.pos[q]-s.slot)/w,y=s.rail+(s.pos[q+1]-s.rail)/w;
     if(!best||x>best.x)best={x,y};
   }
   return best;
 }
 const from={x:0,y:0};
 function stepCord(){
   const box=eyelet.current?.getBoundingClientRect();
   if(!box?.width||!cord.current)return;
   const c=canvas.getBoundingClientRect(),h=hem(),end={x:box.left+box.width/2-c.left,y:box.top+box.height/2-c.top};
   if(!tied){Object.assign(from,h);knots.forEach((k,i)=>{k.x=k.ox=h.x+(end.x-h.x)*i/8;k.y=k.oy=h.y+(end.y-h.y)*i/8});tied=true}
   from.x+=(h.x-from.x)*.2;from.y+=(h.y-from.y)*.2;
   const seg=Math.hypot(end.x-from.x,end.y-from.y)*1.07/8;
   knots.forEach(k=>{const x=k.x,y=k.y;k.x+=(x-k.ox)*.93;k.y+=(y-k.oy)*.93+.5;k.ox=x;k.oy=y});
   for(let it=0;it<9;it++){
     Object.assign(knots[0],from);Object.assign(knots[8],end);
     for(let i=0;i<8;i++){const a=knots[i],b=knots[i+1],ex=b.x-a.x,ey=b.y-a.y,d=Math.hypot(ex,ey)||.01,f=(d-seg)/d*.5;a.x+=ex*f;a.y+=ey*f;b.x-=ex*f;b.y-=ey*f}
   }
   Object.assign(knots[0],from);Object.assign(knots[8],end);
 }

 // Puff the sheet, work out normals, upload.
 const P=new Float32Array(COUNT*3),Q=new Float32Array(COUNT*3);
 function normals(src,out,sign){
   for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
     const n=(j*ROW+i)*3,l=(j*ROW+Math.max(0,i-1))*3,r=(j*ROW+Math.min(NX,i+1))*3,t=(Math.max(0,j-1)*ROW+i)*3,b=(Math.min(NY,j+1)*ROW+i)*3;
     const ax=src[r]-src[l],ay=src[r+1]-src[l+1],az=src[r+2]-src[l+2],bx=src[b]-src[t],by=src[b+1]-src[t+1],bz=src[b+2]-src[t+2];
     let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const d=sign/(Math.hypot(x,y,z)||1);
     out[n]=x*d;out[n+1]=y*d;out[n+2]=z*d;
   }
 }
 function upload(s){
   normals(s.pos,Q,1);
   for(const side of [0,1]){
     const sg=side?-1:1,{buf,data}=s.sheets[side];
     for(let n=0;n<COUNT;n++)for(let a=0;a<3;a++)P[n*3+a]=s.pos[n*3+a]+Q[n*3+a]*s.puff[n]*sg;
     const N=s.N||(s.N=new Float32Array(COUNT*3));normals(P,N,sg);
     for(let n=0;n<COUNT;n++)for(let a=0;a<3;a++){data[n*6+a]=P[n*3+a];data[n*6+3+a]=N[n*3+a]}
     gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
   }
   const {buf,data}=s.sheets[2];
   for(let n=0;n<COUNT;n++)for(let a=0;a<3;a++)data[n*6+a]=s.pos[n*3+a];
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
 }
 function plain(corners,t,eye=[0,0]){
   gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(corners));
   gl.uniform1f(u.uMode,1);gl.uniform1f(u.uFlip,0);gl.uniform2f(u.uEye,...eye);gl.uniform4f(u.uShift,0,0,0,0);
   gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 function draw(){
   if(dead||!W)return;
   gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.useProgram(prog);gl.uniform2f(u.uView,W,H);gl.uniform1i(u.uTex,0);gl.uniform1i(u.uFold,1);gl.activeTexture(gl.TEXTURE0);
   for(const s of shirts)upload(s);
   // Shadows on the wall
   gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.bindTexture(gl.TEXTURE_2D,tex.shadow);gl.uniform1f(u.uMode,2);gl.uniform1f(u.uFlip,0);
   for(const s of shirts){
     const off=.045+s.z*.0005;
     gl.uniform2f(u.uEye,s.slot,s.rail);gl.uniform4f(u.uShift,s.h*off*.8,s.h*off*1.5,s.x,s.rail+s.h*.53);
     gl.bindVertexArray(s.sheets[2].vao);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
   }
   gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
   for(const y of new Set(shirts.map(s=>s.rail)))plain([-9,y-8,-2,W+9,y-8,-2,-9,y+24,-2,W+9,y+24,-2],tex.rail);
   for(const s of [...shirts].sort((a,b)=>a.z-b.z)){
     const kh=s.k*1.08,c=[];
     for(const [x,y] of [[0,0],[700,0],[0,260],[700,260]]){frameOf(s,(x-350)*kh,(y-37)*kh,0,tmp);c.push(tmp[0],tmp[1],tmp[2])}
     plain(c,tex.hanger,[s.slot,s.rail]);
     gl.uniform1f(u.uMode,0);gl.uniform3f(u.uBase,...kits[s.i].base);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.folds[s.i]);gl.activeTexture(gl.TEXTURE0);
     for(const side of [1,0]){
       gl.uniform1f(u.uFlip,side);gl.bindTexture(gl.TEXTURE_2D,tex.kits[s.i][side]);
       gl.bindVertexArray(s.sheets[side].vao);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
     }
   }
   gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.bindVertexArray(null);
   if(tied&&cord.current){
     let d='M'+knots[0].x.toFixed(1)+' '+knots[0].y.toFixed(1);
     for(let i=1;i<8;i++)d+=' Q'+knots[i].x.toFixed(1)+' '+knots[i].y.toFixed(1)+' '+((knots[i].x+knots[i+1].x)/2).toFixed(1)+' '+((knots[i].y+knots[i+1].y)/2).toFixed(1);
     d+=' L'+knots[8].x.toFixed(1)+' '+knots[8].y.toFixed(1);
     cord.current.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
     cord.current.style.opacity=entered?1:0;
   }
 }
 function frame(t){
   frameId=0;
   if(dead||!visible||document.hidden)return;
   left+=Math.min(50,t-last);last=t;
   while(left>=1000/60){step();left-=1000/60}
   draw();
   if(!still)frameId=requestAnimationFrame(frame);
 }
 function wake(){if(!frameId&&!dead&&visible&&!document.hidden&&!still){last=performance.now();frameId=requestAnimationFrame(frame)}}

 // Grab the cloth where the pointer is.
 const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 let dragged=false;
 function down(e){
   if(!e.isPrimary||e.button!==0||still)return;
   dragged=false;
   const s=shirts.find(s=>s.el===e.currentTarget),[x,y]=local(e);let best=1e9,at=0;
   const flatXY=n=>{const w=1-s.pos[n*3+2]/DEPTH;return [s.slot+(s.pos[n*3]-s.slot)/w,s.rail+(s.pos[n*3+1]-s.rail)/w]};
   for(let n=0;n<COUNT;n++){if(body.at(uv[n*2],uv[n*2+1])<.5)continue;const [px,py]=flatXY(n),d=(px-x)**2+(py-y)**2;if(d<best){best=d;at=n}}
   if(best>3600)return;
   const q=at*3,R=s.w*.17,points=[];
   for(let n=0;n<COUNT;n++){const ox=s.pos[n*3]-s.pos[q],oy=s.pos[n*3+1]-s.pos[q+1],d=Math.hypot(ox,oy);if(d<R)points.push([n,ox,oy,.55*(1-d/R)**1.5+.02])}
   grab={s,points,x0:s.pos[q],y0:s.pos[q+1],lx:s.pos[q]-s.x,px:x,py:y,dx:0,dy:0,id:e.pointerId};
   e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.classList.add('held');
 }
 function move(e){
   const [x,y]=local(e);
   if(grab?.id===e.pointerId){
     const max=grab.s.h*.55,rx=x-grab.px,ry=y-grab.py,d=Math.hypot(rx,ry)||1,f=max*Math.tanh(d/max)/d;
     grab.dx=rx*f;grab.dy=ry*f;if(d>7)dragged=true;
   }else if(e.pointerType==='mouse'){
     if(breeze.x>-900){breeze.vx=clamp(breeze.vx*.6+(x-breeze.x)*.5,-34,34);breeze.vy=clamp(breeze.vy*.6+(y-breeze.y)*.5,-34,34)}
     breeze.x=x;breeze.y=y;
   }
 }
 function up(e){
   if(grab?.id!==e.pointerId)return;
   grab.s.el.classList.remove('held');grab=null;
 }
 const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up};
 for(const el of cells)for(const [k,v] of Object.entries(events))el.addEventListener(k,v);
 const size=new ResizeObserver(layout);size.observe(canvas);
 const view=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()});view.observe(canvas);
 document.addEventListener('visibilitychange',wake);
 const lost=e=>{e.preventDefault();dead=true;cancelAnimationFrame(frameId)};
 canvas.addEventListener('webglcontextlost',lost);
 layout();
 return {
   // Bring a shirt to the front; turn it round if asked.
   show(i,round){active=i;turned=round?i:-1;if(still){settle();draw()}wake()},
   wasDragged(){const d=dragged;dragged=false;return d},
   probe(){return {entered,W,H,shirts:shirts.map(s=>({x:+s.x.toFixed(1),slot:+s.slot.toFixed(1),yaw:+s.yaw.toFixed(2),th:+s.th.toFixed(3),z:Math.round(s.z),w:Math.round(s.w),h:Math.round(s.h),rail:Math.round(s.rail)}))}},
   stop(){
     dead=true;cancelAnimationFrame(frameId);size.disconnect();view.disconnect();document.removeEventListener('visibilitychange',wake);
     for(const el of cells)for(const [k,v] of Object.entries(events))el.removeEventListener(k,v);
     canvas.removeEventListener('webglcontextlost',lost);gl.getExtension('WEBGL_lose_context')?.loseContext();
   }
 };
}
// No WebGL: the same kits, printed flat.
function flat({canvas,cells,arts}){
 const x=canvas.getContext('2d');let turned=-1;
 function draw(){
   const b=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);canvas.width=b.width*d;canvas.height=b.height*d;x.scale(d,d);
   cells.forEach((el,i)=>{const r=el.getBoundingClientRect(),h=r.height-LABEL-RAIL,w=Math.min(r.width,h*1.08);x.drawImage(arts[i][i===turned?1:0],r.left-b.left+(r.width-w)/2,r.top-b.top+RAIL,w,w/1.08)});
 }
 const size=new ResizeObserver(draw);size.observe(canvas);draw();
 return {show(i,round){turned=round?i:-1;draw()},wasDragged:()=>false,probe:()=>({flat:true}),stop(){size.disconnect()}};
}
