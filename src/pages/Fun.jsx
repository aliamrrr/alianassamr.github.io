import { useState, useRef, useEffect } from 'react';
import { funItems, funFilters } from '../data/content';
import ProjectOrbit from '../components/ProjectOrbit';

const external = { target: '_blank', rel: 'noopener noreferrer' };
export default function Fun() {
  const [category, setCategory] = useState('all'),
    [popup, setPopup] = useState(null);
  const dialog = useRef(null);
  useEffect(() => {
    if (popup) dialog.current?.showModal();
  }, [popup]);
  const items = funItems.filter((it) => category === 'all' || it.categories.includes(category));
  return (
    <div className="wrap fun-zone">
      <ProjectOrbit open={setPopup} blocked={!!popup} />
      <div id="project-index">
        <h2>Project index</h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {funFilters.map((k) => (
            <button key={k} aria-pressed={category === k} onClick={() => setCategory(k)}>
              {k}
            </button>
          ))}
        </div>
        <div className="fun-grid" key={category}>
          {items.map((item, i) => {
            const Tag = item.href ? 'a' : 'button';
            return (
              <Tag
                key={item.title}
                {...(item.href
                  ? { href: item.href, ...(item.href.startsWith('http') ? external : {}) }
                  : { onClick: () => setPopup(item) })}
                style={{ '--j': i }}
              >
                <div className="cover">
                  {item.type === 'video' ? (
                    <video
                      muted
                      playsInline
                      preload="none"
                      loop
                      autoPlay={!matchMedia('(prefers-reduced-motion: reduce)').matches}
                      poster={item.poster}
                      src={item.src}
                    />
                  ) : (
                    <img
                      src={item.src}
                      loading="lazy"
                      alt=""
                      className={item.fit === 'contain' ? 'contain' : ''}
                    />
                  )}
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Tag>
            );
          })}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="folio-dialog"
        onClose={() => setPopup(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {popup && (
          <div>
            <button className="x" aria-label="Close" onClick={() => dialog.current.close()}>
              ×
            </button>
            <img src={popup.src} alt={popup.title} />
            <p>{popup.tag}</p>
            <h2>{popup.title}</h2>
            <p>{popup.description}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
