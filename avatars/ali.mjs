// Ali's collection for @winkfold/avatars 2.4.0
// Portions of the SVG artwork and animations © 2026 Aditya (adityakodez).
// Distributed under MIT. See winkfold-LICENSE and winkfold-NOTICE.
import { ALL_AVATARS, renderSvgFromPool, PROFILES_REACTION_CSS } from '@winkfold/avatars/core';

const BG='__BG__', INK='__INK__', black='#1F1F1F', white='#FAFAFA';
const ref=id=>ALL_AVATARS.find(x=>x.id===id);
const rect=(x,y,w,h,r,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
const line=(d,c,w,cap='round')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="'+cap+'" stroke-linejoin="round" fill="none"/>';
const tg=(tr,body)=>'<g transform="'+tr+'">'+body+'</g>';
const g=(c,body)=>'<g class="'+c+'">'+body+'</g>';
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const clip=(shape,body,id='mask')=>'<defs><clipPath id="__ART_ID__-'+id+'">'+shape+'</clipPath></defs><g clip-path="url(#__ART_ID__-'+id+')">'+body+'</g>';
const both=(s,w=200)=>s+tg('translate('+w+' 0) scale(-1 1)',s);
const face=(v,tr)=>tg(tr,ref(v).body);
const blocks={pack:'blocks',viewBox:'0 0 200 200',defaultInk:black,body:'',animRules:'',keyframes:''};
const blink='0%,12%,18%,74%,80%,100%{transform:none}15%,77%{transform:scaleY(.06)}';
const wink='0%,15%,24%,100%{transform:none}18%,21%{transform:scaleY(.065)}';
const nod='0%,8%,37%,100%{transform:none}18%{transform:translateY(-4px) rotate(4deg)}25%{transform:translateY(1px) rotate(-2deg)}';
const scan='0%,9%,68%,100%{transform:none}19%,50%{transform:translateX(-7px)}';
const jig='0%,9%,48%,100%{transform:none}20%{transform:rotate(-6deg)}28%{transform:rotate(3deg)}37%{transform:rotate(-2deg)}';
const chomp='0%,14%,52%,100%{transform:none}25%,40%{transform:scale(1.05,.68)}32%{transform:scale(.94,1.15)}';

// Use the same CompiledAvatar contract as the stock collection, scoped to ali/*.
function character(base,slug,name,story,color,body,anims=[]){
  const item={...base,id:'ali/'+slug,slug,name,story,defaultBg:color,body};
  anims.forEach(([sel,t,frames,ease='cubic-bezier(.42,0,.25,1)',origin='center'],i)=>{
    const key='aa-'+slug+'-'+i;
    item.baseRules=(item.baseRules||'')+'{R} .'+sel+'{transform-box:fill-box;transform-origin:'+origin+'}';
    item.animRules+='{S} .'+sel+'{animation:'+key+' '+t+'s '+ease+' infinite}';
    item.keyframes+='@keyframes '+key+'{'+frames+'}';
  });
  return item;
}

function mansour(){
  const ivory='#FFF0BF',saffron='#D77932',jade='#00876B',deep='#03493F',green='#006353';
  const lozenge=(x,y,r,c)=>path('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',c);
  const post=rect(1,63,38,122,6,saffron)+rect(4,64,28,119,4,BG)+
    path('M7 175V105Q18 89 29 105V175Z',ivory)+path('M12 173V110Q18 102 24 110V173Z',saffron)+
    rect(2,81,35,12,1,green)+rect(0,59,40,9,2,ivory)+rect(2,66,34,13,1,BG)+
    times(3,i=>lozenge(8+i*10,87,4,ivory))+rect(3,167,32,8,2,ivory)+rect(1,176,39,9,2,saffron);
  const arch='M55 185V150C37 121 51 84 100 73C149 84 163 121 145 150V185Z';
  const door='M62 185V149C47 123 57 94 100 82C143 94 153 123 138 149V185Z';
  const band=rect(31,35,138,21,0,deep)+times(11,i=>lozenge(40+i*12,45.5,5.6,ivory)+lozenge(40+i*12,45.5,2.4,BG));
  const merlons=times(9,i=>tg('translate('+(33+15*i)+' 0)',path('M0 26V18H2V14H4V10H8V14H10V18H12V26Z',BG)));
  const body=both(post)+rect(27,25,146,160,4,saffron)+rect(31,26,138,159,1,BG)+merlons+
    rect(25,23,150,9,2,BG)+rect(28,31,144,5,0,ivory)+band+rect(30,55,140,4,1,ivory)+
    rect(39,66,122,119,1,jade)+both(path('M39 66H91L39 113Z',green)+lozenge(53,79,10,ivory)+lozenge(53,79,5.8,jade)+
       rect(39,129,10,56,1,green)+rect(37,148,15,37,2,ivory)+rect(36,144,17,7,2,BG))+
    path(arch,ivory)+path(door,deep)+
    g('door-face',g('peep',rect(65,108,33,40,7,white)+rect(103,114,31,34,6,white)+
      g('look',rect(73,116,22,22,4,black)+rect(113,121,18,18,4,black)))+
      g('laugh',path('M79 158Q103 162 122 153C121 177 88 182 79 158Z',ivory)));
  return character(blocks,'bab-mansour','Bab Mansour','Meknès · Le zellige au-dessus de la porte, un sourire sous l’arc.', '#F6AE4A',body,
   [['peep',3.9,blink],['look',3.9,scan],['laugh',3.9,chomp],['door-face',3.9,'0%,10%,36%,100%{transform:none}20%{transform:translateY(-3px)}']]);
}

function croissant(){
  const w=ref('doodles/winking');
  const pastry=both(
    path('M30 46C26 62 12 70 21 78Q26 84 19 82C8 80 -2 65 4 48Q7 42 21 38Z','#E88624')+
    path('M4 54Q9 61 19 62L17 66Q6 65 4 54','#BB5924')+
    path('M4 56Q2 65 10 71L17 74L18 66Q8 62 4 56','#FFA320')+
    path('M31 24C17 24 9 35 6 46C4 57 16 62 26 65Q30 66 36 59L41 40Z','#FFB42D')+
    path('M20 30Q11 36 10 46Q14 39 22 37Z','#FFE582')+
    path('M27 24Q8 34 24 65Q31 68 36 59Z','#EB8920'),100)+
    path('M22 23C29 8 68 8 78 22C84 32 73 58 67 66C62 72 40 73 33 67C25 59 16 34 22 23Z','#E48422')+
    path('M24 23C32 9 68 9 76 22C82 31 71 59 66 64C60 69 40 70 34 65C28 61 17 33 24 23Z',BG)+
    path('M30 27C32 21 41 18 49 18C53 18 54 21 49 22C42 23 38 24 33 29Q29 31 30 27Z','#FFEC96')+
    path('M56 19Q64 18 66 23Q63 25 57 23Q54 22 56 19','#FFEC96');
  const b=w.body.replace('__BLOB__',pastry).replace('<g data-part="face">','<g transform="translate(2.5 -6) scale(.94)"><g data-part="face">').replace(/<\/g>$/, '</g></g>');
  return character({...w,blobPath:undefined},'croissant','Beurre salé','Nantes · Le croissant de ton portfolio, avec un clin d’œil.','#FFCB45',b);
}

function panenka(){
  const z=ref('blots/hehe'),navy='#191D32';
  // Five curved seams stop short of the expression.
  const patch=path('M32 2Q48 -8 68 2L64 17L50 24L35 17Z',navy)+
    line('M35 17L24.3 14.6L20.61 9.55M64 17L75.7 14.6','#A8C6E2',1.45);
  const ball=times(5,i=>tg('rotate('+(i*72)+' 50 50)',patch));
  const body=clip(dot(50,50,50,white),g('ball',ball))+
    face(z.id,'translate(16.5 16.5) scale(.67)');
  return character(z,'panenka','Panenka','Football · Le ballon se marre après la feinte.','#DDEEFF',body,
   [['ball',3.3,'0%,12%{transform:rotate(0)}38%{transform:rotate(-15deg)}65%{transform:rotate(79deg)}82%,100%{transform:rotate(72deg)}','cubic-bezier(.4,0,.26,1)']]);
}

function hack(){
  const lime='#CCFF14', dark='#271440';
  const lid=rect(13,25,174,144,17,BG)+rect(24,36,152,119,10,dark);
  const prompt=g('cmd',line('M38 52L50 61L38 70',lime,6,'butt')+g('cursor',rect(56,68,17,5,0,lime)));
  const eyes=g('blink',rect(39,82,57,43,9,white)+rect(106,68,53,53,9,white)+
      g('pupils',rect(57,86,32,26,6,black)+rect(122,76,31,31,6,black)));
  const bolt=g('bolt',path('M145 4H175L156 25H171L135 58L144 34H128Z',lime));
  const mouth=g('mouth',path('M76 131Q106 135 126 124Q120 145 103 145Q85 146 76 131Z',lime));
  const base=path('M1 163H199V169Q196 185 178 185H22Q4 185 1 169Z','#9F78FF')+rect(77,163,46,8,4,'#5329BB');
  return character(blocks,'hackathon','Dernier commit','Hackathons · Une dernière ligne de code avant la démo.','#7940F3',lid+prompt+eyes+mouth+bolt+base,
    [['cursor',.96,'0%,49%{opacity:1}50%,100%{opacity:0}','steps(1,end)'],['bolt',2.88,jig],['blink',2.88,blink],['pupils',2.88,scan],['mouth',2.88,chomp]]);
}

function ali(){
  const p=ref('profiles/flat-top'),hair='#1B121A';
  const cut=p.body.split('<g data-layer="hair">')[0].replace('#f2b3b4','#F38C75').replaceAll('#160203',hair);
  const fade=path('M69 32H115V99L96 109L83 88C92 84 97 76 95 69C93 58 82 57 75 65H69Z','#513735');
  const curls=path('M12 31C4 25 10 13 19 14C19 5 28 1 36 5C42 -3 53 -3 58 3C66 -2 76 1 79 7C86 5 95 10 96 16C104 16 108 22 107 29C114 32 115 42 109 47L70 47C65 45 63 39 64 34C59 37 52 35 50 31C46 36 36 36 32 32C28 39 16 39 12 31Z',hair);
  const moustache=path('M23 82Q25 77.3 33.4 78Q41 76.8 46 82Q39 81.1 33.4 81.8Q28 81 23 82Z',hair);
  return character(p,'ali','Ali','Ali Anass Amradouch · Les boucles, la moustache et le sourire.','#EBA473',
    cut+'<g data-layer="hair">'+fade+'</g></g><g data-layer="headwear">'+g('curls',curls)+'</g><g data-layer="foreground">'+moustache+'</g>',
    [['curls',4.09,'0%,18%,42%,100%{transform:none}24%{transform:translateY(-2px) rotate(-1deg)}32%{transform:translateY(.6px)}']]);
}

function atay(){
  const p=ref('doodles/blissful'),sea='#42B4AF',gold='#F4A127',mint='#0A9B59';
  const leaves=g('mint',path('M65 36C62 20 73 12 85 12C84 25 78 35 65 36Z',mint)+
    path('M66 33Q66 17 54 14Q50 27 66 33Z','#55CF5B')+
    line('M63 40Q67 29 77 21','#007D50',1.8));
  const handle=line('M69 44C91 21 103 47 88 64L73 77',sea,7.2);
  const spout=path('M33 53C15 62 23 32 2 38C15 43 1 77 32 75Z',sea)+path('M3 38Q15 36 18 48Q14 44 8 44Z','#218F94');
  const foot=path('M33 78L28 89Q27 92 32 92H71Q75 92 73 89L68 78Z',sea)+rect(27,89,47,4,2,gold);
  const lid=g('lid',path('M28 34Q31 29 42 24L48 20V16H54V20L60 24Q70 28 73 34Z',sea)+
    path('M51 4C51 4 58 11 57 14C56 20 46 20 45 14Q44 10 51 4Z',gold)+rect(26,32,49,5,2.5,gold));
  const body=handle+spout+foot+leaves+
    path('M30 35H70C66 43 84 45 83 63C83 81 67 87 51 87C31 87 18 77 19 62C19 46 35 44 30 35Z',BG)+
    path('M23 60Q23 50 32 47Q35 47 31 51L26 61Q23 64 23 60','#DEFCE9')+lid;
  const b=p.body.replace('__BLOB__',body).replace('<g data-part="face">','<g transform="translate(9 17.5) scale(.83)"><g data-part="face">').replace(/<\/g>$/, '</g></g>');
  return character({...p,blobPath:undefined},'atay','Atay','Meknès · La théière à la menthe qui accompagne ton croissant.','#85E6CD',b,
   [['lid',3.3,'0%,10%,46%,100%{transform:none}20%,34%{transform:translateY(-3px) rotate(4deg)}27%,41%{transform:translateY(0px) rotate(-1deg)}'],['mint',3.3,jig]]);
}

function taible(){
  const p=ref('blocks/mischievous-plot'),chalk='#95FFA0';
  const pitch=rect(0,0,200,200,26,BG)+
    clip(rect(0,0,200,200,26,white),
    line('M58 -2V22H142V-2M58 202V178H142V202M-2 100H202',chalk,4)+
    '<circle cx="100" cy="100" r="36" stroke="'+chalk+'" stroke-width="4"/>'+
    line('M72 22Q100 43 128 22M72 178Q100 157 128 178',chalk,4));
  const arrow='<path d="M37 145Q41 163 78 164" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="6 6"/>'+path('M77 156L91 163L78 171Z',white);
  const ball=g('pass',dot(36,140,12.5,white)+path('M36 133L43 138L40 146H32L29 138Z',black));
  return character(p,'taible','Taible','Mistral AI Hackathon · Un exercice de passes qui prend vie.','#00CB5D',
   pitch+arrow+ball+tg('translate(4 0) scale(.92)',p.body.replace(/^<rect[^>]+>/,'')),
   [['pass',3.15,'0%,12%,88%,100%{transform:none}39%,55%{transform:translate(42px,23px) rotate(138deg)}28%,66%{transform:translate(14px,17px) rotate(90deg)}']]);
}

function sma3ni(){
  const p=ref('stamps/wink');
  const headset=path('M26 46V32H36V23H92V32H102V46H92V35H36V46ZM17 47H33V76H17ZM95 47H111V76H95Z',INK);
  const eyes=g('wink',rect(42,45,14,20,0,INK)+rect(72,49,14,16,0,INK));
  const sizes=[8,18,28,12,24,16,8],bars=sizes.map((h,i)=>g('b'+i,rect(34+9*i,86-h/2,6,h,0,INK))).join('');
  const b=p.body.split('<g data-part="face"')[0]+'<g data-part="face">'+headset+eyes+bars+'</g></g> __CONTOUR__';
  const movement=sizes.map((h,i)=>['b'+i,[.68,.78,1.1,.64,.82,.96,.59][i],
   '0%,100%{transform:none}23%{transform:scaleY('+[1.6,.6,.5,1.9,.8,1.4,.6][i]+')}57%{transform:scaleY('+[.6,1.4,.83,.5,1.25,.6,1.6][i]+')}84%{transform:scaleY(.5)}','steps(3,end)']);
  return character({...p,animRules:'',keyframes:'',defaultInk:'#29102E'},'sma3ni','Sma3ni','Darija · Les notes vocales deviennent un sourire en forme d’onde.','#FD64BC',b,[['wink',3.6,blink,'steps(2,end)'],...movement]);
}

function radio(){
  const p=ref('blocks/wink-swagger'),sun='#FFCB42';
  const antenna=g('aerial',line('M47 61L134 13',black,8)+dot(134,13,10,BG));
  const top=rect(134,38,33,17,5,black)+rect(37,39,22,17,5,sun)+rect(64,39,22,17,5,sun);
  const body=rect(2,49,196,139,22,BG)+rect(18,66,34,105,14,'#B83412')+
    times(6,i=>rect(23,75+15*i,24,7,3.5,black));
  const b=antenna+top+body+tg('translate(51 50) scale(.70)',p.body.replace(/^<rect[^>]+>/,''))+
   g('music',line('M163 23L173 11M174 35L189 31',sun,7));
  return character(p,'next-radio','Next Radio','Paris AI Hackathon · Une radio animée par des agents IA.','#FF5C32',b,
   [['aerial',3.1,'0%,12%,58%,100%{transform:none}25%{transform:rotate(7deg)}33%{transform:rotate(-1deg)}45%{transform:rotate(3deg)}','ease','left bottom'],
    ['music',1.55,'0%,10%,81%,100%{transform:scale(.7);opacity:.2}25%,60%{transform:scale(1);opacity:1}']]);
}

function llm(){
  const p=ref('bloom/chuckle');
  const curl='<g data-part="hair">'+line('M37 6C39 23 56 24 57 9C60 21 78 22 80 7',INK,7)+'</g>';
  const sparkle=g('star',path('M92 27Q94 39 104 40Q93 41 92 53Q90 41 80 40Q91 39 92 27Z',INK));
  const smile='<g data-part="face"><g data-part="expression"><g data-part="eye-left">'+dot(47,61,4,INK)+'</g><g data-part="eye-right">'+dot(71.5,61,4,INK)+'</g><g data-part="mouth">'+
     line('M47 75Q57 87 69 75',INK,5.6)+g('caret',rect(75,77,12,5,1,INK))+'</g></g></g>';
  const b=p.body.split('<g data-part="hair">')[0].replaceAll('#F35579','#CA62F6').replaceAll('#FFB77C','#F7EF82').replaceAll('#8D90E8','#4FBEE7')+curl+sparkle+smile+'</g></g>';
  return character(p,'alillm','AliLLM','Ton double conversationnel, jusque dans la mèche.','#F6D6F6',b,
    [['star',3.6,'0%,8%,63%,100%{transform:none}27%{transform:scale(.45) rotate(22deg)}42%{transform:scale(1.13) rotate(90deg)}'],['caret',1.2,'0%,50%{opacity:1}51%,100%{opacity:0}','steps(1,end)']]);
}

function ai(){
  const ink='#102035',blue='#0873EB',lime='#DBFF35';
  const ears=both(rect(1,93,30,58,14,blue));
  const dome=rect(16,43,168,143,41,BG);
  const visor=rect(30,60,140,109,29,ink);
  const antenna=line('M100 48V23',blue,10)+g('spark',path('M100 4Q104 21 122 24Q104 27 100 44Q96 27 78 24Q96 21 100 4',lime));
  const letters=g('type',path('M55 124L73 78H92L110 124H94L91 115H73L70 124ZM77 104H87L82 89Z',white)+
    path('M116 78H144V90H137V112H144V124H116V112H123V90H116Z',white));
  const eyes='<g class="eyes" opacity="0">'+rect(53,76,47,50,10,white)+rect(108,86,40,39,9,white)+
    rect(69,83,25,26,6,ink)+tg('rotate(-10 128 106)',rect(114,101,28,10,3,ink))+'</g>';
  const smile=g('reply',path('M73 135Q102 141 128 132C124 156 85 160 73 135Z',lime));
  return character(blocks,'ai','AI','Intelligence artificielle · Deux lettres qui te font un clin d’œil.','#2CC8FC',
   antenna+ears+dome+visor+letters+eyes+smile,
   [['spark',3.8,'0%,10%,76%,100%{transform:none}40%{transform:rotate(90deg) scale(.72)}56%{transform:rotate(180deg) scale(1.05)}'],
    ['type',3.8,'0%,21%,67%,100%{opacity:1;transform:none}25%,63%{opacity:1;transform:scaleY(.04)}26%,62%{opacity:0;transform:scaleY(.04)}','ease'],
    ['eyes',3.8,'0%,25%,63%,100%{opacity:0;transform:scaleY(.04)}26%,62%{opacity:1;transform:scaleY(.04)}30%,58%{opacity:1;transform:none}','ease'],
    ['reply',3.8,chomp]]);
}

// Accessories are drawn on the 40 × 40 grid of the Pixels family.
const palette={'#':INK,k:'#403947',s:'#6F6474',w:'#FFFDF5',c:'#8DE3FC',b:'#258DE4',g:'#087747',l:'#32C977',r:'#F33437',t:'#A32038',o:'#DE6A19',y:'#FFB833',v:'#FFE789',p:'#8654E9',u:'#C9F95A',d:'#055447'};
function pixels(x,y,rows){
 const runs={};
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;){
   const code=row[i],start=i++;
   while(row[i]===code)i++;
   if(code==='.'||code===' ')continue;
   if(!palette[code])throw Error('Missing palette color '+code);
   (runs[code]??=[]).push('M'+4*(x+start)+' '+4*(y+j)+'h'+4*(i-start)+'v4h-'+4*(i-start)+'Z');
  }
 });
 return Object.entries(runs).map(([k,rs])=>path(rs.join(''),palette[k])).join('');
}
function sprite(id,slug,name,story,color,hat,anims=[],extra=''){
 const p=ref('pixels/'+id);
 const base=p.body.split('__FRAMED_FILL__')[0]+'__FRAMED_FILL__';
 const shadow='<path d="M12 52H148V68H12Z" fill="#000000" opacity=".12"/>';
 const b=base+shadow+'</g><g shape-rendering="crispEdges"><g data-part="acc">'+hat+'</g><g data-part="face">'+
   p.body.split('<g data-part="face">')[1].replace(/<\/g>$/,extra+'</g>');
 const item=character(p,slug,name,story,color,b,anims);
 if(id==='sprout')item.keyframes=item.keyframes.replaceAll('10deg','5deg').replaceAll('1.06,1.12','1.01,1.02').replaceAll('-4px','-1px').replaceAll('px-spr-a','aa-gate-hat'),item.animRules=item.animRules.replaceAll('px-spr-a','aa-gate-hat');
 return item;
}
function dima(){
 const band=pixels(3,8,[
 '............########............',
 '.........###rrrrrrrr###.........',
 '.......##rrrrrrrrrrrrrr##.......',
 '.....##rrrrrrrrrrrrrrrrrr##.....',
 '....#rrrrrrrrrrrrrrrrrrrrrr#....',
 '...#rrrrrrrrrrrrrrrrrrrrrrrr#...',
 '..############################..',
 '.#gggggggggggggggggggggggggggg#.',
 '.#llllllllllllllllllllllllllll#.',
 '.#gggggggggggggggggggggggggggg#.',
 '..############################..']);
 const tie=pixels(1,10,[
 '##.....##','#g##..#g#','#glg##gl#','.#lg#gl#','..#gglg#','..#glg##','..#gg#','.#gg#','.###']);
 const star=pixels(15,7,['...##...','...gg...','..#gg#..','gggggggg','.ggllgg.','..gggg..','.gg..gg.']);
 const cheeks=pixels(8,24,['www................www','ggg................ggg']);
 return sprite('ball-cap','dima-maroc','Dima Maroc','Les soirs de match · Rouge, vert et la voix dans les tribunes.','#FA4640',band+star+g('ribbon',tie),
   [['ribbon',2.4,'0%,18%,53%,100%{transform:none}25%,39%{transform:translateY(-4px)}32%,46%{transform:translateY(4px)}','steps(1,end)']],cheeks);
}

function pixelGate(){
 const gate=pixels(3,4,[
 '........y..y..y..y..y..y..y.......',
 '.......#yyyyyyyyyyyyyyyyyyy#......',
 '.......#ooooooooooooooooooo#......',
 '.......#dgvgdgvgdgvgdgvgdgd#......',
 '.......#gvdvgvdvgvdvgvdvgvd#......',
 '.......#yyyyyyyyyyyyyyyyyyy#......',
 '..#####yyggggggvvvvvggggggyy#####.',
 '.#yyyy#yyggggvvdddddvvggggyy#yyyy#',
 '.#oggo#yygggvdddddddddvgggyy#oggo#',
 '.#yyyy#yyggvdddddddddddvggyy#yyyy#',
 '.#ovvo#yyggvdddddddddddvggyy#ovvo#',
 '.#ovvo#yyggvdddddddddddvggyy#ovvo#',
 '.#ovvo#yygggvdddddddddvgggyy#ovvo#',
 '.#################################']);
 return sprite('sprout','bab-pixel','Bab Pixel','Meknès · Les créneaux de Bab Mansour en guise de couronne.','#2BC696',gate);
}
function pixelCroissant(){
 const hat=pixels(3,4,[
 '............##########............',
 '..........##yyyyyyyyyy##..........',
 '.......###oyyvvvvvvvyyyo###.......',
 '......#yyyoyvyyyyyyyyyyoyyy#......',
 '....##yyvyoyyyyyyyyyyyyoyvyy##....',
 '...#oyvyyyoyyyyyyyyyyyyoyyyvyo#...',
 '..#yooyyyyyoyyyyyyyyyyoyyyyyooy#..',
 '.#vyyoyyyyyoyyyyyyyyyyoyyyyyoyyv#.',
 '.#yyyyooyyyoyyyyyyyyyyoyyyooyyyy#.',
 '#oyyyyyooyyooyyyyyyyyooyyooyyyyyo#',
 '#yoooyyyoo#oooooooooooo#ooyyyoooy#',
 '#yyyoooo##################ooooyyy#',
 '#yyyo##....................##oyyy#',
 '.#yo#........................#oy#.',
 '.#o#..........................#o#.',
 '..#............................#..']);
 return sprite('headphones','croissant-pixel','Pur beurre','Nantes · Un croissant encore chaud sur la tête.','#FC81AC',hat);
}

function catchBall(){
 const hair=pixels(5,8,[
 '..........##########..........',
 '.......###kkkkkkkkkk###.......',
 '.....##kkksssssskkkkkk###.....',
 '....#kkkkskkkkkkkkkkkkkkk#....',
 '...#kkkkkkkkkkkkkkkkkkkkkk#...',
 '..##########################..',
 '.#bbbbbbbbbbbbbbbbbbbbbbbbbb#.',
 '.#cccccccccccccccccccccccccc#.',
 '..##########################..']);
 const ball=pixels(22,2,[
 '....#####....','..##wwwww##..','.#k#wwwww#k#.','.#ww#www#ww#.',
 '#wwww###wwww#','#www#####www#','#kww#####wwk#','##www###www##',
 '#k#wwwwwww#k#','.#k#wwwww#k#.','.#ww#####ww#.','..##wkkkw##..','....#####....']);
 return sprite('side-sweep','catchball','CatchBall','Football et robotique · Le ballon reste en équilibre au pixel près.','#61C2FA',hair+g('juggle',ball),
   [['juggle',2.8,'0%,10%,89%,100%{transform:none}25%{transform:translate(-34px,-2px)}42%,49%{transform:translate(-68px,4px)}66%{transform:translate(-34px,-2px)}','steps(5,end)']]);
}
function hackPixel(){
 const laptop=pixels(5,3,[
 '....######################....',
 '...#pppppppppppppppppppppp#...',
 '...#p####################p#...',
 '...#p##u###############u#p#...',
 '...#p###u#############uu#p#...',
 '...#p####u###########uu##p#...',
 '...#p###u###########uuuu#p#...',
 '...#p##u##uuuu#######uu##p#...',
 '...#p###############uu###p#...',
 '...#pppppppppppppppppppppp#...',
 '..##########################..',
 '.#ppppppppppwwwwwwpppppppppp#.',
 '#pppppppppppppppppppppppppppp#',
 '.############################.']);
 const specs=pixels(8,19,[
 '.#########....#########.','#.........#..#.........#','#.........####.........#',
 '#.........#..#.........#','#.........#..#.........#','#.........#..#.........#',
 '.#########....#########.']);
 return sprite('goggles','hack-pixel','Mode démo','Hackathons · Une console, des lunettes et encore un bug.','#B08AFF',laptop,[],specs);
}

export const ALI_AVATARS=[mansour(),croissant(),panenka(),hack(),ali(),atay(),ai(),dima(),taible(),sma3ni(),radio(),llm(),pixelGate(),pixelCroissant(),catchBall(),hackPixel()];
export function renderAli(slug, {size=64, motion='auto', idPrefix, title=true}={}){
  const entry=ALI_AVATARS.find(z=>z.slug===slug||z.id===slug);
  if(!entry) throw new RangeError('Avatar inconnu : '+slug);
  if(!['auto','off','hover','always'].includes(motion)) throw new RangeError('Mode de mouvement invalide');
  return renderSvgFromPool(ALI_AVATARS,{avatar:entry.id,size,motion,idPrefix,title,shape:'auto'},PROFILES_REACTION_CSS);
}
