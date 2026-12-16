import Arrow from '../components/Arrow';
import { useState } from 'react';
import AssetSlot from './AssetSlot';
import LiveMatch from './LiveMatch';
import CodmaiDemo from './CodmaiDemo';
import TableQA from './TableQA';
import Sma3niDemo from './Sma3niDemo';
import { href } from '../hooks/useRoute';

/* `active` (optional) lets the Work page play a card without the mouse; otherwise hover drives it. */
export default function ProjectCard({ project, active, onHover }) {
  const { clickable, cursor, cursorText, title, heading, slug, url, cardLive, ctx } = project;
  const media = project.cardMedia || project.media || {};
  const [hover, setHover] = useState(false);
  const on = active ?? hover;
  const enter = () => { setHover(true); onHover?.(slug); };
  const leave = () => { setHover(false); onHover?.(null); };

  const inner = (
    <div className={`card${on ? " is-on" : ""}`} onMouseEnter={enter} onMouseLeave={leave}>
      <div className="card-media">
        {cardLive === 'tables' || cardLive === 'sma3ni' ? (
          <div className="asset inset-border tableqa-frame" style={{ aspectRatio: String(media.ratio) }}>
            {cardLive === 'tables' ? <TableQA variant="card" active={on} /> : <Sma3niDemo variant="card" active={on} />}
          </div>
        ) : (
          <AssetSlot src={media.src} type={media.type} ratio={media.ratio} hint={media.hint} pos={media.pos} poster={media.poster} alt={title} />
        )}
        {cardLive === 'cv' && <LiveMatch variant="card" active={on} />}
        {cardLive === 'codmai' && <CodmaiDemo variant="card" active={on} />}
        {clickable && !cardLive && <div className="hover-veil" />}
      </div>
      <div className="card-caption">
        <div><h3>{title}</h3><span>{heading}</span></div>
        <span className="card-arrow" aria-hidden><Arrow/></span>
      </div>
    </div>
  );

  if (!clickable) {
    return (
      <div data-card={slug} data-cursor={cursorText ? undefined : cursor || 'coming-soon'} data-cursor-text={cursorText} data-ctx={ctx}>
        {inner}
      </div>
    );
  }

  const external = !!url;
  return (
    <a
      href={external ? url : href.project(slug)}
      data-card={slug}
      data-cursor={cursor || 'case-study'}
      data-ctx={ctx}
      style={{ display: 'block' }}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {inner}
    </a>
  );
}
