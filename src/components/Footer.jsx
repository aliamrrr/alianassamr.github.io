import { useState } from 'react';
import { profile, socials } from '../data/content';
import { href } from '../hooks/useRoute';
import { Greeting } from './Inklings';

const social = (name) => socials.find((item) => item.label === name).href;
// The menu is laid out in 19 equal units on wide screens.
const links = [
  ['About me', href.about, 'leaf', 1, 1, 4],
  ['Fun', href.fun, 'berry', 2, 2, 4],
  ['Work', href.work, 'azure', 1, 3, 4],
  ['Journal', href.journal, 'mint', 5, 3, 3],
  ['Résumé', profile.resume, 'peach', 1, 4, 4],
  ['Up ↑', null, 'orange', 9, 3, 3],
  ['GitHub', social('GitHub'), 'ice', 15, 1, 4],
  ['Email', social('Email'), 'coral', 16, 2, 4],
  ['X', 'https://x.com/aliamrrr_', 'pink', 13, 3, 3],
  ['LinkedIn', social('LinkedIn'), 'blue', 16, 3, 4],
  ['Contact', href.contact, 'orange', 15, 4, 4],
];

export default function Footer({ full }) {
  const [copied, setCopied] = useState(false);
  const up = () =>
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = social('Email');
    }
  }
  return (
    <footer className={'brick-footer' + (full ? ' contact-view' : '')}>
      <div className="salute">
        <Greeting />
        <div className="mail-line">
          <a href={social('Email')}>{profile.email}</a>
          <button onClick={copy} aria-label="Copy email address" aria-live="polite">
            {copied ? (
              'Copied!'
            ) : (
              <svg
                width="19"
                height="19"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M7 6H18V18H7ZM3 14H2V2H13V3" />
              </svg>
            )}
          </button>
        </div>
      </div>
      <nav aria-label="Footer" className="bricks">
        {links.map(([name, url, color, x, y, span]) => {
          const Link = url ? 'a' : 'button';
          const outside = url && /^(https:|\/)/.test(url);
          return (
            <Link
              key={name}
              className={'brick ' + color}
              {...(url ? { href: url } : {})}
              {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              onClick={() => {
                if (!url || url === location.hash) {
                  if (url === href.about) document.getElementById('about')?.scrollIntoView();
                  else up();
                }
              }}
              style={{ '--column': x, '--row': y, '--length': span }}
            >
              <i aria-hidden="true" />
              <span>[{name}]</span>
            </Link>
          );
        })}
        <div aria-hidden="true" className="loose mint" />
        <div aria-hidden="true" className="loose orange" />
      </nav>
      <div className="signature">
        <span>© {new Date().getFullYear()} All rights reserved.</span>
        <a href={href.home}>Designed &amp; built by Ali Anass</a>
      </div>
    </footer>
  );
}
