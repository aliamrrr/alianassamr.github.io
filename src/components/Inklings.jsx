import { useEffect, useRef, useState } from 'react';

// The fox faces left. Separate joints let the paws, ears and brush move independently.
function Fennec() {
  return (
    <svg className="fox" viewBox="0 0 158 109" aria-hidden="true">
      <g className="brush">
        <path d="M89 76Q109 83 117 61C123 44 117 39 134 27L132 32Q142 24 147 12Q161 47 146 72L152 68Q134 105 93 92Z" />
        <path
          fill="currentColor"
          d="M119 56Q119 37 134 27L132 32Q142 24 147 12Q154 31 152 51L144 44L141 57L134 49L127 61L125 51Z"
        />
        <path d="M108 86Q122 84 127 72M117 88L125 84" />
      </g>
      <path
        fill="currentColor"
        d="M49 73L61 73L51 99Q53 105 39 104Q36 100 44 97ZM77 74L92 78L88 99Q91 106 76 104Q74 99 81 97Z"
      />
      <path d="M34 65Q39 76 47 81Q49 87 49 98Q39 106 58 104L61 86Q73 91 89 87L96 99Q87 106 106 104L108 92Q115 72 102 62Q88 52 65 54Z" />
      <path d="M60 86L59 79M89 87L86 80M62 64L58 70M68 64L63 71" />
      <g className="muzzle">
        <path d="M19 48Q3 24 9 8Q28 10 38 39Z" />
        <path fill="currentColor" d="M19 39Q13 28 13 16Q22 21 28 34Z" />
        <path d="M6 61Q14 58 19 43Q24 34 37 34Q48 29 62 45L70 43L67 51L74 56L67 57Q59 75 37 75Q21 77 6 61Z" />
        <path className="ear" d="M37 39Q39 10 72 4C74 24 66 40 56 48" />
        <path fill="currentColor" d="M43 35Q50 16 67 11Q65 34 54 41L56 35L51 38L51 33Z" />
        <path d="M17 66Q26 68 33 60M39 59L51 55M40 63L53 64M25 46L31 43" />
        <path fill="currentColor" d="M3 60Q6 57 13 60Q9 70 3 60Z" />
        <ellipse className="blink" cx="30" cy="53" rx="2.7" ry="3.9" fill="currentColor" />
      </g>
    </svg>
  );
}

function Swallow() {
  return (
    <svg className="swallow" viewBox="0 0 118 92" aria-hidden="true">
      <path className="wing far" fill="currentColor" d="M39 51Q31 26 6 5Q44 19 57 48Z" />
      <path fill="currentColor" d="M59 48Q80 52 112 31L88 56L116 72Q85 69 60 63Z" />
      <path d="M10 55L18 50Q28 33 46 45Q63 52 84 55Q63 74 40 71Q25 70 18 57Z" />
      <path fill="currentColor" d="M9 55L18 50Q28 33 46 45L73 54L50 57Q44 53 33 58Q27 52 9 55Z" />
      <circle cx="27" cy="49" r="2" fill="white" stroke="none" />
      <path className="wing" d="M42 54Q46 27 93 4L73 30L81 26L65 42L71 40Q62 53 51 58" />
      <path d="M38 71L33 76H28M45 71L41 78H36M42 65L46 64" />
    </svg>
  );
}

export function Greeting() {
  const root = useRef(null);
  const [take, replay] = useState(0);
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          replay((t) => t + 1);
          watch.disconnect();
        }
      },
      { threshold: 0.7 },
    );
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);
  return (
    <button
      ref={root}
      aria-label="Hello! Replay the rescue"
      className="rescue"
      onClick={() => replay((t) => t + 1)}
    >
      Hello
      <span key={take} className={take ? 'story play' : 'story'}>
        <span className="sign">!</span>
        <span className="pad">
          <Fennec />
        </span>
        <span className="swoop">
          <Swallow />
        </span>
      </span>
    </button>
  );
}

export function Travellers() {
  return (
    <div className="wander" aria-hidden="true">
      <div>
        <Fennec />
      </div>
      <div>
        <Swallow />
      </div>
    </div>
  );
}
