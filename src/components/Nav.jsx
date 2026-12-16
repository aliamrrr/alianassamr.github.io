import Arrow from '../components/Arrow';
import { useState, useEffect, useRef } from 'react';
import { href } from '../hooks/useRoute';
import { profile } from '../data/content';
import { asset } from '../utils/asset';
import { MiniLantern } from './Pixel';

const links = [
  ['work', 'Work', href.work],
  ['about', 'About', href.about],
  ['fun', 'Playground', href.fun],
  ['journal', 'Journal', href.journal],
  ['resume', 'Résumé', profile.resume],
];

export default function Nav({ route, chatOpen, onToggleChat }) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef(null);
  const current = route.page === 'project' ? 'work' : route.page;

  useEffect(() => { setExpanded(false); }, [route.key]);
  useEffect(() => {
    if (!expanded) return;
    function close(e) {
      if (e.key === 'Escape') { setExpanded(false); toggle.current?.focus(); }
    }
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [expanded]);

  return (
    <header className="mast" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
    }}>
      <a className="wordmark" href={href.work} aria-label={profile.name + ' home'}
        onClick={() => document.querySelector('.site-scroll')?.scrollTo(0,0)}>
        <img src={asset('/favicon.svg')} alt="" width="44" height="44"/>
        <span><b>Ali Anass</b><i lang="ar" dir="rtl" aria-hidden>علي أنس</i></span>
      </a>
      <button className="nav-toggle" ref={toggle} aria-expanded={expanded} aria-controls="primary"
        onClick={() => setExpanded(!expanded)}>{expanded ? 'Close' : 'Menu'}</button>
      <nav id="primary" data-expanded={expanded} aria-label="Primary">
        {links.map(([key, label, url]) => (
          <a key={key} href={url} aria-current={current === key ? 'page' : undefined}
            onClick={() => {
              setExpanded(false);
              if (key === current && route.page === key) document.querySelector('.site-scroll')?.scrollTo(0,0);
            }}
            {...(key === 'resume' ? {target:'_blank', rel:'noopener noreferrer', 'data-cursor':'resume'} : {})}>
            {label}{key === 'resume' && <span aria-hidden> <Arrow/></span>}
          </a>
        ))}
      </nav>
      <button className="ask-button" aria-expanded={chatOpen} data-ctx="tea"
        onClick={() => {setExpanded(false); onToggleChat();}}>
        <MiniLantern lit={chatOpen}/>{chatOpen ? 'Close' : 'Ask AliLLM'}
      </button>
    </header>
  );
}
