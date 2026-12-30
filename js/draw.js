// 2D の重ね描き: 燭台・ボタン・火花・金箔片
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
let parts=[];
function spark(o){if(parts.length<360)parts.push(Object.assign({vx:0,vy:0,g:0,life:1,age:0,r:4,rot:rnd(TAU),vr:rnd(-6,6),k:'leaf',hue:0},o))}
function stepParts(dt){for(const p of parts){p.age+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt}parts=parts.filter(p=>p.age<p.life)}
const HUES=['255,214,120','170,200,255','190,255,220'];
function drawParts(c){for(const p of parts){const a=1-p.age/p.life;c.save();c.translate(p.x,p.y);
  if(p.k==='leaf'){const f=Math.abs(cos(p.rot*2));c.globalAlpha=Math.min(1,a*2);c.rotate(p.rot);c.scale(1,cos(p.rot*2)||.05);c.fillStyle=f>.86?'#fff6cf':f>.45?'#e8bb52':'#8d5f1c';c.fillRect(-p.r,-p.r,p.r*2,p.r*2)}
  else if(p.k==='line'){c.globalCompositeOperation='lighter';c.globalAlpha=a;c.rotate(Math.atan2(p.vy,p.vx));const L=p.r*11,g=c.createLinearGradient(-L,0,p.r*3,0);g.addColorStop(0,`rgba(${HUES[p.hue]},0)`);g.addColorStop(.8,`rgba(${HUES[p.hue]},.9)`);g.addColorStop(1,'#fff');c.fillStyle=g;c.beginPath();c.moveTo(p.r*3,0);c.lineTo(0,p.r*.6);c.lineTo(-L,0);c.lineTo(0,-p.r*.6);c.fill()}
  else if(p.k==='ring'){c.globalCompositeOperation='lighter';const r=p.size*(1-a*a*a);for(const [w,o]of[[26,.16],[10,.4],[3,.95]]){c.strokeStyle=`rgba(${HUES[p.hue]},${o*a})`;c.lineWidth=w*a+1;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}}
  else if(p.k==='smoke'){c.globalAlpha=a*.22;const r=p.r*(1+p.age*2),g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#cfc4b4');g.addColorStop(1,'rgba(200,190,176,0)');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)}
  c.restore()}}

const flick=t=>.86+.09*sin(t*9.1)+.07*sin(t*13.7+1)+.05*sin(t*23.3+2);
// 黒漆の燭台と和蝋燭
function candlestick(c,x,H,t,on,wind){const y=H-150;c.save();c.translate(x,0);
  const lac=(w)=>{const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#0c0706');g.addColorStop(.28,'#5b2a1c');g.addColorStop(.36,'#d59a6a');g.addColorStop(.46,'#3a1710');g.addColorStop(1,'#080403');return g};
  c.fillStyle=lac(7);c.fillRect(-6,H-96,12,96);c.fillStyle=lac(12);c.beginPath();c.ellipse(0,H-54,12,9,0,0,TAU);c.fill();
  c.fillStyle=lac(34);c.beginPath();c.ellipse(0,H-2,44,16,0,0,TAU);c.fill();c.beginPath();c.moveTo(-30,H-104);c.quadraticCurveTo(0,H-82,30,H-104);c.closePath();c.fill();
  c.fillStyle='#caa04c';c.beginPath();c.ellipse(0,H-104,30,6,0,0,TAU);c.fill();c.fillStyle='#2a130b';c.beginPath();c.ellipse(0,H-104,26,4.4,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,y,0,H-104);g.addColorStop(0,on>.1?'#ffd9a0':'#d9cdb4');g.addColorStop(.4,on>.1?'#e9b678':'#b7a98e');g.addColorStop(1,'#a37a52');c.fillStyle=g;c.beginPath();c.moveTo(-11,y);c.quadraticCurveTo(-7,y+22,-7,H-104);c.lineTo(7,H-104);c.quadraticCurveTo(7,y+22,11,y);c.quadraticCurveTo(0,y+6,-11,y);c.fill();
  c.strokeStyle='#22120a';c.lineWidth=2.4;c.beginPath();c.moveTo(0,y+2);c.lineTo(0,y-8);c.stroke();
  if(on>.02){const f=flick(t),h=(44+12*f)*on,s=sin(t*5.3)*3+sin(t*11)*2+wind;c.globalCompositeOperation='lighter';
    let r=150*f*on,a=c.createRadialGradient(0,y-18,2,0,y-18,r);a.addColorStop(0,'rgba(255,190,90,.62)');a.addColorStop(.25,'rgba(255,150,50,.22)');a.addColorStop(1,'rgba(255,120,20,0)');c.fillStyle=a;c.fillRect(-r,y-18-r,r*2,r*2);c.globalCompositeOperation='source-over';
    for(const [w,k,col]of[[11,1,'rgba(255,146,34,.92)'],[8,.8,'#ffd465'],[4.4,.55,'#fffbe6']]){c.fillStyle=col;c.beginPath();c.moveTo(s,y-4-h*k);c.bezierCurveTo(w*.6+s*.5,y-4-h*k*.55,w*1.2,y-6,0,y-1);c.bezierCurveTo(-w*1.2,y-6,-w*.6+s*.5,y-4-h*k*.55,s,y-4-h*k);c.fill()}}
  c.restore()}

// 玉のように照るボタン。e(0..1)で風・雷をまとう
function orbButton(c,k,x,y,R,e,dn,t,label){c.save();c.translate(x+(e>.55?rnd(-1,1)*e*2.6:0),y+dn*7);c.scale(1-dn*.05,1-dn*.05);
  c.save();c.globalAlpha=.55;c.fillStyle='#0a0504';c.beginPath();c.ellipse(0,R*.16+10-dn*6,R*1.03,R*1.0,0,0,TAU);c.fill();c.restore();
  const T=k==='R';let g=c.createLinearGradient(0,-R,0,R);(T?['#f7d28a','#8a4c1c','#4a1f0c','#c98a45']:['#fff0b8','#a87a24','#4d3208','#dcb04e']).forEach((v,i)=>g.addColorStop([0,.35,.7,1][i],v));c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();
  if(T)for(let i=0;i<18;i++){const a=i*TAU/18,px=cos(a)*R*.9,py=sin(a)*R*.9,q=c.createRadialGradient(px-2,py-3,0,px,py,7);q.addColorStop(0,'#fff8d8');q.addColorStop(.4,'#d9a53f');q.addColorStop(1,'#4d2c08');c.fillStyle=q;c.beginPath();c.arc(px,py,6,0,TAU);c.fill()}
  const r=R*.79;c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
  g=c.createRadialGradient(-r*.3,-r*.42,r*.05,0,0,r*1.08);const h=(a,b)=>`rgb(${a.map((v,i)=>Math.round(mix(v,b[i],e))).join()})`;
  if(T){g.addColorStop(0,h([255,250,232],[250,253,255]));g.addColorStop(.55,h([226,205,166],[92,140,255]));g.addColorStop(1,h([134,98,58],[14,24,120]))}else{g.addColorStop(0,h([196,238,206],[246,255,248]));g.addColorStop(.5,h([62,128,92],[64,206,142]));g.addColorStop(1,h([12,46,34],[4,74,56]))}
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  // 紋: 雷=三つ巴 / 風=渦
  c.save();c.rotate(T?t*(.2+e*7):-t*(.6+e*8));c.globalAlpha=.55+.25*e;
  if(T){c.fillStyle=h([32,24,30],[8,16,96]);for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.arc(0,-r*.42,r*.25,Math.PI*.9,Math.PI*2.15);c.bezierCurveTo(r*.42,-r*.1,r*.58,r*.12,r*.34,r*.52);c.bezierCurveTo(r*.42,r*.1,r*.18,-r*.12,-r*.02,-r*.17);c.arc(0,-r*.42,r*.25,Math.PI*.55,Math.PI*.9);c.fill()}}
  else{c.lineCap='round';for(let i=0;i<4;i++){c.rotate(TAU/4);for(let j=0;j<22;j++){const a=j*.13,q=r*(.16+j*.037);c.strokeStyle=`rgba(236,255,240,${.10+.75*sin(Math.PI*j/22)})`;c.lineWidth=2+9*sin(Math.PI*j/22);c.beginPath();c.arc(0,0,q,a,a+.16);c.stroke()}}}
  c.restore();
  // 照り
  g=c.createLinearGradient(0,-r,0,0);g.addColorStop(0,'rgba(255,255,255,.80)');g.addColorStop(1,'rgba(255,255,255,.04)');c.fillStyle=g;c.beginPath();c.ellipse(0,-r*.52,r*.72,r*.40,0,0,TAU);c.fill();
  g=c.createRadialGradient(0,r*.9,0,0,r*.9,r*.9);g.addColorStop(0,T?`rgba(150,190,255,${.25+.5*e})`:`rgba(190,255,220,${.25+.5*e})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-r,0,r*2,r);c.restore();
  // 面を走る稲妻 / 風の筋
  if(e>.12){c.globalCompositeOperation='lighter';const n=Math.ceil(e*4);for(let i=0;i<n;i++){const s=Math.floor(t*12+i*.4)+i*31,H=v=>{const q=Math.sin((s+v)*127.1)*43758.5;return q-Math.floor(q)};
      if(T){const a=H(1)*TAU,b=a+Math.PI*(.6+H(2)*.8);const P=[[cos(a)*r,sin(a)*r]];for(let j=1;j<7;j++)P.push([mix(cos(a),cos(b),j/7)*r+(H(j+4)-.5)*46,mix(sin(a),sin(b),j/7)*r+(H(j+14)-.5)*46]);P.push([cos(b)*r,sin(b)*r]);
        for(const [w,q]of[[13,'rgba(60,110,255,.35)'],[5,'rgba(150,190,255,.8)'],[2,'#fff']]){c.lineWidth=w*(.5+e*.7);c.strokeStyle=q;c.lineJoin='miter';c.beginPath();P.forEach((v,j)=>j?c.lineTo(...v):c.moveTo(...v));c.stroke()}}
      else{const a=t*(5+i)+i*1.7,q=r*(.62+.13*i);for(const [w,col]of[[13,'rgba(90,255,180,.22)'],[4,'rgba(236,255,244,.85)']]){c.lineWidth=w*(.5+e*.7);c.lineCap='round';c.strokeStyle=col;c.beginPath();c.ellipse(0,0,q,q*.86,a*.3,a,a+1.5);c.stroke()}}}
    c.globalCompositeOperation='source-over'}
  c.font=`${R*(label.length>3?.44:.54)}px "Potta One","Hiragino Mincho ProN",serif`;if('letterSpacing'in c)c.letterSpacing='-4px';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.shadowColor=T?'#6aa0ff':'#6dffbe';c.shadowBlur=e*34;c.strokeStyle=T?'#141034':'#062a1e';c.lineWidth=R*.125;c.strokeText(label,0,R*.04);c.shadowBlur=0;c.fillStyle=e>.7?'#fffde8':'#fff6dc';c.fillText(label,0,R*.04);c.restore()}

// カットイン: 斜めの帯に、勝つ側の顔を大写しにする
const FACE={R:[395,318],F:[372,330]},EYES={R:[[397,321],[441,334]],F:[[343,347],[388,347]]};
function cutArt(im,k){const o=document.createElement('canvas'),Z=2.5;o.width=941*Z*(k==='R'?1:.86);o.height=300*Z;const c=o.getContext('2d');c.imageSmoothingQuality='high';
  const x=k==='R'?0:941*.14,y=FACE[k][1]-158;c.setTransform(Z,0,0,Z,-x*Z,-y*Z);c.shadowColor=k==='R'?'#7fb0ff':'#7dffc4';c.shadowBlur=46;c.drawImage(im,0,0);c.shadowBlur=0;c.drawImage(im,0,0);
  o.ox=x;o.oy=y;return o}
function cutin(c,k,u,W,H,art,t){const R=k==='R',s=R?-1:1,inn=1-Math.pow(1-clamp(u/.16),3),out=ease(clamp((u-1.4)/.2)),cy=H*.47,h=172*(1-out),sl=70;
  c.save();c.fillStyle=`rgba(4,2,6,${.72*inn*(1-out)})`;c.fillRect(0,0,W,H);c.translate(s*(1-inn)*W*1.1,0);
  const band=()=>{c.beginPath();c.moveTo(0,cy-h+sl*s);c.lineTo(W,cy-h-sl*s);c.lineTo(W,cy+h-sl*s);c.lineTo(0,cy+h+sl*s);c.closePath()};
  band();c.save();c.clip();let g=c.createLinearGradient(0,cy-h,0,cy+h);(R?['#060a2c','#2347c8','#0a1040']:['#03211a','#1c9a68','#052b20']).forEach((v,i)=>g.addColorStop(i/2,v));c.fillStyle=g;c.fillRect(0,0,W,H);
  // 走る光の筋
  c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const q=Math.sin(i*91.7)*43758.5,r=q-Math.floor(q),q2=Math.sin(i*37.3)*9631.7,r2=q2-Math.floor(q2),L=180+r2*460,x=((r*W*1.7+t*(1500+r2*1500))%(W+L*2))-L;const X=R?x:W-x-L,y=cy-h-sl+(i/46)*(h*2+sl*2);
    g=c.createLinearGradient(X,0,X+L,0);const cl=R?'170,200,255':'180,255,220',a=.12+.4*r2;g.addColorStop(R?0:1,`rgba(${cl},0)`);g.addColorStop(R?1:0,`rgba(${cl},${a})`);c.fillStyle=g;c.fillRect(X,y,L,1.5+r*7)}
  c.globalCompositeOperation='source-over';
  const z=1.42+u*.07,f=FACE[k],px=W*(R?.36:.62)-s*u*26+rnd(-1.5,1.5),py=cy+6+rnd(-1.5,1.5);
  c.drawImage(art,px+(art.ox-f[0])*z,py+(art.oy-f[1])*z,art.width/2.5*z,art.height/2.5*z);
  // 目が光る
  const e=clamp((u-.3)/.12)*(1-.45*clamp((u-.5)/.5));if(e>0){c.globalCompositeOperation='lighter';for(const [x,y]of EYES[k]){const X=px+(x-f[0])*z,Y=py+(y-f[1])*z,r=70*e;g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(255,255,240,.95)');g.addColorStop(.2,R?'rgba(150,190,255,.7)':'rgba(170,255,200,.7)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2);c.fillStyle=`rgba(255,255,255,${e})`;c.beginPath();c.ellipse(X,Y,150*e,2.6,0,0,TAU);c.fill()}c.globalCompositeOperation='source-over'}
  c.restore();
  c.lineWidth=9;c.strokeStyle='#e8c268';c.beginPath();c.moveTo(0,cy-h+sl*s);c.lineTo(W,cy-h-sl*s);c.moveTo(0,cy+h+sl*s);c.lineTo(W,cy+h-sl*s);c.stroke();c.lineWidth=2;c.strokeStyle='#fffbe0';c.stroke();
  // 名
  const n=clamp((u-.18)/.14);if(n>0&&out<1){const S=mix(2.2,1,ease(n));c.globalAlpha=n*(1-out);c.translate(W*(R?.80:.17),cy);c.scale(S,S);c.rotate(-s*.03);c.font='150px "Yuji Boku","Hiragino Mincho ProN",serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    (R?'雷神':'風神').split('').forEach((v,i)=>{const y=(i-.5)*148;c.strokeStyle='#120a07';c.lineWidth=24;c.strokeText(v,0,y);c.fillStyle='#fff3d8';c.fillText(v,0,y)})}
  c.restore()}
