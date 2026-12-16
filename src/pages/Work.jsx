import Arrow from '../components/Arrow';
import { useRef, useState } from 'react';
import { getProject, workOrder, profile } from '../data/content';
import { useVisibleCards } from '../hooks/useFocusedCard';
import { href } from '../hooks/useRoute';
import ProjectCard from '../components/ProjectCard';
import Striker from '../components/Striker';

export default function Work() {
  const section = useRef(null);
  const grid = useRef(null);
  const [list, setList] = useState(false);
  const [hovered, setHovered] = useState(null);
  const visible = useVisibleCards(grid);
  const explore = () => {
    section.current?.focus({preventScroll:true});
    section.current?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  };

  return (
    <>
      <section className="pitch">
        <div className="intro">
          <div className="venue"><span className="status-light"/> AI engineer <span className="slash">/</span> Nantes, France</div>
          <h1>Ali Anass <br/>Amradouch<span>.</span></h1>
          <p>I build and test AI assistants at <a href={href.about}>Sopra Steria Next</a>. Before that, I taught computers to read football matches for the <a href={href.project('rbfa')}>Belgian FA</a>.</p>
          <div className="touchline">
            <button onClick={explore}>Explore work <Arrow direction="down"/></button>
            <a href={'mailto:' + profile.email}>Get in touch <Arrow/></a>
          </div>
        </div>
        <Striker/>
      </section>
      <section className="selection" aria-labelledby="selected" tabIndex="-1" ref={section}>
        <div className="section-rule"><h2 id="selected">Selected work<sup>({String(workOrder.length).padStart(2,'0')})</sup></h2>
          <div className="views" role="group" aria-label="Project layout">
            <button aria-pressed={!list} onClick={()=>setList(false)} aria-label="Grid view" title="Grid view">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden><path d="M1 1h8v8H1zM11 1h8v8h-8zM1 11h8v8H1zM11 11h8v8h-8z"/></svg>
            </button>
            <button aria-pressed={list} onClick={()=>setList(true)} aria-label="List view" title="List view">
              <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M1 4h18M1 10h18M1 16h18"/></svg>
            </button>
          </div>
        </div>
        <div ref={grid} className={list ? 'work-list' : 'work-grid'}>
          {workOrder.map((slug, i) => {
            const p = getProject(slug);
            return list ? <a href={href.project(slug)} key={slug} className="fixture">
              <small>0{i+1}</small><b>{p.title}</b><span>{p.heading}</span><Arrow/>
            </a> : <ProjectCard key={slug} project={p} active={hovered === slug || visible.has(slug)} onHover={setHovered}/>;
          })}
        </div>
      </section>
    </>
  );
}
