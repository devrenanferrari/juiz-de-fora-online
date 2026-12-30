/* ================= ONLINE =================
   Cada jogador conta 15 vezes por segundo onde está e o que faz. Os outros aparecem um pouquinho atrasados, que é o preço de o movimento
   sair liso na internet do celular. Quem atira diz se acertou, e o servidor confere alcance, ritmo e quem está protegido.
   Moradores, trânsito, bando e polícia são de cada aparelho: só os jogadores, os carros deles, tiros e explosões são os mesmos para todos. */
const PROTO=1,LMOD=Object.keys(MODELO),LTIP=Object.keys(TIPOS),DANCAS=['m_dancing_cool','m_dancing_silly','m_cheer_01','f_dancing_cool','f_dancing_neutral'],DANO_R=.72;
const COR_R=['#4fc3f7','#ffb74d','#aed581','#f48fb1','#ce93d8','#fff176','#4db6ac','#ff8a65','#90caf9','#dce775','#9fa8da','#ef9a9a','#80cbc4','#ffcc80','#bcaaa4','#81d4fa'];
const FRASES=['Bora!','Vem cá','Me segue','Espera aí','Valeu!','Foi mal','Boa!','Socorro!','Cuidado!','Entra no carro','Bora pro Vale do Ipê','Bora pro São Pedro','Uai, sô!','Trem bão','Nó!','Falou, até mais'];
const NOME_A=['com o fuzil','com a 12','com a pistola','com o rifle','na mão','com a granada','atropelado'];
const REDE={on:0,ws:null,id:0,sala:'',pub:1,dono:0,ps:0,G:new Map(),alvos:[],quer:null,tent:0,te:0,tp:0,ping:0,mudo:0,ult:null,bloq:new Set(),ac:new Map(),dv:new DataView(new ArrayBuffer(39)),dt:new DataView(new ArrayBuffer(20)),ab:0,mo:0,qt:-99,pt:-99,perto:0};
try{REDE.bloq=new Set(JSON.parse(localStorage.getItem('jf-bloq')||'[]'));REDE.ps=localStorage.getItem('jf-passivo')==='1'?1:0}catch(e){}
const manda=o=>{const w=REDE.ws;if(REDE.on&&w&&w.readyState===1)w.send(JSON.stringify(o))};
const lugarNum=k=>({fuzil:0,escopeta:1,pistola:2,precisao:3,mao:4})[k]??4;
const aparencia=()=>({av:SALVO.av||ELENCO.jog[0],ca:SALVO.camisa||'',cb:SALVO.cabelo||0});
/* ---------- ligação ---------- */
/* devolve '' quando entrou, ou o motivo de não ter entrado */
function entraRede(sala,refaz){fechaWs();return new Promise(ok=>{let w,fim=m=>{if(!ok)return;const f=ok;ok=null;clearTimeout(to);if(m)try{w.close()}catch(e){}f(m)};const to=setTimeout(()=>fim('O servidor não respondeu. Tente de novo'),14000);
 try{w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws')}catch(e){fim('Este aparelho não conseguiu conectar');return}REDE.ws=w;w.binaryType='arraybuffer';
 w.onopen=()=>w.send(JSON.stringify({k:'entra',v:PROTO,sala,refaz:refaz?1:0,ps:REDE.ps,ap:aparencia()}));
 w.onmessage=e=>{if(REDE.ws!==w)return;if(typeof e.data!=='string'){recebeBin(e.data);return}let o;try{o=JSON.parse(e.data)}catch(_){return}if(o.k==='bem'){bemVindo(o);fim('')}else if(o.k==='nao')fim(o.m);else if(o.k==='velho')fim('Saiu versão nova. Recarregue a página');else recebe(o)};
 w.onclose=()=>{if(REDE.ws!==w){fim('Sem conexão');return}REDE.ws=null;const tava=REDE.on;if(tava)limpaRede();fim('Sem conexão com o servidor. Tente de novo');if(tava&&REDE.quer){aviso('A conexão caiu','Tentando voltar para a sala…',3);volta1()}}})}
function fechaWs(){const w=REDE.ws;REDE.ws=null;if(w)try{w.onmessage=w.onclose=null;if(w.readyState===1)w.send('{"k":"sai"}');w.close()}catch(e){}if(REDE.on)limpaRede()}
function limpaRede(){if(jog.carona)saiCarona(1);REDE.on=0;for(const R of[...REDE.G.values()])tiraR(R);REDE.G.clear();REDE.alvos.length=0;$('#bNet').hidden=true;if(PAINEL.on&&PAINEL.o&&PAINEL.o.rede)painelFecha()}
function saiRede(){REDE.quer=null;fechaWs();aviso('Você saiu do online','',1.6)}
/* caiu: tenta de novo com espera cada vez maior */
function volta1(){clearTimeout(REDE.vt);if(!REDE.quer||REDE.on)return;if(document.hidden){REDE.falta=1;return}if(REDE.tent>=9){REDE.quer=null;REDE.tent=0;aviso('Sem conexão','Você continua jogando sozinho. Para voltar, abra o celular do jogo',5);return}
 REDE.vt=setTimeout(async()=>{if(!REDE.quer||REDE.on)return;REDE.tent++;const m=await entraRede(REDE.quer,1);if(!m){REDE.tent=0;aviso('De volta à sala','',1.6)}else volta1()},min(12000,600*1.7**REDE.tent)+random()*500)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(REDE.falta||REDE.quer&&(!REDE.ws||REDE.ws.readyState>1))){REDE.falta=0;REDE.tent=0;if(REDE.on)limpaRede();REDE.ws=null;volta1()}});
function bemVindo(o){REDE.on=1;REDE.id=o.id;REDE.sala=o.sala;REDE.pub=o.pub;REDE.dono=o.dono;REDE.ab=REDE.mo=0;REDE.te=0;REDE.tp=1;REDE.quer=o.pub?'aberta':o.sala;for(const f of o.gente)novoR(f);acertaHora(o.h);$('#bNet').hidden=false;chip()}
/* o relógio é o da sala */
function acertaHora(h){if(!(h>=0&&h<24)||SALA.on)return;const d=(h-RELO.h+36)%24-12;if(abs(d)<.03)return;if(abs(d)<.6)RELO.h=(RELO.h+d*.5+24)%24;else{RELO.h=h;CFG.rel=h;aplicaHora().catch(()=>{})}}
/* ---------- recados ---------- */
function recebe(o){const R=REDE.G.get(o.de??o.id);switch(o.k){
 case'pong':{const p=performance.now()-o.t;REDE.ping=REDE.ping?REDE.ping*.7+p*.3:p;acertaHora(o.h);chip();break}
 case'chegou':novoR(o);feed(o.n+' entrou');if(EST==='jogo')ui('bip');chip();break;
 case'saiu':if(R){feed(R.n+' saiu');tiraR(R);REDE.G.delete(o.id);chip()}break;
 case'dano':levaDano(R,o);break;
 case'carro':if(jog.carro&&!jog.carona&&!jog.carro.boom){jog.carro.hp-=o.d;if(R)REDE.ult={id:R.id,t:tempo}}break;
 case'morte':morreuR(o);break;
 case'gran':if(R&&!R.fora){const[x,y,z,a,b,c]=o.v,g=new THREE.Mesh(geoGranada,matVC);g.castShadow=true;g.scale.setScalar(1.25);g.position.set(x,y,z);cena.add(g);GRANS.push({g,vx:a,vy:b,vz:c,t:3.2,rede:1})}break;
 case'boom':if(R&&!R.fora&&!SALA.on){const[x,y,z,r,e,car]=o.v;for(let i=GRANS.length-1;i>=0;i--)if(GRANS[i].rede&&hypot(GRANS[i].g.position.x-x,GRANS[i].g.position.z-z)<9){cena.remove(GRANS[i].g);GRANS.splice(i,1);break}/* quem estava de carona vai junto */const eu=car&&jog.carona&&jog.carona.R===R;if(car)R.semC=tempo+2.5;REDE.mudo=1;try{const c=car&&R.c;if(eu)saiCarona(1);if(c){R.c=null;c.rede=null;c.usado=1;explode(c)}else kabum(x,y,z,clamp(r,2,12),120,false,{e:clamp(e,.3,1.4)})}finally{REDE.mudo=0}if(eu)danoJog(140,x,z)}break;
 case'gelo':if(R&&!R.fora&&!SALA.on)ergueGelo(...o.v);break;
 case'frase':{const t=FRASES[o.i];if(!t)break;if(o.de===REDE.id){feed('Você: '+t);break}if(!R||R.fora)break;R.fr=[t,tempo+4];feed(R.n+': '+t);ui('bip');break}
 case'ap':if(R){R.ap=o.ap;largaCorpo(R)}break;
 case'passivo':if(o.nao){aviso('Agora não dá','Fique 12 segundos sem brigar',1.8)}else if(o.de===REDE.id){REDE.ps=o.on;try{localStorage.setItem('jf-passivo',o.on?'1':'0')}catch(e){}aviso(o.on?'Modo passivo ligado':'Modo passivo desligado',o.on?'Ninguém te acerta e você não acerta ninguém':'Agora vale tiro',2.4);if(PAINEL.on&&PAINEL.o.rede)painel(PAINEL.o)}else if(R)R.ps=o.on;break;
 case'fora':REDE.quer=null;fechaWs();aviso('Você saiu da sala',o.m||'',4);break;
 case'volta':REDE.tent=1;break}}
function feed(t,c){const f=document.createElement('div');if(c)f.className=c;f.textContent=t;const F=$('#feed');F.append(f);while(F.children.length>4)F.firstChild.remove();setTimeout(()=>f.remove(),4300)}
const chip=()=>{const b=$('#bNet b');b.textContent=REDE.G.size+1;$('#bNet').classList.toggle('ruim',REDE.ping>320)};
/* ---------- cada jogador ---------- */
const VAZIO_E=()=>({t:0,x:0,y:0,z:0,yaw:0,cam:0,vx:0,vz:0,vy:0,pit:0,hp:100,f1:0,f2:0,arma:255,ex:0,hpC:0,cor:0,mot:0});
function novoR(f){const a=REDE.G.get(f.id);if(a)tiraR(a);let h=0;for(const c of f.n)h=h*31+c.charCodeAt(0)>>>0;const R={id:f.id,n:f.n,ap:f.ap||{},ab:f.ab,mo:f.mo,ps:f.ps,b:[],E:null,off:null,jit:20,atr:170,cor:COR_R[h%16],p:null,c:null,el:null,vis:0,vt:random()*.3,ad:0,k:0,fora:REDE.bloq.has(f.n)};REDE.G.set(f.id,R);return R}
function largaCorpo(R){const p=R.p;if(p){R.p=null;p.armar(null);cena.remove(p.m);p.sk.boneTexture?.dispose?.()}}
function tiraR(R){largaCorpo(R);if(R.c)soltaCarroR(R);if(R.el)R.el.remove();R.el=null;if(jog.carona&&jog.carona.R===R)saiCarona(1);if(GPS&&GPS.R===R){GPS=null;rotaT=0}}
/* chegou uma posição. O relógio de cada um é acertado pela entrega mais rápida que já se viu dele; a sobra mede o quanto a rede treme */
function recebeBin(b){const d=new DataView(b),k=d.getUint8(0),ag=performance.now();
 if(k===1){const n=d.getUint8(1);for(let i=0,q=2;i<n&&q+40<=d.byteLength;i++,q+=40){const R=REDE.G.get(d.getUint16(q,true));if(!R)continue;const p=q+2,g=(o,k)=>d.getInt16(p+o,true)/k;
   const e={t:d.getUint32(p,true),x:d.getFloat32(p+4,true),y:d.getFloat32(p+8,true),z:d.getFloat32(p+12,true),yaw:g(16,1e4),cam:g(18,1e4),vx:g(20,100),vz:g(22,100),vy:g(24,100),pit:d.getInt8(p+26)/80,hp:d.getUint8(p+27),f1:d.getUint8(p+28),f2:d.getUint8(p+29),arma:d.getUint8(p+30),ex:d.getUint8(p+31),hpC:d.getUint8(p+32),cor:d.getUint8(p+33)<<16|d.getUint8(p+34)<<8|d.getUint8(p+35),mot:d.getUint16(p+36,true)};
   const u=R.b[R.b.length-1];if(u&&e.t<=u.t){if(e.t===u.t)u.f2=e.f2;continue}const o=ag-e.t;if(R.off==null||o<R.off||o-R.off>3000)R.off=o;else R.off+=(o-R.off)*.004;R.jit+=(o-R.off-R.jit)*.07;R.atr+=(clamp(95+R.jit*1.7,120,420)-R.atr)*.05;R.b.push(e);if(R.b.length>30)R.b.shift();R.ps=e.f2&1}}
 else if(k===2&&d.byteLength>=22){const R=REDE.G.get(d.getUint16(1,true));if(R&&!R.fora)tiroR(R,d.getUint8(3),[d.getFloat32(4,true),d.getFloat32(8,true),d.getFloat32(12,true)],[d.getInt16(16,true)/32767,d.getInt16(18,true)/32767,d.getInt16(20,true)/32767])}}
/* onde ele estava no instante T: entre duas posições, curva suave; depois da última, segue no embalo por um instante */
function noTempo(R,T){const b=R.b,E=R.E||(R.E=VAZIO_E());while(b.length>2&&b[1].t<=T)b.shift();const a=b[0],c=b[1];
 if(!c||T<=a.t){Object.assign(E,a);const q=clamp((T-a.t)/1e3,0,.20);if(q>0){E.x+=a.vx*q;E.z+=a.vz*q}return E}
 const h=(c.t-a.t)/1e3,longe=hypot(c.x-a.x,c.z-a.z)>max(9,hypot(a.vx,a.vz)*h*2.5+4);let u=(T-a.t)/1e3/h;if(longe||u>=1){Object.assign(E,c);const q=longe?0:clamp((T-c.t)/1e3,0,.20);E.x+=c.vx*q;E.z+=c.vz*q;return E}
 Object.assign(E,u<.5?a:c);E.t=T;const u2=u*u,u3=u2*u,A=2*u3-3*u2+1,B_=u3-2*u2+u,C=-2*u3+3*u2,D=u3-u2,cv_=h<.4&&hypot(a.vx,a.vz)>1.5;E.x=cv_?A*a.x+B_*h*a.vx+C*c.x+D*h*c.vx:lerp(a.x,c.x,u);E.z=cv_?A*a.z+B_*h*a.vz+C*c.z+D*h*c.vz:lerp(a.z,c.z,u);E.y=lerp(a.y,c.y,u);E.yaw=a.yaw+angd(a.yaw,c.yaw)*u;E.cam=a.f1&32?lerp(a.cam,c.cam,u):a.cam+angd(a.cam,c.cam)*u;E.vx=lerp(a.vx,c.vx,u);E.vz=lerp(a.vz,c.vz,u);E.pit=lerp(a.pit,c.pit,u);return E}
/* o mesmo modelo do meu personagem precisa de um material só dele: o meu some com a cabeça na primeira pessoa */
const PEDIDO_AV={};
function avR(n){const A=AV[n];if(!A){if(!PEDIDO_AV[n]){PEDIDO_AV[n]=1;const o=n;carregaAv(o).catch(()=>{PEDIDO_AV[n]=0})}return null}if(A.m.userData.tipo!=='jog')return n;const k='r_'+n;if(!AV[k]){const m=new THREE.MeshStandardMaterial({map:A.m.map,alphaTest:.5,side:2,roughness:.72,metalness:0});m.userData.tipo='gente';AV[k]={...A,m}}return k}
function corpoR(R){if(R.p)return R.p;let n=PERSONAGENS.some(q=>q[0]===R.ap.av)?R.ap.av:PERSONAGENS[0][0];const k=avR(n);if(!k)return null;const p=R.p=new Pessoa(k);p.rede=R;p.tipo='rede';p.livre=false;p.m.userData.nt=performance.now();p.m.userData.ft=0;p.m.userData.cor=corRoupa(p.A,R.ap.ca,R.ap.cb);passoFirme(p);return p}
const CICLO_J={m:['m_walk_neutral_03','m_walk_fast_02','m_run_neutral_02','m_run_fast_02'],f:['f_walk_neutral_01','f_walk_fast_01','f_run_neutral_02','f_run_fast_01']};
/* jogador corre e anda sempre do mesmo jeito, sem sorteio */
function passoFirme(p){const f=p.A.fem?'f':'m',l=CICLO_J[f].map(n=>CLIPES[n]).filter(Boolean);if(l.length<4){p.firme=0;return}p.cl.cic=l;p.cl.anda=l[0];p.cl.corre=l[2];p.cl.voa=l[3];p.cl.pe=CLIPES[f+'_idle_neutral_01']||p.cl.pe;p.cl.extra=[];p.S.p.fill(0);p.S.p[0]=1;p.firme=1}
/* carro dele no meu mundo. Se o mesmo carro já está parado aqui (saiu da mesma vaga), é ele que anda, e não uma cópia */
const corPerto=(c,h)=>{const q=c.getHex(),f=s=>abs((q>>s&255)-(h>>s&255));return f(16)+f(8)+f(0)<24};
function carroR(R,E){const tp=LTIP[E.ex]||'popular',ok=tp==='moto'?!!BVEI.moto:!!FROTA[tp];let c=R.c;if(c&&c.tipo!==tp&&ok||c&&c.boom){soltaCarroR(R,c.boom);c=null}
 if(!c){for(const o of CARROS)if(!o.rede&&!o.ia&&!o.piloto&&o!==jog.carro&&jog.ent?.c!==o&&!o.boom&&!o.miss&&o.tipo===tp&&abs(o.x-E.x)+abs(o.z-E.z)<9&&corPerto(o.cor,E.cor)){c=o;break}
  if(!c)c=novoCarro(tp,E.x,E.z,E.yaw,{cor:new THREE.Color().setHex(E.cor)});c.rede=R;c.ia=null;c.parada=0;c.dono=0;c.usado=1;c.del=0;R.c=c;if(!R.pt_){R.pt_=1;if(!c.mm&&R.d<40)somEm('Pf',c.x,c.z,.5,{k:.07})}}
 return c}
function soltaCarroR(R,some_){const c=R.c;R.c=null;R.pt_=0;if(!c)return;c.rede=null;c.vx=c.vz=0;c.f=0;c.usado=1;if(c.mm)c.parada=1;if(jog.carona&&jog.carona.c===c)saiCarona(1);if(some_===2){const i=CARROS.indexOf(c);if(i>=0)tiraCarro(i)}}
function moveR(R,dt,ag){if(!R.b.length||R.off==null){R.vis=0;return}const E=noTempo(R,ag-R.off-R.atr),dx=E.x-J.x,dz=E.z-J.z,d=R.d=hypot(dx,dz),f1=E.f1,f2=E.f2;
 const fora=R.fora||SALA.on||f2&32&&!(f1&96)||d>420;R.vis=fora?0:1;R.alvo=0;
 if(f1&32&&!fora&&d<300&&!((R.semC||0)>tempo)){const c=carroR(R,E),T=TIPOS[c.tipo],s=sin(E.yaw),k=cos(E.yaw),f=E.vx*s+E.vz*k;c.x=E.x;c.y=E.y;c.z=E.z;c.vx=E.vx;c.vz=E.vz;const gy=angd(c.yaw,E.yaw);c.yaw=E.yaw;c.st=E.cam;c.f=f;c.fr=lerp(c.fr||0,f2&16?1.2:0,min(1,dt*6));c.luz=f2&4?1:0;c.hp=max(1,E.hpC);c.rot+=clamp(f*dt/T.r,-.42,.42);c.incl=lerp(c.incl||0,c.mm?clamp(-f*E.cam*.42,-.75,.75):clamp(f*E.cam*.035,-.09,.09),min(1,dt*6));if(c.mm)c.parada=abs(f)<.6?1:0;c.ar=false;c.vy=0;void gy}
 else if(R.c)soltaCarroR(R,d>300||R.fora?2:0);
 let p=R.p;const noCarro=f1&96;let c=R.c,mo=null;if(f1&64){const M=REDE.G.get(E.mot);c=E.mot===REDE.id?jog.carro:M&&M.c;if(!c||c.boom)c=null;mo=c&&c.mm?c:null}else if(c)mo=c.mm?c:null;
 const ve=!fora&&d<140&&(!noCarro||mo);if(!ve){if(p)p.m.visible=false;R.hc=c?c.y+(c.mm?2.1:1.95)+(f1&64?.32*E.ex:0):E.y+2.05;if(p&&noCarro){p.x=E.x;p.y=E.y;p.z=E.z;p.S.novo=p.S.novoP=1}return}
 p=corpoR(R);if(!p)return;if(!p.firme&&CLIPES[CICLO_J[p.A.fem?'f':'m'][3]])passoFirme(p);
 const fx_=E.x-cam.position.x,fz_=E.z-cam.position.z,fv=fwd(camY),fr=(fx_*fv[0]+fz_*fv[1])/(hypot(fx_,fz_)||1);
 if(mo){if(p.pose!=='moto'||p.veic!==c){p.solta();p.pose='moto';p.veic=c;p.garupa=f1&64?1:0;p.armar(null)}p.x=c.x;p.y=c.y;p.z=c.z;p.yaw=c.yaw;p.v=abs(c.f||0)}
 else{if(p.pose==='moto')p.solta();p.garupa=0;const mor=f1&16;
  if(mor&&p.pose!=='morto'){p.pose='morto';p.rag=null;p.kx=p.kz=0;p.v=hypot(E.vx,E.vz);voz(p,'d',.62)}else if(!mor&&p.pose==='morto'){p.solta();p.rag=null;p.S.novo=p.S.novoP=1;p.S.x=E.x;p.S.z=E.z}
  if(p.pose!=='morto'){if(abs(p.x-E.x)+abs(p.z-E.z)>9){p.S.x=E.x;p.S.z=E.z;p.S.novo=p.S.novoP=1}p.x=E.x;p.y=E.y;p.z=E.z;p.yaw=E.yaw;p.v=p.vv=hypot(E.vx,E.vz);const da=f1&128?CLIPES[DANCAS[E.ex]]:null;if(da){p.pose='danca';p.clipe=da}else p.pose='pe';p.agacha=f1&1;p.ar=!!(f1&2);p.vq=E.vy;p.mira=f1&4?1:0;p.des=f1&8?.4:0;p.olhar=p.mira?null:E.cam;p.olharP=p.mira?0:E.pit*.6;const M=MODELO[LMOD[E.arma]];p.armar(M?M.sl:'mao',M&&M.k);if(p.gun)p.gun.visible=!da;p.recT=f2&2?1:0;p.alto=E.y-alt(E.x,E.z)>.22;
   if(E.hp<R.hp-3&&d<60){voz(p,'h',.5);p.S.av+=(random()-.5)*5;p.S.bv-=3}}}
 R.hp=E.hp;p.perto=d<(LEVE?15:24);p.m.visible=d<135&&(fr>-.1||d<9);R.hc=mo?c.y+2.1+(f1&64?.34:0):p.pose==='morto'?p.y+.9:p.y+2.05-(p.ag||0)*.45;
 if(p.m.visible){nivelG(p,d);p.ad=(p.ad||0)+dt;p.pu=(p.pu||0)+1;if(d<30||p.pu%(d<60?2:4)===0){p.anima(p.ad,p.mira?E.pit+.04:0);p.ad=0}else if(p.pose==='pe'){p.m.position.set(p.x,p.y,p.z);p.m.rotation.y=p.yaw}
  if(d<24&&p.pose==='pe'&&!p.ar&&p.v>.7){const q=floor(p.fase*2);if(p.f2_!==q){p.f2_=q;somPasso(p.x,p.z,(.10+.42*clamp(p.v/6.6,.2,1))*(p.agacha?.4:1),d)}}}
 /* corpo a corpo: quem anda abre caminho */if(p.pose!=='morto'&&!mo&&!jog.carro&&!jog.ent&&!jog.morto&&d<.56&&abs(E.y-J.y)<1.3){const q=(.56-d)*.6,x=dx/(d||1),z=dz/(d||1);J.x-=x*q;J.z-=z*q}
 if(!R.ps&&!REDE.ps&&!R.fora&&p.pose!=='morto'&&!(f2&(32|64|128))&&!jog.esc&&!(f1&64&&(E.mot===REDE.id||jog.carona&&jog.carona.R.id===E.mot))&&!(jog.carona&&jog.carona.R===R))R.alvo=1}
/* ---------- a cada quadro ---------- */
function redeTick(dt){if(!REDE.on)return;const ag=performance.now();REDE.te-=dt;if(REDE.te<=0){REDE.te=max(-.03,REDE.te)+.066;mandaEstado()}if((REDE.tp-=dt)<=0){REDE.tp=4;manda({k:'ping',t:round(ag),p:round(REDE.ping)})}
 const A=REDE.alvos;A.length=0;let n=0;for(const R of REDE.G.values()){moveR(R,dt,ag);if(R.alvo&&R.p&&R.p.m.visible)A.push(R.p);if(R.vis&&R.d<70)n++;etiqueta(R,dt)}REDE.perto=n;
 const ca=jog.carona;if(ca){const R=ca.R;if(!REDE.G.has(R.id)||!R.c||R.c.boom||!(R.E.f1&32)||jog.morto)saiCarona(1);else if(R.c!==ca.c){ca.c=jog.carro=R.c;J.veic=R.c}}
 if(GPS&&GPS.R){const E=GPS.R.E;if(!E||!REDE.G.has(GPS.R.id)){GPS=null;rotaT=0}else{GPS.x=E.x;GPS.z=E.z;if((GPS.t=(GPS.t||0)-dt)<0){GPS.t=2.5;rotaT=0}}}}
/* o jogo parado (pausa) ainda conta para os outros que você está ali, como ausente */
setInterval(()=>{if(REDE.on&&EST==='pausa'&&!document.hidden){mandaEstado();if((REDE.tp-=1)<=0){REDE.tp=5;manda({k:'ping',t:round(performance.now()),p:round(REDE.ping)})}}},1000);
function mandaEstado(){const w=REDE.ws;if(!J||!w||w.readyState!==1||w.bufferedAmount>3000)return;const d=REDE.dv,s=SALA.on&&SALA.volta||null,ca=jog.carona,c=ca||s?null:jog.carro,o=s||c||J,I=(p,v,k)=>d.setInt16(p,clamp(round(v*k),-32767,32767),true);
 const mor=!!jog.morto,mi=!s&&!c&&!ca&&!mor&&(J.mira||jogFP()&&(jog.ads>.4||fogo))?1:0,da=J.pose==='danca'?max(0,DANCAS.findIndex(n=>CLIPES[n]===J.clipe)):0,A=ARMAS[jog.arma],h=c?c.cor.getHex():0;
 const f1=(J.agacha?1:0)|(!jog.chao&&!jog.sobe?2:0)|(mi?4:0)|(jog.desliza>0?8:0)|(mor?16:0)|(c?32:0)|(ca?64:0)|(J.pose==='danca'?128:0),f2=(REDE.ps?1:0)|(jog.rec>0?2:0)|(c&&aceso(c)?4:0)|(c&&(c.fr||0)>.4?16:0)|(s||SALA.vai?32:0)|(jog.esc&&!s?64:0)|(EST!=='jogo'?128:0);
 d.setUint8(0,1);d.setUint32(1,performance.now()>>>0,true);d.setFloat32(5,o.x,true);d.setFloat32(9,s?alt(s.x,s.z):o.y,true);d.setFloat32(13,o.z,true);I(17,angd(0,c?c.yaw:J.yaw),1e4);I(19,c?c.st||0:angd(0,camY),1e4);const S_=J.S;I(21,c?c.vx:s||mor?0:S_.vx,100);I(23,c?c.vz:s||mor?0:S_.vz,100);I(25,jog.chao?0:jog.vy,100);d.setInt8(27,clamp(round(camP*80),-127,127));d.setUint8(28,clamp(round(jog.hp),0,200));d.setUint8(29,f1);d.setUint8(30,f2);d.setUint8(31,jog.esc||jog.arma==='mao'||c||ca?255:LMOD.indexOf(A.k));d.setUint8(32,c?LTIP.indexOf(c.tipo):ca?ca.as:da);d.setUint8(33,c?clamp(round(c.hp),0,100):0);d.setUint8(34,h>>16&255);d.setUint8(35,h>>8&255);d.setUint8(36,h&255);d.setUint16(37,ca?ca.R.id:0,true);w.send(d.buffer)}
/* ---------- briga ---------- */
/* todo caroço do mesmo tiro vai num recado só */
function acertaR(p,v,cab,dx=0,dz=0,lug){const R=p.rede;if(!R||!REDE.on)return;v*=DANO_R;const s=sin(p.S.ya),c=cos(p.S.ya),f=min(1.6,.5+v*.018);p.S.av+=(dx*s+dz*c)*3.1*f;p.S.bv-=(dx*c-dz*s)*3.1*f;poeira(p.x-dx*.03,p.y+(cab?1.6:1.2),p.z-dz*.03,2,[.40,.17,.14]);const q=REDE.ac.get(R);if(q){q.d+=v;q.c|=cab?1:0}else REDE.ac.set(R,{d:v,c:cab?1:0,a:lug??lugarNum(jog.arma)});R.hb=tempo+4}
function mandaAcertos(){if(!REDE.ac.size)return;for(const[R,q]of REDE.ac)manda({k:'dano',p:R.id,d:round(q.d*10)/10,a:q.a,c:q.c});REDE.ac.clear()}
function mandaTiro(A,bo,d){if(!REDE.on)return;const w=REDE.ws;if(!w||w.readyState!==1||!REDE.G.size)return;const t=REDE.dt,l=hypot(d.x,d.y,d.z)||1;t.setUint8(0,2);t.setUint8(1,LMOD.indexOf(A.k));t.setFloat32(2,bo.x,true);t.setFloat32(6,bo.y,true);t.setFloat32(10,bo.z,true);t.setInt16(14,d.x/l*32767,true);t.setInt16(16,d.y/l*32767,true);t.setInt16(18,d.z/l*32767,true);w.send(t.buffer)}
function tiroR(R,k,o,d){if(SALA.on||EST==='menu')return;const A=MODELO[LMOD[k]]||MODELO.p9,p=R.p,dj=hypot(o[0]-J.x,o[2]-J.z);let bo={x:o[0],y:o[1],z:o[2]};const v={x:d[0],y:d[1],z:d[2]};if(p&&p.m.visible&&p.gun&&A.bo){p.rc=1;p.m.updateMatrixWorld(true);const q=p.gun.localToWorld(V3(0,...A.bo));bo={x:q.x,y:q.y,z:q.z}}
 somTiro(A,dj,bo.x,bo.z);assusta(bo.x,bo.z,26);if(dj>260)return;if(!clarao.fogo||clarao.intensity<14)brilha(bo.x,bo.y,bo.z,dj<45?12:0);bocaFogo(bo,v,A.balins?.52:A.som===1?.27:.42,0,dj<14?[-cos(R.E.yaw),sin(R.E.yaw)]:null);
 const n=A.balins?3:1;for(let i=0;i<n;i++){const q=n>1?{x:v.x+(random()-.5)*.09,y:v.y+(random()-.5)*.09,z:v.z+(random()-.5)*.09}:v,t=raio(bo,q,min(A.alc,170),.5),f={x:bo.x+q.x*t,y:bo.y+q.y*t,z:bo.z+q.z*t};tracador(bo,f);if(t<min(A.alc,170)-1&&hypot(f.x-cam.position.x,f.z-cam.position.z)<60){const e=noSolido(f.x+q.x*.12,f.y+q.y*.12,f.z+q.z*.12),m=materialDe(f,e);if(e&&e.gelo)e.gelo.hp-=A.dano;impacto(f.x,f.y,f.z,normalEm(f,q),m,n>1?.6:1);if(random()<.6)somImpacto(m,0,f.x,f.z)}}
 /* passou raspando */const wx_=J.x-bo.x,wy=J.y+1.3-bo.y,wz_=J.z-bo.z,t=wx_*v.x+wy*v.y+wz_*v.z;if(t>2&&hypot(wx_-v.x*t,wy-v.y*t,wz_-v.z*t)<1.8&&random()<.6)zunido()}
function levaDano(R,o){if(!R||R.fora||jog.morto||jog.esc||SALA.on||REDE.ps)return;REDE.ult={id:R.id,a:o.a,c:o.c,t:tempo};REDE.qt=tempo;danoJog(o.d,o.x,o.z);if(jog.hp>0&&o.a===6&&!jog.carro){const E=R.E;if(E){J.kx=E.vx*.6;J.kz=E.vz*.6}}}
function aoMorrer(){if(!REDE.on)return;const u=REDE.ult;manda({k:'morri',c:u&&tempo-u.t<12?u.c:0});const R=u&&tempo-u.t<12?REDE.G.get(u.id):null;if(R)aviso(R.n+' te eliminou','Você volta aqui por perto',3.4);else aviso('Você apagou','Você volta aqui por perto',3.4)}
function morreuR(o){const nome=id=>id===REDE.id?'Você':REDE.G.get(id)?.n||'Alguém',M=REDE.G.get(o.p),A=REDE.G.get(o.de);if(o.p===REDE.id)REDE.mo=o.mo;else if(M)M.mo=o.mo;if(o.de===REDE.id)REDE.ab=o.ab;else if(A)A.ab=o.ab;
 if(o.de===REDE.id&&M){marcaAcerto(true,o.c);const e=$('#abate');e.children[0].textContent=(o.c?'Na cabeça! ':'Eliminou ')+M.n;e.children[1].textContent=REDE.ab+(REDE.ab===1?' abate na sala':' abates na sala');e.classList.remove('vai');void e.offsetWidth;e.classList.add('vai');if(REDE.ab%3===0&&jog.gelo<5)jog.gelo++;return}
 if(o.p===REDE.id&&!o.de)return;feed(o.de?nome(o.de)+' eliminou '+(o.p===REDE.id?'você':nome(o.p))+(o.a>=0?' '+NOME_A[o.a]:''):nome(o.p)+' apagou',o.c?'cab':'')}
/* volta à rua a uns quarteirões dali, longe de quem está armado */
function renasceR(){const x0=J.x,z0=J.z,l=nosAte(x0,z0,190).filter(i=>{const n=NOS[i];return hypot(n.x-x0,n.z-z0)>60&&pronto(n.x,n.z)&&!noLote(n.x,n.z)&&!POSTOS.some(p=>!p.livre&&hypot(p.x-n.x,p.z-n.z)<140)});let b=-1,m=-1;for(let k=0;k<16&&l.length;k++){const i=l[floor(random()*l.length)],n=NOS[i];let q=random()*25;for(const R of REDE.G.values())if(R.E)q+=min(70,hypot(R.E.x-n.x,R.E.z-n.z));if(q>m){m=q;b=i}}if(b<0)return false;poeNaCalcada(b);return true}
function poeNaCalcada(i){const n=NOS[i],a=n.adj[0],q=a?NOS[a.to]:n,l=a?a.len||1:1,dx=a?(q.x-n.x)/l:0,dz=a?(q.z-n.z)/l:1;for(const s of[1,-1]){const o=n.hw+1.1,x=n.x-dz*o*s,z=n.z+dx*o*s;if(s<0||!noSolido(x,alt(x,z)+.8,z)&&pronto(x,z)){J.x=x;J.z=z;break}}J.y=alt(J.x,J.z);J.yaw=camY=atan2(dx,dz);J.vv=0;J.S.x=J.x;J.S.z=J.z;J.S.novo=J.S.novoP=1;camera.novo=1;jog.chao=true;jog.vy=0}
/* aparece a uma esquina do amigo. Não vale no meio da briga */
function vaiPerto(R){const E=R.E;if(!E||jog.morto||jog.ent||SALA.on||SALA.vai)return;if(tempo-REDE.qt<12||tempo-(REDE.at||-99)<12){aviso('No meio da briga não dá','Espere uns segundos',1.6);return}if(tempo-REDE.pt<25){aviso('Espere um pouco','Dá para usar de novo em '+ceil(25-tempo+REDE.pt)+' s',1.6);return}if(jog.carro){aviso('Saia do carro primeiro','',1.4);return}
 const l=nosAte(E.x,E.z,60).filter(i=>{const n=NOS[i],d=hypot(n.x-E.x,n.z-E.z);return d>9&&pronto(n.x,n.z)&&!noLote(n.x,n.z)}).sort((a,b)=>hypot(NOS[a].x-E.x,NOS[a].z-E.z)-hypot(NOS[b].x-E.x,NOS[b].z-E.z));if(!l.length){aviso('Ainda não dá','O bairro onde '+R.n+' está não carregou aqui',2);return}
 REDE.pt=tempo;painelFecha();SALA.vai=1;veu(1);setTimeout(()=>{SALA.vai=0;poeNaCalcada(l[min(1,l.length-1)]);camY=J.yaw=atan2(E.x-J.x,E.z-J.z);setTimeout(()=>veu(0),700);aviso('Perto de '+R.n,'',1.6)},320)}
/* ---------- carona ---------- */
const lotacao=c=>c.mm?1:3;
function pegaCarona(c){const R=c.rede;if(!R||!R.E)return;if(hypot(c.vx,c.vz)>5){aviso('Espere o carro parar','',1.2);return}const oc=new Set;for(const Q of REDE.G.values())if(Q.E&&Q.E.f1&64&&Q.E.mot===R.id)oc.add(Q.E.ex);let as=0;for(let i=1;i<=lotacao(c)&&!as;i++)if(!oc.has(i))as=i;if(!as){aviso('Carro cheio','',1.2);return}
 mirando=fogo=false;jog.ads=0;J.agacha=0;jog.desliza=0;J.fp=null;J.armar(null);jog.carona={R,c,as};jog.carro=c;J.pose=c.mm?'moto':'volante';J.garupa=c.mm?1:0;J.veic=c;J.m.visible=!!c.mm;camY=c.yaw+angd(c.yaw,camY)*.6;if(!c.mm)somEm('Pf',c.x,c.z,.6,{k:.07});hudModo();aviso('De carona com '+R.n,'',1.6)}
function saiCarona(forca){const a=jog.carona;if(!a)return;const c=a.c;if(!forca&&hypot(c.vx,c.vz)>7){aviso('Muito rápido para sair','',1);return}jog.carona=null;jog.carro=null;J.garupa=0;J.solta();J.armar(jog.esc?null:jog.arma);const l=c.mm?1:1.65;for(const s of[-l,l]){J.x=c.x+cos(c.yaw)*s;J.z=c.z-sin(c.yaw)*s;const p={x:J.x,z:J.z};if(!empurra(p,.35,c.y))break;J.x=p.x;J.z=p.z}J.y=alt(J.x,J.z);J.yaw=camY=c.yaw;camP=0;J.m.visible=true;J.v=J.vv=0;J.S.x=J.x;J.S.z=J.z;J.S.novo=J.S.novoP=1;if(jog.morto)J.pose='morto';hudModo()}
/* ---------- nome em cima da cabeça ---------- */
const PR_=V3();function etiqueta(R,dt){let e=R.el;const lim=R.E&&R.E.f1&32?170:110;if(!R.vis||R.d>lim||jog.morto&&R.d>60||PAINEL.on&&TELA.w<720){if(e&&R.on_){R.on_=0;e.style.opacity=0}return}
 if(!e){e=R.el=document.createElement('div');e.className='nm';const s=document.createElement('span'),b=document.createElement('b'),i=document.createElement('i'),u=document.createElement('u');b.textContent=R.n;b.style.color=R.cor;i.append(u);e.append(s,b,i);R.ui={s,b,i,u};$('#nomes').append(e)}
 /* atrás de parede some, menos bem de perto */if((R.vt-=dt)<0){R.vt=.35;R.ve=R.d<9||visao(J,{x:R.E.x,y:R.E.y,z:R.E.z},1.5,1.6)}
 PR_.set(R.E.x,R.hc||R.E.y+2,R.E.z).project(cam);const on=R.ve&&PR_.z<1&&abs(PR_.x)<1.1&&abs(PR_.y)<1.2;if(!on){if(R.on_){R.on_=0;e.style.opacity=0}return}
 const k=clamp(1.08-R.d*.0045,.62,1),U=R.ui;e.style.transform=`translate(${((PR_.x+1)/2*TELA.w).toFixed(1)}px,${((1-PR_.y)/2*TELA.h).toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(2)})`;if(!R.on_){R.on_=1;e.style.opacity=1}
 const fr=R.fr&&R.fr[1]>tempo?R.fr[0]:'';if(U.f!==fr){U.f=fr;U.s.textContent=fr;U.s.hidden=!fr}const st=R.E.f2&128?'ausente':R.ps?'passivo':'',mb=(R.hb||0)>tempo||R.E.hp<100;if(U.t!==st){U.t=st;U.b.dataset.t=st}if(U.m!==mb){U.m=mb;U.i.hidden=!mb}if(mb&&U.h!==R.E.hp){U.h=R.E.hp;U.u.style.width=min(100,R.E.hp)+'%'}}
/* ---------- telas ---------- */
const andaR=R=>R.E?andaAte(R.E.x,R.E.z)+' m':'chegando';
function painelOnline(){const vol={n:'‹ Voltar',p:'',f(){painel(ini);return'fica'}},ini={rede:1,vivo:1,t:'Online',s:()=>(REDE.pub?'Cidade aberta':'Sala '+REDE.sala)+' · '+(REDE.G.size+1)+' jogando · '+round(REDE.ping)+' ms',itens:()=>[
  {n:'Falar',d:'Frases prontas para todo mundo ler',p:'Ver',f(){painel({rede:1,t:'Falar',s:'Aparece em cima da sua cabeça',itens:()=>[vol,...FRASES.map((t,i)=>({n:t,p:'',f(){manda({k:'frase',i});painelFecha();return'fica'}}))]});return'fica'}},
  ...[...REDE.G.values()].sort((a,b)=>b.ab-a.ab).map(R=>({n:R.n+(R.fora?' (bloqueado)':''),d:andaR(R)+' · '+R.ab+(R.ab===1?' abate':' abates')+' · '+R.mo+(R.mo===1?' morte':' mortes')+(R.ps?' · passivo':''),p:'Ver',cor:R.cor,f(){painel(doR(R));return'fica'}})),
  {n:'Você',d:REDE.ab+(REDE.ab===1?' abate':' abates')+' · '+REDE.mo+(REDE.mo===1?' morte':' mortes')},
  {n:'Chamar amigos',d:REDE.pub?'Manda o endereço do jogo':'Manda o endereço desta sala',p:'Mandar',f(){convida();return'fica'}},
  {n:'Modo passivo',d:REDE.ps?'Ligado: ninguém te acerta':'Desligado: vale tiro entre jogadores',p:REDE.ps?'Desligar':'Ligar',f(){manda({k:'passivo',on:REDE.ps?0:1});return'fica'}},
  {n:'Sair do online',d:'Continua no mesmo lugar, jogando sozinho',p:'Sair',ruim:0,f(){painelFecha();saiRede();return'fica'}}]},
 doR=R=>({rede:1,vivo:1,t:R.n,s:()=>REDE.G.has(R.id)?andaR(R):'Saiu da sala',itens:()=>!REDE.G.has(R.id)?[vol]:[vol,{n:'Traçar o caminho',d:'Segue a pessoa no mapinha',p:'Ir',f(){if(R.E){GPS={n:R.n,x:R.E.x,z:R.E.z,R};rotaT=0;painelFecha();ui('ok')}return'fica'}},{n:'Aparecer perto',d:'Leva você até uma esquina dali',p:'Ir',f(){vaiPerto(R);return'fica'}},
  {n:R.fora?'Desbloquear':'Bloquear',d:R.fora?'Volta a aparecer para você':'Some para você, e um não acerta o outro',p:'',f(){R.fora=!R.fora;R.fora?REDE.bloq.add(R.n):REDE.bloq.delete(R.n);try{localStorage.setItem('jf-bloq',JSON.stringify([...REDE.bloq].slice(-200)))}catch(e){}painel(doR(R));return'fica'}},
  {n:'Denunciar',d:'Apelido ofensivo ou trapaça',p:'',f(){manda({k:'denuncia',p:R.id,m:1});aviso('Denúncia enviada','Obrigado por avisar',1.8);painel(ini);return'fica'}},
  !REDE.pub&&REDE.dono&&{n:'Tirar da sala',d:'Não consegue voltar com o mesmo código',p:'Tirar',ruim:1,f(){manda({k:'expulsa',p:R.id});painel(ini);return'fica'}}]});painel(ini)}
async function convida(){const u=location.origin+(REDE.on&&!REDE.pub?'/sala/'+REDE.sala:'/'),t='Bora jogar em Juiz de Fora? '+(REDE.on&&!REDE.pub?'Sala '+REDE.sala+': ':'');try{if(navigator.share){await navigator.share({title:'Juiz de Fora Online',text:t.trim(),url:u});return}}catch(e){if(e&&e.name==='AbortError')return}aviso(await copia(t+u)?'Endereço copiado':'Não deu para copiar',u,2.6)}
/* folha de entrada: cidade aberta, sala nova ou código de um amigo */
const jogoPronto=()=>!$('#jogar').disabled;
function paginaOnline(){const er=el('p',{class:'er',role:'alert',hidden:true}),bs=[];let ocup=0;
 const vai=(b,sala)=>async()=>{if(ocup)return;ocup=1;audio();er.hidden=true;const t=b.textContent;b.disabled=true;while(!jogoPronto()&&FLH.q==='online'){b.textContent='Abrindo a cidade… '+($('#jogar').textContent.match(/\d+%/)||[''])[0];await folga(300)}if(FLH.q!=='online'){ocup=0;return}b.textContent='Entrando…';const q=typeof sala==='function'?sala():sala,m=await entraRede(q,q===SALA_LINK);ocup=0;b.disabled=false;b.textContent=t;if(m){er.textContent=m;er.hidden=false;return}
  const v=FLH.volta;fechaFolha(1);if(v==='menu'||EST==='menu')comeca();else pausa(false);espalha();setTimeout(()=>{if(!REDE.pub)aviso('Sala '+REDE.sala,'Mande este código para os amigos entrarem',6);else aviso('Cidade aberta',REDE.G.size?'Tem mais '+REDE.G.size+' por aqui':'Só você por enquanto. Chame os amigos',4)},350)};
 const bt=(t,s,c='pr')=>{const b=el('button',{class:c,type:'button',textContent:t});b.onclick=vai(b,s);bs.push(b);return b},cod=el('input',{name:'sala',type:'text',autocapitalize:'characters',autocorrect:'off',spellcheck:false,autocomplete:'off',maxLength:5,placeholder:'Código',value:SALA_LINK,'aria-label':'Código da sala',on:{keydown:e=>{if(e.key==='Enter'){e.preventDefault();bs[bs.length-1].click()}}}});
 const ps=el('input',{type:'checkbox',checked:!!REDE.ps,on:{change:()=>{REDE.ps=ps.checked?1:0;try{localStorage.setItem('jf-passivo',REDE.ps?'1':'0')}catch(e){}}}}),ent=bt('Entrar',()=>cod.value.trim()||'?','sec');
 const amigos=el('section',{class:'cx2'},el('h3',{textContent:SALA_LINK?'Te chamaram para a sala '+SALA_LINK:'Sala com amigos'}),el('p',{class:'tx',textContent:'Só entra quem tem o código. Cabem 16.'}),el('div',{class:'dv'},cod,ent),SALA_LINK?null:bt('Criar uma sala','nova','sec'));if(SALA_LINK)ent.className='pr';
 const aberta=el('section',{class:'cx2'},el('h3',{textContent:'Cidade aberta'}),el('p',{class:'tx',textContent:GENTE_ON>0?GENTE_ON+(GENTE_ON===1?' pessoa jogando agora.':' pessoas jogando agora.'):'Junta com quem estiver jogando.'}),bt('Entrar na cidade','aberta',SALA_LINK?'sec':'pr'));
 return[topo('Online'),...(SALA_LINK?[amigos,aberta]:[aberta,amigos]),er,el('label',{class:'ck'},ps,el('span',{},el('b',{textContent:'Modo passivo'}),el('small',{textContent:'Ninguém te acerta e você não acerta ninguém.'}))),el('h3',{textContent:'Seu personagem'}),escolheAv(),texto('Os outros veem você, seu carro e seus tiros. Moradores, trânsito, bando e missões são só do seu jogo.')]}
/* todo mundo começa na mesma calçada: quem chega em cima de alguém dá uns passos */
function espalha(){setTimeout(()=>{if(!REDE.on||jog.carro||SALA.on||jog.morto)return;let k=0;for(const R of REDE.G.values()){const e=R.b[R.b.length-1];if(e&&hypot(e.x-J.x,e.z-J.z)<2.2)k=1}if(!k)return;const l=nosAte(J.x,J.z,45).filter(i=>hypot(NOS[i].x-J.x,NOS[i].z-J.z)>6&&!noLote(NOS[i].x,NOS[i].z));if(l.length)poeNaCalcada(l[floor(random()*l.length)])},700)}
globalThis.celOnline=()=>!SITE?[]:REDE.on?[{n:'Online',d:(REDE.pub?'Cidade aberta':'Sala '+REDE.sala)+' · '+(REDE.G.size+1)+' jogando',p:'Ver',f(){painelOnline();return'fica'}}]:[{n:'Jogar online',d:'Encontre os amigos na cidade',p:'Ir',f(){painelFecha();abreFolha(CONTA?'online':'entrar',{dep:'online'});return'fica'}}];
$('#bNet').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(PAINEL.on&&PAINEL.o&&PAINEL.o.rede)painelFecha();else painelOnline()});
