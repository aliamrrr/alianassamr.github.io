import { useEffect,useRef,useState } from 'react';
import { asset } from '../utils/asset';
import { href } from '../hooks/useRoute';
import { profile,getProject } from '../data/content';
import TableQA from '../components/TableQA';

import Disk,{inks,labels} from '../components/Disk';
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
 {slug:'sopra',name:'Sopra Steria Next',date:'Now',
  role:'AI Engineer, GenAI & agentic systems',facts:[['Since','October 2025'],['Where','Nantes'],['Team','AI × SmartOps']],
  story:'I work on AI agents. I design the tools they use and build tests to find out where they fail.',
  made:[['tools','Design the tools'],['agent','Hand them to an agent'],['test','Test it'],['crack','Find where it fails']]},
 {slug:'alten',name:'ALTEN Labs',date:'2025',
  role:'AI Research Intern, LLMs over tables',facts:[['When','April to September 2025'],['Where','Rennes'],['With','Pierpaolo Goffredo, PhD']],
  story:'I studied how language models answer questions about the tables in sustainability reports, and how to check that the answer is right.',
  made:[['table','Take a table'],['row','Keep the right row'],['col','Keep the right columns'],['check','Check the answer']],media:'table'},
 {slug:'rbfa',name:'Royal Belgian FA',date:'2025',
  role:'AI Research Intern, computer vision',facts:[['When','December 2024 to March 2025'],['Where','Remote'],['With','Max Goldsmith']],
  story:'I used computer vision to reconstruct defensive lines from match footage. The Belgian national team’s staff used these visuals to prepare for matches.',
  made:[['film','Take match footage'],['player','Find the players'],['line','Draw the defensive line'],['board','Prepare the next match']],media:'/media/rbfa-tactical-frame.jpg'},
 {slug:'health-insurance',name:'French Health Insurance',date:'2024',
  role:'Software Engineer & Team Lead',facts:[['When','September to December 2024'],['Where','Remote'],['Team','Four engineers']],
  story:'I led a team of four building a tool that helps health insurance analysts spot fraud. We presented it to the French Ministry of Health in Paris.',
  made:[['base','Design the database'],['api','Build the API'],['bars','Build the dashboard'],['odd','Spot the odd claim']]}
];


export default function Work(){
 const [active,setActive]=useState(0),[read,setRead]=useState(0);
 const drive=useRef(null),slot=useRef(null);
 const timer=useRef(null);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const job=jobs[active],p=getProject(job.slug);
 function insert(i,e){
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const disk=e?.currentTarget.querySelector('.record');
   if(disk&&!still){
     const a=disk.getBoundingClientRect(),b=slot.current.getBoundingClientRect();
     const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top-a.top;
     disk.getAnimations().forEach(x=>x.cancel());
     disk.animate([{transform:'none'},
       {transform:'translateY(-13px) rotate(5deg)',offset:.15},
       {transform:'translate('+dx+'px,'+(dy-a.height*.66)+'px) scale(.72)',offset:.44,opacity:1},
       {transform:'translate('+dx+'px,'+(dy-a.height*.5)+'px) scale(.65,.02)',offset:.65,opacity:.2},
       {transform:'translateY(12px)',opacity:0,offset:.7},
       {transform:'none',opacity:1}],{duration:780,easing:'ease-in-out'});
   }
   setActive(i);setRead(n=>n+1);
   clearTimeout(timer.current);
   if(drive.current.getBoundingClientRect().top>innerHeight*.47){
     timer.current=setTimeout(()=>drive.current?.scrollIntoView({block:'start',behavior:still?'instant':'smooth'}),still?0:450);
   }
 }
 return <section className="archive">
  <header className="archive-header">
   <h1>Work, on disk<em>.</em></h1>
   <p>Pick a disk to load a project.</p>
   <a className="script-link" target="_blank" rel="noopener noreferrer" href={profile.resume}>Full résumé</a>
  </header>
  <div className="collection">{jobs.map((j,i)=><button type="button" className="disk" key={j.slug}
      style={{'--tilt':[-6,4,-3,6][i]+'deg','--ink':inks[i]}} aria-pressed={i===active}
      aria-label={'Load '+j.name+', '+labels[i]} aria-controls="loaded" onClick={e=>insert(i,e)}>
      <span className="record"><Disk i={i} job={j}/></span>
      <span className="diskname">{j.name}</span>
  </button>)}</div>
  <div className="reader" ref={drive}>
    <div className="drive"><span className="slots"/><span className="led" key={read}/><span className="mouth" ref={slot}/>
     <button type="button" aria-label="Load next disk" title="Next disk" onClick={()=>insert((active+1)%jobs.length)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15L12 4l9 11ZM3 17h18v3H3Z"/></svg></button>
    </div>
    <article id="loaded" aria-live="polite" aria-atomic="true">
     <div key={read} className={'readout'+(job.media?' has-media':'')}>
      <div className="specs">
       <div><i style={{background:inks[active]}}/> DISK 0{active+1} / {job.date.toUpperCase()}</div>
       <h2>{job.name}</h2><p>{job.role}</p>
       <dl>{job.facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <div className="abstract">
       <p>{job.story}</p>
       {p.clickable&&<a className="script-link" href={href.project(job.slug)}>Read the case study</a>}
       {p.quote&&<blockquote>“{p.quote.text}”<cite>{p.quote.by}</cite></blockquote>}
      </div>
      {job.media&&<a className="evidence" href={href.project(job.slug)} aria-label={'See '+job.name+' case study'}>{job.media==='table'?<TableQA variant="card"/>:<img src={asset(job.media)} alt=""/>}</a>}
      <ol className="process">{job.made.map(([id,text])=><li key={id}><Symbol id={id}/><span>{text}</span></li>)}</ol>
     </div>
    </article>
    <button className="script-link" onClick={()=>{document.querySelector('.archive-header').scrollIntoView();document.querySelector('.disk[aria-pressed=true]').focus({preventScroll:true})}}>Back to disks</button>
  </div>
 </section>;
}
