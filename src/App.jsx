import '@winkfold/avatars/styles/blocks.css';
import { BlocksAvatar } from '@winkfold/avatars/blocks';
import { useState, useRef, useEffect, useLayoutEffect, useCallback, lazy, Suspense } from 'react';
import { useRoute, href } from './hooks/useRoute';
import { asset } from './utils/asset';
import { profile, socials, getProject } from './data/content';
import { motion, useReducedMotion } from 'framer-motion';
import About from './components/About';
import Collage from './components/Collage';

import { Face, cast, svg } from './components/AvatarArt';

import SelectionAsk from './components/SelectionAsk';
const ChatPanel = lazy(() => import('./components/ChatPanel'));
const Project = lazy(() => import('./pages/Project'));
const Journal = lazy(() => import('./pages/Journal'));
const Fun = lazy(() => import('./pages/Fun'));
const Work = lazy(() => import('./pages/Work'));

const nav = [
  ['about', 'About Me'],
  ['fun', 'Fun'],
  ['work', 'Work'],
  ['contact', 'Contact'],
];
const external = { target: '_blank', rel: 'noopener noreferrer' };
const faces = {
  about: 'wink-swagger',
  fun: 'starry-beam',
  work: 'curious-tilt',
  contact: 'thoughtful-hm',
};
function NavMark({ item }) {
  const reduced = useReducedMotion();
  return (
    <BlocksAvatar
      className="navmark"
      avatar={'blocks/' + faces[item]}
      size={34}
      embedStyles={false}
      shape="squircle"
      motion={reduced ? 'off' : 'hover'}
      interactive={!reduced}
      aria-hidden="true"
      focusable="false"
      role="presentation"
      tabIndex={-1}
    />
  );
}
function Header({ page, ask }) {
  const home = page === 'home' || page === 'about';
  return (
    <header className={home ? 'topline intro-nav' : 'topline'}>
      <a
        className="logo"
        aria-label="Ali Anass Amradouch, home"
        href={href.home}
        onClick={() => window.scrollTo(0, 0)}
      >
        <img src={asset('/ali-pixel.png')} width="51" height="51" alt="" fetchpriority="high" />
      </a>
      <nav aria-label="Primary">
        {nav.map(([key, label]) => (
          <a
            key={key}
            href={href[key]}
            aria-current={page === key ? 'page' : undefined}
            onClick={() => {
              if (page === 'about' && key === 'about')
                document.getElementById('about')?.scrollIntoView();
            }}
          >
            <NavMark item={key} />
            <span>{label}</span>
            <svg
              className="pencil"
              viewBox="0 0 140 52"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path pathLength="1" d="M102 7C63 -2 2 6 3 28C3 52 132 55 137 25C141 1 57 1 26 13" />
            </svg>
          </a>
        ))}
      </nav>
      <button className="ask-link" onClick={ask} aria-label="Ask AliLLM">
        <svg width="26" height="25" viewBox="0 0 26 25" aria-hidden="true">
          <path d="M12 1C4 1 1 4 1 11q0 7 7 9v4l6-4C28 20 29 1 12 1Z" fill="#20201f" />
          <path d="M7 10v2m5-2v2m5-2v2" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <span>Ask AliLLM</span>
      </button>
    </header>
  );
}
function Avatars({ ask }) {
  const [id, setId] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (id) dialog.current.showModal();
  }, [id]);
  return (
    <div className="wrap cast-page">
      <div className="section-lead">
        <h1>
          Ali &amp; co<em>.</em>
        </h1>
        <p>
          From Bab Mansour to the last commit. Pick a character to see its story and save the
          animated SVG.
        </p>
      </div>
      <div className="cast-grid">
        {cast.map((c) => (
          <button key={c[0]} onClick={() => setId(c)}>
            <Face id={c[0]} />
            <span>{c[1]}</span>
          </button>
        ))}
      </div>
      <p className="thanks">
        Drawn with{' '}
        <a href="https://winkfold.akoder.xyz/" {...external}>
          Winkfold
        </a>{' '}
        ·{' '}
        <a href={asset('/avatars/credits.txt')} {...external}>
          MIT license
        </a>
      </p>
      <dialog
        ref={dialog}
        className="folio-dialog single-cast"
        onClose={() => setId(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {id && (
          <div>
            <button className="x" aria-label="Close" onClick={() => dialog.current.close()}>
              ×
            </button>
            <Face id={id[0]} />
            <h2>{id[1]}</h2>
            <p>{id[2]}</p>
            <div className="hero-actions">
              <a className="round-btn" href={svg(id[0])} download={id[0] + '.svg'}>
                Save SVG
              </a>
              {id[3] === 'chat' ? (
                <button
                  onClick={() => {
                    dialog.current.close();
                    ask();
                  }}
                >
                  Ask AliLLM
                </button>
              ) : (
                <a href={'#/' + id[3]}>Explore</a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
function Socials() {
  return (
    <div className="socials">
      {socials
        .filter((s) => s.label !== 'Email')
        .map((s) => (
          <a key={s.href} {...external} href={s.href}>
            {s.label === 'Resume' ? 'Résumé' : s.label}
          </a>
        ))}
    </div>
  );
}
function Contact({ full }) {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Copied!');
    } catch {
      setStatus(profile.email);
    }
    setTimeout(() => setStatus(''), 2400);
  };
  return (
    <footer className={'end ' + (full ? 'full' : '')}>
      <div className="end-center">
        <h2>
          Let’s talk<em>.</em>
        </h2>
        <a className="mail" href={'mailto:' + profile.email}>
          {profile.email}
        </a>
        <button
          onClick={copy}
          className="copy"
          aria-label="Copy email address"
          title="Copy email address"
        >
          <svg
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect x="8" y="8" width="13" height="13" rx="3" />
            <path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
          </svg>
        </button>
        <div className="status" role="status">
          {status}
        </div>
        <Socials />
      </div>
      <div className="outro">
        <a href={href.home} onClick={() => window.scrollTo(0, 0)}>
          Ali Anass Amradouch
        </a>
        <a href={href.journal}>Journal</a>
      </div>
    </footer>
  );
}
const titles = {
  home: 'AI Engineer',
  work: 'Selected work',
  about: 'About',
  fun: 'Fun',
  journal: 'Journal',
  avatars: 'Ali & co.',
  contact: 'Contact',
  notfound: 'Offside',
};
export default function App() {
  const route = useRoute(),
    { page, slug } = route;
  const [chat, setChat] = useState(false),
    [pending, setPending] = useState(null);
  // Mount chat on first use and keep the conversation across page changes.
  const [chatReady, setChatReady] = useState(false);
  const ask = useCallback(() => {
      setChatReady(true);
      setChat(true);
    }, []),
    close = useCallback(() => setChat(false), []),
    clear = useCallback(() => setPending(null), []);
  const [gravity, toggle] = useState(false);
  const reduce = useReducedMotion(),
    dark = false,
    home = page === 'about' || page === 'home';
  useLayoutEffect(() => {
    document.title =
      (getProject(slug)?.title || titles[page] || 'Portfolio') + ' · ' + profile.name;
    if (page === 'about') {
      const card = document.getElementById('about');
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
    } else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setChat(false);
  }, [route.key]);
  useEffect(() => {
    const esc = (e) => {
      if (e.key === 'Escape') setChat(false);
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  let content;
  if (home)
    content = (
      <>
        <Collage gravity={gravity} toggle={toggle} />
        <About ask={ask} />
      </>
    );
  else if (page === 'work') content = <Work />;
  else if (page === 'project' && getProject(slug))
    content = (
      <div className="case wrap" data-askable>
        <Project slug={slug} />
      </div>
    );
  else if (page === 'fun') content = <Fun />;
  else if (page === 'avatars') content = <Avatars ask={ask} />;
  else if (page === 'journal')
    content = (
      <div className="case wrap">
        <Journal />
      </div>
    );
  else if (page !== 'contact')
    content = (
      <div className="missing">
        <Face id="panenka" />
        <h1>Offside!</h1>
        <a href={href.home} className="round-btn">
          Back home
        </a>
      </div>
    );
  return (
    <>
      <Header
        page={
          page === 'project'
            ? ['rbfa', 'alten', 'sopra', 'atos'].includes(slug)
              ? 'work'
              : 'fun'
            : page
        }
        ask={ask}
      />
      <SelectionAsk
        onAsk={(text) => {
          setPending(text);
          ask();
        }}
      />
      <motion.main
        key={home ? 'home' : route.key}
        initial={reduce || home ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense fallback={<div className="loading">Loading…</div>}>{content}</Suspense>
        <Contact full={page === 'contact'} />
      </motion.main>
      {!reduce && !home && (
        <div
          key={'wipe' + route.key}
          className={'wipe' + (dark ? ' into-night' : '')}
          aria-hidden="true"
        />
      )}
      {chat && <button className="backdrop" onClick={close} aria-label="Close chat" />}
      {chatReady && (
        <Suspense
          fallback={
            <div className="loading" role="status">
              Opening AliLLM…
            </div>
          }
        >
          <ChatPanel open={chat} onClose={close} pending={pending} onPendingHandled={clear} />
        </Suspense>
      )}
    </>
  );
}
