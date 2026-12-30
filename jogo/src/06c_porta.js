/* ================= PORTAS E ENTRADA NO CARRO =================
   A lataria é recortada no contorno da porta do motorista: um pedaço fica no carro, o outro gira na dobradiça. */
const portaMed=k=>{const m=medCab(k),T=m.T,C=T.porta;return m.po||(m.po={zf:max(...C.map(p=>p[0]))-.02,zr:min(...C.map(p=>p[0]))+.02,x:T.w-.035,C})};
function recorta(k){const F=FROTA[k];if(!F||F.pt!==undefined)return F&&F.pt;F.pt=null;const d=portaMed(k),g=F.p.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,I=g.index.array,L=g.userData.lod,[i0,ni]=L?(L[LEVE?1:0]||L[0]):[0,I.length];
 // cada lado do contorno vira um corte: dentro quando a conta dá positivo
 const cz=d.C.reduce((s,p)=>s+p[0],0)/d.C.length,cy=d.C.reduce((s,p)=>s+p[1],0)/d.C.length,E=d.C.map((p,i)=>{const q=d.C[(i+1)%d.C.length];let a=q[1]-p[1],b=p[0]-q[0];let c=-(a*p[0]+b*p[1]);if(a*cz+b*cy+c<0){a=-a;b=-b;c=-c}return[a,b,c]}),D=(e,v)=>e[0]*v[2]+e[1]*v[1]+e[2];
 const novo=()=>({p:[],n:[],u:[],i:[]}),A=novo(),B_=novo(),poe=(o,pl)=>{if(pl.length<3)return;const b=o.p.length/3;for(const v of pl){o.p.push(v[0],v[1],v[2]);o.n.push(nb(v[3]),nb(v[4]),nb(v[5]));o.u.push(v[6],v[7])}for(let i=1;i<pl.length-1;i++)o.i.push(b,b+i,b+i+1)},corta=(pl,e)=>{const a=[],b=[];for(let i=0;i<pl.length;i++){const p=pl[i],q=pl[(i+1)%pl.length],x=D(e,p),y=D(e,q);(x>=0?a:b).push(p);if(x>=0!==y>=0){const t=x/(x-y),m=p.map((v,k)=>v+(q[k]-v)*t);a.push(m);b.push(m)}}return[a,b]};
 const V=i=>[P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),U.getX(i),U.getY(i)];let vid=[.5,.5],vd=9;
 for(let q=i0;q<i0+ni;q+=3){let pl=[V(I[q]),V(I[q+1]),V(I[q+2])];const mx=min(pl[0][0],pl[1][0],pl[2][0]);{const z=(pl[0][2]+pl[1][2]+pl[2][2])/3,y=(pl[0][1]+pl[1][1]+pl[2][1])/3,m=medCab(k),h=hypot(z-(m.zt+d.zr)/2,y-(m.yb+m.yt)/2);if(mx>.3&&h<vd){vd=h;vid=[(pl[0][6]+pl[1][6]+pl[2][6])/3,(pl[0][7]+pl[1][7]+pl[2][7])/3]}}if(mx<.30){poe(A,pl);continue}for(const e of E){const[a,b]=corta(pl,e);poe(A,b);pl=a;if(pl.length<3)break}poe(B_,pl)}
 // lado de dentro da folha, escuro, e a espessura nas bordas
 {const n=B_.i.length;for(let q=0;q<n;q+=3){const b=B_.p.length/3;for(const k_ of[0,2,1]){const j=B_.i[q+k_];B_.p.push(B_.p[j*3]-.045,B_.p[j*3+1],B_.p[j*3+2]);B_.n.push(-B_.n[j*3],-B_.n[j*3+1],-B_.n[j*3+2]);B_.u.push(vid[0],vid[1])}B_.i.push(b,b+1,b+2)}}
 const G=o=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(o.p),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(o.n),3,true));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(o.u),2));g.setIndex(new THREE.BufferAttribute(new(o.p.length>196000?Uint32Array:Uint16Array)(o.i),1));g.setAttribute('freio',new THREE.InstancedBufferAttribute(new Float32Array([0,1,0,1]),2));return g};
 F.ab=copias(G(A),matCarro,2,{u:{cor:1}});F.pt=copias(G(B_),matCarro,2,{sombra:1,u:{cor:1}});F.na=0;return F.pt}
const MD=M4(),ME=M4();
/* matriz da folha: gira na dobradiça da frente */
function matPorta(c,o){const d=portaMed(c.tipo);return o.copy(c.m).multiply(MD.makeTranslation(d.x,0,d.zf)).multiply(ME.makeRotationY(-c.pa)).multiply(MD.makeTranslation(-d.x,0,-d.zf))}
function portasTick(dt){for(const c of CARROS){if(!c.pa&&!c.paA)continue;const a=c.paA||0,v=(a>(c.pa||0)?5.2:4.4)*dt,x=c.pa||0;c.pa=abs(a-x)<v?a:x+Math.sign(a-x)*v;if(a===0&&x>.02&&c.pa<=.02){somEm(random()<.6?'Pf':'Pg',c.x,c.z,.66,{k:.07})}if(c.pa===0)c.pa=0}}
/* ---------- entrar e sair andando ---------- */
const LQ=V3(),noCarro=(c,x,y,z,o=LQ)=>o.set(x,y,z).applyMatrix4(c.m),temPorta=c=>!c.mm&&PARAB[c.tipo];
const pontoPorta=c=>{if(c.mm)return[.62,0,-.18];const d=portaMed(c.tipo);return[TIPOS[c.tipo].w+.44,0,d.zr+.02]};
function vaiEntrar(c){if(jog.ent||jog.carro||jog.morto)return;if(jog.desliza>0||!jog.chao)return;mirando=fogo=false;$('#bMira').classList.remove('on');J.pose='pe';J.agacha=0;c.iaAnt=c.ia;if(c.ia)c.ia='preso';posaCarro(c);jog.ent={c,f:'anda',t:0,T:0,rota:null};J.armar(null);
 // contorna o carro se estiver do outro lado
 const s=sin(c.yaw),k=cos(c.yaw),dx=J.x-c.x,dz=J.z-c.z,lx=dx*k-dz*s,lz=dx*s+dz*k,T=TIPOS[c.tipo],r=[],W=T.w+.5,H=T.L/2+.45;if(!c.mm&&lx<T.w){const f=lz>=0?1:-1;if(lx<-T.w*.6)r.push([-W,f*H]);r.push([W,f*H])}else if(c.mm&&lx<0)r.push([.1,lz>=0?1.35:-1.35]);jog.ent.rota=r}
function largaEnt(){const e=jog.ent;if(!e)return;const c=e.c;if(c.ia==='preso')c.ia=c.iaAnt;c.paA=0;jog.ent=null;J.alc=null;J.entra=null;J.solta();J.armar(jog.arma);J.yaw=J.S.ya;J.y=alt(J.x,J.z)}
function entraTick(dt){const e=jog.ent,c=e.c;e.t+=dt;e.T+=dt;J.v=0;jog.cor=0;if(c.hp<=0||e.T>7){largaEnt();return}
 if(e.f==='anda'||e.f==='abre'){c.vx*=exp(-dt*7);c.vz*=exp(-dt*7);c.st*=exp(-dt*6)}
 posaCarro(c);const Q=pontoPorta(c);
 if(e.f==='anda'){if(hypot(mv.x,mv.y)>.75&&e.T>.25&&!e.solto){largaEnt();return}if(hypot(mv.x,mv.y)<.3)e.solto=0;const a=e.rota.length?[e.rota[0][0],0,e.rota[0][1]]:Q,p=noCarro(c,...a),dx=p.x-J.x,dz=p.z-J.z,d=hypot(dx,dz),v=min(4.6,2.2+d*3);
  if(d<(e.rota.length?.45:.09)){if(e.rota.length){e.rota.shift();return}e.f=c.mm?'monta':'abre';e.t=0;if(!c.mm)c.paA=0;return}
  if(e.t>2.6&&e.rota.length===0||e.t>4.5){J.x=p.x;J.z=p.z}else{J.x+=dx/d*min(d,v*dt);J.z+=dz/d*min(d,v*dt)}J.y=alt(J.x,J.z);J.yaw+=angd(J.yaw,d<.5&&!e.rota.length?c.yaw-PI/2:atan2(dx,dz))*min(1,dt*13);return}
 if(e.f==='abre'){const p=noCarro(c,...Q);J.x=lerp(J.x,p.x,min(1,dt*12));J.z=lerp(J.z,p.z,min(1,dt*12));J.y=alt(J.x,J.z);J.yaw+=angd(J.yaw,c.yaw-PI/2+.35)*min(1,dt*14);const d=portaMed(c.tipo),M=medCab(c.tipo);if(e.t<.42){const h=noCarro(c,TIPOS[c.tipo].w+.03+sin(c.pa||0)*.9,M.yb-.10,d.zr+.10);J.alc=[h.x,h.y,h.z]}else J.alc=null;
  if(e.t>.20&&!c.paA){c.paA=1.12;somEm('Pa',c.x,c.z,.60,{k:.07})}
  if(e.t>.42&&!e.tirou){e.tirou=1;tiraMotorista(c)}if(e.t>(e.tirou===2?.85:.52)){e.f='senta';e.t=0;J.pose='entra';J.entra={c,u:0,Q}}return}
 if(e.f==='senta'||e.f==='monta'){if(e.f==='monta'&&J.pose!=='entra'){tiraMotorista(c);J.pose='entra';J.entra={c,u:0,Q}}const T=c.mm?.48:.62;J.entra.u=min(1,e.t/T);if(!c.mm)J.ag=max(J.ag,sst(0,.35,J.entra.u)*(1-sst(.85,1,J.entra.u)));J.x=c.x;J.z=c.z;J.y=c.y;if(!c.mm&&e.t>T*.72)c.paA=0;if(e.t>=T){jog.ent=null;J.entra=null;c.ia=null;entra(c);if(!c.mm)c.paA=0}return}
 // saída
 if(e.f==='sai'){const T=c.mm?.42:.60,at=c.mm?0:.24;if(e.t>at)J.entra.u=max(0,1-(e.t-at)/T);if(!c.mm)J.ag=max(J.ag,sst(0,.35,J.entra.u)*(1-sst(.85,1,J.entra.u)));J.x=c.x;J.z=c.z;J.y=c.y;if(e.t>=T+at){const p=noCarro(c,...Q);jog.ent=null;J.entra=null;J.solta();J.x=p.x;J.z=p.z;empurra(J,.3,c.y);J.y=alt(J.x,J.z);J.yaw=J.S.ya=c.yaw-(c.mm?0:PI/2*.4);J.S.x=J.x;J.S.z=J.z;J.S.novoP=1;J.armar(jog.arma);jog.chao=true;jog.vy=0;c.paA=0;if(c.mm)c.parada=1;hudModo()}}}
/* quem estava dirigindo é puxado para fora e foge */
function tiraMotorista(c){const ia=c.iaAnt;if(c.piloto){const p=c.piloto;c.piloto=null;p.solta();const q=noCarro(c,1.1,0,-.3);p.x=q.x;p.z=q.z;p.medo=9;p.fx=c.x;p.fz=c.z;p.kx=cos(c.yaw)*2;p.kz=-sin(c.yaw)*2;procura(.5)}else if(ia==='anda'||ia==='cacador'){const d=portaMed(c.tipo),q=noCarro(c,TIPOS[c.tipo].w+1.0,0,d.zr-.55),p=nasce(ia==='cacador'?c.gente:'civ',q.x,q.z);if(p){p.yaw=c.yaw+PI/2;p.S.ya=p.yaw;p.S.av=5;p.kx=cos(c.yaw)*2.6;p.kz=-sin(c.yaw)*2.6;if(ia==='anda'){p.medo=9;p.fx=c.x;p.fz=c.z}if(jog.ent)jog.ent.tirou=2}procura(c.tipo==='viatura'?1.5:.5)}c.iaAnt=null;c.ia=null}
function vaiSair(){const c=jog.carro;if(!c||jog.ent)return;if(hypot(c.vx,c.vz)>7){aviso('Muito rápido para sair','',1);return}if(!temPorta(c)&&!c.mm){sai();return}
 // sem espaço do lado do motorista: sai do jeito simples
 posaCarro(c);const Q=pontoPorta(c),p=noCarro(c,...Q),q={x:p.x,z:p.z};if(empurra(q,.3,c.y)&&hypot(q.x-p.x,q.z-p.z)>.25){sai();return}
 jog.carro=null;c.vx=c.vz=0;c.st=0;jog.ent={c,f:'sai',t:0,T:0};J.pose='entra';J.veic=c;J.entra={c,u:1,Q};J.m.visible=true;J.fp=null;if(!c.mm){c.paA=1.12;somEm('Pa',c.x,c.z,.60,{k:.07})}for(const i of['bGas','bFreio','bMao','vel'])$('#'+i).hidden=true;gas=ré=0;mao=false;camP=-.12}
