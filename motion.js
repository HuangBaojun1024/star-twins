const video=document.querySelector('#video'), box=document.querySelector('#cam'), status=document.querySelector('#tracking')
let stream,model,loading,gen=0,last=0,frame=-1,slots=[],msg=''
export function close(){
 gen++
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
 box.hidden=true;slots=[];msg=''
}
async function load(){
 const {PoseLandmarker,FilesetResolver}=await import('./vendor/mediapipe/vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks(new URL('./vendor/mediapipe/wasm',import.meta.url).href)
 for(const delegate of ['GPU','CPU']){
  try{return await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./vendor/mediapipe/models/pose_landmarker_lite.task',import.meta.url).href,delegate},runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.4,minTrackingConfidence:.42,minPosePresenceConfidence:.4})}
  catch(e){if(delegate==='CPU')throw e}
 }
}
export async function open(){
 close()
 const id=gen
 box.hidden=false;status.textContent='允许使用前置镜头'
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}},audio:false})
  if(id!==gen){s.getTracks().forEach(t=>t.stop());return}
  stream=s;video.srcObject=s;video.muted=true;await video.play()
  if(id!==gen)return
  status.textContent='正在准备双人体感…'
  loading??=load().catch(e=>{loading=null;throw e})
  model=await loading
 }catch(e){
  if(gen!==id)return
  if(!stream||video.paused){close();msg=e.name==='NotAllowedError'?'相机未获允许，已切到触屏':'相机未开启，已切到触屏'}
  else status.textContent='仅预览 · 请触屏'
 }
}
export function info(){return msg||(!box.hidden?status.textContent:'触屏模式')}
// Inference sees one mirrored play zone at a time. Never reuse a track across siblings.
const zone=document.createElement('canvas'),ctx=zone.getContext('2d')
zone.width=288;zone.height=336
let side=0
export function detect(now){
 if(!stream||!model||video.readyState<2||box.hidden)return []
 if(now-last>47&&frame!==video.currentTime){
  frame=video.currentTime;last=now
  const i=side;side=1-side
  const w0=video.videoWidth/2,h=video.videoHeight
  let result
  try{
   ctx.drawImage(video,(1-i)*w0,0,w0,h,0,0,zone.width,zone.height)
   result=model.detect(zone).landmarks
  }catch{status.textContent='识别暂停 · 请触屏';return slots=[]}
  const next=slots.slice()
  if(!slots[i]||now-slots[i].at>320)next[i]=null
  for(const p of result){
   const a=p[11],b=p[12],nose=p[0],x=(a.x+b.x)/2,y=(a.y+b.y)/2,w=Math.max(.10,Math.abs(a.x-b.x))
   if(Math.min(a.visibility,b.visibility)<.36||x<.09||x>.91)continue
   const old=slots[i]||{},hands=[p[15],p[16]].filter(v=>v.visibility>.38)
   const base=old.base??y
   const up=hands.some(v=>v.y<y-w*.22)
   const shield=hands.length===2&&hands.every(v=>Math.abs(v.x-x)<w*.76&&Math.abs(v.y-y-w*.42)<w*.84)
   const duck=y>base+w*.30||nose.y>y-.12*w
   const speed=hands.reduce((k,h,j)=>Math.max(k,old.hands?.[j]?Math.hypot(h.x-old.hands[j].x,h.y-old.hands[j].y)/w:0),0)
   const lean=(x-(old.cx??x))*.65+(nose.x-x)*.55
   next[i]={base:Math.min(base+.0006,y+.08*w),cx:old.cx??x,hands,up,shield,duck,lean:-lean/w,wave:speed>.32||up&&!old.up,at:now}
  }
  slots=next
  status.textContent=['蓝','粉'].map((s,i)=>s+(slots[i]?' ✓':' …')).join('　')+(slots[0]&&slots[1]?'':'　各站一边')
 }
 return now-last<450?slots:[]
}
