// src/ の部品を1つの public/index.html にまとめる。使い方: node build.mjs
import fs from 'fs';
const r=f=>fs.readFileSync('src/'+f,'utf8'),core=r('core.tpl.js').replace('__OIL__','91')+r('events.js')+r('war.js')+r('empire.js'),F={};
for(const m of['title','calm','tense','war','nuke','win','lose']){const f=fs.readdirSync('public').find(x=>x.startsWith('bgm_'+m)&&x.endsWith('.mp3'));if(f)F[m]=f}F.lose??=F.nuke;
const URL_='https://rinkai2027.machi-chou-quiz.com/',D='一国を率い、外交と戦争で世界の勢力図を動かす、第三次世界大戦シミュレーション。19か国から選んで無料で遊べます。';
const head=`<meta name="description" content="${D}"><meta name="theme-color" content="#0c2b32"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="manifest" href="/manifest.webmanifest"><meta property="og:type" content="website"><meta property="og:title" content="臨界2027"><meta property="og:description" content="${D}"><meta property="og:url" content="${URL_}"><meta property="og:image" content="${URL_}ogp.png"><meta name="twitter:card" content="summary_large_image">`;
let s=r('shell.html').replace('<link rel="icon" href="data:,">',()=>head);
for(const[k,v]of[['/*MAP*/',r('map.js')],['/*CORE*/',core],['/*BGMF*/','const BGMF='+JSON.stringify(F)+';']])s=s.replace(k,()=>v);
fs.writeFileSync('public/index.html',s);console.log('public/index.html',s.length);
