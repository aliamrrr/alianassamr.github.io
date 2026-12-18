import { useState, useRef, useEffect, useLayoutEffect, useCallback, lazy, Suspense } from 'react';
import { useRoute, href } from './hooks/useRoute';
import { asset } from './utils/asset';
import { profile, roles, socials, funItems, funFilters, aboutPhotos, getProject } from './data/content';
import { motion, useReducedMotion } from 'framer-motion';
import Collage from './components/Collage';
import Playground, { Face, cast, svg } from './components/Playground';
import ChatPanel from './components/ChatPanel';
import SelectionAsk from './components/SelectionAsk';
const Project=lazy(()=>import('./pages/Project'));
const Journal=lazy(()=>import('./pages/Journal'));

const nav=[['work','Work'],['fun','Play'],['about','About'],['contact','Contact']];

const external={target:'_blank',rel:'noopener noreferrer'};
function Header({page,ask,dark}){
 const [open,setOpen]=useState(false);
 const ref=useRef(null);
 useEffect(()=>{setOpen(false)},[page]);
 useEffect(()=>{
   function close(e){ if(e.key==='Escape'||(e.type==='pointerdown'&&!ref.current?.contains(e.target)))setOpen(false) }
   document.addEventListener('keydown',close);
   document.addEventListener('pointerdown',close);
   return ()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',close)};
 },[]);
 const current=page==='project'?'work':page==='avatars'?'fun':page;
 return <header className={'mast'+(dark?' dark':'')}>
   <a className="monogram" href={href.home} aria-label="Ali Anass Amradouch, home" onClick={()=>{setOpen(false);window.scrollTo(0,0)}}>
     <img src={asset("/ali-pixel.png")} width="50" height="50" alt="" fetchPriority="high" />
   </a>
   <div ref={ref} className={'menu-holder'+(open?' opened':'')}>
    <button className="menu-toggle" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="primary">{open?'Close':'Menu'}<span aria-hidden="true"/></button>
    <nav id="primary" aria-label="Portfolio">{nav.map(([key,label])=><a key={key} href={href[key]} onClick={()=>setOpen(false)} aria-current={current===key?'page':undefined}>{label}</a>)}</nav>
   </div>
   <button className="ask" onClick={ask}><Face id="alillm"/>Ask AliLLM</button>
 </header>;
}
function HomeIntro({ask}){
 const [orbit,setOrbit]=useState(false),[selected,setSelected]=useState(null);
 useEffect(()=>{
   const esc=e=>{if(e.key==='Escape'){setOrbit(false);setSelected(null)}};
   window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc);
 },[]);
 const pick=selected===null?null:cast[selected];
 if(!orbit)return <Collage openOrbit={()=>{window.scrollTo(0,0);setSelected(null);setOrbit(true)}}/>;
 return <section className="stage exploring" aria-label="Avatar orbit">
    <Playground orbit onPick={setSelected}/>
    <div className="orb-copy">
      <button onClick={()=>setOrbit(false)} className="x" aria-label="Close orbit">×</button>
      <div aria-live="polite" key={selected} className="orb-in">
       <h2>{pick?pick[1]:'My little world'}</h2>
       <p>{pick?pick[2]:'Pick a face to explore.'}</p>
       {pick?.[3]==='chat'?<button className="round-btn" onClick={ask}>Ask AliLLM</button>:<a className="round-btn" href={pick?'#/'+pick[3]:href.avatars}>{pick?(pick[3]==='about'?'About me':pick[3]==='contact'?'Get in touch':pick[3]==='fun'?'Explore Play':'View work'):'All avatars'}</a>}
      </div>
    </div>
 </section>
}

const covers={
 rbfa:['panenka','Computer vision','rbfa-tactical-frame.jpg'],
 catchball:['catchball','Robotics','catchball-poster.jpg'],
 codmai:['ai','Football analytics','codmai-talent-arena.jpg'],
 sma3ni:['sma3ni','Voice AI'],
 alten:['hackathon','LLM research'],
 taible:['taible','Football coaching','taible.jpg'],
 openbootroom:['hack-pixel','Football analytics','openbootroom-passing-network.jpg'],
};
function Artwork({slug}){
 if(slug==='sma3ni')return <div className="sma-art"><span lang="ar" dir="rtl">سمعني</span><Face id="sma3ni"/><span>Sma3ni</span></div>
 if(slug==='alten')return <div className="table-art"><span>Can an LLM<br/>read <em>this</em> table?</span><div className="cell-art">{Array.from({length:24},(_,i)=><i key={i}/>)}</div></div>
 if(slug==='catchball')return <video poster={asset('/media/catchball-poster.jpg')} src={asset('/media/catchball-loop.mp4')} preload="none" muted loop playsInline
   onMouseEnter={e=>{if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)e.currentTarget.play().catch(()=>{})}}
   onMouseLeave={e=>{e.currentTarget.pause();e.currentTarget.load()}}/>;
 return <img loading="lazy" src={asset('/media/'+covers[slug][2])} alt=""/>;
}
function Work({embedded=false}){

 return <section id={embedded?"home-projects":undefined} tabIndex={embedded?-1:undefined} className={'work-area wrap'+(embedded?' embedded':'')} aria-label="Selected work">
   {!embedded&&<h1 className="work-intro">I’m Ali <a href={href.about} aria-label="About Ali"><img src={asset('/ali-pixel.png')} alt=""/></a>, an <a href={href.about}>AI engineer</a>. <br/>I build agents and <em>decode football.</em></h1>}
   <div className="work-grid">{Object.keys(covers).map(slug=>{
    const p=getProject(slug),[id,tag]=covers[slug],year=p.tag.match(/20\d{2}/)?.[0];
    return <a className={'work-link cover-'+slug} key={slug} href={href.project(slug)}>
      <div className="cover"><Artwork slug={slug}/><div className="show-case"><Face id={id}/>View project</div></div>
      <div className="credit"><h3>{p.title}</h3><span>{tag}{year&&" · "+year}</span></div>
    </a>
   })}</div>
 </section>;
}
function Fun(){
 const [category,setCategory]=useState('all'),[popup,setPopup]=useState(null);
 const dialog=useRef(null);
 useEffect(()=>{if(popup)dialog.current?.showModal()},[popup]);
 const items=funItems.filter(it=>category==='all'||it.categories.includes(category));
 return <div className="wrap fun-zone">
  <div className="section-lead"><h1>After hours<em>.</em></h1><p>Things I build on weekends, at hackathons, and between matches.</p></div>
  <a className="cast-banner" href={href.avatars}>
   <div><h2>Meet the cast</h2><p>16 animated SVG avatars</p></div>
   <div className="cast-stack">{[0,6,9,2,1,7,3,11].map((i,j)=><Face key={i} id={cast[i][0]} style={{'--j':j}}/>)}</div>
  </a>
  <div className="filters" role="group" aria-label="Filter projects">{funFilters.map(k=><button key={k} aria-pressed={category===k} onClick={()=>setCategory(k)}>{k}</button>)}</div>
  <div className="fun-grid" key={category}>{items.map((item,i)=>{
    const Tag=item.href?'a':'button';
    return <Tag key={item.title} {...(item.href?{href:item.href,...(item.href.startsWith('http')?external:{})}:{onClick:()=>setPopup(item)})} style={{'--j':i}}>
      <div className="cover">{item.type==='video'?<video muted playsInline loop autoPlay={!matchMedia('(prefers-reduced-motion: reduce)').matches} poster={asset('/media/catchball-poster.jpg')} src={item.src}/>:<img src={item.src} loading="lazy" alt="" className={item.fit==='contain'?'contain':''}/>}</div>
      <h3>{item.title}</h3><p>{item.description}</p>
    </Tag>
  })}</div>
  <dialog ref={dialog} className="folio-dialog" onClose={()=>setPopup(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    {popup&&<div><button className="x" aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
      <img src={popup.src} alt={popup.title}/><p>{popup.tag}</p><h2>{popup.title}</h2><p>{popup.description}</p></div>}
  </dialog>
 </div>;
}
function About(){
 return <div className="wrap about-page">
  <div className="bio-grid">
   <div className="bio-copy" data-askable>
     <h1>Salam, I’m Ali<em>.</em></h1>
     <p>I’m Ali Anass Amradouch. I grew up in Meknès <Face id="bab-mansour"/>, Morocco, and now live in Nantes <Face id="croissant"/>, France.</p>
     <p>I build AI agents with the AI × SmartOps team at Sopra Steria Next. Most of my work goes into the tools a model can use and the tests that tell us when it fails.</p>
     <p>Outside work I break down matches at <a {...external} href={socials[3].href}>Ali Decodes</a>, build things at <a href={href.fun}>hackathons</a> and cheer for Morocco <Face id="dima-maroc"/>.</p>
     <a className="round-btn" {...external} href={profile.resume}>View résumé</a>
   </div>
   <figure className="polaroid"><img src={profile.portrait} alt={profile.name}/><figcaption>Ali Anass Amradouch</figcaption><Face id="ali"/></figure>
  </div>
  <div className="roles-grid"><h2>Experience</h2><div>{roles.map(r=><div key={r.company} className="job"><span>{r.date}</span><div><h3>{r.url?<a href={r.url} {...external}>{r.company}</a>:r.company}</h3><p>{r.title}</p></div></div>)}</div></div>
  <div className="moments">{aboutPhotos.slice(1).flatMap(x=>x.photos).map((photo,i)=><figure key={photo.src}><img loading="lazy" src={photo.src} alt={photo.alt} style={{objectPosition:photo.pos}}/><figcaption>{photo.cursor}</figcaption></figure>)}</div>
 </div>
}
function Avatars({ask}){
 const [id,setId]=useState(null);
 const dialog=useRef(null);
 useEffect(()=>{if(id)dialog.current.showModal()},[id]);
 return <div className="wrap cast-page">
  <div className="section-lead"><h1>Ali &amp; co<em>.</em></h1><p>From Bab Mansour to the last commit. Pick a character to see its story and save the animated SVG.</p></div>
  <div className="cast-grid">{cast.map(c=><button key={c[0]} onClick={()=>setId(c)}><Face id={c[0]}/><span>{c[1]}</span></button>)}</div>
  <p className="thanks">Drawn with <a href="https://winkfold.akoder.xyz/" {...external}>Winkfold</a> · <a href={asset('/avatars/credits.txt')} {...external}>MIT license</a></p>
  <dialog ref={dialog} className="folio-dialog single-cast" onClose={()=>setId(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    {id&&<div><button className="x" aria-label="Close" onClick={()=>dialog.current.close()}>×</button><Face id={id[0]}/><h2>{id[1]}</h2><p>{id[2]}</p>
      <div className="hero-actions"><a className="round-btn" href={svg(id[0])} download={id[0]+'.svg'}>Save SVG</a>{id[3]==='chat'?<button onClick={()=>{dialog.current.close();ask()}}>Ask AliLLM</button>:<a href={'#/'+id[3]}>Explore</a>}</div>
    </div>}
  </dialog>
 </div>;
}
function Socials(){
 return <div className="socials">{socials.filter(s=>s.label!=='Email').map(s=><a key={s.href} {...external} href={s.href}>{s.label==='Resume'?'Résumé':s.label}</a>)}</div>
}
function Contact({full}){
 const [status,setStatus]=useState('');
 const copy=async()=>{
   try{await navigator.clipboard.writeText(profile.email);setStatus('Copied!')}catch{setStatus(profile.email)}
   setTimeout(()=>setStatus(''),2400);
 };
 return <footer className={'end '+(full?'full':'')}>
  <div className="end-center">
    <Face id="atay"/><h2>Let’s talk<em>.</em></h2>
    <a className="mail" href={'mailto:'+profile.email}>{profile.email}</a>
    <button onClick={copy} className="copy" aria-label="Copy email address" title="Copy email address">
     <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></svg>
    </button><div className="status" role="status">{status}</div>
    <Socials/>
  </div>
  <div className="outro"><a href={href.home} onClick={()=>window.scrollTo(0,0)}>Ali Anass Amradouch</a><a href={href.avatars}>Avatars</a><a href={href.journal}>Journal</a></div>
 </footer>;
}
const titles={home:'AI Engineer',work:'Selected work',about:'About',fun:'Play',journal:'Journal',avatars:'Ali & co.',contact:'Contact',notfound:'Offside'};
export default function App(){
 const route=useRoute(),{page,slug}=route;
 const [chat,setChat]=useState(false),[pending,setPending]=useState(null);
 const ask=useCallback(()=>setChat(true),[]),close=useCallback(()=>setChat(false),[]),clear=useCallback(()=>setPending(null),[]);
 const reduce=useReducedMotion(),dark=page==='contact'||page==='fun';
 useLayoutEffect(()=>{
   document.title=(getProject(slug)?.title||titles[page]||'Portfolio')+' · '+profile.name;
   document.body.classList.toggle('night',dark);window.scrollTo({top:0,left:0,behavior:'instant'});
   setChat(false);
 },[route.key]);
 useEffect(()=>{
   const esc=e=>{if(e.key==='Escape')setChat(false)};
   window.addEventListener('keydown',esc);
   return ()=>window.removeEventListener('keydown',esc);
 },[]);
 let content;
 if(page==='home')content=<><HomeIntro ask={ask}/><Work embedded/></>;
 else if(page==='work')content=<Work/>;
 else if(page==='project'&&getProject(slug))content=<div className="case wrap" data-askable><Project slug={slug}/></div>;
 else if(page==='fun')content=<Fun/>;
 else if(page==='avatars')content=<Avatars ask={ask}/>;
 else if(page==='about')content=<About/>;
 else if(page==='journal')content=<div className="case wrap"><Journal/></div>;
 else if(page!=='contact')content=<div className="missing"><Face id="panenka"/><h1>Offside!</h1><a href={href.home} className="round-btn">Back home</a></div>;
 return <>
  <Header page={page} dark={dark} ask={ask}/>
  <SelectionAsk onAsk={text=>{setPending(text);ask()}}/>
  <motion.main key={route.key} initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.44,ease:[.22,1,.36,1]}}>
   <Suspense fallback={<div className="loading"><Face id="alillm"/></div>}>{content}</Suspense>
   <Contact full={page==='contact'}/>
  </motion.main>
  {!reduce&&page!=='home'&&<div key={'wipe'+route.key} className={'wipe'+(dark?' into-night':'')} aria-hidden="true"/>}
  {chat&&<button className="backdrop" onClick={close} aria-label="Close chat"/>}
  <ChatPanel open={chat} onClose={close} pending={pending} onPendingHandled={clear}/>
 </>;
}
