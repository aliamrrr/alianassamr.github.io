import { useEffect,useRef,useState } from 'react';
import { asset } from '../utils/asset';
import { href } from '../hooks/useRoute';
import { profile,getProject } from '../data/content';
import TableQA from '../components/TableQA';

// Care-label symbols: what each job was made of.
const dot=(x,y,r=3)=><circle cx={x} cy={y} r={r} fill="currentColor" stroke="none"/>;
const symbols={
 tools:<path d="M8 8h14v14H8zM26 8h14v14H26zM8 26h14v14H8zM33 27v12M27 33h12"/>,
 agent:<><circle cx="11" cy="24" r="6"/><path d="M17 24h17M25 24L35 12M25 24L35 36"/><circle cx="38" cy="10" r="4"/><circle cx="38" cy="24" r="4"/><circle cx="38" cy="38" r="4"/></>,
 test:<path d="M10 9h28v33H10zM18 5h12v7H18zM16 22l3 3 6-7M16 33l3 3 6-7M30 22h3M30 33h3"/>,
 crack:<path d="M4 28h12l4-9 6 17 5-8h13M32 6l8 8M40 6l-8 8"/>,
 table:<path d="M6 10h36v28H6zM6 19.3h36M6 28.6h36M18 10v28M30 10v28"/>,
 row:<><path d="M6 19.3h36v9.3H6z" fill="currentColor"/><path d="M6 10h36v28H6zM18 10v28M30 10v28"/></>,
 col:<><path d="M18 10h12v28H18z" fill="currentColor"/><path d="M6 10h36v28H6zM6 19.3h36M6 28.6h36"/></>,
 check:<><circle cx="24" cy="24" r="17"/><path d="M15 25l6 6 12-14"/></>,
 film:<><path d="M5 10h38v28H5zM5 16h38M5 32h38M12 10v6M20 10v6M28 10v6M36 10v6M12 32v6M20 32v6M28 32v6M36 32v6"/><path d="M21 20l8 4-8 4z" fill="currentColor"/></>,
 player:<><path d="M7 15V7h8M33 7h8v8M41 33v8h-8M15 41H7v-8M24 20v10M24 30l-5 8M24 30l5 8M16 24h16"/>{dot(24,14,4)}</>,
 line:<><path d="M7 31L18 26L30 27L41 32"/><path d="M7 14h34" strokeDasharray="4 5"/>{dot(7,31)}{dot(18,26)}{dot(30,27)}{dot(41,32)}</>,
 board:<path d="M6 7h36v27H6zM15 43l5-9M33 43l-5-9M12 14l6 6M18 14l-6 6M17 28c9 0 8-11 17-11M30 13l4 4-4 4"/>,
 base:<><ellipse cx="24" cy="11" rx="15" ry="5.5"/><path d="M9 11v26c0 3 6.7 5.5 15 5.5s15-2.5 15-5.5V11M9 24c0 3 6.7 5.5 15 5.5s15-2.5 15-5.5"/></>,
 api:<><path d="M18 7c-8 0-2 14-10 17 8 3 2 17 10 17M30 7c8 0 2 14 10 17-8 3-2 17-10 17"/>{dot(24,24)}</>,
 bars:<path d="M5 41h38M10 41V28h7v13M21 41V17h7v24M32 41V8h7v33"/>,
 odd:<>{[[9,11],[20,9],[10,24],[21,23],[9,37],[22,38],[36,38],[39,10]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="2.6"/>)}{dot(34,24,3.4)}<circle cx="34" cy="24" r="9"/></>
};
const Symbol=({id})=><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{symbols[id]}</svg>;

const jobs=[
 {slug:'sopra',name:'Sopra Steria Next',date:'Now',tone:'orange',logo:'/sopra steria next logo.png',
  role:'AI Engineer, GenAI & agentic systems',facts:[['Since','October 2025'],['Where','Nantes'],['Team','AI × SmartOps']],
  story:'I work on AI agents. I design the tools they use and build tests to find out where they fail.',
  made:[['tools','Design the tools'],['agent','Hand them to an agent'],['test','Test it'],['crack','Find where it fails']]},
 {slug:'alten',name:'ALTEN Labs',date:'2025',tone:'yellow',logo:'/alten logo.svg',crop:true,
  role:'AI Research Intern, LLMs over tables',facts:[['When','April to September 2025'],['Where','Rennes'],['With','Pierpaolo Goffredo, PhD']],
  story:'I studied how language models answer questions about the tables in sustainability reports, and how to check that the answer is right.',
  made:[['table','Take a table'],['row','Keep the right row'],['col','Keep the right columns'],['check','Check the answer']],media:'table'},
 {slug:'rbfa',name:'Royal Belgian FA',date:'2025',tone:'red',logo:'/rbfa logo.png',
  role:'AI Research Intern, computer vision',facts:[['When','December 2024 to March 2025'],['Where','Remote'],['With','Max Goldsmith']],
  story:'I used computer vision to reconstruct defensive lines from match footage. The Belgian national team’s staff used these visuals to prepare for matches.',
  made:[['film','Take match footage'],['player','Find the players'],['line','Draw the defensive line'],['board','Prepare the next match']],media:'/media/rbfa-tactical-frame.jpg'},
 {slug:'health-insurance',name:'French Health Insurance',date:'2024',tone:'blue',
  role:'Software Engineer & Team Lead',facts:[['When','September to December 2024'],['Where','Remote'],['Team','Four engineers']],
  story:'I led a team of four building a tool that helps health insurance analysts spot fraud. We presented it to the French Ministry of Health in Paris.',
  made:[['base','Design the database'],['api','Build the API'],['bars','Build the dashboard'],['odd','Spot the odd claim']]}
];

export default function Work(){
 const [active,setActive]=useState(0),[round,setRound]=useState(false);
 const canvas=useRef(null),rack=useRef(null),cord=useRef(null),eyelet=useRef(null),tag=useRef(null),engine=useRef(null),now=useRef([0,false]);
 now.current=[active,round];
 useEffect(()=>{
   let gone=false;
   import('../components/kitrail').then(m=>gone?null:m.startRack({canvas:canvas.current,cells:[...rack.current.children],cord,eyelet})).then(api=>{
     if(!api)return;
     if(gone){api.stop();return}
     engine.current=api;api.show(...now.current);
   }).catch(err=>console.error('Kit rail',err));
   return ()=>{gone=true;engine.current?.stop();engine.current=null};
 },[]);
 useEffect(()=>{engine.current?.show(active,round)},[active,round]);
 function pick(i){
   if(engine.current?.wasDragged())return;
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(i===active){setRound(r=>!r);return}
   setActive(i);setRound(true);
   if(!still)tag.current.animate([{transform:'rotate(0)'},{transform:'rotate(-1.3deg)',offset:.16},{transform:'rotate(.8deg)',offset:.42},{transform:'rotate(-.35deg)',offset:.68},{transform:'rotate(0)'}],{duration:1500,easing:'ease-in-out'});
   // On a phone the tag hangs below two rows of shirts.
   if(innerWidth<720)setTimeout(()=>{const top=tag.current?.getBoundingClientRect().top;if(top>innerHeight*.55)window.scrollBy({top:top-innerHeight*.5,behavior:still?'instant':'smooth'})},900);
 }
 const job=jobs[active],p=getProject(job.slug);
 return <section className="locker">
  <header className="locker-head">
   <h1>Shirts I’ve played in<em>.</em></h1>
   <p>One for every job. Give it a tug, or click to see the back.</p>
   <a className="script-link" target="_blank" rel="noopener noreferrer" href={profile.resume}>Full résumé</a>
  </header>
  <div className="rack-wrap">
   <canvas ref={canvas} aria-hidden="true"/>
   <div className="rack" ref={rack}>{jobs.map((j,i)=><button type="button" className="peg" key={j.slug} aria-pressed={active===i} aria-controls="job-tag"
     aria-label={j.name+', '+j.role+(active===i?'. Turn the shirt round':'')} onClick={()=>pick(i)}>
     <span className="peg-label"><b>{j.name}</b><span>{j.date}</span></span>
   </button>)}</div>
   <svg className="cord" ref={cord} aria-hidden="true"><path/><path/></svg>
  </div>
  <article id="job-tag" className={'job-tag '+job.tone} ref={tag} style={{'--i':active}} aria-live="polite">
   <span className="eyelet" ref={eyelet} aria-hidden="true"/>
   <div className={'tag-body'+(job.media?' with-media':'')} key={job.slug}>
    <div className="tag-id">
     <div className="patch">{job.logo?<img className={job.crop?'crop':''} src={asset(job.logo)} alt={job.name}/>:
       <svg viewBox="0 0 190 74" role="img" aria-label="Pulse line with one odd beat" fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 46h24l5-13 7 23 5-10h28" stroke="#173a9e"/><path d="M74 46L86 10l19 54 8-18" stroke="#e4283a"/><path d="M113 46h24l5-13 7 23 5-10h30" stroke="#173a9e"/></svg>}</div>
     <h2>{job.name}</h2><p>{job.role}</p>
     <dl>{job.facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </div>
    <div className="tag-story">
     <p>{job.story}</p>
     {p.quote&&<blockquote>“{p.quote.text}”<cite>{p.quote.by}</cite></blockquote>}
     {p.clickable&&<a className="script-link" href={href.project(job.slug)}>Read the case study</a>}
    </div>
    {job.media&&<a className="tag-media" href={href.project(job.slug)} tabIndex="-1" aria-hidden="true">{job.media==='table'?<TableQA variant="card"/>:<img src={asset(job.media)} alt=""/>}</a>}
    <ol className="care">{job.made.map(([id,text])=><li key={id}><Symbol id={id}/><span>{text}</span></li>)}</ol>
   </div>
  </article>
 </section>;
}
