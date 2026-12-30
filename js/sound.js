// 音: 吹雪=風神、雷=雷神、太鼓=ぶつかり合い
const SND=(()=>{
  const F=['wind','thunder1','thunder2','don1','don2','ko','fin'],raw={},buf={};let ac=null,master,wg,wf,ws=null,last=-9,lv=-1,th=[];
  // 音は1つのデータにまとめてある(素材を単体で配らないため)。[開始, 長さ]
  const AT={"wind": [0, 336919], "thunder1": [336919, 141106], "thunder2": [478025, 141106], "don1": [619131, 33062], "don2": [652193, 31391], "ko": [683584, 15508], "fin": [699092, 58558]};
  const bank=fetch('sound/bank.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return null;const u=new Uint8Array(b);for(let i=0;i<u.length;i++)u[i]^=(i*31+77)&255;return b}).catch(()=>null);
  for(const n of F)raw[n]=bank.then(b=>b&&b.slice(AT[n][0],AT[n][0]+AT[n][1]));
  const vol={thunder1:.55,thunder2:.62,don1:.95,don2:.85,ko:.7,fin:1.15};
  function windOn(){if(ws||!buf.wind)return;ws=ac.createBufferSource();ws.buffer=buf.wind;ws.loop=true;ws.loopStart=.5;ws.loopEnd=19.5;ws.connect(wf);ws.start(0,.5+Math.random()*12)}
  return{
    unlock(){ // iPadは指で押した瞬間にしか音を始められない
      if(ac){if(ac.state!=='running')ac.resume();return}
      const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
      ac=new A();ac.resume();const cp=ac.createDynamicsCompressor();cp.threshold.value=-9;cp.knee.value=8;cp.ratio.value=10;cp.attack.value=.004;cp.release.value=.18;
      master=ac.createGain();master.gain.value=.8;master.connect(cp);cp.connect(ac.destination);
      wf=ac.createBiquadFilter();wf.type='lowpass';wf.frequency.value=1200;wg=ac.createGain();wg.gain.value=0;wf.connect(wg);wg.connect(master);
      for(const n of F)raw[n].then(b=>b&&new Promise((ok,ng)=>ac.decodeAudioData(b,ok,ng))).then(b=>{if(b){buf[n]=b;if(n==='wind')windOn()}}).catch(()=>{});
      document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume())},
    // 力が増すほど、大きく・鋭く・速く
    wind(g,pw=1){if(!ac||Math.abs(g-lv)<.006)return;lv=g;const n=ac.currentTime;wg.gain.setTargetAtTime(g,n,g?.12:.45);wf.frequency.setTargetAtTime(700+11000*pw*pw,n,.15);if(ws)ws.playbackRate.setTargetAtTime(.88+.34*pw,n,.2)},
    play(n,v=1,rate=1){if(!ac||!buf[n])return;const s=ac.createBufferSource(),g=ac.createGain(),now=ac.currentTime;s.buffer=buf[n];s.playbackRate.value=rate;g.gain.value=vol[n]*v;s.connect(g);g.connect(master);s.start();
      if(n[0]==='t'){for(const o of th)o.gain.setTargetAtTime(0,now,.35);th=[g]}return true},
    thunder(n,v,rate){if(!ac||ac.currentTime-last<.7)return;last=ac.currentTime;this.play(n,v,rate)},
    hush(t=.5){if(ac)for(const o of th)o.gain.setTargetAtTime(0,ac.currentTime,t);th=[];last=-9}}
})();
