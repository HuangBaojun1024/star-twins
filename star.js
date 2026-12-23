const durations={"brake": 1.52, "go2": 0.72, "ears": 7.44, "win": 7.52, "pink": 1.84, "blue": 1.68, "wheel": 4.72, "bubble": 5.52, "laugh": 2.08, "bounce": 4.0, "glow": 6.16, "chase": 8.0, "found": 4.8, "demo": 2.32, "intro": 4.16, "stop": 1.04, "join": 7.12, "cake": 9.36, "duck": 0.56, "joke": 4.72, "team": 4.16, "sleep": 7.2, "touch": 5.36, "steer": 9.68, "ball": 8.64, "shield": 0.64, "rest": 9.28, "mid": 0.8, "banana": 5.84, "break": 6.08, "starlight": 5.52, "bye": 6.96, "rain": 7.36, "great": 2.88, "right": 0.64, "shoot": 5.84, "stop2": 0.72, "wow": 5.68, "magic": 3.68, "wowball": 4.96, "help": 3.28, "go": 0.56, "hit": 1.28, "left": 0.96, "again": 1.52, "moon": 6.24, "swap": 5.36, "car": 5.68, "lit": 4.24, "hello": 5.6, "rainTap": 5.84}
import * as motion from './motion.js'
import lines from './lines.js'
import {draw} from './draw.js'
const $=id=>document.getElementById(id)
const chapters=['双星变身','分屏追月','轮胎雨','手指散步','泡泡追击','月光击球','萤火归途']
const full=[80,300,300,150,330,330,310],short=[25,52,42,24,68,49,40]
const s={stage:-1,t:0,word:'',fx:[],team:0}
let atHit=0,paused=true,quick=false,solo=false,cam=false,prior=0,events=[],muted=false,ac,source,seq=0,busy=0,captionUntil=0,cmdAt=0,round=0,active=false,keys=new Map(),voices={},forced=false
function unlock(){ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{})}
function tone(f,d=.15,k=.05){
 if(muted||!ac)return
 let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime
 o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(k,a);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g);g.connect(ac.destination);o.start();o.stop(a+d)
}
function hush(){seq++;source?.stop();source=null;busy=0}
function load(k){return voices[k]??=fetch('audio/'+k+'.m4a').then(r=>{if(!r.ok)throw Error();return r.clone().arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>fetch('voice/'+k+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b))).catch(()=>{delete voices[k];return null})}
function caption(str,time=3){$('caption').textContent=str;captionUntil=s.t+time}
async function say(k,show=true){
 hush()
 if(show)$('caption').className=["hello", "magic", "touch", "cake", "rainTap", "rest", "chase", "shoot", "found", "ears", "night", "bye", "pink", "great", "help", "right", "duck", "hit", "stop", "go2", "car", "brake", "lit", "starlight", "wow", "laugh", "bounce", "bubble"].includes(k)?'pony':'captain'
 if(show)caption(lines[k],Math.max(2,lines[k].length/4))
 if(muted)return
 let ticket=seq;busy=s.t+1.8
 const buf=await load(k)
 if(!buf||ticket!==seq||paused)return
 source=ac.createBufferSource();source.buffer=buf;source.connect(ac.destination);source.start()
 busy=s.t+buf.duration+.16
 if(show)captionUntil=busy+.4
}
function menu(title,detail,opts){
 paused=true;hush();release()
 $('overlay').hidden=false;$('title').textContent=title;$('detail').textContent=detail
 $('options').replaceChildren()
 for(const [label,cb] of opts){
  let b=document.createElement('button');b.textContent=label
  b.onclick=()=>{unlock();cb()};$('options').append(b)
 }
}
function home(){
 paused=true;hush();motion.close();s.stage=-1;release()
 $('home').hidden=false;$('play').hidden=$('overlay').hidden=true
}
function resume(){
 paused=false;$('overlay').hidden=true;prior=performance.now()
 if(s.spoken&&s.t<s.remind)say(s.spoken)
 else if(s.cue)say(s.cue,false)
}
function pause(){
 if(paused)return
 menu('中场休息',motion.info()+'　·　两人各站画面一侧\n'+chapters[s.stage]+'　'+clock(s.len-s.t),[
 ['继续玩',resume],[muted?'打开声音':'关闭声音',()=>{muted=!muted;resume()}],
 [cam?'重开相机':'开启体感',()=>{cam=true;motion.open();resume()}],['只用触屏',()=>{cam=false;motion.close();resume()}],
 ['重玩本关',()=>enter(s.stage)],['回首页',home]])
}
function finish(){
 motion.close()
 const scores=s.players.map(p=>p.points)
 try{localStorage.setItem('stars:last',JSON.stringify({scores,quick,solo,stage:s.stage}))}catch{}
 menu(solo?'双星训练完成':'月亮到家啦！','蓝星　★ '+scores[0]+'　　　粉星　★ '+scores[1]+'\n'+(solo?'再试试另一项挑战吧':'下一集预告　谁咬了恐龙的早饭？'),[['回首页',home],['游戏厅',arcade]])
}
function arcade(){
 menu('双人游戏厅','选一关 · 每局 90 秒 · 触屏或体感',[
 ...[1,2,4,5].map(i=>[chapters[i],()=>menu(chapters[i],'两人各玩一边，按住或点按发光的按钮。',[['双人体感',()=>start(true,i)],['双人触屏',()=>start(false,i)],['返回',arcade]])]),['回首页',home]])
}
function start(camera,part=0){
 unlock();cam=camera;solo=!!part
 if(cam)motion.open()
 $('home').hidden=true;$('play').hidden=false
 s.players=[0,1].map(()=>({points:0}))
 for(const k of ['go','go2','stop','stop2','duck','shield','hit'])load(k)
 enter(part)
}
function next(){
 if(solo||s.stage===6)return finish()
 enter(s.stage+1)
}
function clock(left){let t=Math.ceil(Math.max(0,left));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function at(t,fn){events.push({t,fn})}
function script(t,...list){for(let k of list){
 at(t,()=>{s.spoken=k;s.remind=s.t+Math.max(2,lines[k].length/4);say(k)})
 t+=durations[k]+.45
 }return t}
function enter(stage){
 if(stage>=7)return finish()
 paused=false;atHit=0;hush();release();$('overlay').hidden=true
 Object.assign(s,{stage,t:0,len:solo?90:(quick?short:full)[stage],word:'',won:false,began:0,duration:1,fx:[],team:0,driver:1,car:0,lane:0,obstacle:null,target:0,cue:'',spoken:'',remind:0,round:0,swap:false,cmd:'',outro:false,shot:null,angle:0})
 s.players=s.players.map(({points})=>({points,held:false,move:false,dist:0,last:-10,manual:-10,action:'',actionEnd:0,glow:0,ok:false,joined:false,tap:0,waveAt:-1,lastWave:-1,leanReady:true}))
 prior=performance.now();active=false;events=[];round=0;cmdAt=0
 $('play').dataset.stage=stage;$('name').textContent=chapters[stage];$('cam').style.visibility=stage===3?'hidden':'visible'
 caption('');pads()
 let startAt=0
 if(stage===0){
  startAt=script(.12,'intro','hello','join')
  if(!quick)script(36,'lit')
 }else if(stage===1)startAt=script(.12,'car','touch','demo','go','brake','stop')
 else if(stage===2)startAt=script(.12,'rain','rainTap')
 else if(stage===3)startAt=script(.12,'rest')
 else if(stage===4){
  startAt=script(.12,'chase','steer','shoot')
  const middle=(startAt+s.len-6)/2
  at(middle,()=>{s.swap=true;s.driver=0;s.shot=null;s.obstacle=null;s.lane=0;s.word='交换！';say('swap');pads();cmdAt=middle+6})
  at(middle+6,()=>{s.swap=false;s.word='';s.round=0})
 }else if(stage===5)startAt=script(.12,'found','ball')
 else if(stage===6){
  startAt=script(.12,'moon','glow')
  at(s.len-15,()=>{s.outro=true;s.cmd='';s.word='到家啦！';s.cue='';say('win');burst(600,380,'#ffdb66',44)})
  at(s.len-8,()=>say('bye'))
 }
 if(stage===1&&!solo)s.len+=Math.max(-10,s.carry||0);s.start=startAt;s.asides=(quick||solo)&&[3,4,6].includes(stage)?[]:[[],['cake','wheel','lit'],['joke','wow','banana','laugh'],['break','sleep'],['bubble','wow'],['ears','bounce','wowball'],['starlight','team']][stage].slice()
 if(stage===4)s.asides=[]
 s.asideAt=startAt+(s.len-startAt)/(s.asides.length+1)
 at(startAt,()=>{active=true;cmdAt=s.t})
 events.sort((a,b)=>a.t-b.t)
}
function release(){keys.clear();for(const p of s.players||[])p.held=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
function pads(){
 release()
 s.players.forEach((p,i)=>{
 const el=$('p'+i);el.replaceChildren()
 const specs=[[['star','✦  点亮']],[['hold','▲  按住开车']],[['duck','↓  低头'],['shield','◈  盾牌']],[],s.driver===i?[['left','◀'],['right','▶']]:[['shoot','◎  发射']],[['hit','✦  拍球']],[['hold','✦  按住飞']]][s.stage]
 for(let [k,txt] of specs){
 const b=document.createElement('button');b.textContent=txt;b.dataset.key=k
 b.onpointerdown=e=>{
 e.preventDefault();if(paused)return
 unlock();b.setPointerCapture(e.pointerId);keys.set(e.pointerId,b);b.classList.add('held')
 p.manual=s.t;input(i,k)
 }
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
 if(!keys.delete(e.pointerId))return
 if(![...keys.values()].includes(b)){b.classList.remove('held');if(k==='hold'){p.held=false;p.manual=s.t}}
 }
 el.append(b)
 }
 })
}
function burst(x,y,col,n=16){for(let j=0;j<n;j++)s.fx.push({x,y,col,u:Math.random()*400-200,v:-80-Math.random()*230,life:.6+Math.random()*.45})}
function point(i,x=300+i*600,y=450){
 let p=s.players[i];p.points++;p.glow=s.t+.7;tone(i?880:660,.28);burst(x,y,i?'#ffb3eb':'#7dffff')
}
function input(i,k){
 let p=s.players[i],t=s.t
 if(k==='hold'){p.held=true;return}
 if(k==='star'){
 if(!p.joined){p.joined=true;point(i);$('p'+i).firstChild.textContent='★  已就绪'}
 else if(t-p.last>.55){burst(300+i*600,400,'#ffe585');tone(480+Math.random()*300);p.last=t}
 return
 }
 if(k==='left'||k==='right'){if(!s.swap&&s.driver===i){s.lane=Math.max(-1,Math.min(1,s.lane+(k==='left'?-1:1)));tone(275)}return}
 if(k==='shoot'){
 if(s.swap||s.driver===i||s.shot)return
 s.shot={lane:s.lane,at:t};tone(495);return
 }
 p.action=k;p.actionEnd=t+(k==='hit'?.44:1.5);p.tap=t;tone(330,.09)
}
function victory(){
 if(s.stage!==0||s.won)return
 s.won=true;events=[];s.word='双星变身！';s.cue='';say('magic');burst(600,390,'#ffe349',60)
 s.len=s.t+5
}
function gesture(p,i,v){
 if(!v||s.t-p.manual<1.25||s.t<.5)return
 const t=s.t
 if(s.stage===0&&v.up&&!p.joined)input(i,'star')
 if(s.stage===2){
 if(v.duck){p.action='duck';p.actionEnd=t+.35}
 else if(v.shield){p.action='shield';p.actionEnd=t+.35}
 }
 if(s.stage===4&&i===s.driver){
 if(Math.abs(v.lean)<.17)p.leanReady=true
 if(Math.abs(v.lean)>.20&&(p.leanReady||t-p.last>.85)&&t-p.last>.35){
 input(i,v.lean<0?'left':'right');p.last=t;p.leanReady=false
 }
 }else if((s.stage===4||s.stage===5)&&v.wave&&v.at!==p.waveAt&&t-p.lastWave>.28){
 p.waveAt=v.at;p.lastWave=t;input(i,s.stage===4?'shoot':'hit')
 }
}
function challenge(){
 let t=s.t,g=s.stage
 if(s.asides.length&&t>=s.asideAt&&s.len-t>14&&(g!==4||Math.abs(t-(s.start+s.len-6)/2)>9)){
 let k=s.asides.shift();s.asideAt=t+(s.len-t)/(s.asides.length+1);say(k);cmdAt=t+durations[k]+.65;s.cue='';s.word='';s.cmd='';s.obstacle=null;return
 }
 round++;s.round++;s.players.forEach(p=>{p.ok=false;p.since=0})
 const level=Math.min(1,(t-s.start)/(s.len-s.start))
 s.began=t
 if([1,3,6].includes(g)){
 s.cmd=s.cmd==='go'?'stop':'go'
 if(g===6&&round%7===0)s.cmd='stop'
 s.cue=s.cmd+(round%4>1?'2':'')
 s.word=g===6&&t<s.len-15?'':(s.cmd==='go'?'Go!':'Stop!')
 say(s.cue,false)
 cmdAt=t+3.1+Math.random()*1.65
 }else if(g===2||g===5){
 s.cmd=g===5?'hit':(round%5===0||round%2?'duck':'shield')
 s.word=g===5?'拍！':s.cmd==='duck'?'低头 ↓':'开盾 ◈'
 s.duration=(g===5?3.2:4.7)-level*.94
 s.obstacle=true;cmdAt=t+s.duration+.6
 if(g===2||round%3===1){s.cue=s.cmd;if(g===2)say(s.cue,false);else atHit=t+.5*s.duration}
 }else if(g===4){
 s.target=[0,-1,1,0,1,-1][(s.round-1)%6];s.obstacle=true;s.duration=6-level*1.4;cmdAt=t+s.duration
 s.word=['◀ 左边','正前方','右边 ▶'][s.target+1]
 s.cue=['left','mid','right'][s.target+1];say(s.cue,false)
 }
}
function update(dt,now){
 let t=s.t+=dt,g=s.stage
 while(events.length&&events[0].t<=t)events.shift().fn()
 if(t>captionUntil)$('caption').textContent=''
 let poses=g===3?[]:motion.detect(now)
 if(motion.info().includes('触屏')&&cam&&$('cam').hidden){cam=false;caption(motion.info())}
 if(g===0&&active&&!s.won){
 if(s.players.every(p=>p.joined)&&t>=busy)victory()
 else if(t>s.len-5){s.len=t+5;if(t>busy+8)say('join')}
 }
 if(g!==0&&active&&!s.swap&&!s.outro&&t>=cmdAt&&t>=busy&&(g!==6||s.len-t>16.4)&&(g!==4||Math.abs(t-(s.start+s.len-6)/2)>1.2))challenge()
 s.phase=(t-s.began)/s.duration
 if(g===4&&s.swap)s.shot=null
 if(g===5&&atHit&&t>=atHit){atHit=0;say('hit',false)}
 for(let i=0;i<2;i++){
 let p=s.players[i],v=poses[i];gesture(p,i,v)
 p.move=p.held||!!(v?.up&&t-p.manual>1.25)
 if(!active&&g===1&&s.spoken==='go')p.move=true
 if(p.move)p.dist+=dt
 if(t>p.actionEnd)p.action=''
 if(active&&!s.outro&&!p.ok){
 if([1,6].includes(g)&&s.cmd){
 p.since=p.move===(s.cmd==='go')?p.since+dt:0
 if(p.move)p.started=true
 if(p.since>.55&&(s.cmd==='go'||p.started)){p.ok=true;p.started=s.cmd==='go';point(i)}
 }
 if(g===2&&s.obstacle&&s.phase>.12&&s.phase<1.07&&p.action===s.cmd){p.ok=true;point(i)}
 if(g===5&&s.obstacle&&s.phase>.49&&s.phase<1.12&&p.action==='hit'){p.ok=true;s.team++;point(i,300+600*i,500)}
 }
 for(let b of $('p'+i).children){
 let k=b.dataset.key
 const lit=g===0?!p.joined:g===1?s.cmd==='go'&&!p.ok:g===2?s.obstacle&&!p.ok&&k===s.cmd:g===4?s.obstacle&&(i===s.driver?(s.lane<s.target&&k==='right'||s.lane>s.target&&k==='left'):s.lane===s.target):g===5?s.obstacle&&!p.ok&&s.phase>.47&&s.phase<1.12:false
 b.classList.toggle('lit',!!lit)
 }
 }
 s.car+=(s.lane-s.car)*Math.min(1,dt*10)
 if(s.shot&&t-s.shot.at>.33){
 if(s.obstacle&&s.shot.lane===s.target){point(0,600+210*s.target,340);point(1,600+210*s.target,340);s.team++;s.obstacle=null;s.word='★ 好搭档！';cmdAt=t+1.45}
 s.shot=null
 }
 for(let a of s.fx){a.x+=a.u*dt;a.y+=a.v*dt;a.v+=520*dt;a.life-=dt}
 s.fx=s.fx.filter(a=>a.life>0)
 $('word').textContent=s.word;$('clock').textContent=clock(s.len-t);$('progress').style.width=Math.min(100,100*t/s.len)+'%'
 if(t>=s.len){if(!solo&&s.stage===0)s.carry=(quick?25:80)-s.len;next()}
}
function frame(now){
 if(!paused){
 const dt=Math.max(0,Math.min(.16,(now-prior)/1000));prior=now
 if(innerHeight>innerWidth)pause()
 else{update(dt,now);if(!paused)draw(s)}
 }
 requestAnimationFrame(frame)
}
$('fast').onclick=$('full').onclick=e=>{quick=e.target.id==='fast';$('fast').classList.toggle('on',quick);$('full').classList.toggle('on',!quick)}
$('camera').onclick=()=>start(true);$('touch').onclick=()=>start(false);$('arcade').onclick=()=>{unlock();arcade()}
$('pause').onclick=pause;$('skip').onclick=()=>{if(!paused)next()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
if(navigator.serviceWorker){
 const ready=async()=>{
  const found=await caches.match(new URL('index.html',location.href).href)
  if(found)$('net').textContent='蓝星在左　·　粉星在右　·　触屏离线就绪'
 }
 navigator.serviceWorker.addEventListener('controllerchange',()=>ready().catch(()=>{}))
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(ready).catch(()=>{})
}
requestAnimationFrame(frame)

