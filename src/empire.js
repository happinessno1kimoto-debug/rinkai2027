/* ===== 世界統一のあと ===== */
const EPL={dir:{n:'直轄',x:'税は満額。反乱度が上がりやすい',t:1,d:2.6},aut:{n:'自治',x:'税は45%。反乱度が下がる',t:.45,d:-2.5},mil:{n:'駐屯',x:'税は80%。部隊で反乱度を抑える。駐屯できる数に上限あり',t:.8,d:-1.6}};
const EST={soft:{n:'融和',x:'全地域の反乱度が毎月 −0.8。歳入は12%減る',d:-.8,t:.88},even:{n:'均衡',x:'反乱度にも歳入にも影響なし',d:0,t:1},hard:{n:'強権',x:'歳入が18%増える。全地域の反乱度が毎月 +0.9、軍閥が生まれやすい',d:.9,t:1.18}};
// 大事業: 1段階ごとに投資し、5段階で完成
const PJ={grid:{n:'世界送電網',x:'完成すると全地域の反乱度が毎月 −0.5、歳入 +8%'},edu:{n:'共通の学校',x:'完成すると全地域の反乱度が毎月 −0.9'},clim:{n:'気候の修復',x:'完成すると大気の煤が消え、収穫が戻る。GDP +4%'},med:{n:'世界医療網',x:'完成すると支持率 +10pt、反乱度が毎月 −0.4'},lift:{n:'軌道エレベーター',x:'完成すると歳入 +15%。月面都市に進める',need:['grid']},moon:{n:'月面都市',x:'完成すると支持率 +10pt。火星移住船に進める',need:['lift']},mars:{n:'火星移住船',x:'完成すると、この物語の本当の結末に届く',need:['moon','edu','clim']}};
const done_=k=>(G.emp?.pj[k]||0)>=5,pjCost=()=>rev()*(G.emp?1.5:1),milMax=()=>2+Math.floor(me().m/20),milNow=()=>held(G.me).filter(o=>G.n[o].pl==='mil').length;
const taxRate=o=>!G.emp||G.n[o].own!==G.me?1:EPL[G.n[o].pl||'dir'].t*EST[G.emp.st].t*(done_('grid')?1.08:1)*(done_('lift')?1.15:1);
const unified=()=>IDS.every(c=>c===G.me||G.n[c].own===G.me),avgRz=()=>{const h=held(G.me);return h.length?h.reduce((a,o)=>a+(G.n[o].rz||0),0)/h.length:0};
const rzStep=o=>{const x=G.n[o];return EPL[x.pl||'dir'].d+EST[G.emp.st].d+Math.min(1.4,POP[o]/700)+(me().s<45?1.5:me().s>75?-.4:0)+(x.fd<1.5?1:0)-(done_('grid')?.5:0)-(done_('edu')?.9:0)-(done_('med')?.4:0)+(G.emp.t0!==undefined&&G.t-G.emp.t0>24?.4:0)};
// 地域が独立を宣言する
function rise(o,k,why){const x=G.n[o],b=base(o);x.out=0;delete x.own;delete x.pl;x.pt=0;x.rz=0;for(const u of['tr','tk','ac','ms','sh','sb'])x[u]=Math.max(x[u],b[u]*k);x.nk=Math.max(x.nk,b.nk*.15);x.rd=68;x.s=72;x.gx=Math.max(x.gx,.6);sync(o);G.rel[key(o,G.me)]=-90;news(`${nm(o)}が${why}独立を宣言した。`,'big');war(o,G.me,1);G.emp.rb=(G.emp.rb||0)+1}
function league_(L){for(const a of L)for(const b of L)if(a<b){G.rel[key(a,b)]=70;if(!ally(a,b))G.al.push(key(a,b))}}
function empire(){const v=DIFF[G.diff].v,H=held(G.me),e=G.emp;e.mx=Math.max(e.mx||0,H.length);
 for(const o of H){const x=G.n[o];x.rz=C((x.rz||0)+rzStep(o)*(rzStep(o)>0?.75*v:1)+(R()-.5)*3)}
 me().rd=C(me().rd-milNow()*.35,3,98);sync(G.me);
 const hot=H.filter(o=>G.n[o].rz>=65).sort((a,b)=>G.n[b].rz-G.n[a].rz);
 if(hot.length&&R()<(G.n[hot[0]].rz-58)/110){const L=[hot[0]];rise(hot[0],.5+.12*v,'武装蜂起し、');for(const o of held(G.me))if(G.n[o].rz>52&&L.length<4&&R()<.4){rise(o,.45+.1*v,'これに呼応して');L.push(o)}if(L.length>1)league_(L)}
 else for(const o of hot.slice(0,2))news(`${nm(o)}で独立を求める動きが広がっている（反乱度${G.n[o].rz.toFixed(0)}）。`,'war');
 e.wl=(e.wl??10)-1;if(e.wl<=0&&H.length>3&&!G.q.some(q=>q.k==='warlord')&&R()<.16*(e.st==='hard'?1.6:1)){e.wl=16;G.q.push({k:'warlord',a:pick(H)})}
 if(unified()){e.pe=(e.pe||0)+1}}
EV.uni={t:()=>'世界統一',x:()=>`${month(cur_())}、最後の国が${nm(G.me)}の旗の下に入った。開戦から${G.t+1}か月。地図の上に、もう国境はない。だが、${IDS.length-1}の地域にはそれぞれの言葉と記憶がある。これからどうするか。`,c:[
 ['統一世界を治める',()=>'新しい章「統治」へ。反乱を抑えながら、7つの大事業を完成させて火星を目指す',()=>{startEmp();return'統一政府が発足した。画面に「統治」が加わった。地域ごとに治め方を決め、大事業に投資してほしい。'}],
 ['各地の決起を迎え撃つ',()=>'新しい章「解放戦争」へ。主要5か国が連合を組んで一斉に蜂起する。統治の要素もすべて使える',()=>{startEmp();const L=held(G.me).sort((a,b)=>N[b].m-N[a].m).slice(0,5);for(const o of L)rise(o,.72*DIFF[G.diff].v,'解放連合を結成し、');league_(L);G.emp.lib=1;ten(20);return`${L.map(nm).join('、')}が解放連合を結成し、一斉に独立を宣言した。`}],
 ['来月また考える',()=>'今のまま1か月進める',()=>{G.uni=0;return'統一の祝賀は続いている。'}]]};
function startEmp(){G.emp={t0:G.t,pj:{},st:'even',wl:9};for(const o of held(G.me)){const x=G.n[o];x.rz=C(Math.max(x.rz||0,22+R()*20));x.pl='dir'}newYear()}
EV.warlord={t:a=>`${nm(a)}方面軍の司令官に離反の動き`,x:a=>`${nm(a)}を預かる司令官が、中央の命令に従わなくなった。兵士の信望が厚く、周辺の部隊も同調しかねない。`,c:[
 ['地位と資金を与える',()=>'資金 −14、支持率 −3pt',a=>{G.n[a].rz=C(G.n[a].rz-6);return E('司令官は忠誠を誓い直した。高くついたが、血は流れなかった。',{$:-14,s:-3})}],
 ['解任して裁く',()=>'55%で成功し即応度 +4pt。失敗すると軍の2割を連れて離反',a=>{if(R()<.55)return E('司令官は拘束され、部隊は命令に戻った。',{rd:4});return split_(a,.2)}],
 ['先に討つ',()=>'必ず離反するが、連れて行く軍は1割にとどまる',a=>split_(a,.1)]]};
function split_(a,p){if(G.n[a].own!==G.me)return'司令官は姿を消した。';const x=G.n[a],y=me(),t={};for(const u of['tr','tk','ac','ms','sh','sb']){t[u]=y[u]*p;y[u]-=t[u]}rise(a,.4,'軍閥を率いて');for(const u in t)x[u]+=t[u];sync(a);sync(G.me);return`${nm(a)}方面軍が離反し、自国軍の${Math.round(p*100)}%が敵に回った。`}
EV.mars={t:()=>'火星へ',x:()=>`最初の移住船が軌道を離れた。${IDS.length-1}の地域から選ばれた2,000人が乗っている。${month(cur_())}、${nm(G.me)}が統一した世界は、地球の外に最初の町をつくろうとしている。`,c:[
 ['ここで物語を結ぶ',()=>'本当の結末を見る。あとから続けることもできる',()=>{G.star=1;G.over='end';return'船の灯りが、夜空の小さな星に変わった。'}],
 ['統治を続ける',()=>'支持率 +15pt',()=>{G.star=1;return E('世界中の画面が、離れていく船を映し続けた。',{s:15})}]]};
// 統治の章の行動
Object.assign(ACT,{dev:{k:'g',n:'開発と支援',c:9,x:'この地域の反乱度 −16',no:o=>G.n[o].rz<=0?'反乱の恐れはない':'',f(o){G.n[o].rz=C(G.n[o].rz-16);return`${nm(o)}に仕事と住宅が届き、反乱度が${G.n[o].rz.toFixed(0)}に下がった。`}}});
function invest(k){if(G.over||G.q.length||!G.emp||done_(k)||G.used['p'+k]||G.ap<1||(PJ[k].need||[]).some(n=>!done_(n))||G.fund<pjCost())return null;G.fund-=pjCost();G.ap--;G.used['p'+k]=1;G.emp.pj[k]=(G.emp.pj[k]||0)+1;if(!done_(k))return`${PJ[k].n}が${G.emp.pj[k]}/5段階まで進んだ。`;
 if(k==='clim'){G.nk.soot=0;add(G.me,'e',10)}if(k==='med'||k==='moon')add(G.me,'s',10);G.ch.push({t:cur_(),k:'win',s:`大事業「${PJ[k].n}」が完成した。`});if(k==='mars')G.q.unshift({k:'mars'});return`${PJ[k].n}が完成した。${PJ[k].x.replace('完成すると','')}。`}
function uniCheck(){if(!G.over&&!G.emp&&!G.uni&&unified()&&!G.q.some(q=>q.k==='uni')){G.uni=1;G.ut??=G.t+1;G.q.push({k:'uni'});G.ch.push({t:cur_(),k:'win',s:'世界を統一した。'})}}
// 統一後の世界で起きる出来事
const EMP_EV={
e_lang:['共通語をめぐる論争','役所の文書を一つの言葉にそろえる案が、各地で反発を呼んでいる。',['共通語に統一',{e:3,rz:5}],['二言語を認める',{$:-5,rz:-3}],['地域に任せる',{rz:-5,e:-2}]],
e_tax:['富裕地域が減税を要求','税の重い地域の代表が、そろって議場を退席した。',['減税に応じる',{$:-10,rz:-6}],['拒否する',{rz:5,s:2}],['使い道を公開する',{rz:-2,s:3}]],
e_hero:['旧国の英雄像が倒される','かつての指導者の像が何者かに壊され、抗議が広がった。',['修復して謝罪',{$:-3,rz:-4,s:-2}],['犯人を厳罰に',{rz:2,s:3}],['新しい記念碑を建てる',{$:-6,rz:-3,s:2}]],
e_cup:['統一世界の競技大会','18の地域が初めて一つの大会に集まる。',['盛大に開く',{$:-9,s:7,rz:-5}],['質素に開く',{$:-3,s:3,rz:-2}],['軍事行進も加える',{$:-6,m:3,rz:3}]],
e_net:['地下通信網を発見','独立派が使う通信網が、複数の地域を結んでいた。',['一斉に摘発',{rz:4,rd:3,s:2}],['泳がせて監視',{$:-4,rz:-3}],['代表者と会う',{rz:-6,s:-4}]],
e_mig:['大移動が始まる','境界がなくなり、仕事を求めて数千万人が動き始めた。',['自由に認める',{e:5,s:-4}],['住宅を整える',{$:-9,e:4,rz:-3}],['人数を制限',{rz:4,e:-2}]],
e_mine:['深海で巨大な鉱床','太平洋の海底で、希少な金属の鉱床が見つかった。',['国が独占する',{$:22,rz:4}],['地域で分け合う',{$:9,rz:-6}],['環境を守って見送る',{s:4}]],
e_arm:['兵士の帰郷要求','戦う相手を失った軍で、帰郷を求める声が強まっている。',['大規模に復員',{m:-6,e:5,s:5}],['給与を上げる',{$:-9,rd:4}],['訓練を増やす',{rd:6,s:-4}]],
e_book:['歴史教科書の編纂','統一までの戦争をどう書くか、委員会がまとまらない。',['各地域の記述を並べる',{rz:-6,s:-2}],['統一の正しさを強調',{s:4,rz:4}],['刊行を延期',{rz:1}]],
e_rock:['小惑星の接近','直径200メートルの小惑星が、2年後に地球のそばを通る。',['迎撃計画を始める',{$:-12,s:6,m:2}],['観測を続ける',{$:-2,s:-2}],['避難計画を公表',{s:-5,rz:3}]]};
for(const k in EMP_EV){const[t,x,...c]=EMP_EV[k];DECK[k]=[t,x,...c.map(([n,o])=>[n,()=>note(o),o])]}
