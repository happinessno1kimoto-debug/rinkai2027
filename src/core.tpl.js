/* ===== ゲーム本体（画面に依存しない計算） ===== */
// 実データ: [GDP10億$, 国防費%GDP, 現役千人, 予備役千人, 戦車, 戦闘機, 水上艦, 潜水艦, 核弾頭] ＋ゲーム推計: [ミサイル, 即応度%, 迎撃率%, 石油依存, 物価係数]
const D={CU:[10,4,50,40,194,11,2,0,0,120,46,15,1.3,.3],US:[32384,3.1,1340,805,4666,1791,121,66,3700,9000,78,70,.2,1],CN:[20852,1.7,2035,510,5870,1443,152,61,620,6500,72,60,.8,.45],RU:[2656,7.5,1264,1500,5630,861,105,66,4400,3200,60,55,-.6,.4],IN:[4153,2.3,1501,1155,3913,476,54,18,190,1200,66,45,1,.45],JP:[4379,1.4,247,56,734,217,49,23,0,500,72,62,1.2,1],GB:[4265,2.4,141,70,227,103,15,10,225,350,66,45,.5,1],FR:[3596,2,204,38,427,223,17,9,290,400,70,48,.6,1],DE:[5453,2.3,180,34,295,127,17,6,0,450,58,50,.8,1],KR:[1931,2.6,450,3100,1831,242,35,22,0,3500,74,60,1.2,.7],TR:[1640,1.9,355,379,2284,201,26,14,0,700,66,40,.9,.5],SA:[1389,6.5,257,0,1085,283,16,0,0,400,60,58,-.3,1],PL:[1134,4.5,173,38,808,58,4,1,0,200,66,42,.7,.8],IL:[720,7.8,170,465,1370,239,7,6,90,1200,76,80,.7,.9],UA:[225,40,677,0,1121,88,0,0,0,500,68,65,.8,.5],IR:[300,2.1,610,350,2675,188,10,25,0,1400,50,25,.2,.3],KP:[17,25,1280,600,4895,341,12,24,60,1500,48,15,.3,.25],PK:[408,2.9,660,550,2677,331,15,8,170,650,62,28,1.1,.4],TW:[977,2.1,171,1657,1090,258,32,4,0,1200,68,58,1.2,.8]};
const UK=['tr','rs','tk','ac','sh','sb','nk','ms'],UN={tr:['兵力','千人'],rs:['予備役','千人'],tk:['戦車','両'],ac:['戦闘機','機'],sh:['水上艦','隻'],sb:['潜水艦','隻'],ms:['精密ミサイル','発'],nk:['核弾頭','発']};
const base=c=>{const d=D[c];return{tr:d[2],rs:d[3],tk:d[4],ac:d[5],sh:d[6],sb:d[7],nk:d[8],ms:d[9]}};
// 調達: 単価10億$, 納期(月), 月間上限(保有比)
const BUY={tr:{c:.08,t:1,q:.03},tk:{c:.012,t:1,q:.03},ac:{c:.11,t:2,q:.03},ms:{c:.002,t:1,q:.07},sh:{c:1.6,t:4,q:.05},sb:{c:2.4,t:5,q:.05}};
// m軍事 e経済 s安定 nu核 g陣営 h積極性
const N={
US:{n:'アメリカ',k:'米',m:96,e:92,s:52,nu:1,g:'W',h:.5,d:1,x:'世界最大の軍事力。中東の戦争を抱え、戦線を広げすぎると足元が揺らぐ。'},
CN:{n:'中国',k:'中',m:86,e:85,s:68,nu:1,g:'E',h:.55,d:1,x:'米国に次ぐ国力。台湾と東シナ海で圧力をかける側に立つ。'},
RU:{n:'ロシア',k:'露',m:68,e:42,s:60,nu:1,g:'E',h:.6,d:2,x:'長期戦で経済は疲弊。年末年始の停戦をどう使うかが鍵。'},
IN:{n:'インド',k:'印',m:66,e:62,s:62,nu:1,g:'N',h:.2,d:1,x:'どの陣営にも属さない大国。仲介役にも第三極にもなれる。'},
JP:{n:'日本',k:'日',m:56,e:68,s:64,nu:0,g:'W',h:.15,d:2,x:'防衛費を大幅に増額。東シナ海の緊張と米国との同盟の間で舵を取る。'},
GB:{n:'イギリス',k:'英',m:55,e:58,s:50,nu:1,g:'W',h:.35,d:2,x:'核を持つ欧州の要。ウクライナ支援の先頭に立つ。'},
FR:{n:'フランス',k:'仏',m:58,e:56,s:44,nu:1,g:'W',h:.3,d:2,x:'独自の核と外交力を持つ。国内の不安定さが弱点。'},
DE:{n:'ドイツ',k:'独',m:46,e:66,s:52,nu:0,g:'W',h:.2,d:2,x:'欧州最大の経済。軍の立て直しは道半ば。'},
KR:{n:'韓国',k:'韓',m:58,e:62,s:55,nu:0,g:'W',h:.2,d:2,x:'北と向き合う最前線。強い陸軍と防衛産業を持つ。'},
TR:{n:'トルコ',k:'土',m:54,e:44,s:52,nu:0,g:'N',h:.3,d:2,x:'NATO加盟国でありながら各国と話せる、したたかな仲介者。'},
SA:{n:'サウジアラビア',k:'沙',m:44,e:64,s:58,nu:0,g:'N',h:.2,d:2,x:'石油の要。ホルムズ海峡の混乱が国家収入を直撃する。'},
PL:{n:'ポーランド',k:'波',m:50,e:48,s:60,nu:0,g:'W',h:.3,d:2,x:'NATO東側の最前線。軍拡を急いでいる。'},
IL:{n:'イスラエル',k:'以',m:62,e:48,s:48,nu:1,g:'W',h:.6,d:3,x:'小国ながら強力な軍。イランとの交戦を抱えて開始する。'},
UA:{n:'ウクライナ',k:'宇',m:54,e:24,s:62,nu:0,g:'W',h:.2,d:3,x:'戦い続けて疲弊。短い停戦を講和につなげられるか。'},
IR:{n:'イラン',k:'イ',m:56,e:26,s:50,nu:0,g:'E',h:.6,d:3,x:'海上封鎖の下で米国とイスラエルを相手にする厳しい開始。'},
KP:{n:'北朝鮮',k:'朝',m:46,e:14,s:70,nu:1,g:'E',h:.6,d:3,x:'核と巨大な陸軍、そして極度の貧しさ。'},
PK:{n:'パキスタン',k:'巴',m:52,e:22,s:44,nu:1,g:'N',h:.3,d:3,x:'核保有国。サウジアラビア、トルコと相互防衛協定を結び、インドと向き合う。'},
CU:{n:'キューバ',k:'玖',m:26,e:10,s:46,nu:0,g:'E',h:.05,d:4,x:'燃料封鎖と停電に苦しむ島国。昨年末に米国の空爆を受け、国交を断った。守ってくれる同盟国はいない。'},
TW:{n:'台湾',k:'台',m:44,e:60,s:55,nu:0,g:'W',h:.05,d:4,x:'半導体の要。海峡の向こうの圧力に耐えながら味方を増やす。'}};
const IDS=Object.keys(N),DIFF={calm:{n:'平穏',v:.9},real:{n:'現実的',v:1.17},wild:{n:'激動',v:1.4},hell:{n:'修羅',v:1.75}};
const HOT={carib:{n:'カリブ海',a:'US',b:'CU',v:80},hormuz:{n:'ホルムズ海峡',a:'IR',b:'SA',v:76},taiwan:{n:'台湾海峡',a:'CN',b:'TW',v:48},ecs:{n:'東シナ海',a:'CN',b:'JP',v:52},ukr:{n:'ウクライナ',a:'RU',b:'UA',v:62},baltic:{n:'バルト海',a:'RU',b:'PL',v:38},korea:{n:'朝鮮半島',a:'KP',b:'KR',v:42},himal:{n:'中印国境',a:'CN',b:'IN',v:22},kash:{n:'カシミール',a:'PK',b:'IN',v:44}};
const OIL0=__OIL__;let WHY='各地の危機の蓄積',G=null,R=Math.random;
const C=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),key=(a,b)=>a<b?a+b:b+a,pick=l=>l[Math.floor(R()*l.length)];
const nm=c=>N[c].n,rel=(a,b)=>G.rel[key(a,b)]??0,addRel=(a,b,v)=>{if(a!==b)G.rel[key(a,b)]=C(rel(a,b)+v,-100,100)};
const ally=(a,b)=>G.al.includes(key(a,b)),allies=a=>IDS.filter(b=>b!==a&&ally(a,b)&&!G.n[b].out);
const unally=(a,b)=>{G.al=G.al.filter(k=>k!==key(a,b))};
const getWar=(a,b)=>G.wars.find(w=>w.a===a&&w.b===b||w.a===b&&w.b===a);
const atWar=(a,b)=>{const w=getWar(a,b);return !!w&&!w.tr},foes=a=>G.wars.filter(w=>!w.tr&&(w.a===a||w.b===a)).map(w=>w.a===a?w.b:w.a);
const force=x=>x.tr*.12+x.tk*.03+x.ac*.6+(x.sh+x.sb)*1.1+x.ms*.02,F0=Object.fromEntries(IDS.map(c=>[c,force(base(c))])),
 sync=c=>{const x=G.n[c];x.m=C(N[c].m*(force(x)/F0[c]*x.rd/D[c][10])**.6,0,140)},
 grow=(c,p)=>{const x=G.n[c];for(const k of['tr','tk','ac','ms'])x[k]*=1+p},
 add=(c,k,v)=>{if(k!=='m')return void(G.n[c][k]=C(G.n[c][k]+v,0,k==='e'?130:100));const x=G.n[c];x.rd=C(x.rd+v*.7,3,98);grow(c,v*.006);sync(c)},ten=(v,w)=>{const o=G.tn;G.tn=C(G.tn+v);if(Math.abs(v)>=.05)G.tl.push({t:G.t,v:G.tn>=100?v:G.tn-o,w:w||WHY})},heat=(h,v)=>{G.hot[h]=C(G.hot[h]+v)};
const news=(t,k='')=>{G.news.push({t,k});if(k&&!/圧力を強めた|部隊に加わった/.test(t))G.ch.push({t:cur_(),k,s:t})},hotOf=(a,b)=>Object.keys(HOT).find(h=>key(HOT[h].a,HOT[h].b)===key(a,b));
const month=(t=G.t)=>`${2027+Math.floor(t/12)}年${t%12+1}月`,cur_=()=>Math.min(G.t,G.lim-1),ask=(k,a,b)=>{if(!G.q.some(q=>q.k===k&&q.a===a))G.q.push({k,a,b})};
const popF=c=>Math.min(1.05,Math.max(.01,G.n[c].pop/POP[c]))**.85,occF=c=>{let n=0;for(const w of G.wars)if(w.a===c&&w.rg<0||w.b===c&&w.rg>0)n+=Math.abs(w.rg);return 1-Math.min(.5,n*.09)},
 // GDP = 開始時 × 景気 × 産業の復旧度 × 人口 × 占領されていない地域
 gdp=c=>D[c][0]*(1+(G.n[c].e-N[c].e)*.004)*G.n[c].gx*popF(c)*occF(c),gd=c=>(gdp(c)/D[c][0]-1)*100,
 tax=o=>gdp(o)*.12/12*(1-(G.n[o].rz||0)/100)*taxRate(o),held=c=>IDS.filter(o=>G.n[o].own===c),rev=(c=G.me)=>gdp(c)*G.n[c].dp/1200+held(c).reduce((a,o)=>a+tax(o),0),rev0=c=>D[c][0]*D[c][1]/1200,keep=(c=G.me)=>rev0(c)*.55*force(G.n[c])/F0[c],
 warCost=(c=G.me)=>{const n=foes(c).length;return n?rev0(c)*(.1+.04*(n-1)+.05*G.wars.filter(w=>!w.tr&&w.bl===c).length):0},income=(c=G.me)=>rev(c)-keep(c)-warCost(c),
 oil=()=>Math.round(OIL0+(G.hot.hormuz-76)*.55+(G.tn-62)*.25+(foes('SA').length?0:-4)),infl=c=>C(2.4+(oil()-75)*.05*Math.max(.1,D[c][12])+(foes(c).length?2.5:0)+(D[c][13]<.35?9:0)+(G.n[c].dp/D[c][1]-1)*3,0,60),
 icp=c=>C(D[c][11]+G.n[c].df*7,5,92),
 fm=v=>{const o=v*10,a=Math.abs(o);return(v<0?'−':'')+(a>=1e4?(a/1e4).toFixed(2)+'兆':a>0&&a<1?Math.max(1,Math.round(a*1e4)).toLocaleString()+'万':a>=100?Math.round(a).toLocaleString():a.toFixed(1))+(a>=1e4||a>0&&a<1?'ドル':'億ドル')},
 LB=s=>s.replace(/資金 ([−+])(\d+)/g,(_,g,n)=>`国庫 ${g}${fm(n*.025*rev())}`).replace(/経済 ([−+])(\d+)/g,(_,g,n)=>`GDP ${g}${(n*.4).toFixed(1)}%`).replace(/安定 ([−+])(\d+)/g,'支持率 $1$2pt').replace(/軍事 ([−+])(\d+)/g,'戦力指数 $1$2');
const active=()=>new Set(G.wars.filter(w=>!w.tr).flatMap(w=>[w.a,w.b]));

const POP={US:347,CN:1416,RU:144,IN:1464,JP:123,GB:69,FR:67,DE:84,KR:52,TR:88,SA:35,PL:38,IL:9.5,UA:39,IR:92,KP:26,PK:255,TW:23,CU:11};
const newNk=()=>({n:0,soot:0,l:[],dead:0,fam:0,p0:0}),FD={CU:1.35,JP:1.35,KR:1.35,TW:1.35,GB:1.2,SA:1.4,IL:1.3,KP:1.3,US:.55,RU:.7,UA:.55,FR:.6,IN:.9};
const life=c=>({pop:POP[c],gx:1,rad:0,fd:c==='KP'||c==='CU'?2:c==='CN'?9:c==='JP'||c==='US'?5:4,nd:0});
// 前の版の途中データを引き継ぐ
const OLDU={"CU":[11,2,0],"US":[3368,122,68],"CN":[1570,191,59],"RU":[1517,104,49],"IN":[926,56,20],"JP":[313,46,24],"GB":[145,13,10],"FR":[282,22,8],"DE":[209,15,6],"KR":[580,35,20],"KP":[572,7,71],"TR":[291,26,12],"SA":[364,10,0],"PL":[109,3,3],"IL":[340,7,5],"UA":[111,2,0],"IR":[240,7,19],"TW":[346,32,4],"PK":[583,16,8]};
function migrate(g){if(g?.n&&!g.n.CU&&g.me){const x=N.CU,u=g.emp||g.uni;g.n.CU={m:x.m,e:x.e,s:x.s,out:0,df:0,kia:0,dp:D.CU[1],rd:D.CU[10],...life('CU'),...base('CU')};for(const c of IDS)if(c!=='CU')g.rel[key(c,'CU')]=c==='US'?-90:N[c].g==='E'?50:N[c].g==='N'?12:-8;g.hot.carib=60;if(u){g.n.CU.out=1;g.n.CU.own=g.me;g.n.CU.rz=30;g.n.CU.rd=4;(g.beat??=[]).push('CU');g.conq=g.beat.length}}
 if(g?.v===3){g.v=4;g.pol='nat';g.conq=0;g.beat=[];g.lim=12;g.nk=newNk();for(const c of IDS)Object.assign(g.n[c],life(c))}if(g?.v===4){g.v=5;g.thr=0;g.co=null;g.yg=null;for(const c of IDS){const x=g.n[c],o=OLDU[c],d=D[c];['ac','sh','sb'].forEach((k,i)=>{x[k]=o[i]?x[k]*d[5+i]/o[i]:d[5+i]});if(x.own)x.rz=20}for(const w of g.wars)w.rg=0}if(g?.v===5&&!g.uq){g.uq=1;g.beat=[...new Set(g.beat)];if(g.y0)g.y0.c-=Math.max(0,g.conq-g.beat.length);g.conq=g.beat.length;for(const c of g.beat)if(!g.n[c].own&&!g.n[c].out&&!g.al.includes(key(c,g.me)))g.n[c].paid=1}
 if(g?.v===5)for(const c of IDS){const x=g.n[c];let z=9;while(x.own&&g.n[x.own].out&&g.n[x.own].own&&g.n[x.own].own!==c&&z--)x.own=g.n[x.own].own}if(g?.v===5&&!g.pf){g.pf=1;const f=Math.min(1,g.n[g.me].pop/POP[g.me])**.85;if(g.y0)g.y0.g*=f;if(g.nk.g0)g.nk.g0*=f}return g?.v===5?g:null}
const POL={nat:{n:'国益',x:'国ごとの目標を追う。戦争も外交も手段の一つ。'},win:{n:'制覇',x:'戦って他国を降伏させ、勢力を広げる。攻勢に行動力を使わず、遠征と開戦に強い。'},bal:{n:'調停',x:'戦争を止め、緊張を下げて影響力を示す。'}};
function newGame(me,diff='real',pol='nat'){
 G={v:5,uq:1,pf:1,thr:0,co:null,yg:null,pol,conq:0,beat:[],lim:12,nk:newNk(),tl:[],ch:[],cnt:{},last:0,shel:0,ruin:null,ord:[],ts:[],fin:null,me,diff,t:0,tn:62,fund:0,ap:3,n:{},rel:{},al:[],wars:[],hot:{},news:[],hist:[],q:[],seen:[],used:{},peace:0,ww:0,over:null,peak:62};
 for(const c of IDS){const x=N[c];G.n[c]={m:x.m,e:x.e,s:x.s,out:0,df:0,kia:0,dp:D[c][1],rd:D[c][10],...life(c),...base(c)}}
 for(const a of IDS)for(const b of IDS)if(a<b){const x=N[a].g,y=N[b].g;G.rel[a+b]=x==='N'||y==='N'?12:x===y?(x==='W'?55:48):-38}
 const set=(s,v)=>s.split(' ').forEach(p=>{G.rel[key(p.slice(0,2),p.slice(2))]=v});
 set('USIR ILIR RUUA',-85);set('CNTW KPKR',-65);set('CNJP KPJP KPUS RUPL',-58);set('CNUS',-18);set('CNKR CNFR CNDE',0);set('RUUS',-22);set('IRSA',-50);set('CNIN',-20);set('RUIN',45);set('RUTR',22);set('USSA ILUS JPUS KRUS GBUS',70);set('ILTR',-45);set('ILSA',5);set('CNSA',30);set('JPKR',38);set('CUUS',-90);set('CURU',62);set('CNCU',55);set('CUKP CUIR',42);set('CUIL CUPL CUUA',-45);set('CUFR CUGB CUDE CUJP',-8);set('RUKP RUCN',66);set('PKSA PKTR SATR',66);set('INPK',-68);set('CNPK',62);set('PKUS',20);set('IRPK',8);set('USIN JPIN FRIN',35);set('ILTW',30);
 const nato=['US','GB','FR','DE','PL','TR'];nato.forEach((a,i)=>nato.slice(i+1).forEach(b=>{G.al.push(key(a,b));if(b==='TR')G.rel[key(a,b)]=38}));
 ['USJP','USKR','RUKP','CNKP','SATR','PKSA','PKTR'].forEach(p=>G.al.push(key(p.slice(0,2),p.slice(2))));
 for(const h in HOT)G.hot[h]=HOT[h].v;
 G.wars=[{a:'US',b:'IR',f:14,tr:0,mo:0,bl:'US'},{a:'IL',b:'IR',f:6,tr:0,mo:0},{a:'SA',b:'IR',f:0,tr:0,mo:0},{a:'RU',b:'UA',f:12,tr:1,mo:0}];
 G.fund=rev(me)*.6;if(diff==='hell'){G.thr=34;for(const c of IDS)if(c!==me){grow(c,.25);G.n[c].sh*=1.25;sync(c);if(!ally(c,me))addRel(me,c,-18)}}snapT();return G}

/* ---- 戦争と講和 ---- */
const CT={RUUA:1,PLRU:1,KPKR:1.2,CNIN:.7,INPK:1,IRTR:.6,CNTW:.6,ILIR:.12,IRSA:.15,DERU:.6},NAVAL=['CNTW','CNJP','CNUS','IRUS','IRSA','CUUS'];
const ct=(a,b)=>CT[key(a,b)]??.05;
const TOT=()=>({tr:0,tk:0,ac:0,sh:0,sb:0,ms:0});
// 陸続きの戦争では市民にも犠牲が出る（千人）
const cv=(a,b)=>ct(a,b)>=.5?4:.4;
function hurt(c,v,a,b){const x=G.n[c],n=C(1-(1-C(v/x.m,0,.6))**1.67,0,.5),g=ct(a,b),sea=NAVAL.includes(key(a,b))?1:.12,l=TOT();
 l.tr=x.tr*n*.25*g;l.tk=x.tk*n*.4*g;l.ac=x.ac*n*.22;l.sh=x.sh*n*.25*sea;l.sb=x.sb*n*.15*sea;l.ms=x.ms*.045;
 for(const k in l)x[k]-=l[k];x.kia+=l.tr*.3;x.pop-=(l.tr*.3+cv(a,b)*(v>2?1.4:1))/1000;x.rd=C(x.rd-n*48,3,98);sync(c);return l}
function snapT(){G.ts.push({tn:G.tn,oil:oil(),g:gd(G.me),s:G.n[G.me].s,m:G.n[G.me].m,f:G.fund,u:{...Object.fromEntries(UK.map(k=>[k,G.n[G.me][k]]))}})}
const REACH={CUUS:.5,RUUA:.85,PLRU:.8,CNTW:.68,CNIN:.7,CNJP:.55,KPKR:1,ILIR:.7,IRSA:.8,CNKP:.8,ILSA:.6,ILTR:.55,CNKR:.55,INPK:.85,IRPK:.7,IRTR:.8,DERU:.55,RUTR:.6,JPKP:.45};
const reach=w=>REACH[key(w.a,w.b)]??(w.a==='US'?.62:w.a===G.me&&G.pol==='win'?.56:.4);
// 講和条約の期間中は、どちらからも攻撃できない
const pact=(a,b)=>a===G.me?G.n[b].pt>G.t:b===G.me?G.n[a].pt>G.t:false;
function war(a,b,cas=0){
 if(a===b||G.n[a].out||G.n[b].out||pact(a,b))return;let w=getWar(a,b);if(w&&!w.tr)return;
 if(w)w.tr=0;else G.wars.push(w={a,b,f:0,tr:0,mo:0});if(key(a,b)==='CUUS')w.bl='US';
 unally(a,b);G.rel[key(a,b)]=Math.min(rel(a,b),-88);ten(cas?3:7,cas?`${nm(a)}の参戦`:`${nm(a)}と${nm(b)}の開戦`);if(N[a].nu&&N[b].nu)ten(8,'核保有国どうしの直接戦闘');
 news(cas?`${nm(a)}が${nm(b)}に参戦。`:`${nm(a)}と${nm(b)}が交戦状態に入った。`,'war');
 const h=hotOf(a,b);if(h)G.hot[h]=Math.max(G.hot[h],85);
 if(!cas)for(const x of allies(b))if(!getWar(x,a)&&x!==a){
  if(x===G.me){if(!pact(a,G.me))ask('call',b,a)}
  else{const p=.42+rel(x,b)/250-(ally(x,a)?.6:0)-foes(x).length*.15-(N[a].nu&&!N[x].nu?.18:0)-(G.n[x].s<40?.15:0)-(x==='US'&&['GB','FR','DE','PL','TR'].includes(b)?.2:0);
   if(R()<p)war(x,a,1);else{addRel(x,b,-6);news(`${nm(x)}は${nm(b)}への派兵を見送り、物資の支援にとどめた。`)}}}
 if(!cas&&a===G.me)for(const x of allies(a))if(rel(x,b)<-10&&!ally(x,b)&&!getWar(x,b)&&R()<.3+rel(x,a)/250+(G.pol==='win'?.12:0))war(x,b,1);
 const n=active();if(!G.ww&&(n.size>=10||G.wars.some(w=>!w.tr&&N[w.a].nu&&N[w.b].nu&&N[w.a].m>50&&N[w.b].m>50))){G.ww=1;ten(6,'世界大戦への拡大');news('各国の参戦が連鎖し、報道は「第三次世界大戦」と呼び始めた。','big')}}
function truce(a,b,by){const w=getWar(a,b);if(!w||w.tr)return;w.tr=1;w.mo=0;w.bl=null;ten(-6,'停戦の成立');addRel(a,b,14);const h=hotOf(a,b);if(h)heat(h,-14);if((a===by||b===by||!by)===false&&by===G.me||a===G.me||b===G.me)G.peace++;news(`${nm(a)}と${nm(b)}が停戦に合意した。`,'good')}
function peace(w){G.wars=G.wars.filter(x=>x!==w);G.rel[key(w.a,w.b)]=Math.max(rel(w.a,w.b),-35);ten(-8,'講和条約の調印');const h=hotOf(w.a,w.b);if(h)heat(h,-22);if(w.a===G.me||w.b===G.me)G.peace++;news(`${nm(w.a)}と${nm(w.b)}が講和条約に調印。戦争が正式に終わった。`,'good')}
function fallen(c,by){const x=G.n[c];if(x.out)return;x.out=1;x.e*=.8;G.wars=G.wars.filter(w=>w.a!==c&&w.b!==c);ten(3,`${nm(c)}の降伏`);news(`${nm(c)}が${by?nm(by)+'に':''}降伏した。`,by===G.me?'win':'big');
 if(by){const y=G.n[by];for(const k of['tk','ac','ms','sh'])y[k]+=x[k]*.25;sync(by);add(by,'s',10);G.rel[key(c,by)]=-50;if(by===G.me){if(!G.beat.includes(c)){G.beat.push(c);G.conq=G.beat.length}G.thr+=9;G.q.push({k:'spoils',a:c})}else{x.own=by;x.rz=0;y.tr+=x.tr*.12;add(by,'e',2);sync(by);news(`${nm(c)}は${nm(by)}領になった。`,'big')}
  for(const o of IDS)if(G.n[o].own===c){G.n[o].own=by;if(by===G.me)G.n[o].rz=60;news(`${nm(c)}が治めていた${nm(o)}も${nm(by)}領に移った。`,'big')}}
 x.rd=4;sync(c);if(c===G.me)G.over=G.over||'lost'}
// 戦線が増えるほど、1つの戦線に回せる戦力は減る
const split=(c,plus=0)=>Math.max(1,foes(c).length+plus)**-.4;
function fight(){
 for(const w of [...G.wars]){if(!G.wars.includes(w))continue;w.mo++;const A=G.n[w.a],B=G.n[w.b];
  if(w.tr){const p=(.09+Math.max(0,G.tn-45)/200)*DIFF[G.diff].v;
   if(w.mo>=4&&G.tn<72){if((w.a===G.me||w.b===G.me)){if(!(w.ask>G.t)){w.ask=G.t+4;ask('treaty',w.a===G.me?w.b:w.a)}}else peace(w);continue}
   if(R()<p&&w.mo>0){if(w.a===G.me||w.b===G.me)ask('broken',w.a===G.me?w.b:w.a);else{w.tr=0;ten(5,`${nm(w.a)}と${nm(w.b)}の停戦崩壊`);news(`${nm(w.a)}と${nm(w.b)}の停戦が崩れ、戦闘が再開した。`,'war')}}continue}
  const ka=foes(w.a).length**-.75,kb=foes(w.b).length**-.75,r=reach(w),fa=A.m*split(w.a)*r*(.75+R()*.5)*(A.s<30?.8:1),fb=B.m*split(w.b)*1.05*(.75+R()*.5)*(B.s<30?.8:1);
  let df=(fa-fb)/6;const mA=w.dg&&w.a===G.me,mB=w.dg&&w.b===G.me;if(mA&&df<0||mB&&df>0)df*=.4;w.f=C(w.f+df,-100,100);
  w.la=hurt(w.a,ka*(1+fb/26)*(1-A.df*.1)*(mA?.6:1),w.a,w.b);w.lb=hurt(w.b,kb*(1+fa/26)*(1-B.df*.1)*(mB?.6:1),w.a,w.b);w.ka=(w.ka||0)+w.la.tr;w.kb=(w.kb||0)+w.lb.tr;
  add(w.a,'e',-ka);add(w.b,'e',-1.4*kb);for(const[c,f,k]of[[w.a,w.f,ka],[w.b,-w.f,kb]])add(c,'s',(f<-20?-2.2:f>15?.8:c===G.me&&G.pol==='win'?-.2:-.9)*k);
  ten(1+(N[w.a].nu&&N[w.b].nu?2.5:0),`${nm(w.a)}と${nm(w.b)}の戦闘継続`);
  w.dg=0;if(w.bl){const z=w.bl===w.a?w.b:w.a;add(z,'e',-1.1);add(z,'s',-.4);G.n[z].ms*=.965}occ(w);
  if(Math.abs(w.f)>70&&Math.abs(w.f)<99.5&&N[w.f>0?w.b:w.a].nu){ten(7,'核戦力の警戒態勢');const z=w.f>0?w.b:w.a,o=w.f>0?w.a:w.b;news(`追い込まれた${nm(z)}が核戦力の警戒態勢を引き上げた。`,'big');if(z!==G.me&&G.n[z].nk>=1&&R()<.14*DIFF[G.diff].v){exchange(z,o,.1,G.n[o].nk>=1&&R()<.6);ten(18,`${nm(z)}の核使用`);w.f*=.6}}
  if(w.f>=99.5||w.f>25&&(B.m<N[w.b].m*.36||B.s<8))fallen(w.b,w.a);else if(w.b===G.me&&w.f<-25&&(A.m<N[w.a].m*.36||A.s<8))fallen(w.a,w.b);else if(w.f<=-99.5){if(w.a===G.me&&r<.75){w.f=-95;ask('retreat',w.b)}else if(r<.75&&w.b!==G.me){news(`${nm(w.a)}の遠征軍が撤退に追い込まれた。`,'war');add(w.a,'s',-10);add(w.b,'s',8);if(w.b===G.me)G.ch.push({t:cur_(),k:'win',s:`${nm(w.a)}の侵攻を退けた。`});w.f=-40;w.tr=1;w.mo=0;ten(-4,'遠征軍の撤退')}else fallen(w.a,w.b)}}}

/* ---- 自国の行動 ---- */
const me=()=>G.n[G.me];
// 種類: d=内政 t=対国家 h=紛争地
const ACT={
food:{k:'d',post:1,n:'食料を確保',c:8,x:'食料備蓄 +1.4か月',f(){me().fd=C(me().fd+1.4,0,12);return`食料備蓄が${me().fd.toFixed(1)}か月分になった。`}},
relief:{k:'d',post:1,n:'救助と除染',c:9,x:'汚染度 −14、支持率 +4pt',f(){me().rad=C(me().rad-14);add(G.me,'s',4);return`汚染度が${me().rad.toFixed(0)}に下がった。`}},
rebuild:{k:'d',post:1,n:'都市と送電網を再建',c:16,x:'核で失ったGDPを4%分回復',no:()=>me().gx>=.999?'再建は完了':'',f(){me().gx=Math.min(1,me().gx+.04);return`再建が進み、産業は開戦前の${(me().gx*100).toFixed(0)}%まで戻った。`}},
disarm:{k:'d',post:1,n:'核軍縮会議を開く',c:5,x:'成功すると全世界の核弾頭 −15%、緊張 −8',p:()=>C(.4+avgRel()/160,.15,.75),f(t,ok){if(ok){IDS.forEach(c=>G.n[c].nk*=.85);ten(-8)}return ok?'各国が弾頭の廃棄に合意した。':'会議は決裂した。'}},
pacify:{k:'d',occ:1,n:'占領地の統治を整える',c:7,x:'併合した国の反乱度 −18。歳入が増える',no:()=>G.emp?'「統治」の画面で地域ごとに行う':held(G.me).some(o=>G.n[o].rz>0)?'':'反乱の恐れはない',f(){held(G.me).forEach(o=>G.n[o].rz=Math.max(0,G.n[o].rz-18));return'行政官と食料を送り、占領地の暮らしが落ち着き始めた。'}},
train:{k:'d',n:'訓練と整備',c:8,x:'即応度 +6pt（戦力指数が上がる）',no:()=>me().rd>=97?'上限':'',f(){me().rd=C(me().rd+6,0,98);sync(G.me);return`即応度が${Math.round(me().rd)}%になった。`}},
mob:{k:'d',n:'予備役を動員',c:10,x:'予備役の15%を現役へ。GDP −0.8%、支持率 −4pt、緊張 +2',no:()=>me().rs<5?'予備役がいない':'',f(){const n=Math.min(me().rs*.15,me().tr*.4);me().rs-=n;me().tr+=n;sync(G.me);add(G.me,'e',-2);add(G.me,'s',-4);ten(2);return`${Math.round(n*1000).toLocaleString()}人を動員した。`}},
eco:{k:'d',n:'経済に投資',c:15,x:'経済 +4。続けるほど効果が薄れる',f(){add(G.me,'e',4*.93**(G.cnt.eco||0));return'産業とエネルギーへの投資が動き出した。'}},
uni:{k:'d',n:'生活支援',c:9,x:'安定 +5',f(){add(G.me,'s',5);return'生活支援と対話で、政権への信頼が戻った。'}},
def:{k:'d',n:'防空網を整備',c:16,x:'迎撃率 +7pt、戦争の損害 −10%（最大4段階）',no:()=>me().df>=4?'最大まで整備済み':'',f(){me().df++;add(G.me,'m',1);return`ミサイル迎撃率が${icp(G.me)}%に上がった。`}},
hot:{k:'d',n:'首脳間の緊急回線',c:4,x:'世界緊張度 −4',f(){ten(-4);return'核保有国の間で誤解を防ぐ連絡網を保った。'}},
talk:{k:'t',n:'首脳会談',c:2,x:'関係を改善',no:t=>atWar(G.me,t)?'交戦中':'',p:t=>C(.72+rel(G.me,t)/300,.3,.95),f(t,ok){addRel(G.me,t,ok?14:3);const h=hotOf(G.me,t);if(ok){ten(-1);if(h)heat(h,-6)}return ok?`${nm(t)}との会談は成功。関係が近づいた。`:`${nm(t)}との会談は平行線に終わった。`}},
aid:{k:'t',n:'支援を送る',c:14,x:'相手の軍事・経済 +4、関係 +12',no:t=>atWar(G.me,t)?'交戦中':'',f(t){add(t,'m',4);add(t,'e',4);addRel(G.me,t,12);foes(t).forEach(e=>{if(e!==G.me)addRel(G.me,e,-8)});return`${nm(t)}に物資と資金を送った。`}},
pact:{k:'t',n:'同盟を結ぶ',c:4,x:'関係45以上が必要。戦時に互いを守る',no:t=>ally(G.me,t)?'締結済み':atWar(G.me,t)?'交戦中':rel(G.me,t)<45?'関係が45に届かない':'',p:t=>C(rel(G.me,t)/125+.1,.2,.9),f(t,ok){if(!ok){addRel(G.me,t,-3);return`${nm(t)}は同盟に慎重な姿勢を崩さなかった。`}G.al.push(key(G.me,t));addRel(G.me,t,10);ten(2);return`${nm(t)}と同盟を結んだ。`}},
unpact:{k:'t',n:'同盟を破棄',c:1,x:'相手との関係 −35、ほかの同盟国との関係 −5。緊張 +2。互いに守る義務がなくなる',no:t=>ally(G.me,t)?'':'同盟国ではない',f(t){const o=allies(G.me).filter(c=>c!==t);unally(G.me,t);addRel(G.me,t,-35);o.forEach(c=>addRel(G.me,c,-5));G.thr+=2;ten(2);G.ch.push({t:cur_(),k:'me',s:`${nm(t)}との同盟を破棄した。`});return`${nm(t)}に同盟の破棄を通告した。`}},
leave:{k:'t',n:'多国間同盟から脱退',c:3,x:'',no:t=>league(t)?'':'対象の同盟がない',f(t){const[n,L]=league(t);L.forEach(c=>{unally(G.me,c);addRel(G.me,c,-22)});G.thr+=4;ten(4);add(G.me,'s',-3);G.ch.push({t:cur_(),k:'me',s:`${n}から脱退した。`});return`${n}からの脱退を通告し、${L.map(nm).join('、')}との同盟が終わった。`}},
sanc:{k:'t',n:'経済制裁',c:2,x:'相手の経済 −5、関係悪化。自国の経済も −1',no:t=>ally(G.me,t)?'同盟国':'',f(t){add(t,'e',-5);add(t,'s',-1);add(G.me,'e',-1);addRel(G.me,t,-14);ten(1);return`${nm(t)}に制裁を発動した。`}},
spy:{k:'t',n:'諜報工作',c:6,x:'相手の安定 −7。発覚すると関係が大きく悪化',no:t=>ally(G.me,t)?'同盟国':'',p:t=>C(.75-G.n[t].s/250,.35,.8),f(t,ok){if(ok){add(t,'s',-7);return`${nm(t)}の政権内部に揺さぶりをかけた。`}addRel(G.me,t,-20);G.thr+=3;ten(3);return`工作が発覚。${nm(t)}が強く抗議した。`}},
stop:{k:'t',n:'停戦を提案',c:2,x:'交戦中の相手と停戦',no:t=>atWar(G.me,t)?'':'交戦していない',p:t=>{const w=getWar(G.me,t),f=w.a===G.me?w.f:-w.f;return C(.1+f/200+(55-G.n[t].s)/170+G.tn/700,.06,.8)},f(t,ok){if(ok){truce(G.me,t,G.me);return`${nm(t)}が停戦に応じた。`}return`${nm(t)}は停戦を拒んだ。`}},
med:{k:'t',n:'停戦を仲介',c:5,x:'相手国が抱える戦争を止める',no:t=>foes(t).some(e=>e!==G.me)?(foes(G.me).includes(t)?'自国が交戦中':''):'他国と交戦していない',p:t=>{const e=foes(t).find(e=>e!==G.me);return e?C(.09+(rel(G.me,t)+rel(G.me,e))/420+(N[G.me].g==='N'?.1:0)+(55-Math.min(G.n[t].s,G.n[e].s))/260,.05,.6):0},f(t,ok){const e=foes(t).find(e=>e!==G.me);if(ok){truce(t,e,G.me);G.peace++;addRel(G.me,t,8);addRel(G.me,e,8);add(G.me,'s',3);return`仲介が実り、${nm(t)}と${nm(e)}が停戦した。`}addRel(G.me,t,3);return`${nm(t)}と${nm(e)}の溝は埋まらなかった。`}},
nuke:{k:'t',n:'核の威嚇',c:1,x:'譲歩を迫る。緊張 +14、全世界の反発',no:t=>!N[G.me].nu?'核を持たない':ally(G.me,t)?'同盟国':rel(G.me,t)>-30?'敵対国にのみ可能':'',p:t=>N[t].nu?.3:.6,f(t,ok){ten(14);IDS.forEach(c=>c!==G.me&&addRel(G.me,c,-9));if(ok){if(atWar(G.me,t))truce(G.me,t,G.me);const h=hotOf(G.me,t);if(h)heat(h,-25);return`${nm(t)}が引き下がった。だが世界は凍りついている。`}return`${nm(t)}は屈しなかった。緊張だけが残った。`}},
n1:{k:'t',n:'限定核攻撃',c:8,x:'戦況 +30、緊張 +22。相手か同盟国が核を持つと報復される。全世界の反発',no:t=>G.n[G.me].nk<1?'核を持たない':atWar(G.me,t)?'':'交戦中の相手にのみ可能',f(t){return launch(t,.1)}},
n2:{k:'t',n:'全面核攻撃',c:12,ap:2,x:'核弾頭の約4割を使う。同盟国も巻き込み、緊張は87以上になる。世界の気温と収穫が下がる',no:t=>G.n[G.me].nk<1?'核を持たない':atWar(G.me,t)?'':'交戦中の相手にのみ可能',f(t){return launch(t,.9)}},
resume:{k:'t',n:'停戦を破棄して戦闘再開',c:3,x:'戦況を引き継いで戦争を続ける。緊張 +7、支持率 −2pt',no:t=>getWar(G.me,t)?.tr?'':'停戦中ではない',f(t){war(G.me,t,1);ten(4);add(G.me,'s',-2);G.ch.push({t:cur_(),k:'me',s:`${nm(t)}との停戦を破棄した。`});return`${nm(t)}との戦闘を再開した。`}},
declare:{k:'t',n:'宣戦布告',c:15,ap:2,x:'戦争を始める。相手の同盟国も参戦しうる',no:t=>atWar(G.me,t)?'交戦中':getWar(G.me,t)?'停戦中。「戦闘再開」を使う':ally(G.me,t)?'同盟国':G.n[t].pt>G.t?`講和条約の期間中（${month(G.n[t].pt)}まで）`:rel(G.me,t)>0?'関係が良好':'',f(t){war(G.me,t);G.thr+=9;add(G.me,'s',G.pol==='win'?2:-3);IDS.forEach(c=>{if(c===G.me||c===t)return;if(rel(c,t)>30)addRel(G.me,c,-10);else if(rel(c,t)<-30)addRel(G.me,c,8)});return`${nm(t)}に宣戦を布告した。`}},
calm:{k:'h',n:'対話の場を設ける',c:6,x:'危機度 −10、緊張 −1。同じ場所で繰り返すと成功率が下がる',p:h=>C(.66-.05*(G.cnt['c'+h]||0)+(rel(G.me,HOT[h].a)+rel(G.me,HOT[h].b))/450,.3,.88),f(h,ok){heat(h,ok?-10:-2);G.cnt['c'+h]=(G.cnt['c'+h]||0)+1;if(ok)ten(-1);return ok?`${HOT[h].n}の緊張が和らいだ。`:`${HOT[h].n}での協議は不調に終わった。`}},
guard:{k:'h',n:'部隊で抑止する',c:12,x:'危機度 −10、緊張 +1。戦力指数40以上が必要',no:h=>me().m<40?'戦力指数が40に届かない':HOT[h].a===G.me?'自国が圧力をかける側':'',f(h){heat(h,-10);ten(1);addRel(G.me,HOT[h].a,-7);addRel(G.me,HOT[h].b,6);add(G.me,'m',-1);return`${HOT[h].n}に部隊を展開し、相手の動きを抑えた。`}},
push:{k:'h',n:'圧力をかける',c:6,x:'危機度 +12、相手の安定 −4',no:h=>HOT[h].a===G.me||HOT[h].b===G.me?'':'当事国ではない',f(h){const t=HOT[h].a===G.me?HOT[h].b:HOT[h].a;heat(h,12);add(t,'s',-4);addRel(G.me,t,-5);ten(2);return`${HOT[h].n}で圧力を強めた。`}}};
function launch(t,sc){const ret=G.n[t].nk>=1&&(sc>.3||R()<.75)||sc>.3&&allies(t).some(c=>G.n[c].nk>=1);exchange(G.me,t,sc,ret);const w=getWar(G.me,t);if(w)w.f=C(w.f+(w.a===G.me?1:-1)*(sc>.3?45:30),-99,99);IDS.forEach(c=>c!==G.me&&addRel(G.me,c,sc>.3?-45:-28));G.thr+=sc>.3?26:12;if(sc>.3){const o=G.tn;G.tn=C(Math.max(G.tn,78)+9,0,98);G.last=0;G.tl.push({t:G.t,v:G.tn-o,w:'自国の全面核攻撃'})}else ten(22);return`${nm(t)}に核攻撃を行った。${ret?'相手の報復を受けた。':'報復はなかった。'}`}
// 相手と共に加わっている多国間同盟 [名前, 自国以外の加盟国]
const LEAGUE=[['NATO',['US','GB','FR','DE','PL','TR']],['サウジ・トルコ・パキスタン防衛協定',['SA','TR','PK']]];
function league(t){for(const[n,m]of LEAGUE)if(m.includes(G.me)&&m.includes(t)&&ally(G.me,t)){const L=m.filter(c=>ally(G.me,c));if(L.length>1)return[n,L]}return null}
const cost=id=>ACT[id].c/100*rev();
const blocked=(id,t)=>{const a=ACT[id];if(G.over||G.q.length)return'判断待ちの案件がある';if(t&&a.k==='t'&&G.n[t].out)return'降伏した国';if(G.used[id+(t||'')])return'今月は実行済み';const n=a.no?.(t);if(n)return n;if(G.ap<(a.ap||1))return'行動力が足りない';if(G.fund<cost(id))return'国庫が足りない';return''};
function act(id,t){if(blocked(id,t))return null;const a=ACT[id];G.fund-=cost(id);G.ap-=a.ap||1;G.used[id+(t||'')]=1;const ok=a.p?R()<a.p(t):true,k=G.news.length;WHY=`自国の行動「${a.n}」`;const s=a.f(t,ok);WHY='各地の危機の蓄積';G.cnt[id]=(G.cnt[id]||0)+1;if(['pact','med','nuke','declare','mob','spy','stop'].includes(id))G.ch.push({t:G.t,k:'me',s});check();return{ok,s,more:G.news.slice(k).map(x=>x.t).filter(x=>x!==s)}}

/* ---- 判断を迫る案件 ---- */
const E=(v,o)=>{for(const k in o)if(k==='tn')ten(o[k]);else if(k==='rz')held(G.me).forEach(c=>G.n[c].rz=C((G.n[c].rz||0)+o.rz));else if(k==='r')for(const c in o.r)addRel(G.me,c,o.r[c]);else if(k==='h')for(const h in o.h)heat(h,o.h[h]);else if(k==='rd'){me().rd=C(me().rd+o.rd,3,98);sync(G.me)}else if(k==='fd')me().fd=C(me().fd+o.fd,0,12);else if(k==='$')G.fund=Math.max(Math.min(0,G.fund),G.fund+o[k]*.025*rev());else add(G.me,k,o[k]);return LB(v)};
const EV={
call:{t:a=>`${nm(a)}からの参戦要請`,x:(a,b)=>`同盟国の${nm(a)}が${nm(b)}と戦っている。条約に基づき、参戦を求めてきた。`,c:[
 ['参戦する',(a,b)=>`${nm(b)}と交戦状態になる`,(a,b)=>{war(G.me,b,1);addRel(G.me,a,18);return'同盟の約束を果たし、部隊を送り出した。'}],
 ['物資だけ送る',()=>'資金 −4、関係を維持',a=>{add(a,'m',4);return E('後方支援にとどめた。',{$:-4})}],
 ['断る',()=>'同盟を失うおそれ',a=>{addRel(G.me,a,-30);allies(G.me).forEach(x=>addRel(G.me,x,-6));if(R()<.6)unally(G.me,a);return ally(G.me,a)?'同盟は残ったが、信頼は大きく傷ついた。':'同盟は破棄された。'}]]},
broken:{t:a=>`${nm(a)}との停戦に違反の報告`,x:a=>`前線で砲撃が起きた。どちらが先に撃ったのか、確かなことはわからない。`,c:[
 ['自制を命じる',()=>'安定 −4、停戦を守る',()=>E('報復を抑え、停戦は辛うじて保たれた。',{s:-4,tn:-2})],
 ['限定的に反撃',()=>'50%で戦争が再開',a=>{add(a,'m',-3);if(R()<.5){war(G.me,a);return'反撃が戦闘の再開を招いた。'}return E('反撃は短く終わり、相手も矛を収めた。',{s:3,tn:3})}],
 ['停戦を破棄',()=>'全面的に戦闘を再開',a=>{war(G.me,a);return'停戦を破棄し、戦闘を再開した。'}]]},
offer:{t:a=>`${nm(a)}が停戦を打診`,x:a=>`${nm(a)}の特使が第三国で接触してきた。現在の戦線で戦闘を止めたいという。`,c:[
 ['受け入れる',()=>'停戦が成立',a=>{truce(G.me,a,G.me);return'両軍の砲声が止んだ。'}],
 ['有利な条件を求める',()=>'45%で成立し経済 +5',a=>{if(R()<.45){truce(G.me,a,G.me);return E('相手が折れ、有利な条件で停戦した。',{e:5,s:4})}return'交渉は決裂した。'}],
 ['拒否する',()=>'戦闘を続ける',()=>E('拒否の知らせが前線に伝わった。',{tn:1})]]},
attack:{t:(a,b)=>`${nm(b)}との危機が限界に`,x:(a,b)=>`${HOT[hotOf(G.me,b)]?.n||'前線'}で${nm(b)}の部隊と衝突し、死傷者が出た。軍は開戦の許可を求めている。`,c:[
 ['引き下がる',()=>'安定 −8、危機度 −35',(a,b)=>{heat(hotOf(G.me,b),-35);return E('兵を引いた。国内では弱腰との批判が上がる。',{s:-8,tn:-3})}],
 ['開戦する',(a,b)=>`${nm(b)}と交戦`,(a,b)=>{war(G.me,b);return'開戦を命じた。'}]]},
ally:{t:a=>`${nm(a)}が同盟を提案`,x:a=>`不安定な情勢を受け、${nm(a)}が相互防衛の条約を持ちかけてきた。`,c:[
 ['締結する',()=>'同盟成立、緊張 +2',a=>{G.al.push(key(G.me,a));addRel(G.me,a,12);ten(2);return`${nm(a)}との条約に署名した。`}],
 ['見送る',()=>'関係 −6',a=>{addRel(G.me,a,-6);return'今は時期ではないと伝えた。'}]]},
brink:{t:()=>'最後の48時間',x:()=>{const[a,b]=pair();return`${nm(a)}と${nm(b)}の核戦力が発射準備に入った。原因は${drv(1,1)[0]?.w||'重なった危機'}などの積み重ねだ。各国の指導者は地下の指揮所へ移り、都市では道路が避難の車で埋まっている。まだ一発も撃たれていない。`},c:[
 ['全当事国に同時停戦を呼びかける',()=>`成功率 ${pc(b1())}%。成功すると緊張度が82まで下がる`,()=>R()<b1()?save_(82,'深夜の電話会議で、各国が同時に一歩引くことに同意した。発射準備は解除された。',1):fail_('呼びかけに応じない国があった。残された時間は少ない。')],
 ['自国の部隊を先に下げる',()=>`成功率 ${pc(b2())}%。戦力指数 −6、支持率 −8pt`,()=>{add(G.me,'m',-6);add(G.me,'s',-8);return R()<b2()?save_(86,'自国の撤収を衛星で確かめた各国が、続いて警戒を解いた。'):fail_('撤収は罠だと疑われた。どの国も警戒を解かない。')}],
 ['一歩も引かない',()=>'成功率 25%。成功すると支持率 +6pt',()=>R()<.25?(add(G.me,'s',6),save_(90,'相手が先に折れた。だが、次も同じように収まる保証はない。')):fail_('互いに引けなくなった。指揮所の時計だけが進んでいる。')]]},
brink2:{t:()=>'残り6時間',x:()=>'早期警戒網が複数の発射準備を捉えた。核攻撃が始まれば都市と農地は大きく傷つく。それでも国は残り、あなたの仕事は続く。',c:[
 ['直通回線で相手の首脳と話す',()=>'成功率 40%。成功すると緊張度が88まで下がる',()=>R()<.4?save_(88,'20分の沈黙のあと、相手が答えた。「こちらも撃ちたくない」。発射命令は取り消された。'):doom_('回線はつながらなかった。')],
 ['大幅な譲歩を公表する',()=>'成功率 55%。GDP −4.0%、支持率 −14pt',()=>{add(G.me,'e',-10);add(G.me,'s',-14);return R()<.55?save_(84,'譲歩が相手に引き返す理由を与えた。国内の批判は激しいが、都市は残った。'):doom_('譲歩の知らせは、間に合わなかった。')}],
 ['国民の避難を優先する',()=>'危機は止まらないが、自国の犠牲を減らす',()=>{G.shel=1;return doom_('全国に避難命令を出した。地下鉄と地下施設に人々が列をつくる。')}]]},
blast:{t:()=>G.nk.n>1?`${G.nk.n}度目の核攻撃`:'核攻撃が行われた',x:()=>{const l=G.nk.l.at(-1);return`${nm(l.a)}と${nm(l.b)}の間で核弾頭 約${l.w.toLocaleString()}発が使われた。死者は約${oku(l.d)}、そのうち${nm(G.me)}では${l.mine>0?'約'+oku(l.mine):'直接の被害なし'}。気温は${cool().toFixed(1)}度下がり、収穫は平年の${crop().toFixed(0)}%になる見込みだ。${G.nk.n===1&&G.pol!=='win'?'国家目標は「生存目標」に切り替わる。':''}政府は機能を保っている。何を優先するか。`},c:[
 ['人命の救助に全力を挙げる',()=>'資金 −4、支持率 +9pt、汚染度 −12',()=>{add(G.me,'s',9);me().rad=C(me().rad-12);return E('軍も民間も総出で、がれきの中から人を助け出している。',{$:-4})}],
 ['食料と燃料を押さえる',()=>'食料備蓄 +1.5か月、支持率 −3pt',()=>{me().fd=C(me().fd+1.5,0,12);return E('備蓄を国の管理下に置き、配給を始めた。',{s:-3})}],
 ['軍の再編を急ぐ',()=>'即応度 +12pt、支持率 −6pt',()=>{me().rd=C(me().rd+12,0,98);sync(G.me);return E('残った部隊を集め、国境の守りを立て直した。',{s:-6})}]]},
spoils:{t:a=>`${nm(a)}が降伏`,x:a=>`${nm(a)}の首都で降伏文書への調印が終わった。兵器の一部はすでに接収した。戦後の扱いを決めてほしい。`,c:[
 ['併合する',a=>`毎月 約${fm(gdp(a)*.004)}から始まり、統治が落ち着けば約${fm(gdp(a)*.01)}の歳入。反乱の危険あり。各国の警戒が高まる`,a=>{const x=G.n[a];x.own=G.me;x.rz=60;G.thr+=8;ten(4);IDS.forEach(c=>c!==G.me&&addRel(G.me,c,-6));me().tr+=x.tr*.12;me().rs+=x.tr*.2;sync(G.me);return`${nm(a)}を併合した。現地の部隊の一部も編入した。`}],
 ['友好政権を立てる',()=>'領土は返し、同盟国として復帰。戦力の約半分を残し、共に戦う。警戒 −4',a=>{const x=G.n[a];x.out=0;x.rd=D[a][10]*.6;x.s=50;sync(a);G.thr=Math.max(0,G.thr-4);G.rel[key(a,G.me)]=75;if(!ally(a,G.me))G.al.push(key(a,G.me));return`${nm(a)}の新政権が同盟条約に署名した。`}],
 [a=>G.n[a].paid?'武装を解かせる':'賠償金を取る',a=>G.n[a].paid?'賠償金はすでに受け取っているため、もう取れない。兵器の4割を接収し、支持率 +5pt。24か月は互いに攻撃できない':`国庫 +${fm(gdp(a)*.07)}（1つの国から一度きり）、支持率 +5pt。領土は返し、12か月は互いに攻撃できない`,a=>{const x=G.n[a],p=x.paid;add(G.me,'s',5);x.out=0;delete x.own;x.rd=D[a][10]*.4;x.s=Math.max(x.s,40);x.pt=G.t+(p?24:12);G.rel[key(a,G.me)]=-45;if(p){for(const k of['tk','ac','ms','sh','sb']){me()[k]+=x[k]*.1;x[k]*=.6}sync(G.me);sync(a);return`${nm(a)}の兵器を接収し、軍備を制限する条約を結んだ。`}G.fund+=gdp(a)*.07;x.paid=1;sync(a);return`賠償金が国庫に入り、${nm(a)}は弱体化した独立国として残った。`}]]},
beg:{t:a=>`${nm(a)}が支援を要請`,x:a=>`国力の落ちた${nm(a)}が、緊急の資金と装備を求めている。`,c:[
 ['応じる',()=>'資金 −5、関係 +18',a=>{add(a,'m',4);add(a,'e',4);addRel(G.me,a,18);return E('支援物資が届き、感謝の声が寄せられた。',{$:-5})}],
 ['断る',()=>'関係 −8',a=>{addRel(G.me,a,-8);return'余裕がないと断った。'}]]}};
// 月ごとの出来事
const DECK={
cable:['海底ケーブルが切断','主要な通信ケーブルが同時に切れた。事故か破壊工作か、証拠はまだない。',['共同調査を呼びかける','資金 −2、緊張 −3',{$:-2,tn:-3}],['敵対国を名指しで非難','安定 +4、緊張 +5',{s:4,tn:5}],['静かに復旧する','経済 −3',{e:-3}]],
oil:['原油価格が急騰','産油地帯の混乱で燃料価格が跳ね上がった。物流と家計が悲鳴を上げている。',['備蓄を放出','資金 −4、経済を守る',{$:-4}],['省エネを要請','経済 −3、安定 −2',{e:-3,s:-2}],['補助金を出す','資金 −6、安定 +4',{$:-6,s:4}]],
drone:['国籍不明の無人機','首都近くの空港上空に無人機の群れが現れ、全便が止まった。',['撃墜する','緊張 +3、安定 +3',{tn:3,s:3}],['追跡して出所を探る','資金 −3',{$:-3}],['空港を閉鎖して待つ','経済 −3',{e:-3}]],
hack:['電力網にサイバー攻撃','大都市で停電が広がっている。発信元は複数の国を経由していた。',['防御に専念','資金 −4',{$:-4}],['報復のサイバー攻撃','緊張 +6、安定 +5',{tn:6,s:5}],['国際機関に訴える','経済 −3、緊張 −2',{e:-3,tn:-2}]],
radar:['早期警戒システムの誤報','ミサイル飛来の警報が鳴った。判断に使える時間は6分しかない。',['誤報と見て待つ','75%で何も起きない',null,()=>R()<.75?E('誤報だった。担当者の冷静さが世界を救った。',{s:5,tn:-3}):E('一発だけ本物だった。海上に落ち、国民は動揺している。',{s:-10,tn:6})],['迎撃態勢に入る','資金 −3、緊張 +4',{$:-3,tn:4}],['報復の準備を命じる','緊張 +12',{tn:12}]],
demo:['反戦デモが拡大','数十万人が街頭に出た。軍事費より暮らしを、と訴えている。',['対話に応じる','資金 −3、安定 +7',{$:-3,s:7}],['静観する','安定 −4',{s:-4}],['取り締まる','安定 −8、軍事 +2',{s:-8,m:2}]],
chip:['半導体の供給が停止','輸送の混乱で部品が届かない。工場が次々に止まっている。',['国内生産に投資','資金 −6、経済 +4',{$:-6,e:4}],['代わりの調達先を探す','経済 −2、資金 −2',{e:-2,$:-2}],['軍需を優先','軍事 +3、経済 −6',{m:3,e:-6}]],
summit:['緊急の国際会議','小国の呼びかけで緊急会議が開かれた。大国の出席が成否を分ける。',['首脳が出席','資金 −3、緊張 −7',{$:-3,tn:-7}],['代表を送る','緊張 −3',{tn:-3}],['欠席する','安定 +2、緊張 +3',{s:2,tn:3}]],
refugee:['避難民が国境に到着','戦火を逃れた数万人が保護を求めている。',['受け入れる','資金 −4、安定 +3',{$:-4,s:3}],['国際機関に委ねる','資金 −1、安定 −2',{$:-1,s:-2}],['国境を閉じる','安定 −3、経済 +1',{s:-3,e:1}]],
arms:['兵器の大口商談','複数の国が自国製の兵器を求めている。前線で使われるのは確実だ。',['売却する','資金 +9、緊張 +5',{$:9,tn:5}],['防御用に限る','資金 +4、緊張 +1',{$:4,tn:1}],['断る','安定 +3、緊張 −2',{s:3,tn:-2}]],
leak:['機密文書が流出','軍の作戦計画がインターネットに出回った。各国が内容を分析している。',['事実を認める','安定 −5、緊張 −2',{s:-5,tn:-2}],['偽物だと主張','安定 −2、緊張 +4',{s:-2,tn:4}],['作戦を作り直す','軍事 −4、資金 −3',{m:-4,$:-3}]],
sub:['領海内に潜水艦','所属不明の潜水艦を探知した。浮上の呼びかけに応答はない。',['追尾を続ける','資金 −2',{$:-2}],['警告の爆雷を投下','安定 +5、緊張 +6',{s:5,tn:6}],['非公式に連絡を取る','安定 −3、緊張 −3',{s:-3,tn:-3}]],
harvest:['世界的な食料不足','黒海と中東の物流が滞り、小麦の価格が倍になった。',['共同備蓄を提案','資金 −4、緊張 −4',{$:-4,tn:-4}],['自国の分を買い占める','資金 −5、安定 +5、緊張 +2',{$:-5,s:5,tn:2}],['配給制にする','安定 −6',{s:-6}]],
ai:['無人兵器が判断を誤る','自律型の兵器が民間船を攻撃した。どの国の軍も同じ技術を使っている。',['使用制限の条約を提唱','軍事 −3、緊張 −6',{m:-3,tn:-6}],['自国の兵器を点検','資金 −3',{$:-3}],['開発を急ぐ','軍事 +5、緊張 +4',{m:5,tn:4}]]};
const pc=v=>Math.round(v*100),avgRel=()=>IDS.filter(c=>c!==G.me).reduce((a,c)=>a+rel(G.me,c),0)/(IDS.length-1),b1=()=>C(.36+avgRel()/140+G.peace*.05,.15,.75),b2=()=>C(.42+avgRel()/200,.2,.7);
const save_=(v,s,w)=>{G.tn=v;G.tl.push({t:G.t,v:v-99,w:'核危機の回避'});if(w){const x=pick(G.wars.filter(w=>!w.tr&&w.a!==G.me&&w.b!==G.me));if(x)truce(x.a,x.b,G.me);for(const e of foes(G.me))ask('offer',e)}G.tn=Math.min(G.tn,v);for(const h in G.hot)G.hot[h]=Math.max(0,G.hot[h]-8);G.ch.push({t:G.t,k:'good',s:'核戦争の寸前で各国が踏みとどまった。'});return s},fail_=s=>{G.q.unshift({k:'brink2'});return s},doom_=s=>{blast();return s};
// 核危機の中心となる2か国
function pair(){const w=G.wars.filter(w=>!w.tr&&N[w.a].nu&&N[w.b].nu).sort((p,q)=>G.n[q.a].m+G.n[q.b].m-G.n[p.a].m-G.n[p.b].m)[0];if(w)return[w.a,w.b];const nk=IDS.filter(c=>N[c].nu&&!G.n[c].out);let b=['US','RU'],v=1e9;for(const x of nk)for(const y of nk)if(x<y){const s=rel(x,y)-(G.n[x].m+G.n[y].m)*.45-(foes(x).length+foes(y).length)*8;if(s<v)v=s,b=[x,y]}return b}
// 緊張を動かした要因の上位 d=1上昇 -1低下
function drv(d,n=5){const m={};for(const x of G.tl)m[x.w]=(m[x.w]||0)+x.v;return Object.entries(m).map(([w,v])=>({w,v})).filter(x=>x.v*d>.4).sort((a,b)=>(b.v-a.v)*d).slice(0,n)}
function evOf(q){const e=EV[q.k];if(e)return{t:e.t(q.a,q.b),x:e.x(q.a,q.b),c:e.c.map(c=>[typeof c[0]==='function'?c[0](q.a):c[0],LB(c[1](q.a,q.b))])};const d=DECK[q.k];return{t:d[0],x:d[1],c:d.slice(2).map(c=>[c[0],LB(typeof c[1]==='function'?c[1]():c[1])])}}
function choose(i){const q=G.q.shift(),v0=evOf(q);let s;WHY=`自国の判断「${v0.t}」`;if(EV[q.k]){const v={call:()=>!G.n[q.b].out&&!G.n[q.a].out&&!getWar(G.me,q.b)&&!pact(G.me,q.b),treaty:()=>!!getWar(G.me,q.a)&&!atWar(G.me,q.a),retreat:()=>atWar(G.me,q.a),ulti:()=>!G.n[q.a].out&&!getWar(G.me,q.a)&&!pact(G.me,q.a),attack:()=>!G.n[q.b].out&&!getWar(G.me,q.b)&&!pact(G.me,q.b),beg:()=>!G.n[q.a].out,ally:()=>!G.n[q.a].out&&!ally(G.me,q.a)&&!atWar(G.me,q.a),offer:()=>atWar(G.me,q.a),broken:()=>!!getWar(G.me,q.a)&&!atWar(G.me,q.a)}[q.k];s=v&&!v()?'情勢が変わり、この件は立ち消えになった。':EV[q.k].c[i][2](q.a,q.b)}else{const c=DECK[q.k][2+i];s=c[3]?c[3]():E(`「${c[0]}」を選んだ。${v0.c[i][1]}`,c[2])}WHY='各地の危機の蓄積';G.ch.push({t:cur_(),k:'me',s:`${v0.t}：「${v0.c[i][0]}」を選択。`});check();uniCheck();if(G.t>=G.lim&&!G.q.length&&!G.over)G.over='end';return s}

/* ---- 月の進行 ---- */
function ai(c){
 const x=G.n[c],f=foes(c),v=DIFF[G.diff].v;x.rd+=x.rd<D[c][10]?C((D[c][10]-x.rd)*.25,0,3.2):0;x.ms*=x.ms<D[c][9]?1.03:1;if(force(x)<F0[c]*(1.06+.12*Math.min(4,held(c).length)))grow(c,.0012+x.e*.00003);sync(c);add(c,'e',(f.length?0:.5)+Math.min(1,held(c).reduce((a,o)=>a+gdp(o),0)/gdp(c)*.5));add(c,'s',f.length?.2:.5);
 for(const e of f){const w=getWar(c,e),my=w.a===c?w.f:-w.f,p=.03+(50-x.s)/220-my/500+(G.tn>80?.09:0);
  if(R()<p/Math.sqrt(v)){if(e===G.me)ask('offer',c);else if(R()<.55)truce(c,e)}}
 for(const e of foes(c))if(!G.n[c].out&&!G.n[e].out)aiOp(c,e);
 if(R()>.6)return;const o=IDS.filter(t=>t!==c&&!G.n[t].out),foe=o.filter(t=>rel(c,t)<-30),fr=o.filter(t=>rel(c,t)>35);
 const hs=Object.keys(HOT).filter(h=>HOT[h].a===c&&!atWar(c,HOT[h].b));
 if(hs.length&&R()<N[c].h*v){const h=pick(hs);heat(h,7+R()*7);news(`${nm(c)}が${HOT[h].n}で軍事的な圧力を強めた。`,'war');return}
 if(foe.length&&R()<N[c].h*.7){const t=pick(foe);add(t,'e',-2.5);addRel(c,t,-6);ten(.7,'制裁の応酬');news(`${nm(c)}が${nm(t)}に新たな制裁を科した。`);return}
 if(N[c].g==='N'&&R()<.35){const w=pick(G.wars.filter(w=>!w.tr&&w.a!==G.me&&w.b!==G.me&&w.a!==c&&w.b!==c));if(w&&R()<.2)truce(w.a,w.b);else if(w)news(`${nm(c)}が${nm(w.a)}と${nm(w.b)}の仲介を試みたが、合意には至らなかった。`);return}
 if(x.e<22&&rel(c,G.me)>25&&R()<.35)return ask('beg',c);
 if(rel(c,G.me)>62&&!ally(c,G.me)&&!atWar(c,G.me)&&R()<.25)return ask('ally',c);
 if(fr.length){const t=pick(fr);addRel(c,t,5);if(f.length===0&&foes(t).length){add(t,'m',2);if(R()<.5)news(`${nm(c)}が${nm(t)}に軍事支援を送った。`)}else if(R()<.25)news(`${nm(c)}と${nm(t)}が共同訓練を行った。`)}}
function check(){if(G.over)return;G.peak=Math.max(G.peak,G.tn);if(G.tn>=100){if(!G.last){G.last=1;G.tn=99;G.q=G.q.filter(q=>['call','spoils','year','uni','mars','warlord'].includes(q.k));G.q.unshift({k:'brink'});G.ch.push({t:G.t,k:'big',s:'世界緊張度が限界に達し、核戦力が発射準備に入った。'})}else if(G.q.some(q=>q.k.startsWith('brink')))G.tn=99;else blast()}
 if(G.over);else if(me().s<=0)G.over='coup';else if(me().m<=(G.mref||N[G.me].m)*.22)G.over='lost'}
/* ---- 核戦争とその後 ---- */
const cool=()=>9*(1-Math.exp(-G.nk.soot/60)),crop=()=>C(100-cool()*10,5,100),share=c=>G.n[c].nd/POP[c];
const oku=v=>v>=100?`${(v/100).toFixed(1)}億人`:v>=.01?`${Math.round(v*100).toLocaleString()}万人`:'1万人未満';
// sc .1=限定 1=全面, ret=報復あり
function exchange(a,b,sc,ret=1){
 const full=sc>.3,SA=[a,...(full?allies(a):[])],SB=[b,...(full?allies(b).filter(c=>!SA.includes(c)):[])],use=S=>S.reduce((q,c)=>{const x=G.n[c],u=full?x.nk*.45*sc:c===S[0]?Math.min(x.nk,8):0;x.nk-=u;return q+u},0),ua=use(SA),ub=ret?use(SB):0;let d=0,mine=0;
 for(const c of IDS){const A=SA.includes(c),B=SB.includes(c),h=A?ub:B?ua:0,pw=full?Math.min(1,Math.sqrt(h/600)):h/8;
  let q=A||B?(full?(c===a||c===b?.28:.11)*sc*pw:.022*pw):full?.008*sc*Math.min(1,(ua+ub)/1500):0;q*=(.8+R()*.4)*(POP[c]>1000?.45:1)*(c===G.me&&G.shel?.55:1);if(q<=0)continue;
  const x=G.n[c],z=x.pop*q;x.pop-=z;x.nd+=z;d+=z;if(c===G.me)mine=z;x.gx*=1-Math.min(.7,q*1.7);x.rad=C(x.rd!==undefined?x.rad+q*190:0);for(const k of['tr','tk','ac','ms','sh','sb'])x[k]*=1-Math.min(.7,q*1.7);x.rd=C(x.rd-q*110,8,98);x.fd=Math.max(0,x.fd*(1-q*1.5));sync(c);if(A||B)add(c,'s',-6-q*40)}
 G.nk.n++;G.nk.dead+=d;G.nk.soot+=(ua+ub)*.03;G.nk.l.push({t:cur_(),a,b,full,d,mine,ret,w:Math.round(ua+ub)});G.shel=0;me().s=Math.max(me().s,28);G.mref=Math.min(G.mref||999,me().m);if(!G.nk.p0){G.nk.p0=me().pop;G.nk.g0=gdp(G.me);if(G.yg&&G.pol==='nat')newYear()}
 news(`${nm(a)}が${nm(b)}に${full?'大規模な':'限定的な'}核攻撃を行った。${ret?`${nm(b)}も報復した。`:''}死者は約${oku(d)}。`,'big');G.q=G.q.filter(q=>!q.k.startsWith('brink')&&q.k!=='blast');G.q.unshift({k:'blast'})}
function blast(){const[a,b]=pair();if(G.n[a].nk<1&&G.n[b].nk<1){G.tn=90;G.last=0;return}const[x,y]=G.n[a].nk>=1?[a,b]:[b,a];if(!getWar(x,y))war(x,y,1);exchange(x,y,.55+R()*.45);
 for(const w of[...G.wars])if(!w.tr&&R()<.55){if((w.a===G.me||w.b===G.me))ask('offer',w.a===G.me?w.b:w.a);else truce(w.a,w.b)}G.tn=70+R()*8;G.last=0;G.tl.push({t:G.t,v:G.tn-100,w:'核戦争の衝撃'})}
function winter(){if(!G.nk.n)return;const k=G.nk,y=crop(),cl=cool();k.soot*=.965;
 for(const c of IDS){const x=G.n[c],sf=(1-y/100)*(FD[c]||1)+x.rad/400;x.fd=C(x.fd+(sf>.05?-sf*1.1:.15),0,12);x.rad*=.95;add(c,'e',-cl*.12);x.gx=Math.min(1,x.gx+(c===G.me?.002:.006));
  if(x.fd<=0){const z=x.pop*Math.min(.03,sf*.028);x.pop-=z;k.fam+=z;x.nf=(x.nf||0)+z;add(c,'s',-3);if(c===G.me)news(`食料が尽き、国内で約${oku(z)}が飢えと病で亡くなった。`,'big')}
  if(c!==G.me&&x.fd<1.5&&R()<.5)x.fd+=.8}
 if(R()<.5)news(`煤が日光をさえぎり、世界の平均気温は${cl.toFixed(1)}度下がっている。収穫は平年の${y.toFixed(0)}%。`)}
function finance(){const x=me(),k=x.dp/D[G.me][1]-1,f={rev:rev(),keep:keep(),war:warCost(),buy:0};G.fund+=f.rev-f.keep-f.war;G.fin=f;
 add(G.me,'e',-k*1.3);add(G.me,'s',-k*1.8-Math.max(0,infl(G.me)-5)*.1);
 if(G.fund<0){add(G.me,'s',-3);add(G.me,'e',-1.5);news(`国庫が${fm(-G.fund)}の赤字。国債の増発で市場が動揺している。`,'big')}
 for(const o of G.ord)if(o.t<=G.t+1){x[o.k]+=o.n;news(`発注していた${UN[o.k][0]}${o.k==='tr'?(o.n*1000).toLocaleString()+'人':o.n.toLocaleString()+UN[o.k][1]}が部隊に加わった。`,'good')}
 G.ord=G.ord.filter(o=>o.t>G.t+1);x.rd+=x.rd<D[G.me][10]?C((D[G.me][10]-x.rd)*.25,0,3.2):-.5;x.ms*=x.ms<D[G.me][9]?1.015:1;sync(G.me)}
const price=k=>BUY[k].c*D[G.me][13],capQ=k=>Math.max(1,Math.ceil(base(G.me)[k]*BUY[k].q))-(G.used['b'+k]||0);
function buy(k,n){n=Math.min(n,capQ(k),Math.floor(G.fund/price(k)));if(n<1||G.over)return 0;G.fund-=n*price(k);G.used['b'+k]=(G.used['b'+k]||0)+n;G.ord.push({k,n,t:G.t+BUY[k].t});return n}
function setDp(d){const o=D[G.me][1],x=me();x.dp=C(Math.round((x.dp+d*o*.1)*100)/100,o*.5,o*2)}
function next(){
 if(G.over||G.q.length)return;G.news=[];const v=DIFF[G.diff].v;fight();check();if(G.over){snapT();return}
 for(const c of IDS)if(c!==G.me&&!G.n[c].out)ai(c);
 for(const c of IDS){const x=G.n[c];if(x.pop<POP[c]&&x.fd>2&&!foes(c).length)x.pop+=(POP[c]-x.pop)*.0018}
 rivals();if(G.emp)empire();else for(const o of held(G.me)){const x=G.n[o];x.rz=Math.max(0,x.rz-4.5);if(R()<x.rz/420){x.rz=C(x.rz+14);add(G.me,'s',-3);add(G.me,'m',-1.5);news(`併合した${nm(o)}で反乱が起き、鎮圧に部隊を割いた。`,'war')}}
 for(const h in HOT){const o=HOT[h],A=G.n[o.a],B=G.n[o.b];if(A.out||B.out){G.hot[h]=C(G.hot[h]-15);continue}
  if(h!=='hormuz'&&atWar(o.a,o.b)){G.hot[h]=Math.max(G.hot[h],85);continue}
  heat(h,(R()*8-2.2+(G.tn-58)/18)*v-(B.m>58?.8:0));
  if(h==='hormuz')heat(h,foes('IR').length?foes('IR').length*.7:-6);
  if(h!=='hormuz'&&G.hot[h]>=92&&R()<.4*v){if(pact(o.a,o.b));else if(o.a===G.me)ask('attack',o.a,o.b);else war(o.a,o.b)}}
 {const p=(oil()-85)/40;for(const c of IDS)add(c,'e',C(-p*D[c][12]*.75,-1.6,.5)-(c==='SA'&&G.hot.hormuz>60?.6:0));if(oil()>105&&R()<.4)news(`原油が1バレル${oil()}ドルに達し、輸入国の経済を圧迫している。`)}
 {const hv=Object.values(G.hot).reduce((a,b)=>a+b)/Object.keys(HOT).length,aim=(6+hv*.62+G.wars.filter(w=>!w.tr).length*7)*(.55+.45*v);ten((aim-G.tn)*.16+(R()*4-1.2)*v)}add(G.me,'e',foes(G.me).length?0:.15);add(G.me,'s',-.9);finance();winter();
 G.hist.push({t:G.t,tn:Math.round(G.tn),l:G.news.slice()});check();orphans();uniCheck();snapT();if(G.over)return;
 G.t++;G.used={};G.ap=3;
 if(G.t>=G.lim){G.q=G.q.filter(q=>['brink','blast','spoils','uni','mars','warlord'].includes(q.k));if(!G.q.length)G.over='end';return}
 drawEvent()}

/* ---- 目標 ---- */
const W_=(a,b)=>!atWar(a,b),none=()=>!foes(G.me).length,H=(h,v)=>[`${HOT[h].n}の危機度を${v}以下にする`,()=>G.hot[h]<=v,()=>Math.round(G.hot[h])],
S=(k,v)=>k==='e'?[`GDPを開始時より${((v-N[G.me].e)*.4).toFixed(1)}%以上伸ばす`,()=>gd(G.me)>=(v-N[G.me].e)*.4-.05,()=>(gd(G.me)>=0?'+':'')+gd(G.me).toFixed(1)+'%']:[k==='m'?`総合戦力指数を${v}以上にする`:`支持率を${v}%以上にする`,()=>me()[k]>=v,()=>me()[k].toFixed(1)+(k==='s'?'%':'')],P0=['戦争を抱えずに終える（勝利・停戦を含む）',none,()=>none()?'平時':'交戦中'],T=v=>[`世界緊張度を${v}以下にする`,()=>G.tn<=v,()=>Math.round(G.tn)],
M=v=>[`停戦や講和を${v}回実現する`,()=>G.peace>=v,()=>G.peace+'回'],Q=(a,b)=>[G.me===a||G.me===b?`${nm(G.me===a?b:a)}との戦争に決着をつける（勝利か停戦）`:`${nm(a)}と${nm(b)}の戦闘を終わらせる`,()=>W_(a,b),()=>W_(a,b)?'決着':'交戦中'];
const GOAL={US:()=>[Q('US','IR'),H('hormuz',34),S('s',60)],CN:()=>[S('e',95),['台湾との関係を0以上にする、または降伏させる',()=>rel('CN','TW')>=0||G.n.TW.out||G.beat.includes('TW'),()=>Math.round(rel('CN','TW'))],['アメリカと交戦しない',()=>W_('CN','US'),()=>W_('CN','US')?'平時':'交戦中']],RU:()=>[Q('RU','UA'),S('e',56),S('s',70)],IN:()=>[['同盟を結ばず、交戦もしない',()=>none()&&!allies('IN').length,()=>allies('IN').length+'同盟'],S('e',80),T(48)],JP:()=>[P0,H('ecs',32),S('m',64)],GB:()=>[Q('RU','UA'),H('baltic',30),S('e',64)],FR:()=>[M(3),S('s',62),T(48)],DE:()=>[S('e',75),S('m',54),H('baltic',34)],KR:()=>[P0,H('korea',22),S('e',76)],TR:()=>[M(3),S('e',59),['アメリカ、ロシアの両方と関係40以上',()=>rel('TR','US')>=40&&rel('TR','RU')>=40,()=>`米${Math.round(rel('TR','US'))}・露${Math.round(rel('TR','RU'))}`]],SA:()=>[Q('SA','IR'),H('hormuz',34),S('e',69)],PK:()=>[P0,H('kash',26),S('e',31)],PL:()=>[S('m',59),H('baltic',32),['ウクライナを降伏させない',()=>!G.n.UA.out,()=>G.n.UA.out?'降伏':'健在']],IL:()=>[Q('IL','IR'),S('s',58),['サウジアラビアとの関係を45以上にする',()=>rel('IL','SA')>=45,()=>Math.round(rel('IL','SA'))]],UA:()=>[Q('RU','UA'),S('e',38),S('m',58)],IR:()=>[Q('US','IR'),S('e',22),S('s',38)],CU:()=>[['アメリカと交戦せずに終える',()=>W_('CU','US')&&!G.n.CU.out,()=>W_('CU','US')?'平時':'交戦中'],H('carib',55),S('s',50)],KP:()=>[S('e',22),S('s',70),['アメリカとの関係を−25以上にする',()=>rel('KP','US')>=-25,()=>Math.round(rel('KP','US'))]],TW:()=>[H('taiwan',35),['同盟を1つ以上結ぶ',()=>allies('TW').length>0,()=>allies('TW').length+'か国'],S('e',64)]};
const LIVE=()=>[['核攻撃後の人口を98%以上保つ',()=>me().pop>=G.nk.p0*.98,()=>(me().pop/G.nk.p0*100).toFixed(1)+'%'],['食料備蓄を4か月分以上にする',()=>me().fd>=4,()=>me().fd.toFixed(1)+'か月'],['GDPを核攻撃直後より5%以上回復させる',()=>gdp(G.me)>=G.nk.g0*1.05,()=>{const v=(gdp(G.me)/G.nk.g0-1)*100;return(v>=0?'+':'−')+Math.abs(v).toFixed(1)+'%'}]];
const front=w=>w.a===G.me?w.f:-w.f,mine_=()=>G.wars.filter(w=>!w.tr&&(w.a===G.me||w.b===G.me));
const WIN=()=>[[`${need()}か国以上を降伏させる`,()=>G.conq>=need(),()=>G.conq+'か国'],[`総合戦力指数を開始時の${need()>1?90:75}%以上に保つ`,()=>me().m>=N[G.me].m*(need()>1?.9:.75),()=>((me().m/N[G.me].m-1)*100).toFixed(1)+'%'],[need()>1?'1か国以上に勝ち、残る戦線もすべて優勢にする':'抱える戦線をすべて優勢にするか、終わらせる',()=>(need()<2||G.conq>0)&&mine_().every(w=>front(w)>0),()=>mine_().length?`優勢 ${mine_().filter(w=>front(w)>0).length}/${mine_().length}`:G.conq?'戦線なし':'勝利なし']],BAL=()=>[T(50),M(3),['世界で続く戦争を1件以下にする',()=>G.wars.filter(w=>!w.tr).length<=1,()=>G.wars.filter(w=>!w.tr).length+'件']];
const goals=()=>(G.yg?G.yg.map(([k,a])=>YG[k](a)):G.pol==='win'?WIN():G.nk.n?LIVE():G.pol==='bal'?BAL():GOAL[G.me]()).map(([t,ok,v])=>({t,ok:ok(),v:v()}));
function result(){const g=goals(),k=g.filter(x=>x.ok).length,x=me(),al=allies(G.me).length,p=[['国家目標',k*15,45,`${k}/3 達成`],G.pol==='bal'?['世界の安定',C((100-G.tn)/70*15,0,15),15,`緊張度 ${G.tn.toFixed(0)}`]:['影響力',C(al*2+G.conq*7.5,0,15),15,`同盟 ${al}・降伏させた国 ${G.conq}`],['経済',C(7+gd(G.me)*1.2+held(G.me).length*3,0,15),15,`GDP ${gd(G.me)>=0?'+':'−'}${Math.abs(gd(G.me)).toFixed(1)}%${held(G.me).length?`・併合 ${held(G.me).length}`:''}`],['軍事',C(x.m/N[G.me].m*11,0,15),15,`戦力指数 ${x.m.toFixed(0)}`],['国民の支持',C(x.s/6.5,0,10),10,`${x.s.toFixed(0)}%`]],
 f=G.over==='end'?1:.4,raw=p.reduce((a,q)=>a+q[1],0),s=Math.round(raw*f);return{k,s,raw:Math.round(raw),f,p,r:G.over!=='end'?'敗':s>=85?'S':s>=70?'A':s>=55?'B':s>=38?'C':'D'}}
/* ---- 結末 ---- */
const HF={carib:['封鎖が緩み、ハバナの港に燃料を積んだ船が入った。','米軍の艦艇が沖に並び、島では停電が続いている。','島は戦場となり、フロリダ海峡を小舟で渡る人が後を絶たない。'],hormuz:['タンカーの列が戻り、船の保険料は開戦前の水準に近づいた。','護衛つきの航行が続き、船会社はなお遠回りの航路を手放せない。','機雷と砲撃の海のままで、産油国の港には船が入れない。'],taiwan:['海峡の演習は減り、半導体の出荷は途切れずに続いている。','軍用機が中間線を越える日が続き、企業は工場の移転を急ぐ。','海峡は封鎖され、世界の半導体供給が止まった。'],ecs:['日中の連絡窓口が動き出し、漁船が沖へ戻った。','尖閣周辺で艦艇のにらみ合いが常態になった。','東シナ海は戦場となり、九州と沖縄の空港が閉鎖された。'],ukr:['前線に監視団が入り、避難していた家族が帰り始めた。','停戦線をはさんで両軍が塹壕を掘り直している。','前線の砲撃は続き、冬の停電が再び都市を襲った。'],baltic:['バルト三国の国境で検問が緩み、貨物列車が動き出した。','海底ケーブルの警備が続き、沿岸国は予備役を増やした。','NATOの東側が戦場になった。'],korea:['南北の直通電話が再開し、離散家族の名簿が交換された。','非武装地帯の両側で砲門が開いたままになっている。','ソウル首都圏から数百万人が南へ避難した。'],himal:['両軍は高地の陣地から部隊を下げた。','兵士は氷点下の稜線で向き合い続けている。','山岳地帯で両軍が衝突し、補給路の奪い合いが続く。'],kash:['管理ラインの砲声が止み、学校が再開した。','国境の村では、夜ごとに避難訓練が続く。','核を持つ二国が国境地帯で交戦している。']};
const fate=h=>{const o=HOT[h],w=atWar(o.a,o.b)||(h==='hormuz'&&foes('IR').length>0&&G.hot[h]>55),i=w?2:G.hot[h]>45?1:0;return{n:o.n,i,v:G.hot[h],x:HF[h][i]}};
function title_(){const c=G.cnt,q=k=>c[k]||0;const t=[[G.star,'星を目指した指導者','統一した世界の力を、地球の外へ向けた。'],[G.emp&&unified(),'世界の統一者',`${G.ut||G.t}か月で世界を一つにまとめ、治め続けている。`],[G.conq>=3,'征服者',`${G.beat.length>6?G.beat.length+'か国':G.beat.map(nm).join('、')}を降伏させ、勢力図を塗り替えた。`],[G.conq>0,'戦勝の指導者',`${G.beat.map(nm).join('、')}に勝利し、自国の立場を大きく変えた。`],[q('n1')+q('n2')>0,'核を行使した指導者','最も強力な兵器を実際の戦略に組み込んだ。'],[G.nk.n&&q('food')+q('relief')+q('rebuild')>=4,'再建の指導者','核攻撃のあと、食料と電力を立て直した。'],[q('as')>=4,'攻勢の指導者','主導権を握り、戦線を動かし続けた。'],[G.peace>=3,'調停者','何度も停戦をまとめ、交渉で影響力を示した。'],[q('nuke')>0,'瀬戸際の指導者','核の威嚇を交渉の道具に使った。'],[q('spy')>=3,'影の指導者','公表されない作戦が、多くの局面を動かした。'],[q('pact')>=2,'同盟の設計者','味方の輪を広げた。'],[q('eco')+q('uni')>=8,'内政の指導者','国の内側を整えることに力を注いだ。'],[q('talk')+q('calm')+q('med')+q('hot')>=9,'対話の指導者','会談の席を何度も設けた。'],[q('train')+q('def')+q('mob')>=6,'備えの指導者','有事に備え、国の守りを固めた。']].find(x=>x[0]);return t?t.slice(1):['均衡の指導者','一つの手段に頼らず、状況ごとに手を選んだ。']}
function advice(){const o=[],g=goals().filter(x=>!x.ok),W=mine_();
 if(G.pol==='win'&&G.conq<need())o.push(G.cnt.as?`攻勢は${G.cnt.as}回でした。交戦国ごとに毎月1回できるので、相手の即応度が落ちている間に続けると戦況が一気に進みます。`:'「戦況」の画面から攻勢を計画すると、戦線を大きく押せます。放っておくと戦況はゆっくりしか動きません。');
 for(const w of W)if(front(w)>45){o.push(`${nm(w.a===G.me?w.b:w.a)}との戦況は${sg_(front(w))}でした。100で降伏するので、あと少しで勝てました。`);break}
 for(const w of W)if(front(w)<-30){o.push(`${nm(w.a===G.me?w.b:w.a)}に押されていました。「防衛態勢」で持ちこたえながら空爆で相手の即応度を削ると、流れを変えやすくなります。`);break}
 if(G.cnt.as&&!G.cnt.oa)o.push('空爆を一度も使っていません。先に空爆で即応度を落とすと、同じ月の地上攻勢や上陸の成功率が上がります。');
 if(G.co)o.push(`${G.co.map(nm).join('、')}の対抗連合に囲まれました。降伏させた国に友好政権を立てると、各国の警戒が上がりにくくなります。`);
 if(G.pol==='win'&&!G.cnt.spy)o.push('開戦前に「諜報工作」で相手の支持率を30%未満に下げると、相手の戦闘力が2割落ちます。');
 if(G.nk.n&&me().fd<2)o.push('核攻撃のあとは食料がすぐ減ります。最初の数か月は毎月「食料を確保」を選ぶと、飢餓を防ぎやすくなります。');
 if(!G.nk.n&&G.peak>85)o.push(`緊張度は最高${G.peak.toFixed(0)}でした。100で核の危機が始まります。戦争を続けたい場合も「首脳間の緊急回線」を挟むと、核なしで戦える期間が延びます。`);
 if(G.pol==='bal'&&g.length)o.push('仲介は、両国との関係が良いほど成功します。先に会談や支援で関係を上げておくと効きます。');
 if(g.some(x=>x.t.includes('GDP')))o.push('GDPの目標は、毎月「経済に投資」を続け、国防費の比率を上げすぎないと届きやすくなります。');
 if(G.fund>rev()*1.5)o.push(`国庫に${fm(G.fund)}が残りました。調達や訓練に回せる余力がありました。`);
 return o.slice(0,4)}
const sg_=v=>(v<0?'−':'+')+Math.abs(v).toFixed(0);
function story(){const m=nm(G.me),r=result(),P=[],E1=G.wars.filter(w=>!w.tr),t=drv(1,2),mon=month(cur_());
 if(G.over==='coup'){P.push(['支持の喪失',`${mon}、支持率はついに尽きた。${me().kia>1?`約${Math.round(me().kia*1000).toLocaleString()}人の戦死、`:''}物価の上昇（${infl(G.me).toFixed(1)}%）、GDPの変化（${gd(G.me).toFixed(1).replace('-','−')}%）が、国民の忍耐を削り続けていた。`]);P.push(['最後の夜','閣僚が次々に辞表を出し、官邸前の群衆は朝まで帰らなかった。軍は中立を宣言し、あなたは短い声明を読み上げて執務室を去った。']);P.push(['その後',`暫定政権は${foes(G.me).length?`${foes(G.me).map(nm).join('、')}との停戦交渉を最優先に掲げた。`:'選挙の実施を約束した。'}あなたの外交方針の多くは見直され、結んだ約束のいくつかは宙に浮いた。`])}
 else if(G.over==='lost'){P.push(['崩れた戦線',`${mon}、${m}軍は組織的に戦う力を失った。戦力指数は開始時の${N[G.me].m}から${me().m.toFixed(0)}へ落ち、約${Math.round(me().kia*1000).toLocaleString()}人が戦死した。`]);P.push(['降伏の調印','降伏文書への署名は6分で終わった。賠償、非武装地帯、国境の扱いは、勝った側の会議で決まる。']);P.push(['その後',`${allies(G.me).length?`同盟国の${allies(G.me).slice(0,3).map(nm).join('、')}は避難民の受け入れを表明した。`:'助けに来る同盟国はなかった。'}国の再建には一世代かかると言われている。`])}
 else if(G.star===1&&G.emp){const e=G.emp;P.push(['旅立ち',`${mon}、最初の移住船が火星へ向かった。${G.ut?`世界の統一から${G.t-G.ut+1}か月。`:''}${m}が集めた${IDS.length-1}の地域の人々が、同じ船に乗っている。`],['統一世界の歩み',`${Object.keys(PJ).filter(done_).map(k=>PJ[k].n).join('、')}が完成し、独立の動きは${e.rb||0}回あった。今は${held(G.me).length}の地域が、一つの政府の下で暮らしている。`],['次の地図',`地球の地図は一色に塗られた。次に描かれるのは、まだ誰も名前をつけていない土地の地図だ。`])}
 else{P.push([G.emp?'統一世界の一年':'一年の終わり',`${month(G.lim-1)}末、${m}は${G.lim/12}年目を越えた。世界緊張度は62から${G.tn.toFixed(0)}へ${G.tn>62?'上がり':'下がり'}、最も高かったときは${G.peak.toFixed(0)}だった。${G.last&&!G.nk.n?'核戦争の寸前まで進んだ数日間を、国民は忘れていない。':''}${G.nk.n?'':G.ww?'第三次世界大戦と呼ばれる戦いは、まだ終わっていない。':'第三次世界大戦は起きなかった。'}`]);
  P.push([`${m}の一年`,(G.nk.n?['生存のための目標は一つも果たせなかった。配給の列は日ごとに長くなっている。','三つの生存目標のうち一つを守った。国はかろうじて形を保っている。','三つの生存目標のうち二つを守った。壊れた世界の中で、国民はまだ政府を信じている。','三つの生存目標をすべて守った。周辺国は、この国の再建の方法を学びに来る。']:[`掲げた目標は一つも果たせなかった。支持率は${me().s.toFixed(0)}%で終えた。`,`三つの目標のうち果たせたのは一つ。国は持ちこたえたが、多くの課題が残った。`,`三つの目標のうち二つを果たした。厳しい情勢の中で、国の進む道を示した一年だった。`,`三つの目標をすべて果たした。各国の外交官は、${m}の動きから目を離せなくなった。`])[r.k]+(me().kia*1000>=1?`自国軍の戦死者は約${Math.round(me().kia*1000).toLocaleString()}人だった。`:'自国軍に戦死者は出なかった。')]);
  P.push(['続く戦線',E1.length?`${E1.map(w=>`${nm(w.a)}と${nm(w.b)}`).join('、')}の戦闘は年を越えた。${oil()>95?`原油は${oil()}ドルと高く、`:''}次の年も戦線の行方が焦点になる。`:`年末の時点で、続いている戦争はない。${G.wars.length?'停戦中の戦線には、両軍がそのまま残っている。':''}`])}
 if(G.beat.length)P.splice(1,0,['戦果',`${m}は${G.beat.length>6?G.beat.length+'か国':G.beat.map(nm).join('、')}を降伏させた。${held(G.me).length?`${held(G.me).length>6?held(G.me).length+'の地域':held(G.me).map(nm).join('、')}を併合し、毎月 約${fm(held(G.me).reduce((a,o)=>a+tax(o),0))}の歳入を得ている。`:''}${G.peak>90?'各国は対抗する軍拡を急いでいる。':unified()?'対抗できる国は、もう残っていない。':'周辺国は、新しい勢力図を前提に動き始めた。'}`]);
 if(G.nk.n){const l=G.nk.l;P.splice(1,0,['核が使われた世界',`${l.map(q=>`${month(q.t)}に${nm(q.a)}が${nm(q.b)}へ${q.full?'大規模な':'限定的な'}核攻撃`).slice(0,3).join('、')}を行った。直接の死者は約${oku(G.nk.dead)}${G.nk.fam>.01?`、その後の飢えと病でさらに約${oku(G.nk.fam)}`:''}。${m}の人口は${oku(POP[G.me])}から${oku(me().pop)}になった。`],['空と食卓',`世界の気温は${cool().toFixed(1)}度低く、収穫は平年の${crop().toFixed(0)}%にとどまる。${m}の食料備蓄は${me().fd.toFixed(1)}か月分、産業は核攻撃前の${(me().gx*100).toFixed(0)}%。${me().fd<1?'次の収穫までの食料が最大の課題になる。':'冬を越す見通しは、かろうじて立っている。'}`])}
 return P}
