/* ================= POSTOS DO BANDO ================= */
const PW=(x,y)=>[wx(x),wz(y)];
const POSTOS=[{id:'campinho',n:'Campinho',c:[CAMPO.x-6,CAMPO.z+2],q:6},{id:'antena',n:'Morro da antena',c:PW(985,404),q:5},{id:'terrao',n:'Terrão da José Lourenço',c:PW(1012,470),q:7},{id:'blocos',n:'Pátio dos blocos',c:PW(322,652),q:6}].filter(p=>noMapa(...p.c));
let matBand;
const md=[1,1,1];function postos(){const matMad=(()=>{const[c,g]=cv(256);for(let i=0;i<6;i++){g.fillStyle=`hsl(${28+R()*8},${34+R()*12}%,${30+R()*13}%)`;g.fillRect(0,i*43,256,41);for(let k=0;k<40;k++){g.fillStyle=`rgba(${R()<.5?'30,16,6':'190,150,100'},${R()*.16})`;g.fillRect(R()*200,i*43+R()*40,30+R()*120,1+R()*1.5)}}g.fillStyle='#1a0f06';for(let i=1;i<6;i++)g.fillRect(0,i*43-2,256,3);g.fillStyle='#6b4a2a';for(const x of[0,232])g.fillRect(x,0,24,256);g.fillRect(0,0,256,20);g.fillRect(0,236,256,20);g.strokeStyle='#0009';g.lineWidth=3;g.strokeRect(24,20,208,216);g.fillStyle='#999';for(const x of[12,244])for(const y of[10,60,128,196,246]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}return new THREE.MeshStandardMaterial({map:tex(c,false),roughness:.85})})();matBand=new THREE.MeshStandardMaterial({color:0xffffff,side:2,roughness:.8});for(const p of POSTOS){const[x,z]=p.c;p.x=x;p.z=z;p.livre=!!SALVO.postos[p.id];const G=new Geo,Q=new Geo;Q.uv=1;const cx=(dx,dz,w,h,d,c,a=0,e=0)=>{(c===md?Q:G).add(PR.box,mtx(x+dx,alt(x+dx,z+dz)+h/2+e,z+dz,0,a,0,w,h,d),c);colisor(x+dx,z+dz,a,w/2,d/2,alt(x+dx,z+dz)-1,alt(x+dx,z+dz)+h+e,'caixa')};
  const me=[.11,.13,.09],pn=[.02,.02,.022];cx(3,1,1.3,1.1,1.3,md,.3);cx(3.6,2.5,1.1,.9,1.1,md,-.2);cx(3.2,1.2,.9,.8,.9,me,.8,1.1);cx(-4,-3,1.6,1.0,1,me,.15);cx(-7,4,1.2,1.15,1.2,md,.6);cx(7,-5,1.3,1.1,1.3,md,.2);cx(-2,8,2.4,1.05,.5,[.45,.43,.4],.4);cx(9,4,2.4,1.05,.5,[.45,.43,.4],-.9);cx(-10,-4,2.4,1.05,.5,[.45,.43,.4],1.2);
  for(let i=0;i<4;i++)for(let k=0;k<3;k++)G.add(PR.cil,mtx(x-6+(i%2)*.75,alt(x-6,z-7)+.11+k*.2,z-7+floor(i/2)*.75,0,0,0,.36,.2,.36),pn);
  // barraca de lona
  const y=alt(x+.0,z-5);for(const[a,b]of[[-2,-1.6],[2,-1.6],[-2,1.6],[2,1.6]])G.add(PR.cil6,mtx(x+a,y+1.1,z-6+b,0,0,0,.05,2.4,.05),[.3,.3,.3]);for(const s of[1,-1])G.add(PR.box,mtx(x,y+2.45,z-6+s*.9,s*.35,0,0,4.4,.03,2),[.07,.13,.22]);cx(-.8,-6,1.5,.75,.8,md);
  G.add(PR.cil6,mtx(x,alt(x,z)+4,z,0,0,0,.05,8,.05),[.6,.6,.6]);const q=G.build();const o=new THREE.Mesh(q,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}));o.castShadow=o.receiveShadow=true;cena.add(o);{const w=Q.build();w.deleteAttribute('color');const o=new THREE.Mesh(w,matMad);o.castShadow=o.receiveShadow=true;cena.add(o)}p.caixa=[x-4,z-3];
  const b=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.3,10,1).translate(1.1,0,0),matBand.clone());b.position.set(x,alt(x,z)+7.2,z);b.castShadow=true;cena.add(b);p.b=b;
  for(const[dx,dz]of[[5,3.2],[-8,-2],[1.5,-9]]){const bx=x+dx,bz=z+dz,by=alt(bx,bz),g=new Geo;g.add(PR.cil,mtx(0,.45,0,0,0,0,.29,.9,.29),[.45,.04,.03]);for(const h of[.02,.45,.88])g.add(PR.cil,mtx(0,h,0,0,0,0,.305,.03,.305),[.3,.03,.02]);const w=g.build();const m=new THREE.Mesh(w,o.material);m.position.set(bx,by,bz);m.castShadow=true;cena.add(m);BARRIS.push({x:bx,y:by,z:bz,o:m,barril:1})}
  p.tinta=()=>b.material.color.set(p.livre?0xf0b917:0xb01217);p.tinta()}}
function guarnece(p){p.gente=[];for(let i=0;i<p.q;i++){const a=i/p.q*2*PI+.4,r=5+i%3*4,x=p.x+cos(a)*r,z=p.z+sin(a)*r,q={x,z};empurra(q,.5,alt(x,z));const b=nasce('bandido',q.x,q.z,{posto:p,f0:i,yaw:random()*6,arma:i===1&&p.q>5?'precisao':i%4===2?'escopeta':'fuzil'});if(!b)continue;b.ronda=i%2?{i:0,p:[[q.x,q.z],[p.x+cos(a+1.5)*(r+3),p.z+sin(a+1.5)*(r+3)],[p.x+cos(a+.7)*(r+7),p.z+sin(a+.7)*(r+7)]]}:null;p.gente.push(b)}}
function postosTick(dt){let perto=null;for(const p of POSTOS){const d=hypot(p.x-J.x,p.z-J.z);if(d<140){const a=p.b.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,sin(tempo*5-x*2.6)*.13*x)}a.needsUpdate=true}
  if(p.livre)continue;if(d<125&&!p.gente&&!jog.morto&&!(p.esp>tempo)){guarnece(p);/* sem gente na tela não é posto vencido: tenta de novo daqui a pouco */if(p.gente.length<min(2,p.q)){p.gente.forEach(some);p.gente=null;p.esp=tempo+3}}if(p.gente){const v=p.gente.filter(b=>!b.livre&&b.posto===p&&b.pose!=='morto').length;p.vivos=v;if(d>200){p.gente.forEach(b=>b.posto===p&&some(b));p.gente=null}else if(!v){p.livre=true;SALVO.postos[p.id]=1;p.tinta();p.gente=null;p.usou=0;const s=!jog.barulho;ganha(700);jog.cura=min(6,jog.cura+1);aviso('Posto libertado: '+p.n,'+ '+reais(700)+' e um curativo',4);ui('missao');guarda();MISSAO?.posto?.(p)}else if(d<60)perto=p}}
 jog.posto=perto}

/* ================= FALAS ================= */
const FALAS=[];let falaT=0;
const COR_N={Tião:'#ffd35a',Bia:'#ff9fc4',Marreta:'#ff6b5e','Cabo Nonato':'#9cc4ff',Você:'#ffffff'};
function fala(l){for(const x of l)FALAS.push(x);if(l.length)toca()}
const toca=()=>ui('fone');
function falaTick(dt){const e=$('#fala');if(falaT>0){falaT-=dt;if(falaT<=0&&!FALAS.length)e.style.opacity=0;return}if(FALAS.length){const[n,t]=FALAS.shift();e.children[0].textContent=n;e.children[0].style.color=COR_N[n]||'#fff';e.children[1].textContent=t;e.style.opacity=1;falaT=1.5+t.length*.047}}
const falando=()=>FALAS.length||falaT>.3;

/* ================= MISSÕES ================= */
let MISSAO=null,pontos=[],feixes=[],feixeG;
const naRua=(k)=>{const n=NOS[noPerto(...(typeof k==='string'?POI[k]:PW(...k)),n=>n.hw>2.9)];return[n.x,n.z]},naLoja=n=>{const b=COMERCIO.find(q=>q[0].startsWith(n)).casa.biz.pos;const q=NOS[noPerto(b[0],b[2])],d=hypot(q.x-b[0],q.z-b[2])||1;return[b[0]+(q.x-b[0])/d*1.4,b[2]+(q.z-b[2])/d*1.4]};
/* Passos: fala, ir, veic, posto, corrida, procura, capangas, chefe */
const HIST=[
 {n:'A moto do Tião',d:'Busque a moto e aprenda o caminho',em:[905,252],premio:300,p:()=>[
  {t:'fala',q:[['Tião','E aí, sumido! Voltou pro Borboleta na hora boa.'],['Tião','Larguei minha moto aí do lado. Pega ela e desce até a oficina.']]},
  {t:'veic',tipo:'moto',em:naRua([880,262]),cor:'#b3141a',tx:'Suba na moto do Tião'},{t:'ir',em:naRua('luterana'),tx:'Leve a moto até a Igreja Luterana',veic:1},
  {t:'fala',q:[['Tião','Ficou boa, hein? Fica com ela uns dias.'],['Tião','Só abre o olho: o bando do Marreta tomou uns cantos do bairro.']]}]},
 {n:'Correria do motoboy',d:'Quatro entregas antes que esfrie',em:[850,300],premio:600,p:()=>[
  {t:'fala',q:[['Bia','Preciso de alguém ligeiro. Pega as encomendas na padaria!']]},{t:'ir',em:naLoja('Padaria Pão'),tx:'Pegue as encomendas na Padaria Pão de Minas'},{t:'tempo',s:205},
  {t:'ir',em:naLoja('Drogaria'),tx:'Entrega 1 de 4: Drogaria Borboleta'},{t:'ir',em:naLoja('Makro'),tx:'Entrega 2 de 4: Makro Material de Construção'},{t:'ir',em:naRua([430,271]),tx:'Entrega 3 de 4: Rua Pedro Van der Pol'},{t:'ir',em:naRua([360,680]),tx:'Entrega 4 de 4: prédios da Humberto Menini'},{t:'fala',q:[['Bia','Chegou tudo quente. Você é bom nisso.']]}]},
 {n:'Churrasco na laje',d:'Compre tudo e leve pros prédios',em:[700,368],premio:700,p:()=>[
  {t:'fala',q:[['Tião','Hoje tem churrasco lá nos prédios. Você busca as coisas?'],['Tião','Usa a picapinha, cabe tudo na caçamba.']]},{t:'veic',tipo:'picapinha',em:naRua([740,345]),cor:'#1c3a72',tx:'Pegue a picapinha'},
  {t:'ir',em:naLoja('Bife & Cia'),tx:'Busque a carne no Bife & Cia',veic:1},{t:'ir',em:naLoja('Supermercado'),tx:'Busque o carvão no Supermercado Pais e Filhos',veic:1},{t:'capangas',q:1,fala:[['Marreta','Quem mandou comprar sem pagar pedágio? Pega ele!']]},{t:'ir',em:naRua([300,686]),tx:'Leve tudo aos prédios da Humberto Menini',veic:1},{t:'fala',q:[['Tião','Os caras te seguiram? Isso já passou do limite.']]}]},
 {n:'Racha na ladeira',d:'Chegue antes da Bia',em:[1130,212],premio:900,p:()=>[
  {t:'fala',q:[['Bia','Da Delage até a Humberto Menini. Quem chegar por último paga o lanche!']]},{t:'corrida',de:[1100,228],ate:[318,695],por:[[690,190],[384,196],[430,271],[398,560]],riv:[['moto',17.5],['hatch',15.5]]},{t:'fala',q:[['Bia','Não acredito! Você decorou essas ladeiras.']]}]},
 {n:'Campinho livre',d:'Tire o bando do campo',em:[640,430],premio:900,p:()=>[
  {t:'fala',q:[['Tião','A molecada não joga bola faz um mês. O bando montou posto no campinho.'],['Tião','Mira pra marcar os caras, chega agachado e pega por trás.']]},{t:'posto',id:'campinho'},{t:'fala',q:[['Tião','A bola voltou a rolar! O bairro tá contigo.']]}]},
 {n:'Carga roubada',d:'Recupere o furgão do mercado',em:[800,392],premio:1100,p:()=>[
  {t:'fala',q:[['Bia','Levaram o furgão de entrega. Está no terrão da José Lourenço.']]},{t:'posto',id:'terrao'},{t:'veic',tipo:'van',em:naRua([948,480]),cor:'#e6e2d6',tx:'Entre no furgão'},{t:'capangas',q:2,fala:[['Marreta','Meu furgão! Fecha a rua!']]},{t:'ir',em:naLoja('Encanto'),tx:'Leve o furgão à Encanto Confeitaria',veic:1},{t:'fala',q:[['Bia','Inteiro! Quase. Valeu demais.']]}]},
 {n:'Fuga',d:'Armaram pra você: despiste a polícia',em:[1040,240],premio:900,p:()=>[
  {t:'fala',q:[['Cabo Nonato','Parado aí! Recebemos denúncia de carga roubada.'],['Bia','Foi o Marreta que ligou. Corre!']]},{t:'procura',n:2},{t:'fala',q:[['Cabo Nonato','Conferi as câmeras. Você está limpo. Agora o Marreta é comigo e contigo.']]}]},
 {n:'Acerto com o Marreta',d:'Ele está no morro da antena',em:[985,350],premio:3000,p:()=>[
  {t:'fala',q:[['Cabo Nonato','Ele se entocou no morro da antena com o resto do bando.'],['Marreta','Sobe se for homem!']]},{t:'chefe',id:'antena'},{t:'fala',q:[['Tião','Acabou! Pode descer que hoje a festa é na praça.'],['Bia','O Borboleta é nosso de novo.']]}]}];
const BICO={n:'Bico de entrega',d:'Três entregas pelo bairro',em:[832,386],premio:250,bico:1,p:()=>{const l=COMERCIO.filter(q=>q.casa?.biz?.pos&&!['cultura','fe'].includes(q[3])&&hypot(q.casa.x-J.x,q.casa.z-J.z)<950).sort(()=>random()-.5),r=[{t:'ir',em:naLoja(l[0][0]),tx:'Retire em '+l[0][0]},{t:'tempo',s:150}];const LS=nosAte(J.x,J.z,800);for(let i=0;i<3;i++){const n=NOS[LS[floor(random()*LS.length)]];r.push({t:'ir',em:i<2?naLoja(l[i+1][0]):naRua([n.x/K+PX0,n.z/K+PY0]),tx:'Entrega '+(i+1)+' de 3'+(i<2?': '+l[i+1][0]:'')})}return r}};
function novaMissao(def){const P=def.p();let i=-1,s=null,e={},tm=null,veic=null;const M={def,semFeixe:0,alvo:()=>e.alvo||null,
 prox(){i++;s=P[i];e={};if(!s){M.fim(true);return}
  if(s.t==='fala')fala(s.q);else if(s.t==='tempo'){tm=s.s;M.prox()}
  else if(s.t==='veic'){const n=NOS[noPerto(...s.em)],q=NOS[n.adj[0].to],a=atan2(q.x-n.x,q.z-n.z);const o=n.hw-.9;let c=novoCarro(s.tipo,n.x-cos(a)*o,n.z+sin(a)*o,a,{cor:new THREE.Color(s.cor),miss:1,parada:1});if(c.mm)c.mm.g.traverse(q=>{if(q.material&&q.material!==matVC)q.material.color.set(s.cor)});veic=c;e.alvo=c}
  else if(s.t==='ir')e.alvo={x:s.em[0],z:s.em[1]};
  else if(s.t==='posto'||s.t==='chefe'){const p=POSTOS.find(p=>p.id===s.id);if(s.t==='chefe'){p.livre=false;p.tinta();if(p.gente){p.gente.forEach(some);p.gente=null}p.q=8}if(p.livre){M.prox();return}e.alvo=e.p=p}
  else if(s.t==='procura'){jog.proc=s.n+.5;jog.vistoT=0}
  else if(s.t==='capangas'){fala(s.fala||[]);for(let k=0;k<s.q;k++){const c=caca(k?'moto':'seda','bandido',45,140,17+k);if(c){c.miss=1;c.cor=PRETO.clone();if(c.mm){const p=nasce('bandido',c.x,c.z,{arma:'mao'});if(p){p.pose='moto';p.veic=c;c.piloto=p}}M.cap.push(c)}}M.prox()}
  else if(s.t==='corrida'){const N=[s.de,...s.por,s.ate].map(q=>noPerto(...naRua(q))),R=[];for(let k=0;k<N.length-1;k++){const c=caminho(N[k],N[k+1]);R.push(...(k?c.slice(1):c))}const a=NOS[R[0]],b=NOS[R[1]],y=atan2(b.x-a.x,b.z-a.z);e.riv=s.riv.map(([t,v],k)=>{const c=novoCarro(t,a.x+cos(y)*(k?-1.6:1.6),a.z-sin(y)*(k?-1.6:1.6),y,{ia:'rival',rota:R,ri:1,vr:v,dv:k?.8:-.8,miss:1,espera:1});if(c.mm){const p=nasce('civ',c.x,c.z);if(p){p.pose='moto';p.veic=c;c.piloto=p}}return c});M.cap.push(...e.riv);e.cps=N.slice(1).map(n=>[NOS[n].x,NOS[n].z]);e.k=-1;e.alvo={x:a.x-sin(y)*4,z:a.z-cos(y)*4}}},
 cap:[],posto(p){if(e.p===p)M.prox()},
 tick(dt){if(tm!=null){tm-=dt;if(tm<=0){M.fim(false,'O tempo acabou');return}}if(veic&&veic.hp<=0){M.fim(false,'O veículo foi destruído');return}if(!s)return;
  const rel=tm!=null?floor(tm/60)+':'+String(floor(tm%60)).padStart(2,'0'):'';
  if(s.t==='fala'){if(!falando()){M.prox();return}return['','']}
  if(s.t==='veic'){if(jog.carro===veic){M.prox();return}return[s.tx,rel]}
  if(s.t==='ir'){if(s.veic&&veic&&jog.carro!==veic){e.alvo=veic;return['Volte para o veículo',rel]}e.alvo={x:s.em[0],z:s.em[1]};if(hypot(J.x-s.em[0],J.z-s.em[1])<(jog.carro?6.5:3)&&(!jog.carro||abs(jog.carro.f||0)<13)){ui('marco');M.prox();return}return[s.tx,rel]}
  if(s.t==='posto')return[e.p.vivos&&hypot(e.p.x-J.x,e.p.z-J.z)<80?'Libertar: '+e.p.n:'Vá até: '+e.p.n,e.p.vivos&&e.p.gente?e.p.vivos+(e.p.vivos>1?' restantes':' restante'):''];
  if(s.t==='chefe'){if(e.p.gente&&!e.ch){const b=e.p.gente.find(b=>!b.livre);if(b){b.hp=520;b.chefe=1;b.armar('fuzil');b.tag=1;e.ch=b}}return['Enfrente o Marreta',e.ch&&e.ch.pose!=='morto'?'Vida dele: '+max(0,round(e.ch.hp/5.2))+'%':e.p.vivos?e.p.vivos+' restantes':'']}
  if(s.t==='procura'){if(jog.proc<1){M.prox();return}return['Despiste a polícia','Saia da vista deles']}
  if(s.t==='corrida'){if(e.k<0){if(hypot(J.x-e.alvo.x,J.z-e.alvo.z)<7&&jog.carro){e.cd=(e.cd??3.9)-dt;const n=ceil(e.cd-.9);if(n!==e.n){e.n=n;if(n>0){aviso(String(n),'',.8);ui('conta')}else{aviso('Já!','',.8);ui('apito');e.k=0;e.riv.forEach(c=>c.espera=0)}}}return[jog.carro?'Vá até a largada':'Pegue um veículo e vá até a largada','']}
   const c=e.cps[e.k];e.alvo={x:c[0],z:c[1]};if(hypot(J.x-c[0],J.z-c[1])<9){ui('marco');if(++e.k>=e.cps.length){M.prox();return}}if(e.riv.some(c=>c.chegou)){M.fim(false,'Chegaram antes de você');return}return['Ponto '+(e.k+1)+' de '+e.cps.length,'']}},
 fim(ok,pq=''){MISSAO=null;$('#missao').textContent='';FALAS.length=0;for(const c of M.cap){c.miss=0;if(c.ia==='cacador'||c.ia==='rival'){c.ia='anda';c.no=noPerto(c.x,c.z);c.prox=NOS[c.no].adj[0].to}}if(veic)veic.miss=0;pontos.forEach(p=>p.esp=6);if(ok){if(!def.bico){SALVO.hist=max(SALVO.hist,HIST.indexOf(def)+1)}ganha(def.premio+(tm?round(tm)*3:0));guarda();aviso('Missão cumprida',def.n+'  ·  + '+reais(def.premio),4);ui('missao');if(def===HIST[HIST.length-1])setTimeout(()=>aviso('Borboleta é sua','Continue explorando: bicos, postos e ruas livres',6),4500)}else{ui('falha');if(!jog.morto)aviso('Missão falhou',pq,3.2)};marcaMissoes()}};M.prox();return M}
function feixe(cor){const m=new THREE.Mesh(feixeG,matFeixe(cor));cena.add(m);return m}
function poePonto(d,cor){const[x0,z0]=PW(...d.em),n=NOS[noPerto(x0,z0,n=>n.hw>2.7)],a=n.adj[0],b=NOS[a.to],dx=(b.x-n.x)/a.len,dz=(b.z-n.z)/a.len,x=n.x-dz*(n.hw+1),z=n.z+dx*(n.hw+1),f=feixe(cor);f.position.set(x,alt(x,z)-.2,z);f.scale.set(1.1,4.5,1.1);return{d,x,z,f,cor,esp:0}}
function missoes(){feixeG=new THREE.CylinderGeometry(1,1,1,28,1,true).translate(0,.5,0);feixes[0]=feixe(0xffd23a);marcaMissoes()}
function marcaMissoes(){for(const p of pontos)cena.remove(p.f);pontos=[];const h=HIST[SALVO.hist];if(h)pontos.push(poePonto(h,0xffc61a));pontos.push(poePonto(BICO,0x3aa0ff));pontos.push(poePonto(PASSEIO,0x35d07f));pontos.forEach(p=>p.esp=5)}
function missaoTick(dt){for(const p of pontos){p.f.visible=!MISSAO;if(p.esp>0){p.esp-=dt;continue}if(!MISSAO&&!jog.morto&&hypot(p.x-J.x,p.z-J.z)<(jog.carro?4.5:2)){MISSAO=novaMissao(p.d);aviso(p.d.n,p.d.d,3.6);ui('comeco')}}
 const f=feixes[0];if(MISSAO){const r=MISSAO.tick(dt);if(r){const e=$('#missao');if(!e.children.length)e.innerHTML='<span></span><small></small>';e.children[0].textContent=r[0];e.children[1].textContent=r[1]||''}}const a=MISSAO?.alvo();f.visible=!!a&&!a.b&&(!!a.tipo||hypot(a.x-J.x,a.z-J.z)>4.6);if(a){const pe=a.tipo?1.4:2.6;f.position.set(a.x,alt(a.x,a.z)-.3,a.z);f.scale.set(pe,a.tipo?6:12,pe)}
 gpsTick();
 // rota no mapa
 rotaT-=dt;if(rotaT<0){rotaT=1;const q=GPS||a||(!MISSAO&&pontos[0]);ROTA=q&&hypot(q.x-J.x,q.z-J.z)>25?[[q.x,q.z],...caminho(noPerto(J.x,J.z),noPerto(q.x,q.z)).reverse().map(n=>[NOS[n].x,NOS[n].z])]:null}}
let ROTA=null,rotaT=0;
