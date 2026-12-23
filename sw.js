const version='twins-phone-2', files=["index.html", "icon.png", "sky.jpg", "star.css?phone=2", "star.js?phone=2", "draw.js", "lines.js", "motion.js", "star.webmanifest", "audio/again.m4a", "audio/ball.m4a", "audio/banana.m4a", "audio/blue.m4a", "audio/bounce.m4a", "audio/brake.m4a", "audio/break.m4a", "audio/bubble.m4a", "audio/bye.m4a", "audio/cake.m4a", "audio/car.m4a", "audio/chase.m4a", "audio/demo.m4a", "audio/duck.m4a", "audio/ears.m4a", "audio/found.m4a", "audio/glow.m4a", "audio/go.m4a", "audio/go2.m4a", "audio/great.m4a", "audio/hello.m4a", "audio/help.m4a", "audio/hit.m4a", "audio/intro.m4a", "audio/join.m4a", "audio/joke.m4a", "audio/laugh.m4a", "audio/left.m4a", "audio/lit.m4a", "audio/magic.m4a", "audio/mid.m4a", "audio/moon.m4a", "audio/pink.m4a", "audio/rain.m4a", "audio/rainTap.m4a", "audio/rest.m4a", "audio/right.m4a", "audio/shield.m4a", "audio/shoot.m4a", "audio/sleep.m4a", "audio/starlight.m4a", "audio/steer.m4a", "audio/stop.m4a", "audio/stop2.m4a", "audio/swap.m4a", "audio/team.m4a", "audio/touch.m4a", "audio/wheel.m4a", "audio/win.m4a", "audio/wow.m4a", "audio/wowball.m4a"]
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
 e.respondWith((async()=>{const c=await caches.open(version);const cached=await c.match(u.href,{ignoreSearch:true})
 if(cached)return cached
 const response=await fetch(e.request)
 if(response.ok&&response.status===200&&u.pathname.includes('/vendor/'))await c.put(e.request,response.clone()).catch(()=>{})
 return response})())
})
