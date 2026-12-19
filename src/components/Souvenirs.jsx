import {asset} from '../utils/asset';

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
