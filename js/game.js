// 進行と画面
{
const TURN=8,CPU=4.5;             // 人のばん / コンピューターのばん(秒)
const POWER=n=>1-Math.exp(-n/38); // 連打数→力。押すほど必ず増える
const $=i=>document.getElementById(i),st=$('stage'),c1=$('c1'),c2=$('c2'),c=c2.getContext('2d'),cls=(e,k,on)=>$(e).classList.toggle(k,on);
const W=1120,GAP=4,K=(W/2-GAP)/941,FY=26;let H=760,G=null,dpr=1,qual=1.5,slow=0,seen=0;
let S='title',t=0,T=0,cnt={F:0,R:0},pw={F:0,R:0},goal=0,human={F:1,R:1},cur=null,sub='',left=TURN,hit={F:0,R:0},arm=[0,0],side=0,dn={F:0,R:0},bt={F:0,R:0},act={F:0,R:0},fire=1,night=0,shake=0,lose=null,fired=0,flash=0,cx=W/2,apart=0,tick=0,aw={F:0,R:0},big={F:0,R:0},cut=-1,cuts={},strikes=[],sk=0,rise=0,ups=[],us=0,ga=0,born=0,waves=[],bp=0,hb=0,dub=0,roll=0,bi=0;
const INTRO=[[.26,'don1',1],[1.0,'don2',.7],[1.5,'don1',.8],[1.8,'ko',.7],[1.92,'ko',.85]];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function fit(){const w=innerWidth,h=innerHeight,s=Math.min(w/W,h/640);H=clamp(h/s,640,840);const d=devicePixelRatio||1;
  st.style.cssText=`width:${W}px;height:${H}px;transform:translate(${(w-W*s)/2}px,${(h-H*s)/2}px) scale(${s})`;
  dpr=Math.min(2,d*s);c2.width=W*dpr;c2.height=H*dpr;const g=Math.min(qual,d*s);c1.width=W*g;c1.height=H*g;G&&G.size();$('title').querySelector('h1').style.transform=`scale(${Math.min(1,(H-350)/392)})`}
addEventListener('resize',fit);

const re=(e,k)=>{e.classList.remove(k);void e.offsetWidth;e.classList.add(k)};
const ruby={F:'<ruby>風神<rt>ふうじん</rt></ruby>',R:'<ruby>雷神<rt>らいじん</rt></ruby>'};
function banner(h,k,d=1.5){const b=$('ban');b.className='b '+k;b.innerHTML=`<span>${h}</span>`;b.style.setProperty('--d',d+'s');b.style.setProperty('--s',k==='R'?-1:1);re(b,'on')}
const gauge=()=>{for(const k of'FR')$('g'+k).querySelector('i').style.transform=`scaleX(${pw[k]})`};
function start(f,r){SND.unlock();SND.hush(.1);human={F:f,R:r};cnt={F:0,R:0};pw={F:0,R:0};big={F:0,R:0};cut=-1;ga=0;born=0;waves=[];lose=null;parts=[];gauge();$('title').classList.add('off2');$('title').inert=true;$('res').hidden=true;for(const k of'FR')cls('g'+k,'off',false);turn('F')}
function turn(k){S='turn';cur=k;sub='intro';T=0;left=TURN;banner(ruby[k]+'の ばん',k);$('tm').textContent=TURN;cls('tm','hot',false);cls('tm','off',!human[k])}
function ready(){T=0;if(human[cur]){sub='wait';$('b'+cur).hidden=false}else{sub='cpu';goal=.40+.34*Math.pow(Math.random(),1.2);tick=0}}
const LV=[.30,.50,.66,.80];
function beat(k){hit[k]=1;if(k==='R'&&!big.R){big.R=.5;SND.thunder('thunder1',.45,.94)}{const g=mid(k),h=k==='R'?1:2,n=LV.filter(v=>pw[k]>=v).length;
    spark({k:'ring',hue:h,x:g[0],y:g[1],size:250+pw[k]*170,life:.4});
    if(n>big[k]){big[k]=n;if(k==='R')SND.thunder('thunder1',.55+.13*n,.94+.04*n);flash=Math.max(flash,.16+.07*n);shake=Math.max(shake,10+n*5);for(let i=0;i<3;i++)spark({k:'ring',hue:i===1?0:h,x:g[0],y:g[1],size:380+i*190,life:.55+i*.16});
      for(let i=0;i<30+n*14;i++){const a=rnd(TAU),v=rnd(300,900);spark({k:i%3?'line':'leaf',hue:i%4?h:0,x:g[0]+cos(a)*120,y:g[1]+sin(a)*120,vx:cos(a)*v,vy:sin(a)*v,g:240,life:rnd(.5,1.2),r:rnd(3,7)})}}}
  side^=1;arm[side]=1;shake=Math.max(shake,1.5+pw[k]*5);const p=btn(k),e=pw[k],h=k==='R'?1:2;
  if(human[k])for(let i=0;i<4+e*5;i++){const a=rnd(TAU),v=rnd(220,460+e*380);spark({k:'line',hue:i%4?h:0,x:p.x+cos(a)*p.r*.95,y:p.y+sin(a)*p.r*.95,vx:cos(a)*v,vy:sin(a)*v,g:300,life:rnd(.25,.55),r:rnd(2.5,5)})}
  const g=mid(k);for(let i=0;i<2+e*3;i++){const a=rnd(TAU),q=k==='R'?250:230;spark({k:'line',hue:h,x:g[0]+cos(a)*q,y:g[1]+sin(a)*q,vx:cos(a)*rnd(80,300),vy:sin(a)*rnd(80,300),life:.35,r:rnd(2.5,5)})}}
function tap(k){if(S!=='turn'||cur!==k||(sub!=='wait'&&sub!=='mash'))return;sub='mash';cnt[k]++;pw[k]=POWER(cnt[k]);gauge();beat(k)}
function endTurn(){SND.hush(.7);sub='end';T=0;for(const k of'FR')$('b'+k).hidden=true;cls('tm','hot',false);banner('そこまで！','',1.2)}
function battle(){S='battle';T=0;bi=0;roll=0;dub=0;fired=0;cur=null;cls('tm','off',true);for(const k of'FR')cls('g'+k,'off',true);re($('big'),'on');setTimeout(()=>{shake=20;fire=0;for(let i=0;i<9;i++)spark({k:'smoke',x:W/2+rnd(-6,6),y:H-160,vx:rnd(-14,14),vy:rnd(-70,-30),life:rnd(1,2),r:rnd(10,20)})},260)}
const winner=()=>human.F&&human.R&&cnt.F===cnt.R?null:pw.F>pw.R?'F':'R';
function result(){S='result';const w=winner();$('res').className=w||'';$('win').innerHTML=w?ruby[w]+'の かち！':'ひきわけ！';$('res').hidden=false}
for(const k of'FR'){const b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();dn[k]=1;tap(k)});for(const v of['pointerup','pointercancel','pointerleave'])b.addEventListener(v,()=>dn[k]=0);
  b.addEventListener('keydown',e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();tap(k)}})}
document.addEventListener('touchstart',e=>{if(e.target.closest('.hit'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
$('pF').onclick=()=>start(1,0);$('pR').onclick=()=>start(0,1);$('p2').onclick=()=>start(1,1);
$('re').onclick=()=>{S='title';lose=null;$('res').hidden=true;$('title').classList.remove('off2');$('title').inert=false};

const btn=k=>({x:k==='R'?137:W-137,y:H-135,r:98+pw[k]*22});
// 人物の変形: 屏風の外角を支点に、しょうぶでは少し引いて間合いをつくる
const scl=()=>mix(1,.68,apart);
const place=(k,x,y)=>{const s=scl();return k==='R'?[x*K*s,y*K*s+54*apart]:[W-(941-x)*K*s,(y*K+FY)*s+54*apart]};
const mid=k=>k==='R'?place('R',420,390):place('F',500,350);
const muz=k=>k==='R'?place('R',690,640):place('F',255,590);
const DRUM=[[15,467],[22,250],[140,77],[340,8],[552,18],[735,122],[832,315],[842,530],[765,730]];
const box=(a,b,m)=>[Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m];

function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-(frame.l||now))/1000);frame.l=now;
  // 重い機種では金箔と技の解像度を下げる
  if(dt<.05){seen++;slow+=dt>.024;if(seen>90){if(slow>45&&qual>.7){qual*=.75;fit()}seen=slow=0}}
  t+=dt;T+=dt;const go=(v,to,r)=>v+(to-v)*Math.min(1,dt*r);
  for(const k of'FR'){hit[k]=Math.max(0,hit[k]-dt*8);const on=S==='turn'&&cur===k;act[k]=go(act[k],on&&sub!=='end'?1:0,6);bt[k]=go(bt[k],on&&human[k]&&(sub==='wait'||sub==='mash')?1:0,10)}
  for(const k of'FR'){const on=S==='turn'?act[k]:S==='battle'&&lose!==k?1:0;aw[k]=go(aw[k],on*ease(clamp((pw[k]-.10)/.6)),7)}
  hb+=dt;for(const v of waves)v.a+=dt;waves=waves.filter(v=>v.a<.95).slice(-2);
  arm=arm.map(v=>Math.max(0,v-dt*7));shake*=Math.pow(.004,dt);flash=Math.max(0,flash-dt*2.2);const dark=S==='battle';night=go(night,dark?1:0,3);apart=go(apart,dark||S==='result'?1:0,4);if(!dark)fire=go(fire,1,2);
  if(S==='turn'){if(sub==='intro'&&T>1.2)ready();
    if(sub==='mash'){left-=dt;const n=Math.max(0,Math.ceil(left));if($('tm').textContent!=n){$('tm').textContent=n;cls('tm','hot',n<=3)}if(left<=0)endTurn()}
    if(sub==='cpu'){pw[cur]=goal*Math.min(1,T/(CPU-.5));gauge();tick-=dt;if(tick<=0&&T<CPU-.4){tick=mix(.24,.09,T/CPU);beat(cur)}if(T>CPU){sub='end';T=.35;SND.hush(.7)}}
    if(sub==='end'&&T>1.35)cur==='F'?turn('R'):battle()}
  const w=winner();
  if(S==='battle'){
    // 光線が触れたら、力が中央へ集まりきるまで時を止める → 玉が生まれる
    while(bi<INTRO.length&&T>=INTRO[bi][0]){SND.play(INTRO[bi][1],INTRO[bi][2]);bi++}
    if(bi===INTRO.length&&T>2.02){bi++;SND.hush(.1);SND.thunder('thunder2',.7)}
    // 収束: ドコドコドコ…と詰まっていく
    if(!born&&T>2.44){roll-=dt;if(roll<=0){roll=mix(.21,.062,ga);SND.play('ko',.35+.6*ga,mix(.92,1.12,ga))}}
    if(!born&&T>2.46){T=2.46;ga+=dt/1.25;cx=W/2+sin(ga*30)*3*ga;if(ga>=1){born=1;bp=0;SND.play('fin',.85);SND.hush(.2);SND.thunder('thunder2',1);flash=.8;shake=34;for(let i=0;i<110;i++){const a=rnd(TAU),v=rnd(350,1200);spark({k:i%4?'line':'leaf',hue:cos(a)<0?1:2,x:cx,y:H*.46,vx:cos(a)*v,vy:sin(a)*v,g:120,life:rnd(.5,1.2),r:rnd(3,7)})}}
      else for(let i=0;i<4;i++){const a=rnd(TAU),q=rnd(240,560),v=q/rnd(.35,.55);spark({k:'line',hue:cos(a)<0?1:2,x:cx+cos(a)*q,y:H*.46+sin(a)*q,vx:-cos(a+.25)*v,vy:-sin(a+.25)*v,life:rnd(.3,.45),r:rnd(2,4.5)})}}
    // 鼓動: ドクン、ドクン
    if(born&&!fired){bp-=dt;if(bp<=0){bp=cut<1.6?.68:.46;waves.push({a:0,s:cut<1.6?1:1.3});shake=Math.max(shake,9);hb=0;SND.play('don1',cut<1.6?.9:1.05);dub=.17}if(dub>0){dub-=dt;if(dub<=0)SND.play('don2',.6,1.06)}}
    if(w&&cut<0&&T>4.7){cut=0;flash=.35;shake=18;SND.play('fin',.7,1.12);SND.thunder('thunder2',.95)}if(cut>=0&&cut<1.6){cut+=dt;T=4.7}if(T>6.6&&!fired){fired=1;T=7;SND.play('fin',1.1);SND.hush(.15);SND.thunder('thunder2',1.1);waves.push({a:0,s:1.8});hb=0;flash=1;shake=40;lose=w&&(w==='F'?'R':'F');
      for(let i=0;i<150;i++){const a=rnd(TAU),v=rnd(200,1050);spark({k:i%2?'leaf':'line',hue:i%3,x:cx,y:H*.46,vx:cos(a)*v,vy:sin(a)*v-120,g:520,life:rnd(.9,2.3),r:rnd(3,8)})}}
    if(T>9)result()}
  {const on=S==='turn'&&cur==='F'&&sub!=='intro'&&sub!=='end';
    if(on)SND.wind(.22+1.75*pw.F,pw.F);else if(S==='battle'&&T>1.95&&T<8.2)SND.wind(fired?(lose==='R'?2.6:.9):1.25+.8*pw.F,.55+.45*pw.F);else SND.wind(0,.4)}
  stepParts(dt);

  // ---- 光 ----
  const f=flick(t)*fire,cl=[W/2+sin(t*5.3)*7+sin(t*11)*4,H-178+sin(t*7.7)*6,150+sin(t*6.1)*22,f*1.15];
  let b1=[0,0,120,0],b2=[0,0,120,0];const kF=S==='turn'?pw.F*act.F:0,kR=S==='turn'?pw.R*act.R:0;
  if(kR>.02){const m=mid('R');b1=[m[0],m[1],130,kR*(.30+.26*aw.R+.10*hit.R)]}if(kF>.02){const m=mid('F');b2=[m[0],m[1],130,kF*(.30+.26*aw.F+.10*hit.F)]}
  const y=H*.46,go2=ease(clamp((T-2)/.45)),pF=pw.F,pR=pw.R,zR=.35+pR*.75,zF=.35+pF*.75,mF=muz('F'),mR=muz('R'),fight=S==='battle'&&T>2&&!fired,after=S==='battle'&&fired&&T<8.4;
  if(fight){const end=clamp((T-5)/1.6),bias=w?(w==='R'?1:-1)*(40+Math.abs(pR-pF)*170):0;cx=W/2+sin(T*2.6)*W*.05*(1-end)+sin(T*7)*7+bias*ease(end);
    b1=[mix(mR[0],cx,go2)-30,y,110,(.24+rnd(.16))*(.5+pR)];b2=[mix(mF[0],cx,go2)+30,y,120,.24*(.5+pF)]}
  if(after&&w){const a=clamp((8.4-T)/.5)*.55;w==='R'?b1=[W*.7,y,120,a]:b2=[W*.3,y,120,a]}
  // dk=収束中の暗がり  pul=鼓動(ドクンの二つ打ち)
  const dk=S==='battle'&&!born?ga:0,pul=born&&S==='battle'?Math.exp(-hb*8)*Math.min(1,hb*30)+(hb>.17?.6*Math.exp(-(hb-.17)*10):0):0;
  const wR=[0,1].map(i=>waves[i]?40+waves[i].a*1050:-999),wS=[0,1].map(i=>waves[i]?waves[i].s*Math.pow(1-waves[i].a/.95,1.2):0);
  if(dk>0){b1[3]*=1-.55*dk;b2[3]*=1-.55*dk}else if(fight){b1[3]*=.9+.35*pul;b2[3]*=.9+.35*pul}
  const amb=[mix(.125,.032,night),mix(.088,.030,night),mix(.058,.050,night)],U={t:t%600,S:[W,H],candle:cl,b1p:b1,b2p:b2,b1c:[.95,.95,1.55],b2c:[1.35,1.35,.80],amb:amb.map(v=>v*(1-.5*dk)),k:K,wv:[cx,H*.46,...wR],wa:wS,dm:[(1-.91*act.F)*(1-.58*aw.R*act.R),(1-.91*act.R)*(1-.58*aw.F*act.F)]};
  const s=scl(),jx=still?0:rnd(-shake,shake)*.5,jy=still?0:rnd(-shake,shake)*.5;
  const oR=[0,54*apart+sin(t*1.6)*3],oF=[W-941*K*s,(FY)*s+54*apart+sin(t*1.6+2)*3];
  G.draw('bg',{...U,rect:[0,0,W,H],xf:[jx,jy,1.0,0],tL:0,tR:1,fL:2,fR:3,gap:GAP,shL:[...oR,s,lose==='R'?0:1],shR:[...oF,s,lose==='F'?0:1]});
  const fig=k=>{const o=k==='R'?oR:oF,e=S==='title'?.15:pw[k];const v=lose===k||still?0:aw[k]*(1.6+2.6*hit[k]),mm=mid(k);let xf=[jx+rnd(-v,v),jy+rnd(-v,v),1+aw[k]*(.012+.03*hit[k])+(lose===k?0:.10*pul-.035*dk),0],piv=mm;const w2=941*K*s,h2=1276*K*s;
    if(lose===k){const q=S==='result'?9:T-7;if(q>1.4)return;const m=ease(clamp(q/1.3)),d=k==='F'?1:-1;piv=[o[0]+w2*.47,o[1]+h2*.36];xf=[d*W*.13*m,-H*.36*m,1-m*.95,d*m*11]}
    const fd=(xf,fa,A)=>G.draw('fig',{...U,aw:A,fa,k:K*s,tex:k==='R'?2:3,who:k==='R'?0:1,en:e,org:o,hit:[arm[0]*hit.R,arm[1]*hit.R,hit.F],dimv:act[k]*(.4+.6*hit[k])+(S==='battle'&&lose!==k?.6:0),rect:[o[0]-20,o[1]-60,o[0]+w2+20,o[1]+h2*.72],xf,piv});
    if(aw[k]>.35&&lose!==k)for(let i=2;i>0;i--){const q=(t*1.6+i*.5)%1;fd([xf[0],xf[1]-q*10,1.02+q*.16,0],(1-q)*.34*aw[k],aw[k])}
    fd(xf,1,lose===k?0:aw[k])};
  // 気: 人物の後ろに風・雷をまとわせる
  const aura=(k,x,y,r,p,al)=>{if(p<.03||al<.02)return;const m=r*(2.2+p*.4);G.draw('fx',{...U,mode:k==='R'?3:4,rect:[x-m,y-m,x+m,y+m],A:[x,y],B:[x+1,y],rad:r,pw:Math.min(1,p*1.15),al})};
  const auG=k=>{const a=S==='battle'?(lose===k?0:clamp((T-1)/.8)*(fired?0:1)):act[k];const m=mid(k);aura(k,m[0],m[1],(k==='R'?246:226)*s*(1+.16*pul-.12*dk),pw[k]*.92,a)};
    const beam=(mode,a,b,p,al=1)=>G.draw('fx',{...U,mode,rect:box(a,b,190+p*70),A:a,B:b,rad:1,pw:p,al});
  // しょうぶ: 下と上から湧き上がる電撃と風。境目は玉の位置
  rise=go(rise,fight&&born?1:after&&w?1.25:0,after?5:2.2);
  if(rise>.02&&(fight||after)){const pu=clamp((T-4.7)/1.9)*.35,over=after?ease(clamp((T-7)/.35)):0,bx=mix(cx,w==='R'?W+160:-160,w?over:0);
    G.draw('fx',{...U,mode:5,rect:[0,0,W,H],A:[bx,0],B:[.62+pR*.62+pu+.16*pul,.62+pF*.62+pu+.16*pul],rad:1,pw:rise,al:after?clamp((8.4-T)/.6):1});
    if(fight){us-=dt;if(us<=0){us=.17;const x=rnd(10,Math.max(60,cx-50));ups.push({x,x2:x+rnd(-90,90),y:Math.random()<.35?-30:H*rnd(.12,.55),a:0});
        for(let i=0;i<5;i++){const l=Math.random()<cx/W;spark({k:i%3?'line':'leaf',hue:l?1:2,x:l?rnd(cx):rnd(cx,W),y:H+5,vx:rnd(-60,60),vy:rnd(-900,-420),g:260,life:rnd(.7,1.4),r:rnd(2.5,6)})}}
      // 右側は立ちのぼる竜巻
      [[.30,.50],[.62,-.08],[.93,.42]].forEach(([q,top],i)=>{const x=mix(cx+40,W,q)+sin(t*(1.3+i*.4)+i*2)*30;beam(1,[x,H+30],[x+sin(t*1.9+i)*50,H*mix(1.05,top,rise)],.10+.42*pF,.85*rise)})}}
  ups=ups.filter(q=>S==='battle'&&(q.a+=dt)<.5);for(const q of ups)beam(0,[q.x,H+20],[q.x2,q.y],.12+.5*pR,(1-q.a/.5)*.9);
  // 覚醒の背景: 風神は立ちのぼる竜巻、雷神は天から落ちる稲妻
  const tw=S==='turn'?act.F*clamp((pw.F-.18)/.45):0;if(tw>.02){const m=mid('F');beam(1,[m[0]+sin(t*2.2)*26,H+30],[m[0]+sin(t*1.7)*30,-190],.55+1.5*tw,tw*.8)}
  const tr=S==='turn'?act.R*clamp((pw.R-.18)/.45):0;if(tr>.02){sk-=dt;if(sk<=0){sk=mix(.62,.34,tr);const m=mid('R');strikes.push({x:clamp(m[0]+rnd(-270,290),20,W/2-30),x2:rnd(-60,60),y:H*rnd(.72,.97),a:0});const q=strikes[strikes.length-1];for(let i=0;i<14;i++)spark({k:'line',hue:1,x:q.x+q.x2,y:q.y,vx:rnd(-420,420),vy:rnd(-560,-90),g:900,life:rnd(.3,.7),r:rnd(2.5,5)})}}
  strikes=strikes.filter(q=>(q.a+=dt)<.34);for(const q of strikes)beam(0,[q.x,-30],[q.x+q.x2,q.y],.35+.7*pw.R,1-q.a/.34);
  auG('R');auG('F');fig('R');fig('F');
  // 手前を横切る帯
  for(const k of'FR')if(S==='turn'&&aw[k]>.2){const m=mid(k);aura(k,m[0],m[1]+20,(k==='R'?275:262)*(1+.05*hit[k]),pw[k],aw[k]*(k==='R'?.55:.62)*act[k])}
  if(fight){const eR=[mix(mR[0],cx,go2),mix(mR[1],y,go2)],eF=[mix(mF[0],cx,go2),mix(mF[1],y,go2)];
    beam(1,mF,eF,zF);for(const i of[6,8])beam(0,place('R',...DRUM[i]),eR,.05+pR*.12);beam(0,mR,eR,zR);
    if(!born&&ga>0)G.draw('fx',{...U,mode:6,rect:[cx-660,y-660,cx+660,y+660],A:[cx,y],B:[cx+1,y],rad:1,pw:clamp(ga),al:1});
    if(born){const r=(60+30*(zR+zF)/2+clamp((T-4.7)/1.9)*34)*(1+.20*pul)*ease(clamp((T-2.4)/.12+.2));G.draw('fx',{...U,mode:2,rect:[cx-r*3.4,y-r*3.4,cx+r*3.4,y+r*3.4],A:[cx,y],B:[cx+1,y],rad:r,pw:clamp(pul),al:1});shake=Math.max(shake,5+5*clamp((T-5)/1.6));
      for(let i=0;i<3;i++){const a=rnd(TAU),v=rnd(260,820);spark({k:i?'line':'leaf',hue:i,x:cx+cos(a)*r,y:y+sin(a)*r,vx:cos(a)*v,vy:sin(a)*v,g:380,life:rnd(.35,.8),r:rnd(2.5,6)})}}}
  else if(after&&w){const g=clamp((T-7)/.16),a=clamp((8.4-T)/.45);w==='R'?beam(0,mR,[mix(cx,W+120,g),H*.42],1.7,a):beam(1,mF,[mix(cx,-120,g),H*.42],1.7,a)}
  if(waves.length&&S==='battle')G.draw('fx',{...U,mode:7,rect:[0,0,W,H],A:[cx,y],B:[cx+1,y],rad:1,pw:1,al:1});
  for(const k of'FR')if(bt[k]>.02){const b=btn(k);aura(k,b.x,b.y+(1-bt[k])*280,b.r*.97,pw[k],bt[k])}

  // ---- 2D ----
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  if(Math.random()<dt*4)spark({x:rnd(W),y:-10,vx:rnd(-20,20),vy:rnd(24,50),life:10,r:rnd(2,4),vr:rnd(-2,2)});
  // 太鼓の灯り: 力がたまるほど一つずつともる
  if(lose!=='R'&&(S==='turn'||S==='battle')){c.globalCompositeOperation='lighter';DRUM.forEach((d,i)=>{const on=clamp(pw.R*11-i)*(S==='turn'?.35+.65*act.R:1-clamp((T-8)/.5));if(on<=0)return;const p=place('R',...d),r=(38+20*hit.R+4*sin(t*20+i))*s,g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,`rgba(235,243,255,${.85*on})`);g.addColorStop(.3,`rgba(110,160,255,${.55*on})`);g.addColorStop(1,'rgba(50,90,255,0)');c.fillStyle=g;c.fillRect(p[0]-r,p[1]-r,r*2,r*2)});c.globalCompositeOperation='source-over'}
  candlestick(c,W/2,H,t,fire,kF*sin(t*17)*9);
  for(const k of'FR')if(bt[k]>.02){const b=btn(k);orbButton(c,k,b.x,b.y+(1-bt[k])*280,b.r*(sub==='wait'?1+.04*sin(t*7):1),pw[k],Math.max(dn[k]*.6,hit[k]),t,k==='R'?'たたけ！':'ふけ！')}
  // 光る目
  for(const k of'FR')if(aw[k]>.25&&lose!==k){c.globalCompositeOperation='lighter';const q=(aw[k]-.25)/.75;for(const e of EYES[k]){const p=place(k,...e),r=(13+7*hit[k])*s*(.6+q),g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,`rgba(255,255,235,${.95*q})`);g.addColorStop(.3,k==='R'?`rgba(130,175,255,${.6*q})`:`rgba(150,255,190,${.6*q})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(p[0]-r,p[1]-r,r*2,r*2)}c.globalCompositeOperation='source-over'}
  drawParts(c);
  if(cut>=0&&cut<1.6&&w&&S==='battle')cutin(c,w,cut,W,H,cuts[w],t);
  if(flash>0){c.fillStyle=`rgba(255,248,226,${flash*.85})`;c.fillRect(0,0,W,H)}}

fit();
const load=s=>new Promise((ok,ng)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=ng;fetch(s).then(r=>r.ok?r.blob():Promise.reject()).then(b=>i.src=URL.createObjectURL(b)).catch(()=>i.src=s)});
Promise.all(['img/bgR.jpg','img/bgF.jpg','img/figR.webp','img/figF.webp'].map(load)).then(im=>{G=makeGL(c1,im);cuts={R:cutArt(im[2],'R'),F:cutArt(im[3],'F')};if(!G)throw 0;G.size();requestAnimationFrame(frame);$('ld').style.opacity=0}).catch(e=>{console.error(String(e));$('ld').textContent='よみこめませんでした。もういちど ひらいてね'});
}
