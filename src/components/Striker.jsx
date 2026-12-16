import { useState } from 'react';

// Original illustration, drawn in layers like a three-colour match programme.
const ink = '#171913', chalk = '#fffae9', red = '#ff5333', mint = '#33a876', gold = '#ffcc3b';

function Ball() {
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <circle r="71" fill={chalk}/>
      <path d="M-65 25Q-12 68 36 27Q56 8 61-35A71 71 0 0 1-65 25Z" stroke="none" fill="url(#stipples)"/>
      <path d="M-15-65 5-51 26-59 26-65Q7-74-15-69ZM-64-30-45-36-38-14-57 3-69-8ZM-12-9 13-21 33-1 18 24-9 19ZM49-37 47-18 65-4 70-12Q65-31 49-46ZM-46 39-29 36-19 58-26 65Q-41 60-50 47ZM28 59 34 39 56 34 56 44 43 57Z" fill={ink}/>
      <path d="M5-51 13-21M-12-9-38-14M-9 19-29 36M18 24 34 39M33-1 47-18M26-59 49-37M-57 3-46 39M-45-36-15-65M-19 58Q5 65 28 59M56 34 65-4" fill="none" strokeWidth="3"/>
    </g>
  );
}

function Mitt({ at }) {
  return (
    <g transform={at}>
      <path d="M13 44Q-3 31 6 13Q13-6 28 3Q41-7 52 6Q69 4 72 22Q84 22 85 34Q87 44 77 51Q76 73 47 78H23Q7 70 13 44Z" fill={chalk}/>
      <path d="M8 16Q4 38 29 40L42 34Q49 15 72 22M28 4Q19 11 19 20M52 6Q41 8 39 19M74 49Q57 54 46 45Q39 39 42 34M32 43Q24 52 30 61" fill="none" strokeWidth="3.6"/>
      <path d="M15 49Q26 74 77 56Q69 78 35 76Q10 77 15 49" stroke="none" fill="url(#stipples)"/>
      <rect x="14" y="67" width="57" height="17" rx="8" fill={chalk}/>
    </g>
  );
}

function Spark({x,y,r=1}) {
  return <path transform={`translate(${x} ${y}) scale(${r})`} d="M0-32Q3-2 23 0Q2 4 0 30Q-3 4-24 0Q-3-3 0-32Z" fill={ink} stroke="none"/>;
}

export default function Striker() {
  const [kick, setKick] = useState(0);
  function shoot() {
    // Match the shirt number to unlock the Morocco celebration.
    if ((kick + 1) % 10 === 0) window.dispatchEvent(new Event('dima'));
    setKick(kick + 1);
  }
  return (
    <button className="striker" aria-label="Kick the football" onClick={shoot}>
      <span className="visually-hidden" aria-live="polite">{kick ? 'Kicks: ' + kick : ''}</span>
      <svg viewBox="0 0 710 608" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <defs>
          <pattern id="stipples" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(32)">
            <circle cx="2" cy="2" r="1.48" stroke="none" fill={ink}/>
          </pattern>
          <pattern id="sun-dots" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(37)">
            <circle cx="3" cy="3" r="2" stroke="none" fill={gold}/>
          </pattern>
        </defs>
        {/* Halftone offset and hand-lettered margin marks */}
        <circle cx="400" cy="311" r="235" fill="url(#sun-dots)" stroke="none"/>
        <circle cx="417" cy="299" r="229" fill={gold} stroke="none"/>
        <path stroke={chalk} strokeWidth="7" d="M483 235 679 195M564 255 671 235M555 385 700 355M175 282 305 256M206 216 284 203M228 460 297 450"/>
        <path strokeWidth="2.8" d="M535 187 635 164M592 188 662 174M570 371 660 351M646 367 680 360M98 527 205 504M144 530 245 509M556 541 639 531"/>
        <Spark x="605" y="99"/><Spark x="631" y="79" r=".42"/><Spark x="242" y="107" r=".72"/>
        <Spark x="84" y="458" r=".8"/><Spark x="505" y="514" r=".63"/>
        <path strokeWidth="3" d="M208 555Q367 531 540 553Q445 572 208 555Z" fill={ink}/>
        <path strokeWidth="2" d="M197 564 381 568M435 573 552 562M292 535 403 533" />
        {/* Trailing sock and cleat */}
        <path d="M455 384Q494 422 511 468L576 411 613 448Q558 566 504 536Q453 513 401 427Z" fill={chalk}/>
        <path d="M466 422Q494 448 501 471Q511 463 533 451L511 467 507 486Q485 439 466 422Z" fill={ink} strokeWidth="2"/>
        <path d="M523 458Q560 469 567 513L582 494Q576 456 542 442Z" fill={mint}/>
        <path d="M520 470Q549 484 556 524M546 441Q576 451 586 485" strokeWidth="3"/>
        <path d="M417 442Q483 507 519 515Q547 523 567 506Q538 563 476 514L404 431Z" fill="url(#stipples)" stroke="none"/>
        <g transform="rotate(-11 603 427)">
          <path d="M571 434Q561 415 580 399L616 365Q617 339 637 347Q653 352 650 371Q634 425 608 472Q592 493 576 480Q565 472 573 449Z" fill={ink}/>
          <path d="M580 472Q603 448 606 426Q607 401 640 367Q656 350 660 368Q640 438 605 480Q588 499 575 480Z" fill={chalk}/>
          <path d="M659 374 670 379 665 392 654 389M645 410 657 414 650 426 639 423M623 451 635 456 626 468 616 463M606 478 615 486 605 494 596 488" fill={ink} strokeWidth="3"/>
          <path d="M587 416 609 422M593 407 616 411M600 398 624 400M588 448 578 467" stroke={chalk} strokeWidth="4"/>
          <path d="M571 413Q531 392 562 381Q577 379 573 422Q537 435 544 413Q550 404 573 418" strokeWidth="3.5"/>
        </g>
        {/* Back arm */}
        <path d="M450 245Q542 196 581 235Q617 261 611 318L568 326Q556 260 500 311Z" fill={ink}/>
        <path d="M531 236Q577 212 596 257" stroke={chalk} strokeWidth="3"/>
        <Mitt at="translate(639 383) rotate(169)"/>
        {/* Forward arm */}
        <path d="M356 242Q258 292 230 225L195 252Q212 343 349 304Z" fill={ink}/>
        <path d="M226 280Q242 301 289 297" stroke={chalk} strokeWidth="3"/>
        <Mitt at="translate(148 196) rotate(-23)"/>
        {/* Kicking leg */}
        <g key={'shoe'+kick} className={kick ? 'boot-shot' : ''}>
          <path d="M350 366Q326 384 289 405L207 376 186 435Q297 514 400 431Z" fill={chalk}/>
          <path d="M205 423Q296 462 339 424L382 438Q294 490 196 435Z" fill="url(#stipples)" stroke="none"/>
          <path d="M281 402 300 410 293 403 312 390M291 406Q259 403 238 420" strokeWidth="3"/>
          <path d="M236 386Q213 409 217 454L236 461Q229 417 256 393Z" fill={mint}/>
          <path d="M269 397Q241 425 248 461M224 382Q199 401 205 445" strokeWidth="3"/>
          <path d="M180 349Q197 321 216 349L220 384Q193 398 214 435Q205 467 171 457L133 405Q129 385 155 373Z" fill={ink}/>
          <path d="M175 463Q145 448 126 391Q121 357 149 337Q169 322 194 337Q155 341 155 375Q160 415 192 438Q205 444 196 457Z" fill={chalk}/>
          <path d="M138 350 126 344 119 354 129 360M125 377 111 377 112 391 126 392M140 421 129 428 135 439 149 433M157 448 148 457 158 466 166 457" fill={ink} strokeWidth="3"/>
          <path d="M178 378 210 376M180 390 206 388M186 400 204 399M187 351 199 354" stroke={chalk} strokeWidth="4"/>
          <path d="M213 380Q192 343 229 351Q242 358 213 380Q243 351 251 375Q249 391 213 380L241 387" strokeWidth="3.5"/>
        </g>
        {/* Shorts, jersey and collar */}
        <path d="M333 332Q362 341 461 322Q492 366 509 417L436 465 395 428 375 460Q333 435 303 386Z" fill={mint}/>
        <path d="M335 356Q411 370 472 347L478 361Q417 355 391 397L396 428Q378 405 349 403L307 386Z" fill={ink}/>
        <path d="M401 433Q446 402 447 396L432 432 414 444Z" fill={ink}/>
        <path d="M313 379Q345 425 381 447M430 455 504 407" stroke={chalk} strokeWidth="7"/>
        <path d="M328 344Q399 355 465 335L473 358Q431 403 371 389L341 376Z" stroke="none" fill="url(#stipples)"/>
        <path d="M345 210Q297 213 271 250L302 308 328 295 314 347Q365 380 441 356L477 336 459 293 490 304 543 227Q473 198 422 216Z" fill={red}/>
        <path d="M283 235 315 300 302 308 271 250ZM527 220 475 299 491 306 545 228Z" fill={mint}/>
        <path d="M314 347Q357 370 424 357L477 336 464 316Q430 353 314 347Z" fill={ink}/>
        <path d="M467 315Q432 350 318 348L322 322Q385 342 440 285L448 255 464 274Z" stroke="none" fill="url(#stipples)"/>
        <path d="M321 317Q348 329 370 323M459 293 442 255M324 301 338 269M430 326 450 303" strokeWidth="3.2"/>
        <path d="M337 230Q357 290 421 240L412 224Z" fill={mint}/>
        <g transform="translate(345 273) rotate(-6)" fill={chalk} stroke="none">
          <path d="M0 5 10 0H19V44H7V14L0 17Z"/>
          <rect x="24" width="31" height="44" rx="9"/>
          <rect x="36" y="9" width="7" height="26" rx="3" fill={red}/>
        </g>
        <path d="M413 268 434 263 438 282 430 293 418 286Z" fill={chalk} strokeWidth="2"/>
        <path d="M420 284 423 269 433 281 417 276 433 273Z" stroke={mint} strokeWidth="2"/>
        {/* Monitor, antenna and the two-colour screen print */}
        <g className="screen">
          <g transform="rotate(-9 393 160)">
            <path d="M373 105 329 35M372 99 456 36" strokeWidth="7"/>
            <circle cx="329" cy="35" r="11" fill={red}/><circle cx="456" cy="36" r="10" fill={ink}/>
            <path d="M354 88Q358 62 388 71Q400 74 404 93" fill={mint}/>
            <path d="M302 85 443 80 502 98Q521 104 519 136L510 212Q506 236 484 243L422 255 292 236Z" fill={red}/>
            <path d="M443 104 512 120 504 210Q501 230 481 238L424 250Z" fill="url(#stipples)" stroke="none"/>
            <path d="M465 129 467 106M474 131 477 109M484 133 487 113M494 136 497 116" strokeWidth="4"/>
            <path d="M264 100Q274 84 295 83L421 84Q451 85 456 108L456 225Q455 252 426 253L285 245Q258 242 257 216L257 128Q258 109 264 100Z" fill={chalk}/>
            <path d="M258 204Q263 232 289 234L424 238Q450 236 453 209V231Q451 255 416 251L282 242Q260 240 258 204Z" fill="url(#stipples)" stroke="none"/>
            <path d="M275 124Q276 103 305 102Q370 98 414 107Q433 110 433 137L430 191Q429 216 403 218L297 213Q273 211 272 186Z" fill={ink} strokeWidth="4"/>
            <path d="M284 143Q284 119 301 116L337 113" stroke={chalk} strokeWidth="3"/>
            <g className="pupils" fill={chalk} stroke="none">
              <ellipse cx="314" cy="157" rx="10" ry="21"/><ellipse cx="372" cy="155" rx="10" ry="21"/>
            </g>
            <path d="M324 187Q344 205 367 181" stroke={chalk} strokeWidth="5"/>
            <path d="M296 183 301 176M304 186 309 179M383 181 388 174M391 183 396 176" stroke={red} strokeWidth="3"/>
            <path d="M281 225 334 228" strokeWidth="5"/><circle cx="415" cy="234" r="7" fill={mint} strokeWidth="3"/>
            <path d="M470 162 498 169M470 174 497 181M470 186 495 193M470 198 493 205" strokeWidth="5"/>
            <path d="M475 225 470 226M489 219 484 221" strokeWidth="3"/>
          </g>
        </g>
        <g transform="translate(92 311)">
          <g key={kick} className={kick ? 'footy shot' : 'footy'}><Ball/></g>
        </g>
        <path className="kick-arrow" strokeWidth="3.2" d="M36 214 25 197M51 211 43 181M117 223Q103 178 130 153Q154 130 166 155Q171 173 151 174Q125 175 122 149Q116 117 149 102M105 209 117 223 122 205"/>
        <text transform="translate(59 109) rotate(-13)" className="kick-label" fill={ink} stroke="none" textAnchor="start">{kick ? kick + (kick === 1 ? ' kick!' : ' kicks!') : 'Kick me!'}</text>
      </svg>
    </button>
  );
}
