/* ===== 作戦と占領 ===== */
const RGN={CU:['グアンタナモ','サンティアゴ','サンタクララ','ハバナ'],US:['ハワイ','西海岸','五大湖工業地帯','ワシントン'],CN:['沿海部','長江デルタ','四川','北京'],RU:['カリーニングラード','ウラル','シベリア油田','モスクワ'],IN:['グジャラート','ムンバイ','ベンガル','デリー'],JP:['沖縄','九州','関西','東京'],GB:['スコットランド','ミッドランズ','イングランド南部','ロンドン'],FR:['アルザス','リヨン','マルセイユ','パリ'],DE:['バイエルン','ハンブルク','ルール','ベルリン'],KR:['江原','釜山','仁川','ソウル'],TR:['東アナトリア','イズミル','イスタンブール','アンカラ'],SA:['東部油田','紅海沿岸','ジッダ','リヤド'],PL:['ポモージェ','シレジア','クラクフ','ワルシャワ'],IL:['ネゲブ','ガリラヤ','ハイファ','テルアビブ'],UA:['ハルキウ','オデーサ','ドニプロ','キーウ'],IR:['フーゼスタン','バンダレ・アッバース','イスファハーン','テヘラン'],KP:['開城','元山','咸興','平壌'],PK:['カラチ','パンジャブ','ペシャワール','イスラマバード'],TW:['金門・澎湖','高雄','台中','台北']};
// 占領段階。+はa国がb国を、−はb国がa国を占領している数
const canHold=(w,s)=>s>0||w.b===G.me||ct(w.a,w.b)>=.5||reach(w)>=.75;
function occ(w){const o=w.rg||0,s=Math.sign(w.f)||1,a=Math.abs(w.f);let n=Math.min(3,Math.floor(a/25));if(Math.sign(o)===s&&Math.abs(o)>n&&a>Math.abs(o)*25-7)n=Math.abs(o);n=canHold(w,s)?n*s:0;if(n===o)return;
 for(let i=o;i!==n;){const d=n>i?1:-1,up=d>0?i>=0:i<=0,L=d>0?(i>=0?w.b:w.a):(i<=0?w.a:w.b),W=L===w.a?w.b:w.a,r=RGN[L][up?Math.abs(i):Math.abs(i)-1];
  if(up){add(L,'e',-2.4);add(L,'s',-2);add(W,'e',.8);add(W,'s',1.5);news(`${nm(W)}が${nm(L)}の${r}を占領した。`,W===G.me?'win':'war')}else{const own=d>0?w.a:w.b;add(own,'e',1.2);add(own,'s',2);news(`${nm(own)}が${r}を奪い返した。`,own===G.me?'win':'war')}
  i+=d}
 w.rg=n}
const heldRg=(w,c)=>{const n=(w.rg||0)*(w.a===c?1:-1),e=w.a===c?w.b:w.a;return n>0?RGN[e].slice(0,n):[]};
const landOk=t=>{const w=getWar(G.me,t);return ct(G.me,t)>=.5||w&&front(w)>=20||w&&w.b===G.me||allies(G.me).some(a=>ct(a,t)>=.5)};
const navy=c=>G.n[c].sh+G.n[c].sb*1.4,seaR=t=>C(navy(G.me)*split(G.me)/(navy(t)*split(t)+3),.15,2.6);
const OPS={g:{n:'地上攻勢',x:'戦線を押し、地域を占領する。陸続きか、足場がある相手に使える。',s:['tr','ac','ms']},l:{n:'上陸作戦',x:'海から部隊を送り込む。戦況の動きが最も大きいが、失敗すると損失も大きい。',s:['tr','ac','ms','sh']},a:{n:'空爆',x:'即応度と産業を削る。戦線はあまり動かないが、次の攻勢が通りやすくなる。',s:['ac','ms']},b:{n:'海上封鎖',x:'成功すると毎月、相手のGDP、支持率、ミサイル補充を削り続ける。',s:['sh']},d:{n:'防衛態勢',x:'今月末の戦闘で自軍の損失を4割減らし、押し込まれる幅を6割減らす。',s:[]}};
const opNo=(t,op)=>{const w=getWar(G.me,t);return op==='g'&&!landOk(t)?'陸から届かない。先に上陸作戦が必要':op==='l'&&G.n[G.me].sh<5?'水上艦が5隻以上必要':op==='b'&&w.bl===G.me?'すでに封鎖中':op==='b'&&navy(G.me)<4?'艦艇が足りない':''};
const asAp=t=>G.pol==='win'&&!G.used['op'+t]?0:1;
function plan(t,p,op='g'){const w=getWar(G.me,t),x=me(),y=G.n[t],home=w.a!==G.me,r0=home?1:reach(w),q=1-icp(t)/100,g=ct(G.me,t),sr=seaR(t),W={g:[.4,.35,.25,0],l:[.35,.25,.15,.25],a:[0,.6,.4,0],b:[0,0,0,1],d:[0,0,0,0]}[op];
 const xm=x.m*split(G.me),ym=y.m*split(t),v={tr:op in{g:1,l:1}?p.tr:0,ac:'gla'.includes(op)?p.ac:0,ms:'gla'.includes(op)?p.ms:0,sh:'lb'.includes(op)?p.sh:0},sh=W[0]*v.tr/30+W[1]*v.ac/50+W[2]*v.ms/40*(q/.55)+W[3]*v.sh/60;let P,Q;
 if(op==='a'){P=xm*Math.max(r0,.72)*(.5+sh*.8);Q=ym*.5*(1+icp(t)/160)}else if(op==='b'){P=sr*26*(.4+.8*sh);Q=16}else if(op==='l'){P=xm*Math.max(r0,.6)*(.45+sh*.95)*(.68+.3*Math.min(sr,1.6));Q=ym*(.76+y.df*.05)}else{P=xm*r0*(.5+sh*.85);Q=ym*(.72+y.df*.05)}
 const c={g:Math.max(g,.08),l:.35,a:.02,b:.01,d:0}[op],shl={g:0,l:[.035,.1],a:0,b:[.012,.06],d:0}[op]||[0,0],L=(k,i)=>({tr:x.tr*v.tr/100*k*c,tk:x.tk*v.tr/100*k*1.6*c,ac:x.ac*v.ac/100*k*(op==='a'?1.3:1),sh:x.sh*v.sh/100*shl[i]}),M=k=>({tr:y.tr*sh*k*Math.max(g,op==='l'?.3:.06),tk:y.tk*sh*k*1.5*Math.max(g,.12),ac:y.ac*sh*k*(op==='a'?1.6:1),sh:op==='b'||op==='l'?y.sh*sh*k:0});
 return{op,sh,win:C(1/(1+Math.exp((Q-P)/8)),.03,.97),P,Q,sr,hit:x.ms*v.ms/100*q,ms:x.ms*v.ms/100,cost:rev()*({g:.04,l:.08,a:.03,b:.07,d:0}[op]+{g:.16,l:.2,a:.13,b:.03,d:0}[op]*sh),lw:L(.025,0),ll:L(.06,1),ew:M(.06),el:M(.02),fw:{g:10+24*sh,l:15+22*sh,a:3+6*sh,b:2,d:0}[op],fl:-{g:3+7*sh,l:6+8*sh,a:0,b:0,d:0}[op],gdp:op==='a'?-(1+sh*2.4)*(.4+q):-(v.ms/40)*q*4,rw:op==='a'?8+15*sh:9*sh,rl:op==='a'?3+4*sh:3*sh}}
function assault(t,p,op='g'){if(G.over||G.q.length||!atWar(G.me,t)||G.ap<asAp(t)||G.used['as'+op+t]||opNo(t,op))return null;const f=plan(t,p,op),w=getWar(G.me,t),s=w.a===G.me?1:-1,x=me(),y=G.n[t];
 if(op==='d'){G.ap-=asAp(t);G.used['as'+op+t]=G.used['op'+t]=1;w.dg=1;G.cnt.dg=(G.cnt.dg||0)+1;return{ok:true,op,f:0,l:TOT(),e:TOT()}}
 if(G.fund<f.cost||f.sh<.02)return null;const ok=R()<f.win,j=.8+R()*.4,l=ok?f.lw:f.ll,e=ok?f.ew:f.el;
 G.fund-=f.cost;G.ap-=asAp(t);G.used['as'+op+t]=G.used['op'+t]=1;x.ms-=f.ms;const o={ok,op,l:{},e:{},f:ok?f.fw:f.fl,gdp:ok?f.gdp:f.gdp*.4,rd:ok?f.rw:f.rl};for(const k in l){o.l[k]=l[k]*j;x[k]-=l[k]*j;o.e[k]=e[k]*j;y[k]-=e[k]*j}
 x.kia+=o.l.tr*.3;y.kia+=o.e.tr*.3;x.pop-=o.l.tr*.3/1000;y.pop-=(o.e.tr*.3+(ok&&op!=='b'?cv(G.me,t)*1.5:0))/1000;x.rd=C(x.rd-(op==='b'?1:op==='a'?1.5:2.5)-3*f.sh,3,98);y.rd=C(y.rd-o.rd,3,98);sync(G.me);sync(t);add(t,'e',o.gdp/.4);add(t,'s',ok?(op==='b'?-1:-3):1);add(G.me,'s',ok?(op==='g'||op==='l'?3:1):G.pol==='win'?-2:-3);if(op==='b'&&ok)w.bl=G.me;
 w.f=C(w.f+s*o.f,-100,100);ten({g:2,l:3,a:1.5,b:2}[op]+2.5*f.sh+(N[t].nu?2.5:0),`自国の${OPS[op].n}`);G.thr+=1.2;G.cnt.as=(G.cnt.as||0)+1;G.cnt['o'+op]=(G.cnt['o'+op]||0)+1;G.ch.push({t:G.t,k:'me',s:`${nm(t)}への${OPS[op].n}を命令。結果は${ok?'成功':'失敗'}。`});occ(w);if(w.f*s>=99.5)fallen(t,G.me);check();return o}
// 他国の作戦
function aiOp(c,e){const w=getWar(c,e);if(!w||w.tr||R()>(.16+N[c].h*.22)*DIFF[G.diff].v)return;const A=G.n[c],B=G.n[e],s=w.a===c?1:-1,r=w.a===c?reach(w):1,ok=R()<C(.5+(A.m*split(c)*r-B.m*split(e)*.85)/70,.12,.85),def=e===G.me&&w.dg?.45:1,sea=NAVAL.includes(key(c,e))&&navy(c)>navy(e)*1.3;
 if(sea&&!w.bl&&R()<.4){if(ok){w.bl=c;news(`${nm(c)}が${nm(e)}に対する海上封鎖を始めた。`,'war')}return}
 if(R()<.45||r<.6){add(e,'e',(ok?-2:-.7)*def);B.rd=C(B.rd-(ok?7:2)*def,3,98);A.ac*=.992;w.f=C(w.f+s*(ok?3:0)*def,-100,100);sync(e);if(e===G.me||R()<.5)news(`${nm(c)}が${nm(e)}に大規模な空爆を行った。${ok?'':'大半は迎撃された。'}`,'war')}
 else{w.f=C(w.f+s*(ok?6+R()*8:-4)*def,-99,99);for(const[z,k]of[[A,ok?.006:.014],[B,ok?.014:.006]]){const d=z.tr*k*Math.max(.1,ct(c,e));z.tr-=d;z.kia+=d*.3;z.pop-=d*.3/1000;z.tk*=1-k*1.5*Math.max(.1,ct(c,e))}sync(c);sync(e);if(e===G.me||R()<.6)news(`${nm(c)}が${nm(e)}に攻勢をかけ、${ok?'前進した':'押し返された'}。`,'war')}
 occ(w)}
/* ===== 他国の思惑 ===== */
const need=()=>N[G.me].d>=3||N[G.me].m<50?1:2;
const weakTo=c=>me().m*split(G.me,1)*(.55+me().rd/170)<G.n[c].m*reach({a:c,b:G.me})*split(c,1)*1.22||me().s<30;
function rivals(){const v=DIFF[G.diff].v,L=IDS.filter(c=>c!==G.me&&!G.n[c].out);G.thr=Math.max(0,G.thr-1.6);
 // 包囲網
 if(G.co){G.co=G.co.filter(c=>!G.n[c].out&&!ally(c,G.me));if(G.thr<14||G.co.length<2){news('自国に対抗する連合が解散した。','good');G.co=null}
  else{add(G.me,'e',-.45*G.co.length*v);if(R()<.4)news(`対抗連合（${G.co.map(nm).join('、')}）が共同で制裁を強めた。`);const z=G.co.filter(c=>!pact(c,G.me)&&!atWar(c,G.me)&&!getWar(c,G.me)&&foes(c).length<2).sort((a,b)=>G.n[b].m-G.n[a].m)[0];
   if(z&&G.thr>38&&R()<.13*v){news('対抗連合が自国に宣戦を布告した。','big');war(z,G.me);for(const c of G.co)if(c!==z&&R()<.45)war(c,G.me,1)}}}
 else if(G.thr>30){const m=L.filter(c=>!ally(c,G.me)&&rel(c,G.me)<15).sort((a,b)=>G.n[b].m-G.n[a].m).slice(0,4);if(m.length>1){G.co=m;for(const a of m)for(const b of m)if(a<b&&!atWar(a,b)&&rel(a,b)>-20){G.rel[key(a,b)]=Math.max(rel(a,b),42);if(!ally(a,b))G.al.push(key(a,b))}news(`${m.map(nm).join('、')}が、${nm(G.me)}に対抗する連合を結んだ。`,'big')}}
 // 弱みにつけ込む
 const o=L.filter(c=>rel(c,G.me)<-38&&!ally(c,G.me)&&!getWar(c,G.me)&&!(G.n[c].pt>G.t)&&foes(c).length<2&&weakTo(c));if(o.length&&!G.q.some(q=>q.k==='ulti')&&G.t-(G.ul??-9)>3){const c=pick(o),p=.13*(.5+N[c].h)*v*(N[G.me].nu?.55:1)*(foes(G.me).length?1.5:1)*(me().rd<45?1.5:1);if(R()<p){G.ul=G.t;ask('ulti',c)}}
 // 同盟の離反
 for(const a of allies(G.me)){const r=rel(a,G.me);if(r<28&&R()<.22||G.thr>45&&r<50&&R()<.08||me().s<28&&R()<.06){unally(a,G.me);addRel(a,G.me,-15);news(`${nm(a)}が${nm(G.me)}との同盟を破棄した。`,'big');if(r<10&&N[a].h>.4&&R()<.25)war(a,G.me);break}}}
EV.ulti={t:a=>`${nm(a)}からの最後通牒`,x:a=>`${nm(a)}はこちらの${me().s<30?'国内の動揺':foes(G.me).length?'兵力の分散':'備えの薄さ'}を見て、領海と基地の利用、賠償を要求してきた。回答の期限は72時間後だ。`,c:[
 ['要求をのむ',()=>'資金 −10、支持率 −7pt、関係 +20',a=>{addRel(G.me,a,20);return E('屈辱的な合意だったが、軍を立て直す時間は手に入った。',{$:-10,s:-7})}],
 ['拒否する',a=>`約${pc(ulP(a))}%で開戦。退けば支持率 +6pt`,a=>{if(R()<ulP(a)){war(a,G.me);return`${nm(a)}の部隊が越境した。`}add(G.me,'s',6);addRel(G.me,a,-6);return`${nm(a)}は脅しだけで終わった。`}],
 ['同盟国と共同で退ける',()=>`成功率 ${pc(alP())}%。失敗すると開戦`,a=>{if(R()<alP()){add(G.me,'s',5);allies(G.me).forEach(x=>addRel(x,G.me,3));return'同盟国の艦隊が並び、相手は要求を取り下げた。'}war(a,G.me);return'同盟国の足並みがそろわず、相手は攻撃に踏み切った。'}]]};
const ulP=a=>C(.35+N[a].h*.35-(N[G.me].nu?.15:0),.15,.7),alP=()=>C(.12+allies(G.me).reduce((q,c)=>q+G.n[c].m/420,0),.12,.85);
/* ===== 次の年の目標 ===== */
const rankM=()=>1+IDS.filter(c=>c!==G.me&&!G.n[c].out&&G.n[c].m>me().m).length,Y0=()=>G.y0,pct=(a,b)=>{const v=(a/b-1)*100;return(v<0?'−':'+')+Math.abs(v).toFixed(1)+'%'};
const YG={g:a=>[`GDPを年初より${a}%以上伸ばす`,()=>gdp(G.me)>=Y0().g*(1+a/100),()=>pct(gdp(G.me),Y0().g)],m:a=>[`総合戦力指数を年初より${a}%以上高める`,()=>me().m>=Y0().m*(1+a/100),()=>pct(me().m,Y0().m)],s:a=>S('s',a),al:a=>[`同盟国を${a}か国以上にする`,()=>allies(G.me).length>=a,()=>allies(G.me).length+'か国'],h:a=>H(a[0],a[1]),rk:a=>[`戦力指数で世界${a}位以内に入る`,()=>rankM()<=a,()=>rankM()+'位'],c:a=>[`今年、新たに${a}か国を降伏させる`,()=>G.conq-Y0().c>=a,()=>G.conq-Y0().c+'か国'],o:a=>[`併合国を合計${a}か国以上にする`,()=>held(G.me).length>=a,()=>held(G.me).length+'か国'],f:()=>['抱える戦線をすべて優勢にする',()=>mine_().every(w=>front(w)>0),()=>mine_().length?`優勢 ${mine_().filter(w=>front(w)>0).length}/${mine_().length}`:'戦線なし'],t:a=>T(a),w:a=>[`世界で続く戦争を${a}件以下にする`,()=>G.wars.filter(w=>!w.tr).length<=a,()=>G.wars.filter(w=>!w.tr).length+'件'],p:a=>[`今年、停戦や講和を${a}回実現する`,()=>G.peace-Y0().p>=a,()=>G.peace-Y0().p+'回'],fd:a=>[`食料備蓄を${a}か月分以上にする`,()=>me().fd>=a,()=>me().fd.toFixed(1)+'か月'],pp:a=>[`人口を年初の${a}%以上に保つ`,()=>me().pop>=Y0().pop*a/100,()=>(me().pop/Y0().pop*100).toFixed(1)+'%'],q:()=>P0,lo:a=>[`地域の平均反乱度を${a}以下にする`,()=>held(G.me).length>0&&avgRz()<=a,()=>avgRz().toFixed(0)],tr:a=>[`${a}以上の地域を治める`,()=>held(G.me).length>=a,()=>held(G.me).length+'地域'],pj:a=>[`大事業を合計${a}つ以上完成させる`,()=>Object.keys(PJ).filter(done_).length>=a,()=>Object.keys(PJ).filter(done_).length+'つ']};
function newYear(){const x=me(),al=allies(G.me).length,hh=Object.keys(HOT).filter(h=>!G.n[HOT[h].a].out&&!G.n[HOT[h].b].out).sort((a,b)=>G.hot[b]-G.hot[a]),h1=hh.find(h=>HOT[h].a===G.me||HOT[h].b===G.me)||hh[0];G.y0={g:gdp(G.me),m:x.m,c:G.conq,p:G.peace,pop:x.pop};
 const A=[],put=(...q)=>A.push(...q),rk=rankM();
 if(G.emp){const L=[['lo',Math.max(18,Math.min(34,Math.round(avgRz())-3))],['tr',Math.min(IDS.length-1,held(G.me).length+(unified()?0:2))],['pj',Object.keys(PJ).filter(done_).length+(Object.keys(PJ).filter(done_).length<7?1:0)],['s',62],['g',3]];put(L.splice(0,1)[0]);put(L.splice(Math.floor(R()*2),1)[0]);put(L.splice(Math.floor(R()*L.length),1)[0])}
 else if(G.pol==='win'){put(['c',need()>1?2:1]);const L=[['m',4],['f'],['o',held(G.me).length+1],['rk',Math.max(1,rk-1)]];while(A.length<3)put(L.splice(Math.floor(R()*L.length),1)[0])}
 else if(G.pol==='bal'){const L=[['t',50],['w',1],['p',2],['al',al+1]];while(A.length<3)put(L.splice(Math.floor(R()*L.length),1)[0])}
 else{const L=G.nk.n&&crop()<92?[['fd',5],['pp',99],['g',4],['s',58],['q']]:[['g',2.5],['m',5],['s',Math.min(75,Math.max(58,Math.round(x.s)+4))],['al',al+1],['rk',Math.max(1,rk-1)],['q']];if(h1&&!G.nk.n)L.push(['h',[h1,Math.max(20,Math.min(45,Math.round(G.hot[h1])-8))]]);while(A.length<3)put(L.splice(Math.floor(R()*L.length),1)[0])}
 G.yg=A}
EV.yearE={t:()=>`${2026+G.lim/12}年の統治方針`,x:()=>'統一政府の新しい年が始まる。世界をどう治めるか、今年の方針を決めてほしい。',c:['soft','even','hard'].map(k=>[()=>EST[k].n,()=>EST[k].x+(G.emp?.st===k?'（現在の方針）':''),()=>{G.emp.st=k;newYear();return`今年の目標は次の3つ。${goals().map(g=>g.t).join('、')}。`}])};
EV.year={t:()=>`${2026+G.lim/12}年の国家方針`,x:()=>`新しい年が始まる。昨年の結果をふまえ、今年の方針を決めてほしい。選んだ方針に合わせて、新しい国家目標が3つ定まる。`,c:Object.keys(POL).map(k=>[POL[k].n,()=>POL[k].x+(G.pol===k?'（現在の方針）':''),()=>{G.pol=k;newYear();return`今年の目標は次の3つ。${goals().map(g=>g.t).join('、')}。`}])};

// 読み込んだ時点で条件を満たしている占領と降伏を処理する
// 降伏したのに治める国が決まっていない国を拾い、扱いを決め直す
function orphans(){for(const c of IDS){const x=G.n[c];if(c===G.me||!x.out||x.own&&!G.n[x.own]?.out)continue;if(G.q.some(q=>q.k==='spoils'&&q.a===c))continue;
 if(G.beat.includes(c)){if(x.own===null)x.paid=1;delete x.own;G.q.push({k:'spoils',a:c})}else{x.out=0;delete x.own;x.rd=D[c][10]*.4;x.s=Math.max(x.s,40);sync(c);news(`${nm(c)}が独立を回復した。`)}}}
function settle(){if(G.over&&G.over!=='end')return;orphans();uniCheck();if(G.over)return;for(const w of[...G.wars])if(!w.tr&&(w.a===G.me||w.b===G.me)){occ(w);const e=w.a===G.me?w.b:w.a;if(front(w)>=99.5)fallen(e,G.me)}}
// 次に占領できる地域と必要な戦況
function nextRg(w){const e=w.a===G.me?w.b:w.a,k=heldRg(w,G.me).length;return{e,k,r:RGN[e][k],at:(k+1)*25,left:Math.max(0,(k+1)*25-front(w))}}
function bestOp(t){return['l','g'].filter(o=>!opNo(t,o)).map(o=>({o,f:plan(t,{tr:20,ac:35,ms:20,sh:40},o)})).sort((a,b)=>b.f.win*b.f.fw-a.f.win*a.f.fw)[0]}

EV.treaty={t:a=>`${nm(a)}が講和を提案`,x:a=>{const w=getWar(G.me,a),k=w?heldRg(w,G.me):[];return`停戦が続いている${nm(a)}から、戦争を正式に終わらせたいと申し入れがあった。${k.length?`講和すると、占領中の${k.join('、')}は返すことになる。`:''}`},c:[
 ['講和に応じる',()=>'戦争が終わる。緊張 −8',a=>{const w=getWar(G.me,a);if(w)peace(w);return`${nm(a)}との戦争が正式に終わった。`}],
 ['停戦のまま保つ',()=>'戦線と占領地をそのまま残す',()=>'返答を保留した。両軍は停戦線をはさんで向き合っている。'],
 ['停戦を破棄する',()=>'戦況を引き継いで戦闘を再開',a=>{war(G.me,a,1);return`${nm(a)}との戦闘を再開した。`}]]};
EV.retreat={t:a=>`${nm(a)}への遠征軍が限界に`,x:a=>`${nm(a)}に送った部隊の補給が尽きかけている。司令官は、撤退して停戦するか、増援を送るかの判断を求めている。`,c:[
 ['撤退して停戦する',()=>'支持率 −10pt、停戦になる',a=>{const w=getWar(G.me,a);add(G.me,'s',-10);if(w){w.f=w.a===G.me?-40:40;w.tr=1;w.mo=0;w.bl=null}ten(-4);return'部隊は海路と空路で引き揚げた。'}],
 ['増援を送って踏みとどまる',()=>'資金 −8、即応度 −6pt、戦況 +25',a=>{const w=getWar(G.me,a);if(w)w.f=C(w.f+(w.a===G.me?25:-25),-99,99);me().rd=C(me().rd-6,3,98);sync(G.me);return E('増援が到着し、戦線は持ち直した。',{$:-8})}]]};
