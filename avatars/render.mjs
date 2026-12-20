// Render during the build so the browser only downloads the avatars in use.
import fs from 'node:fs';
import {ALI_AVATARS, renderAli} from './ali.mjs';
const dir = 'public/avatars';
fs.mkdirSync(dir,{recursive:true});
const license = fs.readFileSync('node_modules/@winkfold/avatars/LICENSE','utf8');
const notice = fs.readFileSync('node_modules/@winkfold/avatars/NOTICE','utf8');
fs.writeFileSync(dir+'/credits.txt',license+'\n'+notice);
for (const a of ALI_AVATARS) {
  const src = renderAli(a.slug,{size:320,idPrefix:'alifolio-'+a.slug});
  fs.writeFileSync(dir+'/'+a.slug+'.svg',src.replace('</svg>','<!--\n'+license.replace(/--/g,'–')+'\n--></svg>'));
}
fs.writeFileSync(dir+'/index.json',JSON.stringify(ALI_AVATARS.map(({name,slug,pack})=>({name,slug,pack}))));

// These two illustrations are drawn directly in SVG, outside the Winkfold pack.
for (const name of ['eiffel', 'eiffel-pixel']) {
  fs.copyFileSync(`avatars/${name}.svg`, `${dir}/${name}.svg`);
}
