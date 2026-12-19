import {Travellers} from "./Inklings";
import {useState} from 'react';
import {asset} from '../utils/asset';
import PixelPaper from './PixelPaper';
import {Token} from './Collage';

const intro={title:'A bit about me',photo:'portrait.jpg',alt:'Ali Anass Amradouch',
  text:<>I grew up in <b>Morocco</b> and live in <b>Nantes, France</b>. I’m an AI engineer at Sopra Steria Next.</>};
const memories=[
 {id:4,name:'Morocco',title:'Where I grew up',token:4,
  text:<>I’m from <b>Meknès, Morocco.</b> That blue and green arch floating above my name is Bab Mansour, one of the gates of my hometown.</>},
 {id:3,name:'France',title:'From Meknès to Nantes',token:16,
  text:<>I grew up in Meknès. These days I live in Nantes. My imaginary Moroccan–French breakfast is <b>mint tea and a croissant.</b></>},
 {id:'embedding',name:'Curiosity',title:'Always curious',photo:'devoxx-morocco.jpg',alt:'Devoxx Morocco',
  text:<>I keep up with <b>AI research</b> by reading papers and trying new models. I’m especially curious about how they represent meaning.</>},
 {id:11,name:'Hackathons',title:'Give me a weekend',photo:'paris-ai-hackathon.jpg',alt:'At the Paris AI Hackathon',
  text:<>I love <b>hackathons.</b> My favourite part is when a wild idea turns into something the whole team can finally try.</>},
 {id:0,name:'Football',title:'A little obsessed',photo:'stadium-allianz-arena.jpg',alt:'A match day in Munich',
  text:<>I like football. <b>A lot.</b> I’ll watch the match, then watch it again to see what happened away from the ball.</>}
];
export default function About(){
 const [pin,setPin]=useState(null),[over,setOver]=useState(null);
 const active=over??pin,item=memories[active]??intro;
 return <section className="keepsakes" tabIndex="-1" id="about" aria-label="About me">
  <div className="paperboard">
    <Travellers/>
    <PixelPaper/>
    <div className="memory" aria-live="polite">
     <div key={active} className="snapshot">{item.photo?<img alt={item.alt} loading="lazy" src={asset('/media/'+item.photo)}/>:<Token id={item.token}/>}</div>
     <div className="personal" key={item.title}>
      <h2>{item.title}<span>.</span></h2>
      <p>{item.text}</p>
     </div>
    </div>
    {memories.map(({id,name},i)=><button key={i} className={'keepsake keep'+i} type="button" aria-pressed={i===pin} data-preview={i===active} aria-label={name}
     onPointerEnter={e=>{if(e.pointerType==='mouse')setOver(i)}} onPointerLeave={()=>setOver(null)}
     onFocus={e=>{if(e.target.matches(':focus-visible'))setOver(i)}} onBlur={()=>setOver(null)}
     onClick={()=>{setPin(pin===i?null:i);setOver(null)}}><span className="charm"><Token id={id}/></span><span>{name}</span></button>)}
    <span className="try-me">Hover or tap an object</span>
  </div>
 </section>;
}
