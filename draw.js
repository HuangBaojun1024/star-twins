const cv=document.querySelector('#game'),c=cv.getContext('2d'),tau=Math.PI*2
const colors=['#209aff','#ff5497'],light=['#98eeff','#ffc7ed'],dark=['#104ac3','#af2975']
function resize(){
 let z=Math.min(1.75,devicePixelRatio*innerWidth/1200)
 cv.width=1200*z;cv.height=800*z;c.setTransform(z,0,0,z,0,0)
}
resize();addEventListener('resize',resize)
function fill(k){c.fillStyle=k;c.fill()}
function path(a,k){c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath();fill(k)}
function dot(x,y,r,k,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);fill(k)}
function box(x,y,w,h,k,r=10){c.beginPath();c.roundRect(x,y,w,h,r);fill(k)}
function rim(k,w){c.lineWidth=w;c.strokeStyle=k;c.stroke()}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,y+h);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g}
function label(str,x,y,size=24,k='white'){
 c.font='900 '+size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.fillText(str,x,y)
}
function star(x,y,r,k='#ffe469',n=5){
 let a=[];for(let i=0;i<n*2;i++){let b=i*Math.PI/n,q=i%2?r*.51:r;a.push(x+q*Math.sin(b),y-q*Math.cos(b))}path(a,k)
}
let nest=0
function local(x,y,z,fn,rot=0){c.save();c.translate(x,y)
 if(!nest)c.scale(Math.min(1,1.5*innerHeight/innerWidth),1)
 nest++;c.rotate(rot);c.scale(z,z);fn();nest--;c.restore()}
function eyes(x,y,w,col='#492338'){
 for(let i of [-1,1]){dot(x+i*w,y,w*.23,col,w*.34);dot(x+i*w-2,y-w*.13,w*.08,'white')}
 c.beginPath();c.arc(x,y+w*.07,w*.4,.08,3.06);rim(col,w*.13)
}
function moon(x,y,z,t,wheels=true){
 local(x,y,z,()=>{
 dot(0,0,88,'#ffdf952a');dot(0,0,75,'#ffdf9544')
 dot(0,0,66,grad(-68,136,'#fffac6','#ffdf57','#ffa12a'));rim('#ffffcf',4)
 dot(-26,-35,13,'#ffc752');dot(36,27,9,'#ffaf37');dot(47,-25,6,'#ffc450')
 for(let i of [-1,1])dot(i*35,6,9,'#ff957a',5)
 eyes(0,-3,24)
 if(wheels)for(let a of [-38,38]){dot(a,49,19,'#192555');dot(a,49,13,'#5075a6');local(a,49,1,()=>star(0,0,11),t*4)}
 },Math.sin(t*2)*.13)
}
function plush(x,y,z,t){
 local(x,y,z,()=>{
 for(let a of [-32,32]){dot(a,-33,17,'#9f496a',29);dot(a,-33,10,'#ffc4ba',21)}
 dot(0,0,55,grad(-50,100,'#ffe1ac','#ef916d'));dot(0,7,40,'#fff2cf',30);eyes(0,2,20)
 },Math.sin(t*3)*.1)
}
function helmet(i,x,y,z,t,action=''){
 local(x,y,z,()=>{
 let b=colors[i],l=light[i]
 for(let k of [-1,1]){
 box(k*25-13,49,26,38,dark[i],11)
 dot(k*25,83,19,l,11)
 }
 box(-46,0,92,74,grad(0,74,b,dark[i]),28);rim('#d7ffff',3)
 star(0,47,16)
 for(let k of [-1,1]){
 dot(k*65,-14,17,b,25);dot(k*65,-14,11,l,19)
 }
 dot(0,-16,68,grad(-80,116,l,b,dark[i]),61);rim('#ffffff',4)
 dot(0,-9,57,'#11234e',43);rim('#e3f4ff',4)
 dot(-18,-34,25,'#627eb4',6)
 for(let k of [-22,22]){
 dot(k,-5,7,'#9effff',12+Math.sin(t*4)*2)
 }
 c.beginPath();c.arc(0,5,11,.2,2.94);rim('#a0faff',4)
 star(0,-72,22)
 for(let k of [-1,1]){
 let high=action==='up'||action==='hit'
 dot(k*(action==='shield'?18:65),high?-52:46,19,'#fff');rim(l,4)
 }
 if(action==='shield'){dot(0,46,52,'#4dc6ffcf');rim('#96fcff',6);star(0,46,32,'white')}
 })
}
function car(x,y,z,i,t,moving){
 local(x,y,z,()=>{
 let b=colors[i]
 dot(0,41,113,'#18144068',20)
 for(let a of [-78,78]){
 box(a-19,-21,38,69,'#10183a',12)
 for(let v=0;v<3;v++)box(a-16,-19+(v*19+(moving?t*120:0))%54,32,5,'#36436a',3)
 }
 box(-74,-65,148,83,grad(-65,80,light[i],b),34);rim('#fff',3)
 box(-60,-54,120,53,grad(-54,53,'#4877ab','#132349'),23)
 dot(-16,-43,26,'#a6eeff77',4)
 box(-95,-21,190,55,grad(-21,55,light[i],b,dark[i]),21);rim('#fff',3)
 box(-46,4,92,28,'#17234c',10)
 for(let k of [-1,1]){
 box(k*66-19,-10,38,13,'#ff5563',6);rim('#fffdd5',3)
 dot(k*33,24,11,'#b6e4ff');dot(k*33,24,8,'#1f2462')
 if(moving)path([k*33-8,25,k*33+8,25,k*33,54+Math.random()*29],'#a5feff')
 }
 star(0,-6,19)
 },moving?Math.sin(t*10)*.025:0)
}
let bg=document.createElement('canvas');bg.width=1200;bg.height=800
function scenery(){
 box(0,0,1200,800,grad(0,800,'#101449','#3d3ca5','#ff97b6','#4948ad','#101947'),0)
 for(let i=0;i<135;i++)star(i*337%1200,i*87%325,1+i%5,'#fffad2bf',4)
 for(let i=0;i<2;i++){
 for(let x=-15;x<1210;x+=35){
 let h=34+Math.abs(Math.sin(x*7+i)*109)
 box(x,400+i*16-h,36,h+20,i?'#313376':'#694ea2',6)
 for(let y=410+i*16-h;y<389+i*16;y+=19)for(let j=0;j<3;j++)if(Math.sin(x+y*j)>0)box(x+4+j*10,y,6,10,i?'#faab88':'#ffd88d',2)
 }
 }
 box(0,424,1200,400,grad(424,370,'#723f9d','#272869','#101642'),0)
 for(let j=0;j<40;j++){let v=j/40;box(0,425+v*v*375,1200,1+v*2,'#ca96ff32',0)}
 for(let k=-12;k<=12;k++)path([600,424,600+180*k,800,596+180*k,800],'#ffa6f42e')
 bg.getContext('2d').drawImage(cv,0,0,1200,800)
}
scenery()
function road(x,w,dist,col){
 const y=315,h=485
 function X(n,v){return x+n*w*(.09+.91*v)}
 function stripe(a,b,u,v,k){path([X(a,u),y+h*u,X(b,u),y+h*u,X(b,v),y+h*v,X(a,v),y+h*v],k)}
 stripe(-1,1,0,1,grad(y,h,'#9676d8','#52499c','#172357'))
 for(let dir of [-1,1]){
 stripe(dir,dir*.93,0,1,col);stripe(dir*.9,dir*.885,0,1,'white')
 for(let j=0;j<10;j++){
 let v=(j/10+dist*.31)%1
 stripe(dir*.329,dir*.354,v*v,(v+.055)**2,'#eadfffba')
 stripe(dir*.96,dir,v*v,(v+.047)**2,'#fff8ce')
 if(j%2){let k=v*v;star(X(dir*1.12,k),y+h*k,4+k*22)}
 }
 }
}
function cloud(x,y,z){
 local(x,y,z,()=>{
 dot(0,13,90,'#a2baef',37)
 dot(0,2,88,'#fffaff',36);dot(-6,-21,46,'#fffaff');dot(36,-15,33,'#fffaff');eyes(0,-7,19)
 })
}
function tire(x,y,z,flat,t){
 local(x,y,z,()=>{
 c.scale(1,flat?.42:1)
 dot(0,0,64,'#182147');rim('#95a6e4',4)
 for(let k=0;k<12;k++)local(0,0,1,()=>box(-5,-61,10,20,'#586795',3),k*tau/12+t*1.6)
 dot(0,0,37,'#fa895e');rim('#ffcf96',5)
 label(flat?'↓':'◈',0,0,47)
 })
}
function badge(x,y,i,str){
 box(x-86,y-23,172,46,dark[i],24);rim(light[i],3)
 label(str,x,y,22)
}
function lane(i,render){c.save();c.beginPath();c.rect(i*600,0,600,800);c.clip();render();c.restore()}
export function draw(s){
 const t=s.t,g=s.stage,bob=Math.sin(3*t)*8
 c.drawImage(bg,0,0,1200,800)
 if([1,2,4,5].includes(g)&&t>40){
 const cycle=Math.floor(t/40)%4
 box(0,0,1200,800,['transparent','#ff7e5a33','#009da944','#55209866'][cycle],0)
 for(let k=0;k<5;k++)cloud((k*317+50*t)%1500-130,185+Math.sin(k*3)*72,.32)
 }
 if(g===3||g===6)box(0,0,1200,800,'#090e41a6',0)
 if(g!==3&&g!==6)for(let j=0;j<7;j++)star(45+j*181,170+28*Math.sin(j),5+3*Math.sin(t*3+j),'#fff5b9',4)
 if(g===4){
 road(600,710,t*.46,'#ffc046')
 moon(600+Math.sin(t)*145,256+bob,.69,t)
 const x=600+240*s.car
 car(x,539,1.21,s.driver,t,true)
 if(s.obstacle){
 let tx=600+240*s.target
 dot(tx,360,87,'#fff5aa4a');rim('#fff595',4)
 cloud(tx,360+4*Math.sin(t*5),.89)
 if(s.lane===s.target){c.beginPath();c.arc(tx,360,73,0,tau);rim('#76fff2',6)}
 }
 if(s.shot){let b=Math.min(1,(t-s.shot.at)/.33)
 dot(600+s.shot.lane*240,500-b*140,28,'#b8ffffcc');rim('#fff',4)}
 for(let i=0;i<2;i++)badge(150+900*i,205,i,i===s.driver?'驾驶员':'泡泡炮手')
 }else if(g===1){
 s.players.forEach((p,i)=>lane(i,()=>{
 let x=300+600*i
 road(x,424,p.dist,light[i]);moon(x+Math.sin(t)*52,254,.7,t)
 car(x,528+(p.move?Math.sin(t*12)*2:0),1.15,i,t,p.move)
 if(p.ok)star(x,380,28)
 if(s.cmd==='stop'&&!p.move){for(let j of [-1,1])dot(x+76*j,521,15,'#ff644966')}
 if(s.spoken==='cake'&&t<s.remind){box(x-36,420,72,46,'#ffbf59');dot(x,421,38,'#863d2d',12);dot(x,403,12,'#ff4860')}
 }))
 box(598,215,4,585,'#b4ddfc66',1)
 }else if(g===0){
 moon(600+115*Math.sin(t*.65),305+bob,1.12,t)
 s.players.forEach((p,i)=>{
 let x=300+i*600
 dot(x,552,145,colors[i]+'66',34);rim(light[i],4)
 if(!p.joined)star(x,286,25+bob)
 if(p.joined)for(let j=0;j<9;j++)star(x+143*Math.cos(t+j*.7),420+142*Math.sin(t+j*.7),13)
 helmet(i,x,426+bob,1.4,t,p.joined?'up':'')
 })
 }else if(g===3){
 moon(600,350+bob,1.5,t,false)
 for(let i=0;i<2;i++)for(let k=0;k<6;k++)dot(170+i*600+k*50,532+(k%2?12:-12),12,colors[i],19)
 label('看看远处，手指在膝盖上散步',600,700,30)
 }else if(g===6){
 moon(600,315+bob,1.06,t,false)
 s.players.forEach((p,i)=>{
 let x=300+i*600
 if(s.outro){plush(512+i*170,515+bob,1+i*.3,t);star(x,375+bob,46)}
 else{
 let y=423+Math.cos(p.dist*2)*70
 for(let k=0;k<10;k++)dot(x+Math.sin((p.dist-k*.055)*2)*100,423+Math.cos((p.dist-k*.055)*2)*70,24-k*2,light[i]+'65')
 x+=Math.sin(p.dist*2)*100;dot(x,y,43,light[i]);eyes(x,y,16)
 for(let m of [-1,1])dot(x+m*40,y-30,18,'#faffffd9',26+bob)
 }
 })
 }else{
 if(g===5&&t<4)plush(600,458,.86,t)
 if(g===5)moon(600,330+bob,.56+Math.min(.62,s.team*.035),t,false)
 s.players.forEach((p,i)=>{
 let x=300+i*600
 dot(x,571,135,colors[i]+'99',28);rim(light[i],3)
 if(g===2){
 helmet(i,x,488+(p.action==='duck'?37:0),p.action==='duck'?.57:1,t,p.action)
 if(s.obstacle&&!p.ok&&s.phase<1.12)tire(x,215+Math.min(s.phase,1)*(s.cmd==='duck'?204:256),.62+s.phase*.65,s.cmd==='duck',t)
 if(p.ok)star(x,337,40+4*Math.sin(t*4))
 }else{
 dot(x,495,85,colors[i]+'77');rim(s.phase>.47?'#ffe458':light[i],8)
 if(s.obstacle&&!p.ok){
 let y=240+Math.min(1,s.phase/.75)*255
 dot(x,y,59,grad(y-60,120,'white','#ffe36b','#f09128'));rim('#fff1a4',5)
 if(s.round%4===0)plush(x,y,.77,t);else star(x,y,36,'white')
 }else if(p.ok){let f=Math.min(1,1-(p.glow-t)/.7);star(x+(600-x)*f,495-170*f-100*Math.sin(f*Math.PI),52-32*f)}
 if(p.action==='hit')dot(x,493,74,'#fcffff99')
 }
 })
 }
 for(let i=0;i<2;i++){
 let p=s.players[i]
 badge(i?1085:115,118,i,(i?'粉星':'蓝星')+'  ★ '+p.points)
 if(p.glow>t)label('+1',300+i*600,258+70*(p.glow-t),45,'#fff69e')
 }
 for(let a of s.fx)star(a.x,a.y,Math.max(0,a.life*13),a.col)
}

