/* ================= CARROS ESTACIONADOS =================
   Cada carro parado tem lugar certo no bairro e existe o tempo todo: de longe, todos juntos num desenho só, numa versão simples;
   a uns 60 metros a versão completa entra aos poucos no lugar e o carro acorda (dá para entrar, bater, atirar).
   Se alguém tira o carro dali, a vaga fica vazia e só enche de novo longe da vista. */
let VAGAS=null,texVg,VGD,VGB=null,FADEV=0,VGR=new Map();const TEST=['popular','quadrado','compacto','hatch','seda','setenta','oitenta','perua','picapinha','van','suv','moto','popular','compacto'],PERTO_V=62,LONGE_V=74,PASSO_V=28;
function* vagasRua(L){VAGAS=VAGAS||[];const novas=[],cruz=NOS.filter(n=>n.adj.length>2&&n.x>L.bb[0]-20&&n.x<L.bb[2]+20&&n.z>L.bb[1]-20&&n.z<L.bb[3]+20);let nn=0;for(let i=0;i<TRE.length;i++){const t=TRE[i];if(t.k!==L.i||t.hw<2.9||t.len<4.6||hsh(i,911)>.27)continue;if(++nn%20===0)yield;const a=NOS[t.a],b=NOS[t.b];if(a.adj.length!==2||b.adj.length!==2)continue;const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(cruz.some(n=>abs(n.x-mx)<13&&abs(n.z-mz)<13&&hypot(n.x-mx,n.z-mz)<13)||[...RODAS,ILHA].some(r=>hypot(mx-wx(r[0]),mz-wz(r[1]))<r[3]+9))continue;
  const s=t.mu||hsh(t.rua,77)<.5?1:-1,dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len,tp=TEST[floor(hsh(i,33)*TEST.length)],o=t.hw-(tp==='moto'?.55:TIPOS[tp].w+.14),x=mx-dz*o*s,z=mz+dx*o*s;if(noLote(x,z)||noPatio(x,z)||noSolido(x,alt(x,z)+.7,z)||!L.dentro(x,z)||novas.some(v=>hypot(v.x-x,v.z-z)<8.5))continue;novas.push({x,z,yaw:atan2(dx*s,dz*s),tp,cor:floor(hsh(i,55)*97)})}for(const[a,b,g,tp,cor]of L.d?.vagas||[])novas.push({x:wx(a),z:wz(b),yaw:g*PI/180,tp,cor});if(L.z==='bo')for(const[x,z,yaw,tp,cor]of MEN_VAGA)if(!novas.some(v=>hypot(v.x-x,v.z-z)<2.6))novas.push({x,z,yaw,tp,cor});
 novas.forEach(v=>{v.id=VAGAS.length;VAGAS.push(v);v.on=0;v.f=0;v.foi=0;v.t=0;const k=floor(v.x/24)*4096+floor(v.z/24);(VGR.get(k)||VGR.set(k,[]).get(k)).push(v)});return novas}
/* o carro daquela vaga, sempre com a mesma cara */
function carroDe(v){const co=CORT[v.tp]||CORES,mo=v.tp==='moto';v.o={tipo:v.tp,x:v.x,z:v.z,y:alt(v.x,v.z),yaw:v.yaw,vx:0,vz:0,vy:0,st:0,hp:mo?70:100,cor:co[v.cor%co.length],rot:0,fr:0,sd:0,m:M4(),parada:1,vaga:v,fd:0};posaCarro(v.o);return v.o}
/* todos os carros parados de um bairro numa malha só, já no lugar */
let PARM=null;function* montaVagas(BM,L){const V=yield* vagasRua(L);for(const v of V)carroDe(v);if(!VGD){VGD=new Uint8Array(4096);texVg=new B.RawTexture(VGD,4096,1,6,S,false,false,B.Texture.NEAREST_SAMPLINGMODE,0)}
 for(const g of emPedacos(V.length,i=>[V[i].x,V[i].z]).values())SOME.push(vagasDe(BM,L,g.map(i=>V[i])));VGB=1}
/* um pedaço de 128 m: só vira malha quando você chega perto (ver SOME) */
const vagasDe=(BM,L,V)=>{const b=V.reduce((b,v)=>[min(b[0],v.x-4),min(b[1],v.z-4),max(b[2],v.x+4),max(b[3],v.z+4)],[1e9,1e9,-1e9,-1e9]);return{m:null,L,R:LEVE?[90,130,170][CFG.qual]:260,cx:b,faz:()=>pedacoVagas(BM,V,b),tira(){for(const v of V)v.B=null}}};
const carroNaVaga=(v,m)=>posaCarro({tipo:v.tp,x:v.x,z:v.z,y:alt(v.x,v.z),yaw:v.yaw,vx:0,vz:0,vy:0,st:0,hp:99,rot:0,fr:0,sd:0,m,parada:1,fd:0});
function pedacoVagas(BM,V,cx){let nv=0,ni=0;for(const v of V){const d=BM[v.tp]||BM.popular;v.v0=nv;v.nv=d.p.length/3;nv+=v.nv;ni+=d.i.length}
 const A=new ArrayBuffer(nv*PASSO_V),f=new Float32Array(A),i8=new Int8Array(A),u8=new Uint8Array(A),u16=new Uint16Array(A),I=nv<65536?new Uint16Array(ni):new Uint32Array(ni),T=V3(),PO=V3(),QU=new THREE.Quaternion(),UM_=V3().set(1,1,1),M=M4(),q=c=>round(sqrt(clamp(c,0,1))*255);let k=0,y0=1e9,y1=-1e9;
 for(const v of V){const d=BM[v.tp]||BM.popular;/* a vaga, e não o carro: ele pode ter saído dali */carroNaVaga(v,M);const e=M.elements,co=CORT[v.tp]||CORES,c=co[v.cor%co.length],mo=!!d.c;y0=min(y0,e[13]-1);y1=max(y1,e[13]+3);for(let j=0;j<v.nv;j++){const o=v.v0+j,b=o*PASSO_V,x=d.p[j*3],y=d.p[j*3+1],z=d.p[j*3+2];f[b/4]=e[0]*x+e[4]*y+e[8]*z+e[12];f[b/4+1]=e[1]*x+e[5]*y+e[9]*z+e[13];f[b/4+2]=e[2]*x+e[6]*y+e[10]*z+e[14];const a=d.n[j*3]/127,g=d.n[j*3+1]/127,h=d.n[j*3+2]/127;for(let r=0;r<3;r++)i8[b+12+r]=clamp(round((e[r]*a+e[4+r]*g+e[8+r]*h)*127),-127,127);
   if(!mo){u16[b/2+8]=d.u[j*2];u16[b/2+9]=d.u[j*2+1];u8[b+20]=q(c.r);u8[b+21]=q(c.g);u8[b+22]=q(c.b);u8[b+23]=255}else{const t=d.c[j*4+3]>127;for(let r=0;r<3;r++)u8[b+20+r]=q(d.c[j*4+r]/255*(t?[c.r,c.g,c.b][r]:1))}u16[b/2+12]=v.id}
  for(const n of d.i)I[k++]=v.v0+n}
 const F=B.VertexBuffer,buf=new B.Buffer(eng,new Uint8Array(A),true,PASSO_V,false,false,true),K=(n,offset,size,type,normalized=false)=>new F(eng,buf,n,{offset,size,stride:PASSO_V,type,normalized,useBytes:true}),g=new B.Geometry('parados',S,undefined,false),m=new B.Mesh('parados',S);
 g.setVerticesBuffer(K('normal',12,3,F.BYTE,true));g.setVerticesBuffer(K('uv',16,2,F.UNSIGNED_SHORT,true));g.setVerticesBuffer(K('cor',20,4,F.UNSIGNED_BYTE,true));g.setVerticesBuffer(K('nq',24,2,F.UNSIGNED_SHORT));g.setVerticesBuffer(K('position',0,3,F.FLOAT),nv);g.setIndices(I,nv);m.sideOrientation=1-m.sideOrientation;g.applyToMesh(m);g._positions=null;g._indices=NADA_I;buf._data=null;
 if(!PARM){const mt=new THREE.MeshStandardMaterial();mt.userData.tipo='parado';PARM=matDe(mt)}m.material=PARM;m.isPickable=false;m.hasVertexAlpha=false;m.useVertexColors=false;m.setBoundingInfo(new B.BoundingInfo(new B.Vector3(cx[0],y0,cx[1]),new B.Vector3(cx[2],y1,cx[3])));m.doNotSyncBoundingInfo=true;m.freezeWorldMatrix();
 const G={m,buf,A};for(const v of V){v.B=G;if(v.foi)vagaNaMalha(v,0)}return m}
/* tira (ou devolve) o carro da malha geral */
function vagaNaMalha(v,vale){const VB=v.B;if(!VB)return;const u=new Uint8Array(VB.A,v.v0*PASSO_V,v.nv*PASSO_V),d=vale?u:u.slice();if(!vale){const f=new Float32Array(d.buffer);for(let i=0;i<v.nv;i++)f[i*7]=f[i*7+1]=f[i*7+2]=0}eng.updateDynamicVertexBuffer(VB.buf.getBuffer(),d,v.v0*PASSO_V,v.nv*PASSO_V)}
function pegaMoto(c){let m=MOTOS.find(m=>!m.uso);if(!m){m=motoMesh(c.cor);MOTOS.push(m)}m.uso=1;c.mm=m;m.g.traverse(q=>{if(q.material&&q.material!==matVC)q.material.color.copy(c.cor)})}
const VPERTO=[];function vagasTick(dt){if(!VGB)return;const x=cam.position.x,z=cam.position.z;let mexe=0;FADEV=0;
 /* só as vagas da redondeza (e as que estão em uso) são vistas a cada quadro */
 const N=vagasTick;if((N.t=(N.t||0)-dt)<0||N.n!==VAGAS.length||hypot(x-N.x,z-N.z)>6){N.t=2;N.n=VAGAS.length;N.x=x;N.z=z;VPERTO.length=0;for(const v of VAGAS){const a=v.x-x,b=v.z-z;if(a*a+b*b<7400||v.on||v.foi||v.ac||v.f)VPERTO.push(v)}}
 for(const v of VPERTO){const o=v.o;
  if(v.foi){if((v.t-=dt)<0&&!CARROS.includes(o)&&hypot(v.x-J.x,v.z-J.z)>170&&(v.t=3,!CARROS.some(c=>hypot(c.x-v.x,c.z-v.z)<6))){v.foi=0;v.on=0;v.f=0;VGD[v.id]=0;mexe=1;carroDe(v);vagaNaMalha(v,1)}continue}
  const d=hypot(v.x-x,v.z-z);if(!v.on){if(d<PERTO_V&&(v.tp==='moto'?BVEI.moto:FROTA[v.tp])){v.on=1;if(!v.ac){v.ac=1;if(v.tp==='moto')pegaMoto(o);CARROS.push(o)}}}
  else if(o===jog.carro||jog.ent?.c===o||o.pa||o.hp<(o.mm?70:100)||o.boom||hypot(o.x-v.x,o.z-v.z)>.35||!CARROS.includes(o)){/* saiu do lugar */v.foi=1;v.on=v.ac=0;v.t=70;o.vaga=null;o.usado=1;o.fd=1;v.f=1;VGD[v.id]=255;mexe=1;vagaNaMalha(v,0);continue}
  else if(d>LONGE_V)v.on=0;
  const a=v.on;if(v.f!==a){v.f=dt>0?clamp(v.f+(a?1:-1)*dt/.45,0,1):a;o.fd=v.f;VGD[v.id]=round(v.f*255);mexe=1;if(v.f!==a)FADEV=1;else if(!a&&v.ac){v.ac=0;const i=CARROS.indexOf(o);if(i>=0)CARROS.splice(i,1);if(o.mm){o.mm.uso=0;o.mm.g.visible=false;o.mm=null}}}}
 if(mexe)texVg.update(VGD)}
/* o que tem parado em volta de um carro que anda, contando os que ainda estão na malha geral */
const VIZ_=[];function vizinhos(c){VIZ_.length=0;for(const o of CARROS){const a=o.x-c.x,b=o.z-c.z;if(o!==c&&a*a+b*b<720)VIZ_.push(o)}const i0=floor(c.x/24),j0=floor(c.z/24);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const v of VGR.get(i*4096+j)||[])if(!v.ac&&!v.foi)VIZ_.push(v.o);return VIZ_}
