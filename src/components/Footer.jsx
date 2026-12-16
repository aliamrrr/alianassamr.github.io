import Arrow from '../components/Arrow';
import { socials, profile } from '../data/content';
import TopClocks from './TopClocks';

export default function Footer() {
  return (
    <footer className="signoff">
      <div className="closing">
        <a href={'mailto:' + profile.email}>{profile.email} <span><Arrow/></span></a>
        <TopClocks />
      </div>
      <div className="links">
        {socials.filter(s => s.label !== 'Email').map(s => (
          <a key={s.label} href={s.href} data-cursor={s.cursor} target="_blank" rel="noopener noreferrer">{s.label} <Arrow/></a>
        ))}
        <small>© {new Date().getFullYear()} {profile.name}</small>
      </div>
    </footer>
  );
}
