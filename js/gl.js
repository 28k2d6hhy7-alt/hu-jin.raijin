// WebGL: 燭台に照らされる金箔、原作から切り出した風神・雷神、光る風と雷
const COMMON=`precision highp float;
uniform float t;uniform vec2 S;uniform vec4 candle;   // xyz=位置 w=明るさ
uniform vec4 b1p,b2p;uniform vec2 dm;uniform vec4 wv;uniform vec2 wa;uniform vec3 b1c,b2c,amb;
float h1(float n){return fract(sin(mod(n,911.3)*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
// 衝撃波が通ると絵がゆがむ
vec2 warp(vec2 p){vec2 q=p-wv.xy;float r=max(length(q),1.);float a=(r-wv.z)/(26.+wv.z*.05),b=(r-wv.w)/(26.+wv.w*.05);return q/r*(a*exp(-a*a)*wa.x+b*exp(-b*b)*wa.y)*40.;}
vec3 tone(vec3 c){c=max(c,0.);return pow(1.-exp(-c*1.55),vec3(.4545));}
`;
const VS=`attribute vec2 a;uniform vec2 S;uniform vec4 rect;uniform vec4 xf;uniform vec2 piv;varying vec2 p;varying vec2 q;
void main(){vec2 s=mix(rect.xy,rect.zw,a);q=s;vec2 d=(s-piv)*xf.z;float c=cos(xf.w),n=sin(xf.w);p=piv+vec2(d.x*c-d.y*n,d.x*n+d.y*c)+xf.xy;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}`;
// 金箔: 一枚ごとに傾きの違う薄い金属。皺と箔足で反射が割れ、炎のゆらぎで動く
const FS_BG=COMMON+`varying vec2 p;uniform sampler2D tL,tR,fL,fR;uniform float k,gap;uniform vec4 shL,shR;
vec3 lit(vec3 L0,float I,vec3 C,vec3 alb,vec3 N,float g,vec3 V){vec3 L=L0-vec3(p,0.);float d2=dot(L,L);L=normalize(L);float at=I/(1.+d2/150000.);
  float nl=max(dot(N,L),0.),nh=max(dot(N,normalize(L+V)),0.);
  float sp=pow(nh,9.)*.34+pow(nh,42.)*1.35+pow(nh,190.)*3.4;
  return C*at*(alb*(.30+nl*.95)+g*vec3(1.,.70,.27)*sp*(.35+alb.r));}
void main(){float R=step(S.x*.5,p.x);vec2 o=vec2(R*(S.x*.5+gap),0.);vec2 q=(p-o)/k;{vec2 q0=q+warp(p)/k;q=vec2(clamp(q0.x,min(q.x,0.),max(q.x,941.)),max(q0.y,0.));}
  float edge=min(q.x,941.-q.x);if(edge<0.){gl_FragColor=vec4(.02,.012,.01,1);return;}
  float yy=q.y>1274.?2548.-q.y:q.y;vec2 u=vec2(q.x/941.,yy/1276.),e=vec2(1.6/941.,1.6/1276.);
  #define T(v) (R>.5?texture2D(tR,v).rgb:texture2D(tL,v).rgb)
  vec3 c=T(u);float lx=dot(T(u+vec2(e.x,0.))-T(u-vec2(e.x,0.)),vec3(.33)),ly=dot(T(u+vec2(0.,e.y))-T(u-vec2(0.,e.y)),vec3(.33));
  vec3 alb=pow(c,vec3(2.2));float g=smoothstep(.22,.5,(c.r-c.b)/max(c.r,.01))*smoothstep(.34,.72,c.r);
  // 箔一枚ごとの傾き
  vec2 cq=q/81.+vec2(.13,.07)+(vn(q*.03)-.5)*.10,id=floor(cq)+R*40.;vec2 fc=fract(cq);
  vec2 tilt=(vec2(h2(id+3.),h2(id+71.))-.5)*.46;
  // 皺 (大きなうねり+細かな揉み)
  vec2 w=vec2(vn(q*.021+9.)-vn(q*.021+vec2(9.7,9.)),vn(q*.021+4.)-vn(q*.021+vec2(4.,4.7)))*.34;
  float a0=vn(q*.13),b0=vn(q*.31+5.);w+=vec2(vn(q*.13+vec2(.35,0.))-a0,vn(q*.13+vec2(0.,.35))-a0)*.55+vec2(vn(q*.31+vec2(.4,5.*0.)+5.)-b0,vn(q*.31+5.+vec2(0.,.4))-b0)*.30;
  float fold=R>.5?230.:711.,ps=sign(q.x-fold)*(R>.5?-1.:1.);          // 屏風の折れ
  float pt=(R>.5?(q.x<fold?.20:-.07):(q.x>fold?-.20:.07));
  vec3 N=normalize(vec3(tilt+w+vec2(-lx,-ly)*1.5+vec2(pt,0.),1.));
  vec3 V=normalize(vec3(S.x*.5,S.y*.42,820.)-vec3(p,0.));
  float seam=smoothstep(.030,.0,min(min(fc.x,1.-fc.x),min(fc.y,1.-fc.y)));alb*=1.+seam*.22*g;
  // 人物の影 (炎と反対側へ落ちる)
  vec2 dir=(p-candle.xy);dir=dir/(length(dir)+80.)*15.;vec4 sh=R>.5?shR:shL;vec2 sq=((p-dir-sh.xy)/sh.z)/k;
  float s=0.;if(sh.w>.01&&sq.x>0.&&sq.x<941.&&sq.y>0.&&sq.y<1276.){vec2 v=sq/vec2(941.,1276.);vec2 r=vec2(5./941.,5./1276.);
    if(R>.5)s=(texture2D(fR,v).a+texture2D(fR,v+r).a+texture2D(fR,v-r).a+texture2D(fR,v+r*vec2(1,-1)).a)*.25;else s=(texture2D(fL,v).a+texture2D(fL,v+r).a+texture2D(fL,v-r).a+texture2D(fL,v+r*vec2(1,-1)).a)*.25;}
  vec3 col=alb*amb*(R>.5?1.:1.);
  col+=lit(candle.xyz,candle.w,vec3(1.,.72,.40)*2.5,alb,N,g,V)*(1.-s*.62*sh.w);
  if(b1p.w>.01)col+=lit(b1p.xyz,b1p.w,b1c,alb,N,g,V);if(b2p.w>.01)col+=lit(b2p.xyz,b2p.w,b2c,alb,N,g,V);
  col*=R>.5?dm.y:dm.x;col*=1.-.55*exp(-abs(q.x-fold)/7.);col*=.30+.70*smoothstep(0.,16.,edge);
  gl_FragColor=vec4(tone(col),1);}`;
// 人物: 原作の図像をそのまま、腕・風袋・天衣だけをゆがませて動かす
const FS_FIG=COMMON+`varying vec2 p,q;uniform sampler2D tex;uniform float k,who,en,aw,fa;uniform vec2 org;uniform vec3 hit;uniform float dimv;
vec2 rot(vec2 v,vec2 c,float a){v-=c;float s=sin(a),o=cos(a);return c+vec2(v.x*o-v.y*s,v.x*s+v.y*o);}
void main(){vec2 u=(q-org+warp(p))/k;
  if(who<.5){float w=smoothstep(600.,940.,u.x);u.y+=sin(u.x*.017-t*3.2)*8.*w*(1.+en);u.x+=sin(u.y*.02+t*2.4)*4.*w;
    float a=1.-smoothstep(70.,165.,distance(u,vec2(195.,285.)));u=rot(u,vec2(275.,205.),a*(hit.x*.34+sin(t*2.1)*.02));
    float b=1.-smoothstep(75.,190.,distance(u,vec2(625.,620.)));u=rot(u,vec2(530.,430.),-b*(hit.y*.26+sin(t*2.1+2.)*.02));
    float hr=1.-smoothstep(60.,150.,distance(u,vec2(430.,200.)));u.x+=sin(u.y*.05+t*4.)*2.*hr;}
  else{vec2 c=vec2(500.,335.),v=u-c;float r=length(v),w=smoothstep(195.,330.,r)*smoothstep(440.,250.,u.y);
    float inf=en*.105+hit.z*.035+sin(t*2.)*.008;u=c+v/(1.+w*inf);
    float hr=1.-smoothstep(50.,140.,distance(u,vec2(470.,235.)));u+=vec2(sin(u.y*.05+t*5.),sin(u.x*.04+t*4.))*2.4*hr;
    float e=1.-smoothstep(60.,130.,distance(u,vec2(290.,560.)));u.x+=sin(u.y*.045+t*7.)*5.*e*(1.+en*1.5);
    float g=smoothstep(800.,930.,u.x);u.y+=sin(u.x*.03+t*4.)*5.*g;}
  vec2 uv=u/vec2(941.,1276.);if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){discard;}
  vec4 c=texture2D(tex,uv);
  // 覚醒: 輪郭の外へにじむ光と、内側のふちの照り
  float ga=c.a;vec3 gc=who<.5?vec3(.16,.40,1.6):vec3(.16,1.15,.62);
  if(aw>.01){ga=0.;float gb=0.;for(int i=0;i<8;i++){float an=float(i)*.7854+.3;vec2 d=vec2(cos(an),sin(an))/vec2(941.,1276.);ga+=texture2D(tex,uv+d*7.).a;gb+=texture2D(tex,uv+d*(19.+8.*vn(u*.03+vec2(0.,t*5.)))).a;}ga/=8.;gb/=8.;
    float hz=smoothstep(941.,900.,u.x)*smoothstep(0.,14.,u.y);float o=clamp(ga*.75+gb*.55,0.,1.)*aw*hz;
    if(c.a<.01){if(o<.01)discard;vec3 g=tone(gc*(1.1*gb+2.2*ga*ga));gl_FragColor=vec4(g*o,o*.55)*fa;return;}}
  else if(c.a<.01)discard;
  c.rgb/=max(c.a,.01);
  float ed=who<.5?smoothstep(941.,915.,u.x):1.;if(who>.5)ed=smoothstep(0.,10.,u.y);
  vec3 alb=pow(c.rgb,vec3(2.2));
  vec3 L=candle.xyz+vec3(0,0,120)-vec3(p,20.);float at=candle.w/(1.+dot(L,L)/330000.);
  vec3 col=alb*(amb*1.9+vec3(1.,.80,.56)*at*2.0);
  L=b1p.xyz-vec3(p,20.);col+=alb*b1c*b1p.w*1.1/(1.+dot(L,L)/150000.);L=b2p.xyz-vec3(p,20.);col+=alb*b2c*b2p.w*1.1/(1.+dot(L,L)/150000.);
  col*=who<.5?dm.x:dm.y;col+=alb*(who<.5?vec3(.35,.5,1.):vec3(.5,.9,.7))*en*.55*dimv;
  col+=aw*(gc*(1.-ga)*2.4+alb*gc*(.55+.25*sin(t*17.+u.y*.02)));
  float a=c.a*ed*fa;gl_FragColor=vec4(tone(col)*a,a);}`;
// 風と雷。面の向きを計算して、照り返しとふちの光をつける
const FS_FX=COMMON+`varying vec2 p;uniform float mode,pw,rad,al;uniform vec2 A,B;
#define PI 3.14159265
const vec3 LD=vec3(-.42,-.62,.66);
float jag(float x,float s){float i=floor(x),f=x-i;return mix(h1(i+s*17.3),h1(i+1.+s*17.3),f)-.5;}
float bo(float u,float s){return jag(u*5.,s)+jag(u*13.,s+3.)*.52+jag(u*31.,s+7.)*.24;}
vec3 env(vec3 n){ // 映りこみ: 上は明るい空、下は金地
  float y=-n.y;vec3 c=mix(vec3(.55,.33,.10),vec3(.16,.22,.30),smoothstep(-.5,.1,y));c=mix(c,vec3(1.1,1.15,1.2),smoothstep(.35,.62,y));return c+vec3(1.6)*smoothstep(.93,.985,dot(n,LD));}
vec4 bolts(float u,float d,float L){vec3 c=vec3(0);float a=0.;float ev=.10+pow(max(4.*u*(1.-u),0.),.6);if(u<-.02||u>1.02)return vec4(0);
  for(int i=0;i<7;i++){float f=float(i);if(f>1.2+pw*3.6)break;float s=f*5.7+floor(t*13.+f*.43)*1.31;float am=(i==0?26.:44.+f*13.)*(.55+pw)*ev;
    float q=L/430.;float o=bo(u*q,s)*am,o2=bo((u+.006)*q,s)*am,sl=(o2-o)/(.006*L);float w=(i==0?8.5+pw*9.:2.2+3.*h1(s+9.))*(.45+.55*min(1.,u*4.+.25));
    float n=(d-o)/sqrt(1.+sl*sl)/w,m=abs(n);
    float halo=exp(-m*(i==0?.42:.55));c+=vec3(.05,.13,.75)*halo*(i==0?.8:.32);a=max(a,halo*.45);
    if(m<1.){float z=sqrt(1.-n*n);vec3 nn=normalize(vec3(-sl*n*.4,n,z));float sp=pow(max(dot(nn,normalize(LD+vec3(0,0,1))),0.),26.);
      vec3 t3=mix(vec3(.02,.06,.75),vec3(.62,.80,1.5),pow(z,2.2))+vec3(2.2)*sp+env(nn)*.35;float k=smoothstep(1.,.72,m);c=mix(c,t3*1.35,k);a=max(a,k);}}
  float ed=smoothstep(-.02,.07,u)*smoothstep(1.02,.97,u);return vec4(c,a)*ed;}
// つやのある帯: x=帯を横切る位置(-1..1) 
vec3 gloss(float x,vec3 base,vec3 axis,float back){float z=sqrt(max(0.,1.-x*x));vec3 n=normalize(axis*x+vec3(0,0,1)*z*.9+vec3(0,.0,.05));
  float df=.35+.65*max(dot(n,LD),0.),sp=pow(max(dot(n,normalize(LD+vec3(0,0,1))),0.),34.),fr=pow(1.-z,2.2);
  return (base*df+env(n)*(.16+.42*fr)+vec3(2.8,2.9,2.6)*sp+base*fr*.6)*mix(1.,.30,back);}
vec4 galef(float u,float d,float L){if(u<0.||u>1.03)return vec4(0);float Rr=mix(10.,58.+92.*pw,pow(u,.72));d+=sin(u*9.-t*7.)*9.*u;
  float x=u*L/ (70.+30.*pw);float wob=(fbm(vec2(x*1.4-t*5.,d*.012))-.5);float v=d/(Rr*(1.+wob*.45));vec4 o=vec4(0);
  float rim=exp(-max(abs(v)-1.,0.)*4.);o=vec4(vec3(.25,.62,.48)*rim*.26,rim*.20);
  if(abs(v)<1.){float th=asin(v)/PI;
    for(int s=0;s<2;s++){float bk=s==0?1.:0.;float ph=(bk>.5?.37-th*.6:th)*1.7+u*(bk>.5?.8:1.05)-t*1.9+wob*.30;
      float id=floor(ph*2.),f=fract(ph*2.)*2.-1.;float n=vn(vec2(id*7.3,x*.9-t*3.4+id));float w=.22+.74*n;
      float xx=f/w;if(abs(xx)<1.){float m=mod(id,3.);vec3 base=m<.5?vec3(.62,.70,.62):m<1.5?vec3(.02,.30,.17):vec3(.07,.50,.33);
        vec3 g=gloss(xx,base,normalize(vec3(.75,.66,0.)),bk);float k=smoothstep(1.,.80,abs(xx))*(bk>.5?.8:.97)*smoothstep(1.,.93,abs(v));o.rgb=mix(o.rgb,g,k);o.a=max(o.a,k);}}}
  // 外へ飛び出す細い筋
  for(int i=0;i<5;i++){float f=float(i);float yy=(h1(f*3.1)-.5)*2.5*Rr+sin(u*7.+f*2.-t*4.)*13.;float w=(2.+3.*pw)*(.5+h1(f));float m=(d-yy)/w;float sg=smoothstep(.25,.6,vn(vec2(u*4.-t*4.2+f*9.,f)));if(abs(m)<1.){float k=smoothstep(1.,.6,abs(m))*sg;o.rgb=mix(o.rgb,gloss(m,vec3(.8,.95,.86),vec3(0,1,0),0.),k);o.a=max(o.a,k);}}
  o*=smoothstep(0.,.05,u)*smoothstep(1.03,.88,u);return o;}
// 玉: 灼熱の芯を、青と緑のプラズマの膜と金の円環が取り巻く。pw=鼓動
vec4 disc(vec2 q,float front){float a=-.30+sin(t*.7)*.10;vec2 d=vec2(q.x*cos(a)-q.y*sin(a),(q.x*sin(a)+q.y*cos(a))*3.6);if((d.y>0.?1.:0.)!=front)return vec4(0);
  float e=length(d),an=atan(d.y,d.x);float m=smoothstep(1.16,1.32,e)*smoothstep(2.75,1.5,e);if(m<.01)return vec4(0);
  float n=vn(vec2(e*15.,sin(an*.5+t*2.)*2.))*.6+vn(vec2(e*34.,an*1.5-t*6.))*.4;float st=smoothstep(.25,.85,n);float hot=smoothstep(2.2,1.2,e);
  vec3 c=mix(vec3(.75,.26,.04),vec3(2.4,1.75,.85),st*hot)*(.5+st)*(1.+.7*cos(an+t*2.4));c+=vec3(2.6,2.4,1.9)*pow(st,6.)*hot;return vec4(c,m*(.35+.65*st));}
vec4 orb(vec2 q){float r=length(q),an=atan(q.y,q.x);vec2 un=q/max(r,.001);vec3 side=mix(vec3(.05,.20,1.7),vec3(.04,1.15,.50),smoothstep(-.35,.35,un.x+(vn(un*2.+t)-.5)*.7));
  float fl=fbm(un*2.6+vec2(0.,0.)-un*(r*1.1-t*2.6)*.0+vec2(t*.8,-t*.6)+r*.9-t*2.2);float cor=pow(clamp(1.75+pw*.35-r+fl*.9,0.,1.),2.2)*smoothstep(3.,1.1,r);
  float gl=.20/(r*r+.10)*smoothstep(3.3,.9,r);vec3 c=side*(cor*1.1+gl*.35)+vec3(1.4,.95,.40)*gl*.35;float a=clamp(cor*.9+gl*.5,0.,1.);
  float ry=pow(vn(vec2(an*9.+t*.6,t*2.)),5.)*smoothstep(3.3,.9,r);c+=vec3(1.5,1.3,.9)*ry*1.3;a=max(a,ry*.7);
  vec4 b=disc(q,0.);c=mix(c,b.rgb,b.a);a=max(a,b.a);
  float R=1.+(fbm(un*2.2+t*1.6)-.5)*.16;if(r<R){float z=sqrt(max(0.,1.-r*r/(R*R)));vec3 n=vec3(q/R,z);vec2 g=n.xy*(1.+.7*(1.-z));float w=t*.9;g=vec2(g.x*cos(w)-g.y*sin(w),g.x*sin(w)+g.y*cos(w));
    float f1=fbm(g*2.6+vec2(t*.7,-t*.5)+fbm(g*2.+t)*1.6),f2=fbm(g*5.2-vec2(t*1.1,t*.4)+f1*2.);float r1=pow(1.-abs(2.*f1-1.),9.),r2=pow(1.-abs(2.*f2-1.),11.);
    vec3 e=side*(.015+.09*f1*f1)+side*(r1*.9+r2*.35)+vec3(1.5,1.6,1.7)*(pow(r1,4.)*.9+pow(r2,3.)*.5);float fr=pow(1.-z,2.4);e+=side*fr*1.1+vec3(1.1)*pow(1.-z,8.);
    float hot=pow(z,mix(16.,8.,pw));e+=vec3(2.2,1.7,.95)*hot*(.45+.55*pw);float k=smoothstep(R,R*.95,r);c=mix(c,e,k);a=max(a,k);}
  b=disc(q,1.);c=mix(c,b.rgb,b.a);a=max(a,b.a);return vec4(c,a);}
float pn(float a,float N,float y){float x=(a/6.2831853+.5)*N,i=floor(x),f=x-i,j=floor(y),g=y-j;f=f*f*(3.-2.*f);g=g*g*(3.-2.*g);return mix(mix(h2(vec2(mod(i,N),j)),h2(vec2(mod(i+1.,N),j)),f),mix(h2(vec2(mod(i,N),j+1.)),h2(vec2(mod(i+1.,N),j+1.)),f),g);}
// 収束: 四方の光が筋になって中央へ吸い込まれる。pw=0..1
vec4 gather(vec2 q){float r=length(q),an=atan(q.y,q.x);vec2 un=q/max(r,1.);vec3 side=mix(vec3(.10,.30,1.9),vec3(.08,1.3,.60),smoothstep(-.3,.3,un.x));
  float x=r/640.,sw=an+.9*pw*log(max(r,8.)/60.);float s1=pn(sw,90.,x*3.+t*6.),s2=pn(sw,210.,x*5.+t*9.);
  float st=pow(s1,8.)*2.6+pow(s2,10.)*3.4;float m=smoothstep(1.,.35,x)*smoothstep(.0,.08,x)*smoothstep(0.,.18,pw);vec3 c=(side*1.5+vec3(.7)*st)*st*m;float a=clamp(st*m,0.,1.);
  for(int i=0;i<3;i++){float f=1.-fract(t*1.5+float(i)/3.);float rr=f*f*520.;float k=exp(-abs(r-rr)/(3.+rr*.022))*(1.-f)*pw;c+=(side+vec3(.5))*k*1.6;a=max(a,k);}
  float core=(18.+46.*pw*pw)*(1.+.12*sin(t*40.));float g=core*core/(r*r+core*core*.16);c+=vec3(1.9,1.7,1.3)*g*.55*pw+side*g*.35;a=max(a,clamp(g*.6*pw,0.,1.));
  float fx=exp(-abs(q.y)/(2.+5.*pw))*exp(-abs(q.x)/(90.+330.*pw))*pw;c+=(vec3(1.2)+side*.6)*fx;a=max(a,fx);return vec4(c,a);}
// 衝撃波の縁の照り。wv=中心と2つの半径、wa=それぞれの強さ
vec4 shock(){vec2 q=p-wv.xy;float r=length(q);vec3 side=mix(vec3(.12,.34,1.8),vec3(.10,1.3,.66),smoothstep(-90.,90.,q.x));vec3 c=vec3(0);float a=0.;
  for(int i=0;i<2;i++){float R=i==0?wv.z:wv.w,s=i==0?wa.x:wa.y;if(s<.01)continue;float d=r-R;float w=5.+R*.012;float e=exp(-abs(d)/w)*s,tr=(d<0.?exp(d/(34.+R*.16)):0.)*s;float n=.65+.7*vn(vec2(atan(q.y,q.x)*9.,R*.01));c+=vec3(2.1,2.,1.7)*e*n+side*(tr*.75+e*1.1)*n;a=max(a,clamp(e+tr*.5,0.,1.));}
  return vec4(c,a);}
vec4 ringT(vec2 q){float r=length(q)/rad,an=atan(q.y,q.x)/(2.*PI)+.5;vec3 c=vec3(0);float a=0.;
  float g=exp(-abs(r-1.)*mix(11.,5.,pw))*pw;c+=vec3(.14,.30,1.3)*g*.9;a=g*.6;
  for(int i=0;i<6;i++){float f=float(i);if(f>1.+pw*5.)break;float s=f*3.7+floor(t*11.+f*.37)*1.7;float x=an*22.;float i0=floor(x),fx=x-i0;
    float j=mix(h1(mod(i0,22.)+s*17.),h1(mod(i0+1.,22.)+s*17.),fx)-.5;float y=an*61.;float i1=floor(y);j+=(mix(h1(mod(i1,61.)+s*7.),h1(mod(i1+1.,61.)+s*7.),y-i1)-.5)*.5;
    float o=1.+.05*f*pw+j*(.10+.26*pw);float on=smoothstep(.30,.48,vn(vec2(an*5.+s,s)));float w=(1.6+3.6*h1(s+2.)*(.4+pw))/rad;float m=abs(r-o)/w;
    float ha=exp(-m*.5)*on;c+=vec3(.2,.4,1.3)*ha*.8;float k=smoothstep(1.,.4,m)*on;c=mix(c,vec3(1.5,1.7,2.),k);a=max(a,max(k,ha*.7));}
  for(int i=0;i<5;i++){float f=float(i);if(f>pw*6.-1.)break;float s=f*9.1+floor(t*9.+f*.31)*2.3;float da=fract(an-h1(s)+.5)-.5;float L=1.+(.35+.75*pw)*h1(s+4.);
    float d=da*2.*PI*r+jag(r*9.,s)*.22+jag(r*25.,s+2.)*.08;float w=(3.6*max(L-r,0.)/(L-1.)+.6)/rad;float on=step(.98,r)*step(r,L);float m=abs(d)/w;float ha=exp(-m*.45)*on;c+=vec3(.2,.4,1.3)*ha;float k=smoothstep(1.,.4,m)*on;c=mix(c,vec3(1.6,1.8,2.1),k);a=max(a,max(k,ha*.8));}
  return vec4(c,a);}
vec4 ringW(vec2 q){float r=length(q)/rad,an=atan(q.y,q.x);float ext=1.15+1.25*pw;vec4 o=vec4(0);float g=exp(-abs(r-1.05)*mix(9.,4.,pw))*pw;o=vec4(vec3(.30,.85,.60)*g*.55,g*.42);
  if(r<.97||r>ext+.1)return o;float wob=fbm(q*.012+t*.7)-.5;float ph=an/(2.*PI)*4.+log(r)*3.1-t*1.9+wob*.5;float sp=2.;float id=floor(ph*sp),f=fract(ph*sp)*2.-1.;id=mod(id,8.);
  float n=vn(vec2(id*5.1,log(r)*6.-t*2.));float w=(.24+.76*n)*smoothstep(ext,1.05,r);float x=f/max(w,.01);
  if(abs(x)<1.&&w>.04){float m=mod(id,3.);vec3 b=m<.5?vec3(.62,.70,.62):m<1.5?vec3(.02,.28,.16):vec3(.06,.46,.30);vec2 nr=normalize(q);vec3 gl=gloss(x,b,normalize(vec3(nr*.7+vec2(-nr.y,nr.x)*.7,0.)),0.);
    float k=smoothstep(1.,.78,abs(x))*smoothstep(.97,1.04,r);o.rgb=mix(o.rgb,gl,k);o.a=max(o.a,k*.95);}
  return o;}
// 湧き上がる気: 境目(A.x)の左は電撃、右は風。下から立ちのぼり、上辺にも渦まく。B=左右の強さ
float wf(vec2 s){float w=sin(s.y*.0085+t*2.3+s.x*.004)*26.+sin(s.y*.019+t*3.7)*9.;return vn(vec2((s.x+w)*.021,s.y*.0019+t*.75))*.66+vn(vec2((s.x+w*1.5)*.058+5.,s.y*.0034+t*1.35))*.34;}
vec4 surge(){float yb=(S.y-p.y)/S.y,yt=p.y/S.y;float sd=smoothstep(-26.,26.,p.x-A.x+(vn(vec2(p.y*.02,t*3.))-.5)*90.);float st=mix(B.x,B.y,sd)*pw;
  float tg=.62+.75*vn(vec2(p.x*.011+sd*40.,t*1.5))+.35*vn(vec2(p.x*.035,t*3.1));
  float lo=smoothstep(1.,.12,yb/(.40*st*tg+.02)),hi=smoothstep(1.,.10,yt/(.24*st*tg+.02));float m=max(lo,hi*.85);if(m<.004)return vec4(0);
  float dir=lo>=hi*.85?1.:-1.;vec2 s=vec2(p.x,p.y*dir);vec4 o=vec4(0);
  if(sd<.99){float n=fbm(vec2(s.x*.0125,s.y*.0060+t*1.7)),n2=fbm(vec2(s.x*.026+9.,s.y*.013+t*2.9));float r=pow(1.-abs(2.*n-1.),20.),r2=pow(1.-abs(2.*n2-1.),24.);
    float g=pow(1.-abs(2.*n-1.),4.);vec3 c=vec3(.03,.10,.95)*(.55*m+g*1.2)+vec3(.45,.70,1.7)*(r+r2*.7)+vec3(1.5)*pow(r,3.);o+=vec4(c,clamp(.50*m+g*.5+r+r2*.6,0.,1.))*(1.-sd);}
  if(sd>.01){float n=wf(s),dx=wf(s+vec2(3.,0.))-n;float q=n*6.,f=fract(q)*2.-1.,id=mod(floor(q),3.);float w=.34+.40*vn(vec2(floor(q)*3.7,s.y*.006+t*2.4));float x=f/w,k=smoothstep(1.,.72,abs(x));
    vec3 b=id<.5?vec3(.42,.60,.50):id<1.5?vec3(.01,.26,.14):vec3(.02,.46,.28);vec3 g=gloss(clamp(x,-1.,1.),b,vec3(dx>0.?1.:-1.,.15,0.),0.);
    vec3 c=mix(vec3(.005,.17,.09)*(.5+m),g,k*.92);o+=vec4(c,mix(.42,.95,k))*sd;}
  return o*m;}
void main(){vec2 ax=B-A;float L=max(length(ax),1.);vec2 d=ax/L,q=p-A;vec4 c;
  if(mode<.5)c=bolts(dot(q,d)/L,dot(q,vec2(-d.y,d.x)),L);else if(mode<1.5)c=galef(dot(q,d)/L,dot(q,vec2(-d.y,d.x)),L);
  else if(mode<2.5)c=orb(q/rad);else if(mode<3.5)c=ringT(q);else if(mode<4.5)c=ringW(q);else if(mode<5.5)c=surge();else if(mode<6.5)c=gather(q);else c=shock();
  float a=clamp(c.a,0.,1.)*al;vec3 col=tone(c.rgb)*al;gl_FragColor=vec4(col*mix(a,1.,.35)/max(al,.001)*al,a);}`;

function makeGL(cv,imgs){const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return null;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const prog=fs=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}};
  const P={bg:prog(FS_BG),fig:prog(FS_FIG),fx:prog(FS_FX)};
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  imgs.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    for(const [k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v])});
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const ID=[0,0,1,0];
  return{size(){gl.viewport(0,0,cv.width,cv.height)},draw(name,U){const g=P[name];gl.useProgram(g.p);name==='bg'?gl.disable(gl.BLEND):gl.enable(gl.BLEND);U={xf:ID,piv:[0,0],...U};
    for(const k in g.u){const [l,ty]=g.u[k],v=U[k];if(v===undefined)continue;ty===gl.FLOAT?gl.uniform1f(l,v):ty===gl.SAMPLER_2D?gl.uniform1i(l,v):ty===gl.FLOAT_VEC2?gl.uniform2fv(l,v):ty===gl.FLOAT_VEC3?gl.uniform3fv(l,v):gl.uniform4fv(l,v)}
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}}
