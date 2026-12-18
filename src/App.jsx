import { useState, useRef, useEffect, useLayoutEffect, useCallback, lazy, Suspense } from 'react';
import { useRoute, href } from './hooks/useRoute';
import { asset } from './utils/asset';
import { profile, roles, socials, funItems, funFilters, getProject } from './data/content';
import { motion, useReducedMotion } from 'framer-motion';
import Collage, {Postcard,FunRibbon} from './components/Collage';
import { Face, cast, svg } from './components/Playground';
import ChatPanel from './components/ChatPanel';
import SelectionAsk from './components/SelectionAsk';
const Project=lazy(()=>import('./pages/Project'));
const Journal=lazy(()=>import('./pages/Journal'));

const nav=[['about','About Me'],['fun','Fun'],['work','Work'],['contact','Contact']];
const external={target:'_blank',rel:'noopener noreferrer'};
function Header({page,ask,gravity,toggle}){
 const home=page==='home'||page==='about';
 return <header className="topline">
  <a className="logo" aria-label="Ali Anass Amradouch, home" href={href.home} onClick={()=>window.scrollTo(0,0)}>
    <img src={asset('/ali-pixel.png')} width="51" height="51" alt="" fetchPriority="high"/>
  </a>
  <nav aria-label="Primary">{nav.map(([key,label])=><a key={key} href={href[key]} aria-current={page===key?'page':undefined} onClick={()=>{
    if(page==='about'&&key==='about')document.getElementById('about')?.scrollIntoView();
  }}>{label}</a>)}</nav>
  {home?<button className="gravity" role="switch" aria-label="Gravity" aria-checked={gravity} title={gravity?'Float the objects':'Drop everything'} onClick={()=>{
    if(window.scrollY>100)window.scrollTo(0,0);
    toggle(v=>!v);
  }}><span>Gravity</span><i/></button>:<button className="ask-link" onClick={ask}>Ask AliLLM</button>}
 </header>;
}
function Work(){
 return <section className="wrap career">
   <h1 className="work-intro">I’m Ali <a href={href.home} aria-label="Home"><img src={asset('/ali-pixel.png')} alt=""/></a>, an <a href={href.about}>AI engineer</a>. <br/>I build agents and <em>decode football.</em></h1>
   <div className="jobs">
    {['sopra','alten','rbfa','health-insurance'].map((slug,i)=>{
      const p=getProject(slug),role=roles[i];
      return <details key={slug} className="job-entry" open={i===0}>
        <summary><span>{role.date}</span><h2>{role.company}</h2><span>{role.title}</span><b aria-hidden="true">+</b></summary>
        <div className="job-note">
          <p>{[
           'At Sopra Steria Next in Nantes, I work on AI agents with the AI × SmartOps team. I design the tools agents use and build tests to find out where they fail.',
           'I studied how language models answer questions about tables, from identifying useful metadata to testing the answers against public benchmarks.',
           'I used computer vision to reconstruct defensive lines from match footage. The Belgian national team’s staff used these visualisations to prepare for matches.',
           'I led a team of four engineers building a tool for health insurance analysts to spot fraud. We presented it to the Ministry of Health.'
          ][i]}</p>
          {p.clickable?<a className="script-link" href={href.project(slug)}>Read case study</a>:null}
        </div>
      </details>
    })}
   </div>
   <a className="script-link resume" {...external} href={profile.resume}>Full résumé</a>
   <div className="work-grid">{['rbfa','alten'].map(slug=><a key={slug} className="work-link" href={href.project(slug)}>
    <div className="cover">{slug==='rbfa'?<img src={asset('/media/rbfa-tactical-frame.jpg')} alt="Defensive lines reconstructed on the pitch"/>:<div className="table-art"><span>Can an LLM<br/>read <em>this</em> table?</span><div className="cell-art">{Array.from({length:24},(_,i)=><i key={i}/>)}</div></div>}</div>
    <div className="credit"><h3>{getProject(slug).title}</h3><span>{slug==='rbfa'?'Computer vision':'LLM research'} · 2025</span></div>
   </a>)}</div>
 </section>;
}
function Fun(){
 const [category,setCategory]=useState('all'),[popup,setPopup]=useState(null);
 const dialog=useRef(null);
 useEffect(()=>{if(popup)dialog.current?.showModal()},[popup]);
 const items=[{title:'CodmAI',description:'Ask football data a question in plain language',tag:'Barça Innovation Hub · 2nd place',categories:['agents','football','hackathon'],src:asset('/media/codmai-talent-arena.jpg'),href:href.project('codmai')},...funItems].filter(it=>category==='all'||it.categories.includes(category));
 return <div className="wrap fun-zone">
  <FunRibbon/>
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
    <h2>Let’s talk<em>.</em></h2>
    <a className="mail" href={'mailto:'+profile.email}>{profile.email}</a>
    <button onClick={copy} className="copy" aria-label="Copy email address" title="Copy email address">
     <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></svg>
    </button><div className="status" role="status">{status}</div>
    <Socials/>
  </div>
  <div className="outro"><a href={href.home} onClick={()=>window.scrollTo(0,0)}>Ali Anass Amradouch</a><a href={href.journal}>Journal</a></div>
 </footer>;
}
const titles={home:'AI Engineer',work:'Selected work',about:'About',fun:'Fun',journal:'Journal',avatars:'Ali & co.',contact:'Contact',notfound:'Offside'};
export default function App(){
 const route=useRoute(),{page,slug}=route;
 const [chat,setChat]=useState(false),[pending,setPending]=useState(null);
 const ask=useCallback(()=>setChat(true),[]),close=useCallback(()=>setChat(false),[]),clear=useCallback(()=>setPending(null),[]);
 const [gravity,toggle]=useState(false);
 const reduce=useReducedMotion(),dark=false,home=page==='about'||page==='home';
 useLayoutEffect(()=>{
   document.title=(getProject(slug)?.title||titles[page]||'Portfolio')+' · '+profile.name;
   if(page==='about'){
     const card=document.getElementById('about');
     card?.focus({preventScroll:true});
     card?.scrollIntoView({behavior:reduce?'instant':'smooth'});
   }else window.scrollTo({top:0,left:0,behavior:'instant'});
   setChat(false);
 },[route.key]);
 useEffect(()=>{
   const esc=e=>{if(e.key==='Escape')setChat(false)};
   window.addEventListener('keydown',esc);
   return ()=>window.removeEventListener('keydown',esc);
 },[]);
 let content;
 if(home)content=<><Collage gravity={gravity}/><Postcard ask={ask}/></>;
 else if(page==='work')content=<Work/>;
 else if(page==='project'&&getProject(slug))content=<div className="case wrap" data-askable><Project slug={slug}/></div>;
 else if(page==='fun')content=<Fun/>;
 else if(page==='avatars')content=<Avatars ask={ask}/>;

 else if(page==='journal')content=<div className="case wrap"><Journal/></div>;
 else if(page!=='contact')content=<div className="missing"><Face id="panenka"/><h1>Offside!</h1><a href={href.home} className="round-btn">Back home</a></div>;
 return <>
  <Header page={page==='project'?(['rbfa','alten','sopra','health-insurance'].includes(slug)?'work':'fun'):page} ask={ask} gravity={gravity} toggle={toggle}/>
  <SelectionAsk onAsk={text=>{setPending(text);ask()}}/>
  <motion.main key={home?'home':route.key} initial={reduce||home?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.44,ease:[.22,1,.36,1]}}>
   <Suspense fallback={<div className="loading">Loading…</div>}>{content}</Suspense>
   <Contact full={page==='contact'}/>
  </motion.main>
  {!reduce&&!home&&<div key={'wipe'+route.key} className={'wipe'+(dark?' into-night':'')} aria-hidden="true"/>}
  {chat&&<button className="backdrop" onClick={close} aria-label="Close chat"/>}
  <ChatPanel open={chat} onClose={close} pending={pending} onPendingHandled={clear}/>
 </>;
}
