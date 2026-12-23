const version='twins-5b0eabff04e2', files=["cover.png", "draw.js", "icon.png", "index.html", "lines.js", "motion.js", "star.css", "star.js", "star.webmanifest", "vendor/mediapipe/models/pose_landmarker_lite.task", "vendor/mediapipe/vision_bundle.mjs", "vendor/mediapipe/wasm/vision_wasm_internal.js", "vendor/mediapipe/wasm/vision_wasm_internal.wasm", "vendor/mediapipe/wasm/vision_wasm_module_internal.js", "vendor/mediapipe/wasm/vision_wasm_module_internal.wasm", "voice/again.wav", "voice/ball.wav", "voice/banana.wav", "voice/blue.wav", "voice/bounce.wav", "voice/brake.wav", "voice/break.wav", "voice/bubble.wav", "voice/bye.wav", "voice/cake.wav", "voice/car.wav", "voice/chase.wav", "voice/demo.wav", "voice/duck.wav", "voice/ears.wav", "voice/found.wav", "voice/glow.wav", "voice/go.wav", "voice/go2.wav", "voice/great.wav", "voice/hello.wav", "voice/help.wav", "voice/hit.wav", "voice/intro.wav", "voice/join.wav", "voice/joke.wav", "voice/laugh.wav", "voice/left.wav", "voice/lit.wav", "voice/magic.wav", "voice/mid.wav", "voice/moon.wav", "voice/pink.wav", "voice/rain.wav", "voice/rainTap.wav", "voice/rest.wav", "voice/right.wav", "voice/shield.wav", "voice/shoot.wav", "voice/sleep.wav", "voice/starlight.wav", "voice/steer.wav", "voice/stop.wav", "voice/stop2.wav", "voice/swap.wav", "voice/team.wav", "voice/touch.wav", "voice/wheel.wav", "voice/win.wav", "voice/wow.wav", "voice/wowball.wav"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 for(let i=0;i<files.length;i+=4)await cache.addAll(files.slice(i,i+4).map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('twins-')&&k!==version)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 if(u.href.split('?')[0]===self.registration.scope)u.pathname+='index.html'
 e.respondWith((async()=>{const c=await caches.open(version);return await c.match(u.href,{ignoreSearch:true})||fetch(e.request)})())
})
