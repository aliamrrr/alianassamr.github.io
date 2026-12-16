import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useRoute } from './hooks/useRoute';
import { profile, getProject } from './data/content';
import Nav from './components/Nav';
import Cursor from './components/Cursor';
import ChatPanel from './components/ChatPanel';
import SelectionAsk from './components/SelectionAsk';
import Footer from './components/Footer';
import DimaEgg from './components/DimaEgg';
import Work from './pages/Work';
import Project from './pages/Project';
import Fun from './pages/Fun';
import About from './pages/About';
import Journal from './pages/Journal';
import NotFound from './pages/NotFound';

const enter = { initial: { opacity: 0, filter: 'blur(2px)' }, animate: { opacity: 1, filter: 'blur(0px)' } };

const TITLES = { work: 'AI Engineer', fun: 'Fun', journal: 'Journal', about: 'About', notfound: 'Offside' };

export default function App() {
  const route = useRoute();
  const [chatOpen, setChatOpen] = useState(false);
  const [pending, setPending] = useState(null);
  const scrollRef = useRef(null);

  const toggleChat = useCallback(() => setChatOpen((v) => !v), []);
  const askAbout = useCallback((text) => { setPending(text); setChatOpen(true); }, []);
  const clearPending = useCallback(() => setPending(null), []);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    const t = route.page === 'project' ? (getProject(route.slug)?.title || 'Offside') : TITLES[route.page];
    document.title = `${profile.name} | ${t}`;
  }, [route.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setChatOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  let page;
  if (route.page === 'project') page = getProject(route.slug) ? <Project slug={route.slug} /> : <NotFound />;
  else if (route.page === 'notfound') page = <NotFound />;
  else if (route.page === 'fun') page = <Fun chatOpen={chatOpen} />;
  else if (route.page === 'about') page = <About chatOpen={chatOpen} />;
  else if (route.page === 'journal') page = <Journal />;
  else page = <Work chatOpen={chatOpen} />;

  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <div className="grain" aria-hidden />
      <SelectionAsk onAsk={askAbout} />
      <DimaEgg />

      <div className="shell">
        <div className="main-col">
          <div className="site-scroll" ref={scrollRef}>
            <div className="paper">
              <Nav route={route} chatOpen={chatOpen} onToggleChat={toggleChat} />
              <main className={route.page === 'work' ? 'home' : 'inside'} data-askable>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={route.key} {...enter} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                    {page}
                  </motion.div>
                </AnimatePresence>
              </main>
              <Footer />
            </div>
          </div>
        </div>

        <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} pending={pending} onPendingHandled={clearPending} />
      </div>
    </MotionConfig>
  );
}
