/* Guarda no aparelho os arquivos grandes do jogo: a segunda abertura não baixa nada de novo, e sem internet o jogo abre sozinho.
   Arquivo de /g/ e /lib/ muda de nome quando muda por dentro, então o guardado sempre vale. A página vem da rede e só usa a cópia sem conexão. */
const V='__VERSAO__',FIXOS='jf-fixos-1',PAG='jf-pagina',LISTA=new Set(__LISTA__);
self.addEventListener('install',e=>{e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const c=await caches.open(FIXOS);for(const r of await c.keys())if(!LISTA.has(new URL(r.url).pathname))await c.delete(r);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.startsWith('/api/')||u.pathname==='/ws'||u.pathname==='/saude'||u.pathname==='/sw.js')return;
 if(u.pathname.startsWith('/g/')||u.pathname.startsWith('/lib/')){e.respondWith((async()=>{const c=await caches.open(FIXOS),a=await c.match(u.pathname);if(a)return a;const n=await fetch(r);if(n.ok&&n.status===200&&LISTA.has(u.pathname)){const k=n.clone();e.waitUntil(c.put(u.pathname,k).catch(()=>{}))}return n})());return}
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(PAG);try{const n=await fetch(r);if(n.ok)e.waitUntil(c.put('/',n.clone()).catch(()=>{}));return n}catch(x){return await c.match('/')||Response.error()}})())}});
