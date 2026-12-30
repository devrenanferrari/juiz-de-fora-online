/* ================= VEÍCULOS ================= */
let BGEN={},BVEI={},BARV={};
/* medidas de cada carro vêm do próprio modelo (05f_medidas.js); aqui só o jeito de andar */
const FIS={popular:[39,7.6,'Popular anos 90'],quadrado:[38,7.4,'Hatch quadrado'],compacto:[42,8.0,'Compacto 1.0'],hatch:[45,8.7,'Hatch 1.0 turbo'],seda:[48,9.0,'Sedã 1.0'],suv:[46,8.6,'SUV compacto'],luxo:[56,11.2,'Sedã de luxo importado'],suvluxo:[52,10.4,'SUV de luxo importado'],esportivo:[66,15.5,'Esportivo importado'],setenta:[36,6.6,'Clássico anos 70'],oitenta:[41,7.6,'Sedã anos 80'],perua:[40,7.2,'Perua anos 80'],picapinha:[38,7.2,'Picapinha'],van:[36,6.4,'Furgão'],viatura:[54,11.5,'Viatura']};
MEDCAR.viatura=MEDCAR.suv;
const TIPOS={moto:{v:44,ac:11.5,n:'Moto',moto:1,L:2.05,e1:.66,e2:.64,r:.3,w:.38}};for(const k in FIS)TIPOS[k]={v:FIS[k][0],ac:FIS[k][1],n:FIS[k][2],...MEDCAR[k]};
const CORES=['#d9dadb','#d9dadb','#17191c','#83888e','#83888e','#9c1519','#1c3a72','#4f545b','#e6e2d6','#24452f','#6e4d28','#b8bcc0','#c25a18','#d8b13a'].map(h=>new THREE.Color(h)),PRETO=new THREE.Color('#141210');
const FROTA={},CARROS=[],RODR=.3;let matCarro,matVC,matSomb;
/* no trânsito: muito popular, pouco importado */
const ESTILOS=['compacto','hatch','oitenta','quadrado','seda','picapinha','setenta','perua','suv','van','luxo','suvluxo','esportivo'],TROCA=['popular','popular','quadrado','quadrado','compacto','compacto','hatch','hatch','seda','seda','suv','suv','setenta','oitenta','oitenta','perua','picapinha','picapinha','van','luxo','suvluxo','esportivo'],trocaOk=()=>TROCA.filter(k=>FROTA[k]);
const CORT={luxo:['#0c0d10','#0c0d10','#1b2233','#c4c8cc','#e4e5e6','#3a3d42'],suvluxo:['#e8e9ea','#0c0d10','#0c0d10','#8d9297','#26303f','#4b1216'],esportivo:['#c40d10','#e0b400','#0c4fb0','#0e0f12','#e8e9ea','#e05a08','#0d7a3a'],setenta:['#c9b98a','#5d8199','#7a2f1f','#d8d3c0','#3f5a3c','#c98a2b','#9c1519'],oitenta:['#d9dadb','#8f8a78','#3c4a5c','#6b1a1c','#1b1c1f','#a9a08a','#5a6b52'],perua:['#8f8a78','#3c4a5c','#6e4d28','#d9dadb','#24452f'],picapinha:['#e6e7e8','#e6e7e8','#9c1519','#1c3a72','#83888e'],van:['#ececec','#ececec','#ececec','#d8b13a','#83888e']};for(const k in CORT)CORT[k]=CORT[k].map(h=>new THREE.Color(h));
function matVert(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0,...o});m.userData.tipo='vc';if(o.metalness)m.userData.verniz=.7;return m}
const geoVC=k=>{const d=BVEI[k];return geoDe(d,{color:new THREE.BufferAttribute(d.c,3,true),k:new THREE.BufferAttribute(d.k,2,true)})};
/* carga sob demanda: cada carro e cada pessoa é um arquivo pequeno, baixado uma vez só */
const CARGA=new Map(),carrega1=(n,f)=>{let p=CARGA.get(n);if(!p)CARGA.set(n,p=carregaBin(n+'.json').then(f).then(()=>true).catch(e=>{DIARIO.erro('arquivo '+n+': '+e.message);return false}));return p};
const carregaVeic=k=>k==='moto'?carrega1('moto2',b=>{Object.assign(BVEI,b)}):carrega1('k_'+(k==='viatura'?'suv':k),b=>{Object.assign(BVEI,b)}).then(v=>{if(v&&!FROTA[k])montaVeic(k);return v});
const NMAX=40;/* carros por modelo desenhados ao mesmo tempo */let FADEC=0;
const copias=(g,m,n,o_={})=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=!!o_.sombra;o.receiveShadow=true;o.count=0;Object.assign(o.userData,o_.u);cena.add(o);return o};
function modelos(){
 matVC=matVert();matCarro=new THREE.MeshStandardMaterial({map:TX.carro_c,metalness:.2,roughness:.3});matCarro.userData={tipo:'carro',verniz:1};matSomb=new THREE.MeshStandardMaterial({color:0x222222});
}
let MANCHAS;const NMAN=96;
function manchas(px,pz){if(!MANCHAS){const g=new Geo;g.quad([-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[0,0,1,1],BR);const m=new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});m.userData.tipo='mancha';MANCHAS=copias(g.build(),m,NMAN);MANCHAS.userData.dentro=1}
 let n=0;if(!SALA.on)for(const c of CARROS){if(n>=60||c.y>alt(c.x,c.z)+.5||(c.x-px)**2+(c.z-pz)**2>2200)continue;const T=TIPOS[c.tipo];MR.makeScale(T.moto?.42:T.w*1.22,1,T.L*.5*(T.moto?.95:1.12));MR.elements[13]=.035;MR.premultiply(c.m);MANCHAS.setMatrixAt(n++,MR)}
 for(const p of PES){if(n>=NMAN||p.livre||p.semS||!p.m.visible||p.pose==='senta'||p.pose==='moto'||(p.x-px)**2+(p.z-pz)**2>1200)continue;const y=alt(p.x,p.z);if(p.y>y+.6)continue;const r=p.pose==='morto'?.75:.36,e=.3,dx=(alt(p.x+e,p.z)-alt(p.x-e,p.z))/(2*e),dz=(alt(p.x,p.z+e)-alt(p.x,p.z-e))/(2*e);MR.set(r,0,0,p.x,dx*r,1,dz*r,y+.03,0,0,r,p.z,0,0,0,1);MANCHAS.setMatrixAt(n++,MR)}
 MANCHAS.count=n;MANCHAS.visible=n>0;MANCHAS.instanceMatrix.needsUpdate=true}
function montaVeic(k){const b=k==='viatura'?'suv':k,d=BVEI[b],lo=BVEI[b+'_lo'],T=TIPOS[k],fr=g=>{g.setAttribute('freio',new THREE.InstancedBufferAttribute(new Float32Array(NMAX*2).fill(1),2));return g},ge=(q,z)=>{const g=geoDe({...costura(q)});if(z)deslocaUV(g,z);return g},z=k==='viatura'?1:0;
 const f=FROTA[k]={p:copias(fr(ge(d,z)),matCarro,NMAX,{u:{cor:1}}),l:copias(fr(ge(lo,z)),matCarro,NMAX,{u:{cor:1}}),s:copias(ge(lo),matSomb,NMAX,{sombra:1,u:{soSombra:1}}),w:copias(((g)=>{g.setAttribute('freio',new THREE.InstancedBufferAttribute(new Float32Array(NMAX*8).map((_,i)=>i%2),2));return g})(ge(BVEI[b+'_r'],z)),matCarro,NMAX*4,{u:{cor:1}}),n:0,m:0,wn:0};for(let i=0;i<NMAX*4;i++)f.w.setColorAt(i,BRANCO);
 if(k==='viatura'){const pr=[.012,.012,.013],F=new Geo;F.add(PR.box,mtx(0,T.h-.05,-.30,0,0,0,1.16,.06,.24),pr);for(const s of[1,-1])F.add(PR.box,mtx(s*.33,T.h+.01,-.30,0,0,0,.46,.085,.2),s>0?[1.6,.03,.03]:[.03,.08,1.7]);
  f.t=copias(F.build(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),NMAX);f.t.material.userData.tipo='sirene';
  // POLÍCIA pintado na lataria
  const[c,g]=cv(256,64);g.fillStyle='#ffffff';g.font='700 59px "Barlow Condensed","Arial Narrow",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('POLÍCIA',128,35,250);const G=new Geo;for(const s of[1,-1]){const x=s*(T.w+.022);G.quad([x,.80,s*.50],[x,.80,-s*.68],[x-s*.012,1.02,-s*.68],[x-s*.012,1.02,s*.50],[0,0,1,1],BR)}f.x=copias(G.build(),new THREE.MeshStandardMaterial({map:tex(c,false),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2}),NMAX)}}
/* a viatura usa o mesmo carro com outra pintura: muda só o pedaço da imagem */
const BRANCO=new THREE.Color(1,1,1),deslocaUV=(g,z)=>{const o=g.attributes.uv,a=o.array.slice(),dx=Math.round(MEDCAR.pol[0]*65535),dy=Math.round(MEDCAR.pol[1]*65535);for(let i=0;i<a.length;i+=2){a[i]+=dx;a[i+1]+=dy}g.setAttribute('uv',new THREE.BufferAttribute(a,2,true))};
/* moto: grupo próprio, com garfo que esterça */
const MOTOS=[];
function motoMesh(cor){const g=new THREE.Group(),M=(k,m)=>{const o=new THREE.Mesh(motoMesh.g[k]||(motoMesh.g[k]=geoVC(k)),m);o.castShadow=k==='moto'||k==='moto_rt'||k==='moto_rf';o.receiveShadow=true;o.userData.k=0;return o},mp=matVert({color:cor,metalness:.2}),f=new THREE.Group(),h=new THREE.Group();
 // eixo de direção inclinado passando pela mesa do guidão
 const EY=.93,EZ=.43,inc=.37;f.position.set(0,EY,EZ);h.position.set(0,-EY,-EZ);f.add(h);h.add(M('moto_f',matVC));const rf=M('moto_rf',matVC);rf.position.set(0,.30,.676);h.add(rf);const rt=M('moto_rt',matVC);rt.position.set(0,.30,-.672);g.add(M('moto',matVC),M('moto_p',mp),f,rt);g.matrixAutoUpdate=false;g.visible=false;cena.add(g);const pc=[];g.traverse(q=>q.isMesh&&pc.push(q));return{g,f,rf,rt,pc,k:0,eixo:V3(0,cos(inc),-sin(inc)).normalize()}}motoMesh.g={};
function novoCarro(tipo,x,z,yaw,o={}){if(tipo==='moto'&&!BVEI.moto||tipo!=='moto'&&!FROTA[tipo]&&!o.miss){carregaVeic(tipo);tipo='popular'}const c={tipo,x,z,y:alt(x,z),yaw,vx:0,vz:0,vy:0,st:0,hp:TIPOS[tipo].moto?70:100,cor:tipo==='viatura'?new THREE.Color('#e9ebee'):pick(CORT[tipo]||CORES,random),rot:0,fr:0,sd:0,m:M4(),...o};if(!FROTA[tipo]&&tipo!=='moto')carregaVeic(tipo);if(tipo==='moto'){let m=MOTOS.find(m=>!m.uso);if(!m){m=motoMesh(c.cor);MOTOS.push(m)}m.uso=1;c.mm=m;m.g.traverse(q=>{if(q.material&&q.material!==matVC)q.material.color.copy(c.cor)})}CARROS.push(c);return c}
function tiraCarro(i){const c=CARROS[i];if(c.mm){c.mm.uso=0;c.mm.g.visible=false}if(c.piloto)some(c.piloto);CARROS.splice(i,1)}
const T1=V3(),T2=V3(),T3=V3(),MR=M4();
function posaCarro(c){const mudou=c.x+c.z*7.13+c.yaw*13.7+c.y*3.31+(c.incl||0)*1.7+(c.fr||0)*.9+(c.parada?5:0)+(c.tb?c.tb.p*3.7+c.tb.r*5.1:0);if(mudou===c.pose_)return;c.pose_=mudou;const T=TIPOS[c.tipo],e=T.e1,s=sin(c.yaw),k=cos(c.yaw),hf=alt(c.x+s*e,c.z+k*e),hb=alt(c.x-s*e,c.z-k*e),mo=T.moto,b=mo?.25:.7,hl=alt(c.x+k*b,c.z-s*b),hr=alt(c.x-k*b,c.z+s*b),ar=c.ar?1:0;
 const pa=(hf-hb)/(2*e),ra=mo?0:(hl-hr)/1.4,q=ar?.04:.35;c.pt=lerp(c.pt??pa,pa,q);c.rl=lerp(c.rl??ra,ra,q);T3.set(s,c.pt-(c.fr||0)*.022+(c.tb?c.tb.p:0),k).normalize();const r=c.rl+(c.incl||0)+(mo&&c.parada?.2:0)+(c.tb?c.tb.r:0);T1.set(k,r,-s).normalize();T2.crossVectors(T3,T1).normalize();T1.crossVectors(T2,T3);c.m.makeBasis(T1,T2,T3);const y=mo?0:(hf+hb)/2-alt(c.x,c.z);c.m.setPosition(c.x,c.y+(ar?0:clamp(y,-.25,.35)),c.z)}
function rodas(c,T,F,fd=1){for(let q=0;q<4;q++){const e=q%2;MR.compose(T1.set(e?T.xr:-T.xr,T.r,q<2?T.e1:-T.e2),QT.setFromEuler(EU.set(e?c.rot:-c.rot,(q<2?c.st:0)+(e?0:PI),0,'YXZ')),UM);MR.premultiply(c.m);if(F.wn>=NMAX*4)return;{const a=F.w.geometry.attributes.freio.array;a[F.wn*2]=c.boom?8:0;a[F.wn*2+1]=fd}F.w.setMatrixAt(F.wn++,MR)}}const UM=V3(1,1,1);
/* perto, o modelo completo; longe, o leve. A troca tem folga de alguns metros, para o carro não ficar indo e voltando de versão */
/* luz de freio: acende na hora e só apaga um pouco depois. O motorista automático pisa e solta muitas vezes por segundo, e a lanterna piscava junto */
const freando=c=>{const f=c.fr||0;/* apagou, só reacende depois de meio segundo, a não ser em freada forte */if((f>.4||c.ia==='anda'&&abs(c.f||0)<.35)&&(c.lfA||(c.lfD||0)<tempo||f>.85))c.lf=tempo+.6;const a=(c.lf||0)>tempo;if(c.lfA&&!a)c.lfD=tempo+.55;c.lfA=a;return a};
/* na costura da imagem o carro ganhava um risco escuro, que cintilava com ele andando: a borda de cada recorte entra um ponto e meio para dentro */
function costura(d){if(d.cos||!d.u||!d.i)return d;d.cos=1;const n=d.u.length/2,ab=new Int32Array(n),cx=new Float32Array(n),cy=new Float32Array(n),q=new Uint16Array(n),I=d.i,u=d.u;for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2];ab[a]+=b-c;ab[b]+=c-a;ab[c]+=a-b;for(const[v,w,z]of[[a,b,c],[b,c,a],[c,a,b]]){cx[v]+=u[w*2]+u[z*2];cy[v]+=u[w*2+1]+u[z*2+1];q[v]+=2}}const o=u.slice(),P=65535/2048*1.5;for(let v=0;v<n;v++)if(ab[v]&&q[v]){const dx=cx[v]/q[v]-u[v*2],dy=cy[v]/q[v]-u[v*2+1],l=hypot(dx,dy);if(l<1)continue;const k=min(P,l*.4)/l;o[v*2]=clamp(round(u[v*2]+dx*k),0,65535);o[v*2+1]=clamp(round(u[v*2+1]+dy*k),0,65535)}d.u=o;return d}
function desenhaCarros(px,pz){FADEC=0;for(const k in FROTA){const F=FROTA[k];F.n=F.m=F.na=F.ex=F.wn=F.ns=0}const lod=(LEVE?[20,26,32]:[30,44,60])[CFG.qual];
 for(const c of CARROS){const d2=(c.x-px)**2+(c.z-pz)**2;if(c.mm){const m=c.mm;m.g.visible=d2<130*130;if(!m.g.visible)continue;posaCarro(c);const k=d2<(LEVE?64:196)?0:d2<(m.k===2?700:900)?1:2;if(m.k!==k){m.k=k;for(const q of m.pc)q.userData.k=k}m.g.matrix.copy(c.m);m.g.matrixWorldNeedsUpdate=true;m.f.quaternion.setFromAxisAngle(m.eixo,c.st*1.1);m.rf.rotation.x=m.rt.rotation.x=c.rot%(2*PI);continue}
  if(d2>300*300)continue;const F=FROTA[c.tipo];if(!F)continue;const T=TIPOS[c.tipo],i=F.n+F.m+F.ex;if(i>=NMAX)continue;posaCarro(c);const li=c.per?lod+6:lod,per=c.per=d2<li*li,fd=c.fd??1;if(fd<1)FADEC=1;if(!c.vaga)F.s.setMatrixAt(F.ns++,c.m);F.t?.setMatrixAt(i,c.m);F.x?.setMatrixAt(i,c.m);
  if(c.pa>.012&&recorta(c.tipo)&&F.na<2){const q=F.na++;F.ab.setMatrixAt(q,c.m);F.pt.setMatrixAt(q,matPorta(c,MR));for(const z of[F.ab,F.pt]){z.setColorAt(q,c.cor);z.geometry.attributes.freio.array[q*2]=(c.luz?1:0)+(aceso(c)?2:0)}F.ex++;rodas(c,T,F);continue}const o=per?F.p:F.l,j=per?F.n++:F.m++,fr=o.geometry.attributes.freio.array;o.setMatrixAt(j,c.m);o.setColorAt(j,c.boom?PRETO:c.cor);fr[j*2]=c.boom?8+max(0,1-(tempo-(c.tB||0))/9):(c.hp>0&&(freando(c)||c.luz)?1:0)+(aceso(c)?2:0);fr[j*2+1]=fd;if(per)rodas(c,T,F,fd)}
 const poe=(o,c)=>{if(!o)return;o.count=c;o.visible=c>0;if(!c)return;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;const f=o.geometry.attributes.freio;if(f)f.needsUpdate=true};
 for(const k in FROTA){const F=FROTA[k],n=F.n+F.m+F.ex;if(F.pt){poe(F.ab,F.na);poe(F.pt,F.na)}poe(F.p,F.n);poe(F.l,F.m);poe(F.t,n);poe(F.s,F.ns);poe(F.x,n);poe(F.w,F.wn)}}

/* ================= PESSOAS (biblioteca Rocketbox) ================= */
const NB=26,IB={},ELENCO={
 civ:['Female_Party_02','Male_Adult_04','Female_Adult_11','Female_Party_01','Male_Adult_01','Female_Adult_08','Female_Adult_15','Female_Adult_07','Male_Adult_12','Female_Adult_03','Business_Female_04','Male_Adult_16','Sports_Female_02','Female_Adult_02','Male_Adult_05','Female_Adult_05','Female_Adult_17','Sports_Male_04','Female_Adult_01','Female_Adult_04','Wood_Male_01','Business_Female_01','Female_Adult_13','Business_Male_05','Female_Adult_12','Construction_Male_03'],
 bandido:['Male_Adult_18','Male_Adult_20','Male_Adult_09','Male_Adult_14'],policial:['Police_Male_01','Security_Male_01'],jog:['Male_Adult_06']};
const AV={},CLIPES={};
/* o corpo inteiro tem 5 mil triângulos: cabe em qualquer distância que se enxergue. O resumido, de rosto deformado, só entra quando a pessoa já é um risquinho */
const DIST_G=LEVE?[58,1e9]:[80,1e9];
/* quatérnions em vetor corrido, para não criar objeto a cada osso */
const qmul=(o,i,a,j,b,k)=>{const ax=a[j],ay=a[j+1],az=a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3];o[i]=ax*bw+aw*bx+ay*bz-az*by;o[i+1]=ay*bw+aw*by+az*bx-ax*bz;o[i+2]=az*bw+aw*bz+ax*by-ay*bx;o[i+3]=aw*bw-ax*bx-ay*by-az*bz};
const qrot=(q,j,x,y,z,o)=>{const a=q[j],b=q[j+1],c=q[j+2],w=q[j+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx};
const vt=[0,0,0],q4=new Float64Array(4),q5=new Float64Array(4),QA=new Float64Array(4),QB_=new Float64Array(4),nv=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},cx3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mais=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const qde=(a,b,o)=>{const c=cx3(a,b),w=1+pd(a,b);if(w<1e-5){o[0]=0;o[1]=1;o[2]=0;o[3]=0;return}const l=hypot(...c,w);o[0]=c[0]/l;o[1]=c[1]/l;o[2]=c[2]/l;o[3]=w/l};
const qeixo=(e,a,o)=>{const s=sin(a/2);o[0]=e[0]*s;o[1]=e[1]*s;o[2]=e[2]*s;o[3]=cos(a/2)};
function baseGente(b){BGEN=b;b.ossos.forEach((n,i)=>IB[n]=i);for(const k in b)if(k[0]==='@'){const d=b[k],q=new Float32Array(d.q.length);for(let i=0;i<q.length;i++)q[i]=d.q[i]/32767;CLIPES[k.slice(1)]=alinha({n:d.n,d:d.d,v:d.v,q,x:d.x})}}
/* todos os passos começam com a coxa esquerda na frente, para misturar sem embolar */
function alinha(c){if(!c.v)return c;const p=IB.Pelvis*4,l=IB['L Thigh']*4,g=new Float64Array(4);let m=-9,k=0;for(let f=0;f<c.n;f++){qmul(g,0,c.q,f*104+p,c.q,f*104+l);qrot(g,0,1,0,0,vt);const z=vt[1]<0?vt[2]:-vt[2];if(z>m){m=z;k=f}}c.f0=k/c.n;return c}
const ORI=[0,0,0],EY_=[0,1,0];
/* passos do personagem principal: andar, andar depressa, correr e disparar, gravados de gente de verdade */
async function passosJog(){await carrega1('p_and1',b=>{for(const k in b)if(k[0]==='@'){const d=b[k],q=new Float32Array(d.q.length);for(let i=0;i<q.length;i++)q[i]=d.q[i]/32767;CLIPES[k.slice(1)]=alinha({n:d.n,d:d.d,v:d.v,q,x:d.x})}});if(J)passoJ(J)}
/* o passo do jogador é escolhido, e não sorteado. A versão das mulheres chega depois; até lá anda com a outra */
function passoJ(p){for(const f of p.A.fem?['f','m']:['m']){const l=CICLO_J[f].map(n=>CLIPES[n]);if(l.every(Boolean)){p.cl.cic=l;p.cl.anda=l[0];p.cl.corre=l[2];p.cl.voa=l[3];p.S.p.fill(0);p.S.p[0]=1;return}}}
/* jeito do povo da rua: passos, conversas, esperas e celular de gente gravada. Cada um sorteia o seu; o que ainda não chegou fica de fora do sorteio */
const JEITO={f:{anda:['f_walk_neutral_01','f_walk_neutral_02','f_walk_neutral_03','f_walk_neutral_04','f_walk_cool_01','f_walk_self-assured','f_walk_stroll_01','f_walk_fast_01'],corre:['f_run_neutral_02','f_run_neutral_01'],voa:['f_run_fast_01'],fala:['f_gestic_talk_neutral_01','f_gestic_talk_neutral_03','f_gestic_talk_relaxed_01','f_gestic_talk_excited_01'],ouve:['f_gestic_listen_neutral_01'],pe:['f_idle_neutral_01','f_idle_neutral_01','f_idle_waiting_01'],extra:['f_idle_touch_hair_01','f_idle_look_around_01','f_idle_move_leg_01'],senta:['f_sit_chair_idle_neutral_01','f_sit_chair_idle_relaxed_01','f_sit_chair_idle_touch_hair'],fone:['f_cell_phone_talk_01','f_cell_phone_textmessage']},
 m:{anda:['m_walk_neutral_01','m_walk_neutral_02','m_walk_neutral_03','m_walk_cool_01','m_walk_cool_02','m_walk_slow_02','m_walk_stroll_01'],corre:['m_run_neutral_02','m_run_neutral_01','m_run_slow_02'],voa:['m_run_fast_01','m_run_fast_02'],fala:['m_gestic_talk_neutral_01','m_gestic_talk_neutral_03','m_gestic_talk_relaxed_01','m_gestic_talk_excited_01'],ouve:['m_gestic_listen_relaxed_01','m_gestic_listen_neutral_01'],pe:['m_idle_neutral_01','m_idle_neutral_01','m_idle_waiting_01'],extra:['m_idle_scratch_head_01','m_idle_look_around_01','m_idle_breathe_01'],senta:['m_sit_chair_idle_neutral_01','m_sit_chair_idle_relaxed_01','m_sit_chair_idle_look_around'],fone:['m_cell_phone_talk_02','m_cell_phone_textmessage']}};
const carregaJeito=()=>carrega1('p_gen1',b=>{for(const k in b)if(k[0]==='@'){const d=b[k],q=new Float32Array(d.q.length);for(let i=0;i<q.length;i++)q[i]=d.q[i]/32767;CLIPES[k.slice(1)]=alinha({n:d.n,d:d.d,v:d.v,q,x:d.x})}}).then(()=>{for(const p of PES)if(p!==J)p.jeito();if(J&&J.A.fem){J.jeito();passoJ(J)}});
/* mais movimentos, baixados depois que o jogo já abriu */
const carregaMov=()=>carrega1('p_mov',b=>{const o=BGEN;baseMov(b);BGEN=o});
function baseMov(b){for(const k in b)if(k[0]==='@'){const d=b[k],q=new Float32Array(d.q.length);for(let i=0;i<q.length;i++)q[i]=d.q[i]/32767;CLIPES[k.slice(1)]={n:d.n,d:d.d,v:0,q,x:d.x}}}
/* imagem da pessoa: comprimida no celular que aceita (um oitavo da memória e o rosto bem mais nítido), senão a comum */
async function imagemAv(n,ja){if(ASTC&&!ja){await pegaVaga();try{const t=new B.BaseTexture(S);t._texture=await leAstc('h_'+n+'.bin');t.wrapU=t.wrapV=0;t.hasAlpha=true;t.anisotropicFilteringLevel=2;t.__astc=1;return t}catch(e){DIARIO.erro('astc '+n+': '+e.message)}finally{largaVaga()}}return carregaTex('h_'+n,{ext:'.webp',rep:false,aniso:2})}
const carregaAv=(n,ja)=>carrega1('h_'+n,async b=>{TX['av_'+n]=await imagemAv(n,ja);montaAv(n,b[n])});
/* quem entrou com a imagem pequena, para abrir logo, recebe a completa depois */
async function trocaAv(){if(ASTC)for(const n in AV){const t=TX['av_'+n];if(!t||t.__astc)continue;try{const it=await leAstc('h_'+n+'.bin'),v=t._texture;t._texture=it;t.__astc=1;v&&v.dispose()}catch(e){DIARIO.erro('astc '+n+': '+e.message)}await new Promise(r=>setTimeout(r,120))}}
/* a mesma modelo vira várias pessoas: tom de pele, cabelo e cor da blusa */
const PELES=[[1,1,1,1],[.80,.70,.61,.62],[.58,.475,.39,.36],[.37,.285,.23,.24]],BLUSAS=[[.56,.03,.05],[.72,.38,.05],[.04,.16,.48],[.014,.014,.018],[.80,.77,.70],[.06,.27,.15],[.68,.17,.33],[.20,.07,.36],[.74,.19,.04],[.02,.06,.09],[.02,.36,.42],[.80,.42,.40]],SEMCOR=new Float32Array([1,1,1,1,0,0,0,0]);
function veste(A){const c=new Float32Array(SEMCOR),d=A.d;if(d.lp>.22){const r=random(),p=PELES[r<.34?0:r<.66?1:r<.88?2:3];c.set(p)}if(d.lt&&random()<.75){const k=pick(BLUSAS,random),f=1/max(.05,d.lt);c[4]=k[0]*f;c[5]=k[1]*f;c[6]=k[2]*f;c[7]=(d.h?2:1)+(A.reg?.25:0)}return c}
/* quem ainda não foi baixado é trocado por alguém que já está pronto */
const elencoOk=t=>{let l=ELENCO[t].filter(n=>AV[n]);if(!l.length)l=ELENCO.civ.filter(n=>AV[n]);return l.length?l:Object.keys(AV)};
function montaAv(n,d){const PAI=BGEN.pai,g=geoDe(d);g.setAttribute('skinIndex',new THREE.BufferAttribute(d.j,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(d.w,4,true));const gq=new Float64Array(NB*4),gp=new Float64Array(NB*3),inv=[];for(let i=0;i<NB;i++){const p=PAI[i];if(p<0){for(let k=0;k<4;k++)gq[i*4+k]=d.rq[i*4+k];for(let k=0;k<3;k++)gp[i*3+k]=d.rx[i*3+k]}else{qmul(gq,i*4,gq,p*4,d.rq,i*4);qrot(gq,p*4,d.rx[i*3],d.rx[i*3+1],d.rx[i*3+2],vt);for(let k=0;k<3;k++)gp[i*3+k]=gp[p*3+k]+vt[k]}inv.push(M4().compose(V3(gp[i*3],gp[i*3+1],gp[i*3+2]),new THREE.Quaternion(gq[i*4],gq[i*4+1],gq[i*4+2],gq[i*4+3]),V3(1,1,1)).invert())}
  const jog=ELENCO.jog.includes(n),m=new THREE.MeshStandardMaterial({map:TX['av_'+n],alphaTest:.5,side:2,roughness:.72,metalness:0});m.userData.tipo=jog?'jog':'gente';if(jog)m.userData.fp={value:0};
  const mf={};for(const l of['L','R']){const P=k=>{const i=IB[l+' '+k]*3;return[gp[i],gp[i+1],gp[i+2]]},h=P('Hand'),f0=nv(sub(P('Finger1'),h)),t0=sub(P('Finger0'),h);let n0=nv(cx3(f0,t0));if(l==='R')n0=n0.map(v=>-v);mf[l]=[f0,n0,cx3(f0,n0)]}AV[n]={g,m,mf,d:{lp:d.lp||0,lt:d.lt||0,h:d.h},rx:d.rx,gq,inv,fem:n.includes('Female')?1:0,reg:/Sports_|Female_Party_01|Female_Adult_03/.test(n)?1:0}}
const ESF=new THREE.Sphere(V3(0,1,0),2.2);
const FILHO={'L UpperArm':'L Forearm','L Forearm':'L Hand','R UpperArm':'R Forearm','R Forearm':'R Hand','L Thigh':'L Calf','L Calf':'L Foot','R Thigh':'R Calf','R Calf':'R Foot'};
const eu_=p=>p===J;
class Pessoa{constructor(nome){const A=this.A=AV[nome];this.nome=nome;const sk=this.sk=new THREE.Skeleton(Array.from({length:NB},()=>new THREE.Bone()),A.inv);const eu=this;sk.update=function(){if(this.boneTexture)this.boneTexture.needsUpdate=true};sk.computeBoneTexture();
  const m=this.m=new THREE.SkinnedMesh(A.g,A.m);m.bindMode='detached';m.skeleton=sk;m.bindMatrix.identity();m.bindMatrixInverse.identity();m.boundingSphere=ESF;m.computeBoundingSphere=()=>{};m.castShadow=m.receiveShadow=true;m.visible=false;m.userData.k=0;m.userData.lodSombra=1;m.userData.cor=ELENCO.jog.includes(nome)?SEMCOR:veste(A);cena.add(m);
  this.lq=new Float64Array(NB*4);this.gq=new Float64Array(NB*4);this.gp=new Float64Array(NB*3);this.px=[0,.9,0];this.s={};this.x=this.y=this.z=0;this.yaw=0;this.fase=random();this.t=random()*7;this.v=0;this.mira=0;this.pose='pe';this.rag=null;this.hp=100;this.arma=null;this.def=null;this.gun=this.gunM=null;this.ag=0;this.adx=0;this.S={x:0,z:0,vx:0,vz:0,ya:0,yv:0,novo:1,novoP:1,hq:0,re:0,p:[1,0,0,0,0,0],T:[1,0,0,0,0,0],A1:0,A2:0,A3:0,lf:0,ll:0,hl:0,hr:0,a:0,b:0,av:0,bv:0,mx:0,oy:0,op:0,ar:0,arA:0,po:0,pv:0,q:new Float64Array(8),dt:.016};
  this.cl={};this.jeito();this.mix={a:this.cl.pe,b:null,w:0}}
 /* sorteia como a pessoa anda, para, conversa e senta. Com v, escolhe o passo mais perto dessa velocidade: é o de quem anda junto com alguém */
 jeito(v){const f=this.A.fem?'f':'m',R=JEITO[f],C=this.cl,tem=k=>R[k].filter(n=>CLIPES[n]),um=k=>{const l=tem(k);return CLIPES[l[floor(random()*l.length)]]};let a=tem('anda');if(v){let m=9,b=a[0];for(const n of a){const e=abs(CLIPES[n].v-v)+random()*.10;if(e<m){m=e;b=n}}a=[b]}
  C.anda=CLIPES[a[floor(random()*a.length)]];C.corre=um('corre');C.voa=um('voa')||C.corre;C.cic=C.voa===C.corre?[C.anda,C.corre]:[C.anda,C.corre,C.voa];for(const k of['fala','ouve','pe','senta','fone'])C[k]=um(k)||C[k];C.extra=tem('extra').map(n=>CLIPES[n]);this.ex=null;this.exT=5+random()*16;this.ritmo=.95+random()*.11;if(this.S){this.S.p.fill(0);this.S.p[0]=1}}
 /* o jogador leva o modelo inteiro, com a peça que mexe; os outros, o modelo leve */
 armar(k,mod){const d=k&&k!=='mao'?(mod&&MODELO[mod]?.geo?MODELO[mod]:ARMAS[k]):null;if(this.arma===k&&this.def===d)return;this.arma=k;this.def=d;if(this.gun){this.m.remove(this.gun);this.gun=this.gunM=null}if(d?.geo){const eu=this===J,g=new THREE.Mesh(eu?d.geo:d.geoL,matVC);g.castShadow=true;this.m.add(g);this.gun=g;if(eu&&d.geoM){const h=new THREE.Mesh(d.geoM,matVC);h.castShadow=true;g.add(h);this.gunM=h}}}
 amostra(c,f,w){// f: 0..1; soma com peso w
  const T=f*c.n,i=floor(T)%c.n,j=(i+1)%c.n,t=T-floor(T),lq=this.lq,q=c.q,a=i*104,b=j*104;for(let k=0;k<104;k+=4){let x=lerp(q[a+k],q[b+k],t),y=lerp(q[a+k+1],q[b+k+1],t),z=lerp(q[a+k+2],q[b+k+2],t),v=lerp(q[a+k+3],q[b+k+3],t);const s=(lq[k]*x+lq[k+1]*y+lq[k+2]*z+lq[k+3]*v)<0?-w:w;lq[k]+=x*s;lq[k+1]+=y*s;lq[k+2]+=z*s;lq[k+3]+=v*s}
  for(let k=0;k<3;k++)this.px[k]+=lerp(c.x[i*3+k],c.x[j*3+k],t)*w}
 fk(de=0){const P=BGEN.pai,rx=this.A.rx,gq=this.gq,gp=this.gp;for(let i=de;i<NB;i++){const p=P[i];if(p<0){for(let k=0;k<4;k++)gq[k]=this.lq[k];gp[0]=this.px[0];gp[1]=this.px[1];gp[2]=this.px[2]}else{qmul(gq,i*4,gq,p*4,this.lq,i*4);qrot(gq,p*4,rx[i*3],rx[i*3+1],rx[i*3+2],vt);gp[i*3]=gp[p*3]+vt[0];gp[i*3+1]=gp[p*3+1]+vt[1];gp[i*3+2]=gp[p*3+2]+vt[2]}}}
 /* parado há um tempo, inclina a arma e dá uma olhada nela */
 confere(dt,ok){const S=this.S;if(!ok){S.ct=0;S.ck=max(0,(S.ck||0)-dt*5);return S.ck*S.ck*(3-2*S.ck)}S.ct=(S.ct||0)+dt;const u=(S.ct-7)%13,a=u>0&&u<2.3?sst(0,.45,u)*(1-sst(1.75,2.3,u)):0;S.ck=a;if(a>.01){qeixo([1,0,0],.30*a,q4);this.giraTudo(q4,this.pos('Neck'),4,6);qeixo(EY_,-.18*a,q4);this.giraTudo(q4,this.pos('Head'),5,6)}return a}
 pos(n){const i=IB[n]*3;return[this.gp[i],this.gp[i+1],this.gp[i+2]]}
 gira(i,q){qmul(q5,0,q,0,this.gq,i*4);for(let k=0;k<4;k++)this.gq[i*4+k]=q5[k]}
 segue(i){const P=BGEN.pai,p=P[i],rx=this.A.rx;qrot(this.gq,p*4,rx[i*3],rx[i*3+1],rx[i*3+2],vt);for(let k=0;k<3;k++)this.gp[i*3+k]=this.gp[p*3+k]+vt[k]}
 rel(i){qmul(this.gq,i*4,this.gq,BGEN.pai[i]*4,this.lq,i*4);this.segue(i)}
 ik(a,b,c,T,polo){// dois ossos até o alvo T, joelho/cotovelo para o lado do polo
  const ia=IB[a],ib=IB[b],ic=IB[c],rx=this.A.rx,A=this.pos(a),l1=hypot(rx[ib*3],rx[ib*3+1],rx[ib*3+2]),l2=hypot(rx[ic*3],rx[ic*3+1],rx[ic*3+2]);let d=sub(T,A),l=hypot(...d);const mx=(l1+l2)*.998;if(l>mx){d=d.map(v=>v*mx/l);l=mx}const u=nv(d),x=clamp((l1*l1-l2*l2+l*l)/(2*l),-l1,l1),h=sqrt(max(0,l1*l1-x*x));let n=sub(polo,u.map(v=>v*pd(polo,u)));n=nv(n);const B=mais(mais(A,u,x),n,h),C=mais(A,d);
  const cur=(i,j)=>{qrot(this.gq,i*4,rx[j*3],rx[j*3+1],rx[j*3+2],vt);return nv(vt)};qde(cur(ia,ib),nv(sub(B,A)),q4);this.gira(ia,q4);this.rel(ib);qde(cur(ib,ic),nv(sub(C,B)),q4);this.gira(ib,q4);this.rel(ic);for(let j=ic+1;BGEN.pai[j]===ic;j++)this.rel(j)}
 mao(lado,dedos,palma,fecha=.9){// orienta a mão: direção dos dedos e da palma
  const e=lado==='L',i=IB[lado+' Hand'],f=nv(dedos);let n=nv(sub(palma,f.map(v=>v*pd(palma,f))));const r=cx3(f,n),[f0,n0,r0]=this.A.mf[lado];// matriz R=[f n r][f0 n0 r0]^T
  const m=(a,b)=>f[a]*f0[b]+n[a]*n0[b]+r[a]*r0[b];MR.set(m(0,0),m(0,1),m(0,2),0,m(1,0),m(1,1),m(1,2),0,m(2,0),m(2,1),m(2,2),0,0,0,0,1);QT.setFromRotationMatrix(MR);q4[0]=QT.x;q4[1]=QT.y;q4[2]=QT.z;q4[3]=QT.w;qmul(this.gq,i*4,q4,0,this.A.gq,i*4);
  for(const[d,a]of[[' Finger1',fecha],[' Finger0',fecha*.35]]){const j=IB[lado+d];this.rel(j);qeixo(nv(cx3(f,n)),a,q4);this.gira(j,q4)}}
 escreve(){const b=this.sk.boneMatrices,gq=this.gq,gp=this.gp;for(let i=0;i<NB;i++){MR.compose(T1.set(gp[i*3],gp[i*3+1],gp[i*3+2]),QT.set(gq[i*4],gq[i*4+1],gq[i*4+2],gq[i*4+3]),T2.set(1,1,1)).multiply(this.A.inv[i]).toArray(b,i*16)}}
 /* arma em o (espaço do corpo): pitch sobe o cano, guin vira para a esquerda, rolo tomba; as mãos seguem por IK */
 segura(k,o,pitch,rolo=0,guin=0){const W=this.def,V=W?.seg,s=sin(pitch),c=cos(pitch),sg=sin(guin),cg=cos(guin),sr=sin(rolo),cr=cos(rolo),D=(x,y,z)=>{const X=x*cr-y*sr,Y=x*sr+y*cr,Y2=Y*c+z*s,Z2=-Y*s+z*c;return[X*cg+Z2*sg,Y2,-X*sg+Z2*cg]},Rx=(x,y,z)=>{const d=D(x,y,z);return[o[0]+d[0],o[1]+d[1],o[2]+d[2]]};
  if(this.gun){this.gun.position.set(o[0],o[1],o[2]);this.gun.rotation.order='YXZ';this.gun.rotation.set(-pitch,guin,rolo)}
  this.ik('R UpperArm','R Forearm','R Hand',Rx(-.012,V&&V[3]===1?-.030:-.050,-.088),[-.55,-1,-.35]);this.mao('R',D(.05,.12,1),D(1,-.05,0),1.15);
  if(V){/* na recarga a mão sai da arma, vai ao carregador, desce com ele e volta com outro */const h=this.recM||0,G=W.mg,f=this.recD||[0,0,0],p=this.cicZ||0,q=Rx(lerp(V[0],G[0]+f[0],h),lerp(V[1],G[1]+f[1],h),lerp(V[2]+p,G[2]+f[2],h));this.ik('L UpperArm','L Forearm','L Hand',q,[.6,-1,-.1]);V[3]||h>.5?this.mao('L',D(-.55,.1,.8),D(-.9,-.05,-.5),1.1):this.mao('L',D(-.72,.10,.68),D(-.2,1,.05),1.25)}}
 /* gira os ossos de a até b em volta do ponto o, sem criar objetos */
 giraTudo(q,o,a,b){const gp=this.gp,gq=this.gq,ox=o[0],oy=o[1],oz=o[2];for(let i=a;i<b;i++){qmul(q5,0,q,0,gq,i*4);gq[i*4]=q5[0];gq[i*4+1]=q5[1];gq[i*4+2]=q5[2];gq[i*4+3]=q5[3];const j=i*3;qrot(q,0,gp[j]-ox,gp[j+1]-oy,gp[j+2]-oz,vt);gp[j]=ox+vt[0];gp[j+1]=oy+vt[1];gp[j+2]=oz+vt[2]}}
 /* leva o pé ao alvo sem mudar para onde a sola aponta; giro = volta extra da sola */
 pePara(l,T,polo,giro){const f=IB[l+' Foot'],t=IB[l+' Toe0'],gq=this.gq,q=this.S.q;for(let i=0;i<4;i++){q[i]=gq[f*4+i];q[i+4]=gq[t*4+i]}this.ik(l+' Thigh',l+' Calf',l+' Foot',T,polo);if(giro)qmul(gq,f*4,giro,0,q,0);else for(let i=0;i<4;i++)gq[f*4+i]=q[i];this.segue(t);if(giro)qmul(gq,t*4,giro,0,q,4);else for(let i=0;i<4;i++)gq[t*4+i]=q[i+4]}
 /* pés plantados: parado, a sola fica onde pisou. Se o corpo vira ou se afasta, um pé de cada vez dá um passinho até o lugar certo */
 pisa(dt,k){const S=this.S,F=S.pes||(S.pes=[{l:'L',s:1,on:0,t:-1},{l:'R',s:-1,on:0,t:-1}]),s=sin(S.ya),c=cos(S.ya);if(k<.30){F[0].on=F[1].on=0;S.base=0;return}
  S.base=lerp(S.base||0,(this.arma&&this.arma!=='mao'||this.mira?1:.25)*(1-this.ag),1-exp(-dt*5));const b=S.base,kk=sst(.30,.80,k);let pior=null,mx=.105,anda=0;
  for(const f of F){const p=this.pos(f.l+' Foot');f.y=p[1];if(!f.on){f.on=1;f.t=-1;f.x=this.x+p[0]*c+p[2]*s;f.z=this.z-p[0]*s+p[2]*c;f.a=S.ya}const ax=p[0]+f.s*.05*b,az=p[2]+f.s*.085*b;f.px=p[0];f.pz=p[2];f.tx=this.x+ax*c+az*s;f.tz=this.z-ax*s+az*c;f.d=hypot(f.tx-f.x,f.tz-f.z);if(f.d>.8){f.on=0;return}if(f.t>=0)anda=1;else{const e=f.d+.36*abs(angd(f.a,S.ya));if(e>mx){mx=e;pior=f}}}
  if(!anda&&pior){pior.t=0;pior.x0=pior.x;pior.z0=pior.z;pior.a0=pior.a;pior.T=.27-min(.09,mx*.16)}
  let ca=0;for(const f of F){f.h=0;if(f.t>=0){f.t+=dt/f.T;const u=sst(0,1,f.t);f.x=lerp(f.x0,f.tx,u);f.z=lerp(f.z0,f.tz,u);f.a=f.a0+angd(f.a0,S.ya)*u;f.h=sin(min(1,f.t)*PI)*(.045+.10*min(.5,hypot(f.tx-f.x0,f.tz-f.z0)));if(f.t>=1)f.t=-1}
   const dx=f.x-this.x,dz=f.z-this.z,q=this.pos(f.l+' Thigh');f.lx=lerp(f.px,dx*c-dz*s,kk);f.lz=lerp(f.pz,dx*s+dz*c,kk);const h=hypot(f.lx-q[0],f.lz-q[2]);ca=max(ca,h*h*.56)}
  /* com as pernas abertas a bacia desce um pouco, e o peso vai para o pé que ficou no chão */
  const de=(min(.16,ca)+.028*b)*kk,la=(F[0].h-F[1].h)*-.35*kk;for(let i=0;i<NB;i++){this.gp[i*3+1]-=de;this.gp[i*3]+=la}
  for(const f of F){const g=angd(S.ya,f.a)*kk;qeixo(EY_,g,QA);if(f.h>.002){qeixo([1,0,0],f.h*3.2,QB_);qmul(QA,0,QA,0,QB_,0)}this.pePara(f.l,[f.lx,f.y+f.h*kk,f.lz],[f.s*.16+sin(g*.6),.05,cos(g*.6)],QA)}}
 /* os pés acompanham a ladeira: cada um acha o chão embaixo dele e o quadril desce o que faltar */
 terreno(){const S=this.S,s=sin(S.ya),c=cos(S.ya),gp=this.gp,h=n=>{const i=IB[n]*3,x=gp[i],z=gp[i+2];return clamp(alt(this.x+x*c+z*s,this.z-x*s+z*c)-this.y,-.42,.42)},k=min(1,S.dt*18);S.hl+=(h('L Foot')-S.hl)*k;S.hr+=(h('R Foot')-S.hr)*k;const inc=clamp((alt(this.x+s*.22,this.z+c*.22)-alt(this.x-s*.22,this.z-c*.22))/.44,-.6,.6);
  if(abs(S.hl)<.012&&abs(S.hr)<.012&&abs(inc)<.03)return;const L=this.pos('L Foot'),R=this.pos('R Foot'),d=min(S.hl,S.hr)*.92;for(let i=0;i<NB;i++)gp[i*3+1]+=d;
  for(const[l,F,H]of[['L',L,S.hl],['R',R,S.hr]]){const f=IB[l+' Foot'],t=IB[l+' Toe0'],K=this.pos(l+' Calf'),A=this.pos(l+' Thigh'),B=this.pos(l+' Foot'),q=S.q;for(let i=0;i<4;i++){q[i]=this.gq[f*4+i];q[i+4]=this.gq[t*4+i]}this.ik(l+' Thigh',l+' Calf',l+' Foot',[F[0],F[1]+H,F[2]],sub(K,[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2]).map((v,i)=>v*3+(i===2?.25:0)));qeixo([1,0,0],-Math.atan(inc)*clamp(1.25-(F[1]-.07)*6,0,1),q4);qmul(this.gq,f*4,q4,0,q,0);this.segue(t);qmul(this.gq,t*4,q4,0,q,4)}}
 anima(dt,pitch=0){this.pisa_=eu_(this)||!!(this.perto&&this.mira);if(this.pose==='morto'&&(this.rag||this.gp[1]>.2)){this.queda(dt);return}if(this.rag)this.rag=null;const S=this.S,C=this.cl,lq=this.lq,m=this.m,fpv=!!this.fp,pe=this.pose==='pe'||this.pose==='danca';dt=max(dt,.001);S.dt=dt;this.t+=dt;
  // velocidade real, medida pelo caminho andado
  let vx=(this.x-S.x)/dt,vz=(this.z-S.z)/dt;S.x=this.x;S.z=this.z;if(!pe||hypot(vx,vz)>14)vx=vz=0;const kv=1-exp(-dt*13),ax0=S.vx,az0=S.vz;S.vx+=(vx-S.vx)*kv;S.vz+=(vz-S.vz)*kv;const v=hypot(S.vx,S.vz);
  // o corpo vira com peso: mola em vez de giro seco
  if(fpv||!pe||S.novo||abs(angd(S.ya,this.yaw))>2.9){S.ya=this.yaw;S.yv=0;S.novo=0}else{const w=this.mira?21:13;let r=dt;while(r>1e-4){const h=min(r,.02);r-=h;S.yv+=(angd(S.ya,this.yaw)*w*w-S.yv*2*w)*h;S.ya+=S.yv*h}}
  m.position.set(this.x,this.y,this.z);m.rotation.set(0,S.ya,0);const sy=sin(S.ya),cy=cos(S.ya),vf=S.vx*sy+S.vz*cy,vl=S.vx*cy-S.vz*sy;
  // quadril vira para onde anda; o tronco continua olhando para a mira
  let alvo=0,resto=0;if(v>.35){const d=atan2(vl,vf);if(S.re?abs(d)<1.35:abs(d)>1.95)S.re=S.re?0:1;const D=S.re?angd(PI,d):d;alvo=clamp(D,-1.22,1.22);resto=clamp(D-alvo,-.45,.45)}S.hx=(S.hx||0)+(resto-(S.hx||0))*(1-exp(-dt*11));S.hq+=(alvo-S.hq)*(1-exp(-dt*11));
  // mistura contínua: parado, andar, correr, disparar
  /* ciclos do mais lento ao mais rápido: usa os dois vizinhos da velocidade. De andar para correr a troca é rápida, como gente faz */
  const Q=C.cic,nc=Q.length,W=S.p,T=S.T,va=this.ag>.5?min(v,Q[0].v*1.35):v;for(let i=0;i<6;i++)T[i]=0;
  if(va<Q[0].v*.92){const v0=Q[0].v;T[1]=sst(.05,v0*.72,va);const g=pe&&v<.4&&!fpv&&!this.pisa_?clamp(abs(S.yv)*.26-.12,0,.75):0;T[1]=max(T[1],g);T[0]=1-T[1]}else{let i=0;while(i<nc-2&&va>Q[i+1].v)i++;let t=clamp((va-Q[i].v)/(Q[i+1].v-Q[i].v),0,1);if(Q[i].v<2.3&&Q[i+1].v>2.4)t=sst(.18,.62,t);T[i+1]=1-t;T[i+2]=t}
  /* arrancada: sai com o pé de trás empurrando e o da frente já no ar */
  if(eu_(this)&&pe&&!S.novoP&&W[0]>.86&&v>.35&&!S.saiu){this.fase=.70;S.saiu=1}if(v<.12)S.saiu=0;
  if(!pe){T.fill(0);T[0]=1}{const q=S.novoP?1:1-exp(-dt*(T[0]>.9?(v<.6?13:9):12));S.novoP=0;let s=0;for(let i=0;i<=nc;i++){W[i]+=(T[i]-W[i])*q;s+=W[i]}for(let i=0;i<=nc;i++)W[i]/=s}
  let wm=0,fr_=0,ve=0;S.A1=S.A2=S.A3=0;for(let i=0;i<nc;i++){const w=W[i+1],c=Q[i];wm+=w;fr_+=w/c.d;ve+=w*c.v;if(c.v<2.3)S.A1+=w;else if(c.v<4.5)S.A2+=w;else S.A3+=w}
  /* entre dois ciclos a passada misturada sai mais curta que as duas: compensa no ritmo, senão o pé patina */
  let mi_=1;for(let i=1;i<nc;i++)mi_+=(Q[i-1].v>2.3?.2:Q[i].v>2.3?2.2:1.35)*max(0,W[i]*W[i+1]-.13);
  if(wm>.01){const f=fr_/wm*mi_,e=ve/wm;this.fase+=dt*f*(v<.4?.85:clamp(v/e,.72,1.42))*(1+.21*this.ag)*(S.re?-1:1);this.fase-=floor(this.fase)}
  // clipe de quem está parado, com troca suave
  let c=C.pe;const P_=this.pose;if(P_==='senta'||P_==='volante'||P_==='moto')c=C.senta;else if(P_==='fala')c=this.ouve&&C.ouve?C.ouve:C.fala;else if(P_==='fone')c=C.fone;else if(P_==='danca'&&this.clipe)c=this.clipe;else if(this.ag>.6&&C.baixo)c=C.pe;/* de vez em quando, quem está parado olha em volta, mexe no cabelo, coça a cabeça */else if(P_==='pe'&&C.extra&&C.extra.length&&!this.arma&&W[0]>.9&&(this.exT-=dt)<0){if(this.ex){this.ex=null;this.exT=9+random()*18}else{this.ex=C.extra[floor(random()*C.extra.length)];this.exT=this.ex.d-.35}}if(this.ex){if(P_!=='pe'||W[0]<.6)this.ex=null;else c=this.ex}const M=this.mix;if(M.a!==c){M.b=M.a;M.a=c;M.w=1;M.t0=this.t}M.w=max(0,M.w-dt*3.4);
  lq.fill(0);this.px[0]=this.px[1]=this.px[2]=0;const fa=q=>((this.t+(q===C.pe?0:-(M.t0||0)))/q.d)%1,wb=M.b?M.w*M.w*(3-2*M.w):0;if(W[0]>.004){this.amostra(M.a,fa(M.a),W[0]*(1-wb));if(wb>.004)this.amostra(M.b,fa(M.b),W[0]*wb)}for(let i=0;i<nc;i++)if(W[i+1]>.004){const q=Q[i];this.amostra(q,(this.fase+(q.f0||0))%1,W[i+1])}
  for(let k=0;k<104;k+=4){const l=hypot(lq[k],lq[k+1],lq[k+2],lq[k+3])||1;lq[k]/=l;lq[k+1]/=l;lq[k+2]/=l;lq[k+3]/=l}
  this.ag+=((this.agacha?1:0)-this.ag)*min(1,dt*10);this.fk();if(P_==='morto'){this.queda(dt);return}if(P_==='moto'){this.monta();this.escreve();return}if(P_==='volante'){this.volante();this.escreve();return}if(P_==='entra'&&this.entra){this.entraPose();this.escreve();return}
  // agachar e amortecer a queda: o quadril desce e os pés ficam
  const noAr=this.ar&&pe?1:0;if(S.arA&&!noAr)S.pv=max(S.pv,min(1.5,abs(this.vq||4)*.16));S.arA=noAr;S.po+=S.pv*dt*9;S.pv*=exp(-dt*11);S.po*=exp(-dt*7);S.ar+=(noAr-S.ar)*min(1,dt*13);
  const a=max(this.ag,min(.62,S.po*.75));if(a>.02&&P_!=='senta'){/* agachado andando: passo curto, sola perto do chão e joelho dobrado; parado: um pé na frente do outro */const L=this.pos('L Foot'),Rr=this.pos('R Foot'),b=this.ag,p=W[0],m=b*(1-p),fz=(q,s)=>[q[0]+s*.045*b,lerp(q[1],.075+(q[1]-.075)*.60,m),q[2]*(1-.10*m)+s*(.16*p+.02)*b];for(let i=0;i<NB;i++){this.gp[i*3+1]-=(.40-.07*(1-p))*a;this.gp[i*3+2]-=.05*m}qeixo([1,0,0],(.35+.10*(1-p))*a,q4);this.giraTudo(q4,this.pos('Pelvis'),1,18);if(m>.02){qeixo([1,0,0],-.26*m,q4);this.giraTudo(q4,this.pos('Neck'),4,6)}this.pePara('L',fz(L,1),[.25,.1,1]);this.pePara('R',fz(Rr,-1),[-.35,.1,1])}
  if(S.ar>.03){const s=clamp((this.vq||0)*.12,-1,1),b=S.ar,L=this.pos('L Foot'),R=this.pos('R Foot'),l=mais(this.pos('L Thigh'),[.03,-.60-max(0,-s)*.18,.26+.10*s]),r=mais(this.pos('R Thigh'),[-.03,-.70-max(0,-s)*.10,-.20-.12*s]);this.ik('L Thigh','L Calf','L Foot',L.map((q,i)=>lerp(q,l[i],b)),[.1,0,1]);this.ik('R Thigh','R Calf','R Foot',R.map((q,i)=>lerp(q,r[i],b)),[0,0,1])}
  if(this.des>0){const b=S.de=min(1,(S.de||0)+dt*7);for(let i=0;i<NB;i++)this.gp[i*3+1]-=.30*b;qeixo([1,0,0],-.42*b,q4);this.giraTudo(q4,this.pos('Pelvis'),1,18);this.ik('L Thigh','L Calf','L Foot',[.12,.10,.86],[.3,1,.4]);this.ik('R Thigh','R Calf','R Foot',[-.14,.09,.42],[-.6,1,.2])}else S.de=0;
  if(P_==='senta'||P_==='danca'){if(this.gun)this.gun.visible=false;this.escreve();return}
  // peso do corpo: inclina ao arrancar, frear e fazer curva
  if(!fpv){const ka=1-exp(-dt*7),af=((S.vx-ax0)*sy+(S.vz-az0)*cy)/dt,al=((S.vx-ax0)*cy-(S.vz-az0)*sy)/dt;{const tf=clamp(af*.012+S.A3*.040+S.A2*.020,-.17,.24),tl=clamp(al*.010+S.yv*v*.012,-.17,.17);let r=min(dt,.1);S.lfv=S.lfv||0;S.llv=S.llv||0;while(r>1e-4){const h=min(r,.016);r-=h;S.lfv+=((tf-S.lf)*105-S.lfv*13)*h;S.lf+=S.lfv*h;S.llv+=((tl-S.ll)*105-S.llv*13)*h;S.ll+=S.llv*h}}
   const lf=S.lf*(S.re?.5:1)*cos(S.hq),l=hypot(lf,S.ll);if(l>.004){qeixo([lf/l,0,-S.ll/l],l,q4);this.giraTudo(q4,ORI,0,NB);qeixo([1,0,0],clamp(lf,0,.2)*.55,q4);this.giraTudo(q4,this.pos('Spine'),1,18)}
   if(abs(S.hq)>.015){qeixo(EY_,S.hq,q4);this.giraTudo(q4,ORI,0,NB);for(const[n,k,i]of[['Spine',.40,1],['Spine1',.32,2],['Spine2',.28,3]]){qeixo(EY_,-S.hq*k,q4);this.giraTudo(q4,this.pos(n),i,18)}}
   /* passo de lado: o que falta o quadril virar, a passada completa. Assim o pé de apoio não patina */
   if(abs(S.hx)>.02&&this.perto!==false&&pe){const r=S.hx*(1-W[0]),cr=cos(r),sr=sin(r),k=S.hq+r;qeixo(EY_,r*.7,QA);for(const l of['L','R']){const p=this.pos(l+' Foot');this.pePara(l,[p[0]*cr+p[2]*sr,p[1],p[2]*cr-p[0]*sr],[sin(k),.08,cos(k)],QA)}}}
  /* tronco vivo: na passada os ombros giram contra o quadril e a cabeça fica firme; parado, o peito enche e o peso troca de perna */
  if(!fpv&&this.perto!==false&&pe&&S.ar<.3&&!(this.des>0)){const pc=2*PI*this.fase,am=(S.A1*.045+S.A2*.10+S.A3*.15)*(S.re?-1:1)*(1-.55*S.mx),gy=cos(pc)*am,ro=sin(pc)*am*.28,par=W[0]*(1-this.ag);S.gt=gy;
   if(abs(gy)>.004){qeixo(EY_,gy*.55,q4);this.giraTudo(q4,this.pos('Spine'),1,18);qeixo(EY_,gy*.45,q4);this.giraTudo(q4,this.pos('Spine1'),2,18);qeixo([0,0,1],ro,q4);this.giraTudo(q4,this.pos('Spine1'),2,18);qeixo(EY_,-gy*.85,q4);this.giraTudo(q4,this.pos('Neck'),4,6)}
   if(par>.05){const re=sin(this.t*1.75+(S.f0=S.f0??random()*6)),k=par*(1-S.mx*.6);qeixo([1,0,0],-.016*re*k,q4);this.giraTudo(q4,this.pos('Spine1'),2,18);qeixo([0,0,1],.026*re*k,q4);this.giraTudo(q4,this.pos('L Clavicle'),6,12);qeixo([0,0,1],-.026*re*k,q4);this.giraTudo(q4,this.pos('R Clavicle'),12,18);
    if(eu_(this)){const u=this.t*.17+S.f0,e=u-floor(u),pn=Math.sin(floor(u)*12.9)*.5+(floor(u)%2?.6:-.6),pp=Math.sin((floor(u)-1)*12.9)*.5+(floor(u)%2?-.6:.6),w=lerp(pp,pn,sst(0,.35,e))*k,L=this.pos('L Foot'),R=this.pos('R Foot'),dx=.034*w;if(abs(w)>.02){for(let i=0;i<NB;i++){this.gp[i*3]+=dx;this.gp[i*3+1]-=.007*abs(w)}qeixo([0,0,1],-.045*w,q4);this.giraTudo(q4,this.pos('Pelvis'),0,1);qeixo([0,0,1],.030*w,q4);this.giraTudo(q4,this.pos('Spine'),1,18);this.ik('L Thigh','L Calf','L Foot',L,[.25,0,1]);this.ik('R Thigh','R Calf','R Foot',R,[-.25,0,1])}}}}else S.gt=0;
  // tranco de tiro levado e coice do próprio tiro
  {const h=min(dt,.03);S.a+=S.av*h;S.b+=S.bv*h;S.av+=(-S.a*190-S.av*17)*h;S.bv+=(-S.b*190-S.bv*17)*h;const l=hypot(S.a,S.b);if(l>.004){qeixo([S.a/l,0,S.b/l],min(l,.6),q4);this.giraTudo(q4,this.pos('Spine1'),2,18)}}
  this.rc=(this.rc||0)*exp(-dt*13);S.mx+=((this.mira?1:0)-S.mx)*(1-exp(-dt*(this.mira?15:7)));const km=S.mx*S.mx*(3-2*S.mx);
  if(this.maos){this.ik('L UpperArm','L Forearm','L Hand',mais(this.pos('Head'),[.34,.22,.08]),[1,-.3,-.2]);this.ik('R UpperArm','R Forearm','R Hand',mais(this.pos('Head'),[-.34,.22,.08]),[-1,-.3,-.2])}
  else if(fpv){const F=this.fp;if(this.gun)this.gun.visible=F.ve;if(this.arma!=='mao'){qeixo(EY_,this.def?.lg?-.62:-.1,q4);this.giraTudo(q4,this.pos('Spine1'),1,18)}if(this.arma&&this.arma!=='mao'&&F.ve)this.segura(this.arma,F.o,F.p,F.r);else if(F.soco!=null){const g=F.soco,E=F.o;this.ik('R UpperArm','R Forearm','R Hand',mais(E,[-.0,0,g*.34]),[-.7,-1,0]);this.mao('R',F.d,[.7,-.6,0],1.7);this.ik('L UpperArm','L Forearm','L Hand',mais(E,[.32,-.01,-.02]),[.7,-1,0]);this.mao('L',F.d,[-.7,-.6,0],1.7)}}
  else{const lg=!!this.def?.lg,on=sin(this.fase*2*PI),on2=cos(this.fase*4*PI),mv_=1-W[0];
   if(lg){qeixo(EY_,-.5*km-.10*(1-km),q4);this.giraTudo(q4,this.pos('Spine1'),2,18);qeixo(EY_,.45*km,q4);this.giraTudo(q4,this.pos('Neck'),4,6)}
   // cabeça procura o que interessa
   {const oy=clamp(angd(S.ya,this.olhar??S.ya),-1.15,1.15)*(1-km);S.oy+=(oy-S.oy)*min(1,dt*6);const op=clamp(this.olharP||0,-.5,.5)*(1-km*.5)+pitch*.45*km;S.op+=(op-S.op)*min(1,dt*8);if(abs(S.oy)+abs(S.op)>.02){qeixo(EY_,S.oy*.45,q4);this.giraTudo(q4,this.pos('Neck'),4,6);qeixo(EY_,S.oy*.55,q4);this.giraTudo(q4,this.pos('Head'),5,6);const f=S.oy+0;qeixo([cos(f),0,-sin(f)],-S.op*.7,q4);this.giraTudo(q4,this.pos('Neck'),4,6)}}
   if(this.arma&&this.arma!=='mao'){const h=this.pos('Neck'),b=this.pos('Spine2'),sp=pitch+this.rc*.09,s=sin(sp),q=cos(sp),z=lg?.27+(this.def.ad||0):.46,y=lg?-.02:.045,ks=min(1,S.A3*1.25+S.A2*.35),R_=1-km;
    {let r=min(dt,.08);const ty=clamp(S.yv*.030,-.24,.24),tz_=clamp((S.vx-ax0)*sy+(S.vz-az0)*cy,-.6,.6)/dt*.0016;S.wy=S.wy||0;S.wv=S.wv||0;S.wz=S.wz||0;S.wu=S.wu||0;while(r>1e-4){const h_=min(r,.016);r-=h_;S.wv+=((ty-S.wy)*120-S.wv*12)*h_;S.wy+=S.wv*h_;S.wu+=((clamp(tz_,-.05,.05)-S.wz)*130-S.wu*12)*h_;S.wz+=S.wu*h_}}
    if(lg){const gt=S.gt||0,pb=S.A2*.7+S.A3,ck=eu_(this)?this.confere(dt,W[0]>.96&&km<.02&&this.ag<.05):0,o=[lerp(lerp(b[0]-.15,b[0]-.05,ks)+on*.030*mv_-gt*.10-S.wy*.10,h[0]-.10,km),lerp(lerp(b[1]-.17,b[1]-.05,ks)+on2*(.018+.016*pb)*mv_+sin(this.t*1.75+(S.f0||0))*.008+ck*.13,h[1]+y+s*z+.02,km),lerp(lerp(b[2]+.25,b[2]+.27,ks)-on2*.014*mv_-S.wz-ck*.03,h[2]+.06+q*z-this.rc*.06,km)];
     this.segura(this.arma,o,lerp(lerp(-.52,.30,ks)+on2*(.05+.03*pb)*mv_+ck*.62,sp,km),lerp(lerp(.10,-.35,ks)+gt*.5+ck*.75,0,km),lerp(lerp(.30,.85,ks)+on*.13*mv_+gt*.7-S.wy+ck*.25,-S.wy*.35,km))}
    else{if(km>.02){const o=[h[0]-.10,h[1]+y+s*z+.02,h[2]+.06+q*z-this.rc*.05],H=this.pos('R Hand');this.segura(this.arma,[lerp(H[0],o[0],km),lerp(H[1]-.05,o[1],km),lerp(H[2]+.05,o[2],km)],lerp(-1.1,sp,km))}else if(this.gun){this.ik('R UpperArm','R Forearm','R Hand',mais(this.pos('R Hand'),[0,.02,.04]),[-.4,-.4,-1]);const H=this.pos('R Hand');this.gun.position.set(H[0]+.01,H[1]-.06,H[2]+.05);this.gun.rotation.set(1.25,0,0)}}}
   else if(this.mira||(this.soco||0)>0){const h=this.pos('Neck'),g=this.soco=max(0,(this.soco||0)-dt*4),gs=sin(g*PI);if(g>.02){qeixo(EY_,gs*.5,q4);this.giraTudo(q4,this.pos('Spine1'),2,18)}this.ik('R UpperArm','R Forearm','R Hand',[h[0]-.12+gs*.10,h[1]-.02,h[2]+.26+gs*.38],[-.6,-1,0]);this.ik('L UpperArm','L Forearm','L Hand',[h[0]+.12,h[1]-.04,h[2]+.26-gs*.08],[.6,-1,0])}}
  if(this.alc){const s=this.alc,dx=s[0]-this.x,dz=s[2]-this.z;this.ik('L UpperArm','L Forearm','L Hand',[dx*cy-dz*sy,s[1]-this.y,dx*sy+dz*cy],[.6,-1,0])}
  if(this.pisa_){if(pe&&!noAr&&S.ar<.2&&!(this.des>0))this.pisa(dt,W[0]);else if(S.pes)S.pes[0].on=S.pes[1].on=0}
  if(this.perto&&pe&&!noAr&&S.ar<.2&&!this.alto&&!(this.des>0))this.terreno();this.escreve()}
 /* queda com física: cada junta é um ponto com peso, ligado por ossos de tamanho fixo */
 iniQueda(){const yw=this.S.ya,c=cos(yw),s=sin(yw),W=n=>{const i=IB[n]*3,x=this.gp[i],y=this.gp[i+1],z=this.gp[i+2];return[this.x+x*c+z*s,this.y+y,this.z-x*s+z*c]};
  const P=['Pelvis','Neck','Head','L UpperArm','R UpperArm','L Forearm','R Forearm','L Hand','R Hand','L Thigh','R Thigh','L Calf','R Calf','L Foot','R Foot'].map(W);const hd=sub(P[2],P[1]);P[2]=mais(P[2],nv(hd),.12);
  const kx=clamp(this.kx||0,-14,14),kz=clamp(this.kz||0,-14,14),f=hypot(kx,kz),va=abs(this.v||0)*.75,cab=this.tiroCab?1:0,lado=random()<.5?1:-1,vel=P.map((p,i)=>{const h=clamp((p[1]-this.y)/1.6,0,1),alto=i===2?(cab?1.7:.9):i===1||i===3||i===4?.95:h*.40;const e=f>4?.95+h*.35:alto*.95,g=f>4?f*.30:0;
   return[kx*e+s*va*(.6+h*.5)+(random()-.5)*.5,g*(.4+h*.4)-(f>4?0:.35+.35*h),kz*e+c*va*(.6+h*.5)+(random()-.5)*.5]});
  // joelhos cedem para a frente e o corpo torce um pouco
  if(f<=4){for(const i of[11,12]){const k=i===11===(lado>0)?1.5:.8;vel[i][0]+=s*k;vel[i][2]+=c*k}const t=lado*.7;vel[3][0]+=s*t;vel[3][2]+=c*t;vel[4][0]-=s*t;vel[4][2]-=c*t}
  const L=[],lig=(a,b,k=1,m=0)=>L.push([a,b,hypot(...sub(P[a],P[b])),k,m]);
  for(const[a,b]of[[0,9],[0,10],[9,10],[3,4],[1,3],[1,4],[1,2],[3,5],[5,7],[4,6],[6,8],[9,11],[11,13],[10,12],[12,14]])lig(a,b);
  for(const[a,b]of[[0,1],[0,3],[0,4],[9,3],[10,4],[9,4],[10,3],[1,9],[1,10]])lig(a,b,.75);for(const[a,b]of[[2,3],[2,4]])lig(a,b,.30);
  const mn=(a,b,d)=>L.push([a,b,d,.6,1]);mn(11,12,.17);mn(13,14,.13);mn(7,0,.24);mn(8,0,.24);mn(5,0,.20);mn(6,0,.20);mn(7,1,.20);mn(8,1,.20);mn(9,13,.40);mn(10,14,.40);mn(3,7,.24);mn(4,8,.24);mn(2,0,.52);mn(11,1,.36);mn(12,1,.36);
  const q0=new Float64Array(NB*4);for(let i=0;i<NB;i++)qmul(q0,i*4,[0,sin(yw/2),0,cos(yw/2)],0,this.gq,i*4);
  const fr=(a,b,o)=>{let x=nv(sub(a,b)),y=nv(o);x=nv(sub(x,y.map(v=>v*pd(x,y))));return[x,y,cx3(x,y)]};const Q=this.quadros=(p)=>[fr(p[9],p[10],sub(p[1],p[0])),fr(p[3],p[4],sub(p[1],p[0])),fr(p[3],p[4],sub(p[2],p[1]))];
  const pel=W('Pelvis');this.rag={leve:f<=4,p:P,o:P.map((p,i)=>p.map((v,k)=>v-vel[i][k]/90)),L,q0,F0:Q(P),P0:P.map(v=>v.slice()),d0:sub(pel,P[0]),t:0,ac:0,quieto:0,mus:f>4?.12:.30,hold:[[9,13],[10,14],[3,7],[4,8],[0,1]].map(([a,b])=>[a,b,hypot(...sub(P[a],P[b]))])};this.kx=this.kz=0}
 queda(dt){if(!this.rag)this.iniQueda();const g=this.rag;this.m.rotation.set(0,0,0);if(g.fim){this.m.position.set(this.x,this.y,this.z);return}
  const RA=[.13,.09,.105,.10,.10,.055,.055,.045,.045,.12,.12,.065,.065,.06,.06],P=g.p,O=g.o;g.ac+=min(dt,.05);let n=0;
  while(g.ac>=1/90&&n++<5){g.ac-=1/90;g.t+=1/90;let mv=0;
   for(let i=0;i<15;i++){const p=P[i],o=O[i],a=.994;for(let k=0;k<3;k++){let v=(p[k]-o[k])*a;if(k===1&&g.leve&&v>.0055)v=.0055;o[k]=p[k];p[k]+=v-(k===1?9.8/8100:0);mv=max(mv,abs(v))}}
   const mus=max(0,1-g.t/g.mus);
   for(let it=0;it<7;it++){
    for(const[a,b,d,k,m]of g.L){const A=P[a],C=P[b],x=C[0]-A[0],y=C[1]-A[1],z=C[2]-A[2],l=sqrt(x*x+y*y+z*z)||1e-4;if(m&&l>=d)continue;const e=(l-d)/l*.5*k;A[0]+=x*e;A[1]+=y*e;A[2]+=z*e;C[0]-=x*e;C[1]-=y*e;C[2]-=z*e}
    if(mus>0)for(const[a,b,d]of g.hold){const A=P[a],C=P[b],x=C[0]-A[0],y=C[1]-A[1],z=C[2]-A[2],l=sqrt(x*x+y*y+z*z)||1e-4,e=(l-d)/l*.5*mus*.35;A[0]+=x*e;A[1]+=y*e;A[2]+=z*e;C[0]-=x*e;C[1]-=y*e;C[2]-=z*e}
    // joelho só dobra para a frente e cotovelo só para trás
    if(it%3===0){const up=nv(sub(P[1],P[0])),f1=nv(cx3(sub(P[9],P[10]),up)),f2=nv(cx3(sub(P[3],P[4]),up));for(const[a,b,c,f,s]of[[9,11,13,f1,1],[10,12,14,f1,1],[3,5,7,f2,-1],[4,6,8,f2,-1]]){const h=[(P[a][0]+P[c][0])/2,(P[a][1]+P[c][1])/2,(P[a][2]+P[c][2])/2],w=pd(sub(P[b],h),f)*s;if(w<.012){const e=(.012-w)*s*.5;for(let k=0;k<3;k++){P[b][k]+=f[k]*e;P[a][k]-=f[k]*e*.25;P[c][k]-=f[k]*e*.25}}}}
    for(let i=0;i<15;i++){const p=P[i],y=alt(p[0],p[2])+RA[i];if(p[1]<y){p[1]=y;if(it===6){const o=O[i],at=g.t>1.6?.6:i>12?.8:.42;o[0]=lerp(o[0],p[0],at);o[2]=lerp(o[2],p[2],at);o[1]=lerp(o[1],p[1],.75)}}}}
   for(const i of[0,2,11,12]){const q={x:P[i][0],z:P[i][2]},y=P[i][1];if(noSolido(q.x,y,q.z)||i===0){const b=empurra(q,RA[i],y-.1,.2);if(b){P[i][0]=q.x;P[i][2]=q.z;O[i][0]=lerp(O[i][0],q.x,.6);O[i][2]=lerp(O[i][2],q.z,.6)}}}
   if(!g.bateu&&P[0][1]-alt(P[0][0],P[0][2])<.34){g.bateu=1;if(hypot(P[0][0]-J.x,P[0][2]-J.z)<40){poeira(P[0][0],alt(P[0][0],P[0][2])+.1,P[0][2],5,[.36,.30,.24]);somCorpo(P[0][0],P[0][2],.85)}}
   g.quieto=mv<.0011?g.quieto+1:0;if(g.t>1.3&&g.quieto>25||g.t>6)g.fim=1}
  this.x=P[0][0];this.z=P[0][2];this.y=alt(this.x,this.z);
  // dos pontos de volta para os ossos
  const F=this.quadros(P),qm=(A,B,o)=>{MR.set(...[0,1,2].flatMap(r=>[...[0,1,2].map(c=>A[0][r]*B[0][c]+A[1][r]*B[1][c]+A[2][r]*B[2][c]),0]),0,0,0,1);QT.setFromRotationMatrix(MR);o[0]=QT.x;o[1]=QT.y;o[2]=QT.z;o[3]=QT.w;return o};
  const D=[0,1,2].map(i=>qm(F[i],g.F0[i],[0,0,0,1])),mist=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((v,i)=>v*(1-t)+b[i]*t*s),l=hypot(...q);return q.map(v=>v/l)},dq=new Array(NB),set=(n,q)=>dq[IB[n]]=q;
  set('Pelvis',D[0]);set('Spine',mist(D[0],D[1],.25));set('Spine1',mist(D[0],D[1],.55));set('Spine2',mist(D[0],D[1],.85));set('Neck',mist(D[1],D[2],.5));set('Head',D[2]);
  const mem=(pai,a,b)=>{const d0=nv(sub(g.P0[b],g.P0[a])),r=[0,0,0];qrot(pai,0,...d0,r);const q=[0,0,0,1],o=[0,0,0,1];qde(r,nv(sub(P[b],P[a])),q);qmul(o,0,q,0,pai,0);return o};
  for(const[l,a,b,c,h,k,f]of[['L',3,5,7,9,11,13],['R',4,6,8,10,12,14]]){set(l+' Clavicle',D[1]);const u=mem(D[1],a,b),w=mem(u,b,c),t=mem(D[0],h,k),v=mem(t,k,f);set(l+' UpperArm',u);set(l+' Forearm',w);for(const n of[' Hand',' Finger0',' Finger1'])set(l+n,w);set(l+' Thigh',t);set(l+' Calf',v);set(l+' Foot',v);set(l+' Toe0',v)}
  for(let i=0;i<NB;i++)qmul(this.gq,i*4,dq[i],0,g.q0,i*4);qrot(D[0],0,...g.d0,vt);this.gp[0]=P[0][0]+vt[0]-this.x;this.gp[1]=P[0][1]+vt[1]-this.y;this.gp[2]=P[0][2]+vt[2]-this.z;for(let i=1;i<NB;i++)this.segue(i);
  this.m.position.set(this.x,this.y,this.z);this.escreve()}
 monta(){// sentado na moto: mãos no guidão, pés nas pedaleiras
  const c=this.veic,st=c?c.st*1.1:0,p=this.pos('Pelvis');if(c)posaCarro(c);const G=this.garupa,d=[-p[0],(G?.90:.815)-p[1],(G?-.62:-.20)-p[2]];for(let i=0;i<NB;i++)for(let k=0;k<3;k++)this.gp[i*3+k]+=d[k];qeixo([1,0,0],.30+(this.v>9?.16:0),q4);this.giraTudo(q4,this.pos('Pelvis'),1,18);const g=s=>{const x=s*.335,y=1.075,z=.268,r=[x,y-.93,z-.43],a=st,cy=cos(a),sy=sin(a);return[r[0]*cy+r[2]*sy,.93+r[1]+.0,.43+r[2]*cy-r[0]*sy]};
  if(G)for(const[l,s]of[['L',1],['R',-1]]){/* na garupa: mãos na cintura de quem pilota, pés nas pedaleiras de trás */this.ik(l+' UpperArm',l+' Forearm',l+' Hand',[s*.19,1.06,-.27],[s,-.6,-.4]);this.mao(l,[-s*.5,-.1,1],[-s,0,.2],1);this.ik(l+' Thigh',l+' Calf',l+' Foot',[s*.20,.40,-.46],[s*.5,.35,1])}else for(const[l,s]of[['L',1],['R',-1]]){const w=g(s);this.ik(l+' UpperArm',l+' Forearm',l+' Hand',[w[0],w[1]+.048,w[2]-.062],[s*.8,-.6,-.5]);this.mao(l,[-s*.12,-.25,1],[0,-1,-.2],1.2);const pe=c&&c.parada&&s>0?[.34,.10,.02]:[s*.17,.40,-.10];this.ik(l+' Thigh',l+' Calf',l+' Foot',pe,[s*.35,.35,1])}
  if(c){this.m.matrixAutoUpdate=false;this.m.matrix.copy(c.m);this.m.matrixWorldNeedsUpdate=true}}
 /* sentado no carro: cabeça no lugar dos olhos, mãos no aro do volante */
 volante(){const c=this.veic,M=medCab(c.tipo),h=this.pos('Head'),d=[M.ex-h[0],M.ey-.05-h[1],M.ez-.10-h[2]];for(let i=0;i<NB;i++)for(let k=0;k<3;k++)this.gp[i*3+k]+=d[k];const st=sin(M.tv),ct=cos(M.tv),U=[0,ct,st],F_=[0,-st,ct],gi=CAB.gi||0;
  for(const[l,s]of[['L',1],['R',-1]]){const a=(s>0?.30:PI-.30)-gi,r=[cos(a),U[1]*sin(a),U[2]*sin(a)],p=[M.ex+r[0]*M.R,M.vy+r[1]*M.R,M.vz+r[2]*M.R],w=mais(mais(p,F_,-.066),r,.036);this.ik(l+' UpperArm',l+' Forearm',l+' Hand',w,[s*.75,-1,-.15]);this.mao(l,mais(F_,r,.12),r.map(v=>-v),2.25);this.ik(l+' Thigh',l+' Calf',l+' Foot',[M.ex+s*.13,.42,M.ez+.62],[s*.3,1,.4])}
  if(c){this.m.matrixAutoUpdate=false;this.m.matrix.copy(c.m);this.m.matrixWorldNeedsUpdate=true}}
 /* entra ou sai: mistura o corpo em pé do lado de fora com o corpo sentado, no espaço do carro */
 entraPose(){const E=this.entra,c=E.c,u=E.u,Q=E.Q,B=this.B||(this.B={p:new Float64Array(NB*3),q:new Float64Array(NB*4)}),gp=this.gp,gq=this.gq,mo=!!c.mm,M=mo?null:medCab(c.tipo),k=sst(0,1,u),a0=mo?-PI/2*.15:-PI/2+.35,gi=lerp(a0,0,sst(.05,.75,u)),sx=mo?0:M.ex,sz=mo?-.24:M.ez,ax=lerp(Q[0],sx,sst(.10,.92,u)),az=lerp(Q[2],sz-(mo?0:.05),sst(0,.7,u)),ay=mo?sin(PI*u)*.18:-.10*k;
  if(!mo){qeixo([1,0,0],.62*sin(PI*min(1,u*1.12)),q4);this.giraTudo(q4,this.pos('Spine'),1,18)}
  qeixo(EY_,gi,q4);this.giraTudo(q4,ORI,0,NB);for(let i=0;i<NB;i++){gp[i*3]+=ax;gp[i*3+1]+=ay;gp[i*3+2]+=az}
  if(mo){const p=sst(.1,.55,u)*(1-sst(.7,1,u));if(p>.01){const F=this.pos('R Foot');this.ik('R Thigh','R Calf','R Foot',[F[0]-.30*p,F[1]+.75*p,F[2]-.25*p],[0,1,.4])}}else{const p=sst(.05,.5,u);if(p>.01){const F=this.pos('R Foot');this.ik('R Thigh','R Calf','R Foot',[lerp(F[0],M.ex-.05,p),lerp(F[1],.36,p),lerp(F[2],M.ez+.55,p)],[-.2,1,.5])}}
  B.p.set(gp);B.q.set(gq);const lq=this.lq;lq.fill(0);this.px[0]=this.px[1]=this.px[2]=0;this.amostra(this.cl.senta,0,1);for(let j=0;j<104;j+=4){const l=hypot(lq[j],lq[j+1],lq[j+2],lq[j+3])||1;lq[j]/=l;lq[j+1]/=l;lq[j+2]/=l;lq[j+3]/=l}this.fk();this.veic=c;mo?this.monta():this.volante();
  const w=mo?sst(.35,1,u):sst(.42,1,u);for(let i=0;i<3;i++)gp[i]=lerp(B.p[i],gp[i],w);for(let i=0;i<NB;i++){const j=i*4,s=gq[j]*B.q[j]+gq[j+1]*B.q[j+1]+gq[j+2]*B.q[j+2]+gq[j+3]*B.q[j+3]<0?-1:1;let l=0;for(let n=0;n<4;n++){gq[j+n]=lerp(B.q[j+n]*s,gq[j+n],w);l+=gq[j+n]**2}l=sqrt(l)||1;for(let n=0;n<4;n++)gq[j+n]/=l}
  // reencaixa os ossos no tamanho certo depois da mistura
  for(let i=1;i<NB;i++)this.segue(i)}
 solta(){this.m.matrixAutoUpdate=true;this.veic=null;this.pose='pe'}}

/* ================= ARMAS ================= */
/* cada arma é de um tipo que existe. sl: lugar na mochila (dois modelos por lugar, menos a de precisão);
   seg: mão esquerda na arma [x,y,z, 1 = pistola, 2 = no carregador]; mg: mão no carregador; mv: peça que mexe;
   q: posição no quadril; m: posição mirando; vis: ampliação; ad: mais à frente (arma sem coronha); bo: boca do cano */
const MODELO={
 p9:{sl:'pistola',n:'Pistola .45',dano:40,cad:.17,alc:95,pente:8,abre:.012,rec:1.45,som:1,cu:1.2,seg:[.038,-.040,-.046,1],mg:[.030,-.085,-.010],mv:'fer',q:[-.125,-.118,.40],m:[0,-.0735,.44],vis:1.25,bo:[.046,.174]},
 r38:{sl:'pistola',n:'Pistola 9 mm',dano:29,cad:.135,alc:92,pente:15,abre:.013,rec:1.45,som:1,cu:.95,seg:[.038,-.040,-.050,1],mg:[.030,-.085,-.010],mv:'fer',q:[-.125,-.118,.40],m:[0,-.0735,.44],vis:1.25,bo:[.041,.162]},
 sub:{sl:'pistola',n:'Submetralhadora MP5',dano:19,cad:.075,alc:90,pente:30,abre:.026,auto:1,rec:1.95,som:1,cu:.55,lg:1,seg:[.060,-.012,.215],mg:[.034,-.100,.165],mv:'mag',q:[-.130,-.145,.38],m:[0,-.093,.40],vis:1.3,bo:[.037,.395]},
 r12:{sl:'escopeta',n:'Calibre 12',dano:16,cad:.86,alc:42,pente:6,abre:.055,balins:9,rec:2.4,som:2,cu:2.6,lg:1,seg:[.052,-.034,.315],mg:[.030,-.050,.085],cart:3,mv:'bomba',q:[-.14,-.145,.28],m:[0,-.0745,.32],vis:1.25,bo:[.036,.758]},
 ak:{sl:'fuzil',n:'AK-47',dano:28,cad:.104,alc:170,pente:30,abre:.021,auto:1,rec:2.1,som:3,cu:1.08,lg:1,seg:[.054,-.012,.300],mg:[.036,-.100,.170],mv:'mag',q:[-.135,-.165,.30],m:[0,-.0955,.31],vis:1.5,bo:[.049,.628]},
 m4:{sl:'fuzil',n:'M4',dano:23,cad:.080,alc:190,pente:30,abre:.015,auto:1,rec:2.0,som:5,cu:.78,lg:1,seg:[.058,-.006,.228],mg:[.036,-.100,.140],mv:'mag',q:[-.135,-.165,.30],m:[0,-.100,.30],vis:1.5,bo:[.047,.568]},
 scar:{sl:'fuzil',n:'SCAR',dano:30,cad:.108,alc:190,pente:30,abre:.016,auto:1,rec:2.1,som:3,cu:.98,lg:1,seg:[.060,-.006,.208],mg:[.036,-.095,.140],mv:'mag',q:[-.135,-.165,.30],m:[0,-.100,.30],vis:1.5,bo:[.056,.576]},
 r308:{sl:'precisao',n:'Rifle .308',dano:120,cad:1.25,alc:420,pente:5,abre:.06,rec:2.6,som:2,cu:2.8,lg:1,seg:[.056,-.012,.290],mg:[.030,-.030,.110],cart:2,mv:'fer2',q:[-.145,-.18,.30],m:[0,-.108,.24],vis:5,luneta:1,bo:[.045,.838]}};
const ARMAS={mao:{n:'Mãos',dano:34,cad:.42,alc:1.9,pente:0},pistola:MODELO.p9,escopeta:MODELO.r12,fuzil:MODELO.ak,precisao:MODELO.r308};
for(const k in MODELO)MODELO[k].k=k;
/* modelos de um lugar da mochila que já foram baixados */
const doLugar=sl=>Object.values(MODELO).filter(m=>m.sl===sl&&m.geo);
let geoGranada;
function arsenal(){for(const k in MODELO){const m=MODELO[k];if(m.geo||!BVEI['a_'+k])continue;m.geo=geoVC('a_'+k);m.geoL=geoVC('a_'+k+'_l');if(BVEI['a_'+k+'_m'])m.geoM=geoVC('a_'+k+'_m')}if(!geoGranada)geoGranada=geoVC('a_granada')}
