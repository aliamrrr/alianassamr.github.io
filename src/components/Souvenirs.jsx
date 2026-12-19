import {asset} from '../utils/asset';

export function Prompt(){
 return <svg className="diagram handpiece prompt" viewBox="0 0 220 220" aria-hidden="true">
  <defs>
   <linearGradient id="printSky" x2="0" y2="1"><stop stopColor="#5746c9"/><stop offset=".45" stopColor="#fe838c"/><stop offset=".77" stopColor="#ffde73"/></linearGradient>
   <linearGradient id="prism" x2=".94" y2=".6"><stop stopColor="#4073fb"/><stop offset=".34" stopColor="#5de9f9"/><stop offset=".58" stopColor="#ffe99e"/><stop offset=".8" stopColor="#ff85ec"/><stop offset="1" stopColor="#7338ec"/></linearGradient>
  </defs>
  <g className="result">
   <path d="M56 43L190 24L205 120L70 142Z" stroke="#262137" strokeWidth="2" fill="#fffffa"/>
   <path d="M52 32L186 46L177 146L42 133Z" stroke="#262137" strokeWidth="2" fill="#fffbf0"/>
   <g transform="rotate(6 119 83)">
     <path d="M55 45H176V135H55Z" fill="url(#printSky)"/>
     <circle cx="128" cy="82" r="20" fill="#fff3bb"/>
     <path d="M55 94L91 73L103 85L110 80L157 99L176 87V132H55" fill="#95439f"/>
     <path d="M55 103L82 89L115 108L153 81L176 95V135H55" fill="#3c2879"/>
     <path d="M55 111L89 100L120 118L158 110L176 100V133H55" fill="#191c44"/>
   </g>
  </g>
  <path d="M7 111H204V170H78L54 190V170H7Z" fill="#191822" stroke="#110c22" strokeLinejoin="round" strokeWidth="4"/>
  <path d="M9 112H202" stroke="#7f7898" strokeWidth="2"/>
  <path d="M19 132l10 9-10 9" stroke="#baf165" strokeWidth="5" strokeLinecap="round" fill="none"/>
  <text x="39" y="151" fontSize="32" fill="#fff" letterSpacing="-1.6" fontWeight="700">Imagine</text>
  <path className="caret" stroke="#baf165" strokeWidth="4" d="M163 127V155"/>
  <g className="flare" fill="url(#prism)" stroke="#272038" strokeWidth="2.6" strokeLinejoin="round">
    <path d="M45 31Q46 75 84 78Q47 82 45 122Q42 83 5 78Q43 73 45 31Z"/>
    <path d="M186 70Q188 101 214 103Q187 105 186 134Q183 105 158 103Q183 100 186 70Z"/>
  </g>
 </svg>;
}

export function Travel(){
 return <svg className="diagram handpiece suitcase" viewBox="0 0 220 220" aria-hidden="true">
  <defs>
    <linearGradient id="caseEnamel" x2=".5" y2="1"><stop stopColor="#ffe99c"/><stop offset=".12" stopColor="#ffc942"/><stop offset=".6" stopColor="#ffad14"/><stop offset="1" stopColor="#de6703"/></linearGradient>
    <linearGradient id="caseMetal"><stop stopColor="#3a3939"/><stop offset=".22" stopColor="#edece8"/><stop offset=".52" stopColor="#a5a3a1"/><stop offset=".78" stopColor="#f8f6f1"/><stop offset="1" stopColor="#514441"/></linearGradient>
  </defs>
  <path d="M81 69V14H141V69" stroke="#24222a" strokeWidth="10" strokeLinejoin="round" fill="none"/>
  {[78,138].map(x=><rect key={x} x={x} y="14" width="7" height="55" fill="url(#caseMetal)"/>)}
  <rect x="73" y="6" width="76" height="15" rx="6" fill="#25252b"/>
  <path d="M79 9H144" stroke="#777373" strokeWidth="3" strokeLinecap="round"/>
  {[59,148].map(x=><g key={x}><rect x={x} y="187" width="19" height="29" rx="8" fill="#19181a"/><circle cx={x+9} cy="207" r="5" fill="url(#caseMetal)"/></g>)}
  <rect x="36" y="46" width="157" height="154" rx="24" fill="#9d4511" stroke="#412814" strokeWidth="3"/>
  <rect x="32" y="44" width="151" height="151" rx="21" fill="url(#caseEnamel)" stroke="#a65c16" strokeWidth="3"/>
  <path d="M37 139V67Q37 50 53 50H161" stroke="#ffedba" strokeWidth="4" opacity=".8" fill="none"/>
  {[49,66,83,100,117,134,151,168].map(x=><g key={x}><path d={'M'+x+' 67v105'} stroke="#994514" opacity=".4" strokeWidth="6" strokeLinecap="round"/><path d={'M'+(x+3)+' 67v105'} stroke="#ffed9c" opacity=".65" strokeWidth="3" strokeLinecap="round"/></g>)}
  <g transform="rotate(-16 77 94)">
   <circle cx="77" cy="94" r="32" fill="#1751a1" stroke="white" strokeWidth="5"/>
   <path d="M77 67L90 119H64Z" fill="white"/><path d="M60 106H94M67 89H87" stroke="white" strokeWidth="4"/>
   <path d="M62 120Q77 97 92 120" fill="#1751a1"/>
   <path d="M51 79l10 2m25 2 15-6" stroke="#ffd442" strokeWidth="3"/>
  </g>
  <g transform="rotate(13 141 117)">
    <path d="M114 85H169V142H114Z" fill="#df3826" stroke="white" strokeWidth="5"/>
    <path d="M141 94L153 129L123 107H160L129 129Z" stroke="#054d39" strokeWidth="4" fill="none"/>
  </g>
  <g transform="rotate(-9 92 157)">
   <path fill="#fffef2" d="M53 137H134V174H53Z"/><text x="63" y="166" fill="#132743" fontSize="31" fontWeight="700" letterSpacing="2">NTE</text>
  </g>
  <g className="luggage-label">
   <path d="M145 14Q182 12 183 60" fill="none" stroke="#413124" strokeWidth="3"/>
   <path d="M178 44H189L203 59V113H166V59Z" fill="#f3f1de" stroke="#413124" strokeWidth="2"/>
   <circle cx="184" cy="54" r="4" fill="#413124"/>
   {[0,5,9,13,16,23,26,31].map((n,i)=><path key={n} stroke="#2a2420" strokeWidth={i%3+1} d={'M172 '+(67+n)+'h24'}/>)}
  </g>
 </svg>;
}

export function Postgres(){
 return <svg className="diagram handpiece database" viewBox="0 0 220 220" aria-hidden="true">
  <path d="M18 61H210V191H18Z" fill="#284c66"/>
  <path d="M13 55H206V186H13Z" stroke="#18344d" strokeWidth="3" fill="#fffcf4"/>
  <path d="M14 56H205V96H14Z" fill="#326791"/>
  <text x="97" y="84" fontSize="23" letterSpacing="-.8" fontWeight="700" fill="white">trips</text>
  <g fill="#e1eff8"><circle cx="176" cy="75" r="3"/><circle cx="186" cy="75" r="3"/><circle cx="196" cy="75" r="3"/></g>
  <path className="selected-row" d="M15 126H204V156H15Z" fill="#ffe077"/>
  <path d="M14 126H206M14 156H206M113 96V185" stroke="#7895a9" strokeWidth="1.7"/>
  <g fontSize="18" fill="#133650" fontWeight="700" letterSpacing="-.5">
   <text x="43" y="117">id</text><text x="23" y="147">city</text><text x="23" y="177">date</text>
   <g fontWeight="400"><text x="125" y="117">int</text><text x="125" y="147">text</text><text x="125" y="177">date</text></g>
  </g>
  <path d="M28 105a4.5 4.5 0 1 0 2 8l6 6 3-3-7-6a4 4 0 0 0-4-5Z" fill="#ffc340" stroke="#7e5016" strokeWidth="1.5"/>
  <image href={asset('/objects/postgresql.svg')} x="1" y="8" width="88" height="90"/>
 </svg>;
}
