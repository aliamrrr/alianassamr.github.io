export default function Arrow({ direction = 'up' }) {
  return (
    <svg className={'arrow-icon ' + direction} width="1em" height="1em" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      <path d="M5 19 19 5M5 5h14v14"/>
    </svg>
  );
}
