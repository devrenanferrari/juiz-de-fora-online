/* ================= GRAFO DE RUAS =================
   Os pontos e trechos da cidade inteira, com a altura de cada ponto, já vêm prontos no arquivo da cidade (cid/cidade.mjs faz a conta). */
const NOS=[],TRE=[];// trechos {a,b,rua,hw,ca,len,k,mu}: mu é mão única, de a para b; na lista de vizinhos, c marca a contramão
const GN=40,GNO=new Map();
function grafo(){const{x,z,y}=CID.nos,{a,b,r,k,w}=CID.tre;RUAS=[...RUAS_BO,...CID.ruas.map(q=>[q[0],q[1],null,q[2],q[3]||0])];
 for(let i=0;i<x.length;i++){NOS.push({x:x[i],z:z[i],y:y[i]/100,adj:[],hw:0});const c=floor(x[i]/GN)*4096+floor(z[i]/GN);(GNO.get(c)||GNO.set(c,[]).get(c)).push(i)}
 for(let i=0;i<a.length;i++){const A=NOS[a[i]],C=NOS[b[i]],R_=RUAS[r[i]],len=hypot(A.x-C.x,A.z-C.z),hw=w?.[i]?w[i]/20:R_[1],mu=R_[4]||0;TRE.push({a:a[i],b:b[i],rua:r[i],hw,ca:R_[3],len,k:k[i],mu});A.adj.push({to:b[i],len,t:i,c:0});C.adj.push({to:a[i],len,t:i,c:mu});A.hw=max(A.hw,hw);C.hw=max(C.hw,hw);if(mu)A.mu=C.mu=1}
 QDONO.fill(0);for(let j=0;j<NQZ;j++)for(let i=0;i<NQX;i++)QDONO[i+j*64]=CID.dono.q[j*NQX+i];for(const l of CID.rios)for(const p of l){const q=P2(p);if(q.length>1)RIOS.push(q)}
 for(const[z_,i,n,arq,ir]of CID.lotes)LOTES[z_]={z:z_,i,n,arq,ir,rq:CID.rets.filter(q=>q[0]===i).map(q=>q.slice(1)),tre:TRE.filter(t=>t.k===i),d:null,ok:0};
 for(const z_ in LOTES){const L=LOTES[z_];L.rets=L.rq.map(([a,b,c,d])=>[X0+a*QL,Z0+b*QL,X0+c*QL,Z0+d*QL]);/* o ponto é deste bairro, ou de um vizinho que já existe? */L.dentro=(x,z,m=0)=>{const q=donoDe(x,z);if(q!==L.i&&!(q&&pronto(x,z)))return false;return!m||!!(donoDe(x+m,z)&&donoDe(x-m,z)&&donoDe(x,z+m)&&donoDe(x,z-m))};L.bb=L.rets.reduce((b,r)=>[min(b[0],r[0]),min(b[1],r[1]),max(b[2],r[2]),max(b[3],r[3])],[1e9,1e9,-1e9,-1e9])}}
/* nó mais perto: procura em anéis de quadradinhos de 40 m */
const noPerto=(x,z,f)=>{const i=floor(x/GN),j=floor(z/GN),e=min(x-i*GN,(i+1)*GN-x,z-j*GN,(j+1)*GN-z);let b=1e18,r=-1;for(let R=0;R<99;R++){if(r>=0&&R&&b<=(e+(R-1)*GN)**2)break;for(let a=-R;a<=R;a++)for(let c=-R,p=abs(a)===R?1:2*R;c<=R;c+=p){const l=GNO.get((i+a)*4096+j+c);if(l)for(const q of l){const n=NOS[q],d=(n.x-x)**2+(n.z-z)**2;if(d<b&&(!f||f(n))){b=d;r=q}}}}return r<0?0:r};
/* todos os nós até r metros, já com o bairro pronto */
const nosAte=(x,z,r,l=[])=>{for(let i=floor((x-r)/GN);i<=floor((x+r)/GN);i++)for(let j=floor((z-r)/GN);j<=floor((z+r)/GN);j++)for(const q of GNO.get(i*4096+j)||[]){const n=NOS[q];if((n.x-x)**2+(n.z-z)**2<r*r&&pronto(n.x,n.z))l.push(q)}return l};
/* sorteia um nó perto do jogador; a lista é refeita quando ele anda */
let SORT=null;const sorteiaNo=()=>{if(!SORT||hypot(SORT.x-J.x,SORT.z-J.z)>40)SORT={x:J.x,z:J.z,l:nosAte(J.x,J.z,260)};return SORT.l.length?SORT.l[floor(random()*SORT.l.length)]:noPerto(J.x,J.z)};
const espera_=n=>new Promise(r=>setTimeout(r,n));
/* quem monta a cidade para a cada pouco e deixa o jogo andar: na abertura corre de uma vez, depois usa uns milésimos por quadro */
function* etapaG(n,g){etapaG.n=n;try{yield* g}catch(e){FALHAS.push(n+': '+(e&&e.message||e));DIARIO.erro(n+': '+(e&&e.message||e)+' '+((e&&e.stack)||'').slice(0,260))}}
/* pedaço de um mapa guardado na placa de vídeo */
function subTex(t,D,x,y,w,h,uma){const g=eng._gl;eng._bindTextureDirectly(g.TEXTURE_2D,t._texture,true);eng._unpackFlipY(false);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texSubImage2D(g.TEXTURE_2D,0,x,y,w,h,uma?g.RED:g.RGBA,g.UNSIGNED_BYTE,D);g.pixelStorei(g.UNPACK_ALIGNMENT,4)}

/* ================= RELEVO ================= */
/* Pedaços do chão (192 m), para trocar de malha pela distância. CH1 e CH2: os mesmos pedaços juntos num desenho só, em quadrados de 384 m e de 768 m,
   com todos os bairros que já chegaram, para o que está longe */
const CHAOS=[],CH1=new Map(),CH2=new Map(),VAZIO_=[];
const trocaChao=(x,z)=>{const nt=CHAOS.length;if(trocaChao.n===nt&&hypot(x-trocaChao.x,z-trocaChao.z)<3)return;trocaChao.x=x;trocaChao.z=z;trocaChao.n=nt;const D=LEVE?[90,120,170][CFG.qual]:240,D2=LEVE?[260,340,420][CFG.qual]:700,D4=LEVE?[640,800,1000][CFG.qual]:1500,dd=c=>hypot(max(0,c[0]-x,x-c[2]),max(0,c[1]-z,z-c[3])),liga=(m,v)=>{if(m.visible!==v)m.visible=v};
 for(const g of CH2.values()){g.v=dd(g.cx)>D4-(g.v?30:0);liga(g.m,g.v)}
 for(const f of CH1.values()){f.v=!f.g?.v&&dd(f.cx)>D2+20-(f.v?30:0);liga(f.m,f.v)}
 for(const m of CHAOS){const u=m.userData;if(u.L.vis===0)continue;const f=u.f,longe=!!f&&(f.v||!!f.g?.v);liga(m,!longe);if(longe)continue;const d=dd(u.cx),k=u.k;u.k=d>D2+(k>1?-20:0)?2:d>D+(k?-12:0)?1:0}};
/* junta pedaços: quadrados de P*4 metros, com a beirada inteira só por fora, para casar com o vizinho */
function* juntaChao(l,P){const W=GX+1,CQ=QL/PASSO,Q=new Set(),id=new Map(),p=[],n=[],ix=[],cx=[1e9,1e9,-1e9,-1e9],al=(a,b)=>ALTURA[clamp(b,0,GZ)*W+clamp(a,0,GX)],vt=(i,j)=>{const k=j*W+i;let v=id.get(k);if(v==null){v=p.length/3;id.set(k,v);p.push(X0+i*PASSO,ALTURA[k],Z0+j*PASSO);const x=al(i-1,j)-al(i+1,j),z=al(i,j-1)-al(i,j+1),h=hypot(x,2*PASSO,z);n.push(x/h,2*PASSO/h,z/h)}return v};
 for(const m of l){const[a,b,c,d]=m.userData.q,e=m.userData.cx;for(let j=b;j<d;j++)for(let i=a;i<c;i++)Q.add(j*64+i);cx[0]=min(cx[0],e[0]);cx[1]=min(cx[1],e[1]);cx[2]=max(cx[2],e[2]);cx[3]=max(cx[3],e[3])}
 let nq=0;for(const q of Q){const qi=q%64,i0=qi*CQ,j0=floor(q/64)*CQ,cima=!Q.has(q-64),baixo=!Q.has(q+64),dir=qi===63||!Q.has(q+1),esq=!qi||!Q.has(q-1);
  for(let j=j0;j<j0+CQ;j+=P)for(let i=i0;i<i0+CQ;i+=P){const V=[];for(let k=0;k<P;k++)if(!k||cima&&j===j0)V.push(vt(i+k,j));for(let k=0;k<P;k++)if(!k||dir&&i+P===i0+CQ)V.push(vt(i+P,j+k));for(let k=0;k<P;k++)if(!k||baixo&&j+P===j0+CQ)V.push(vt(i+P-k,j+P));for(let k=0;k<P;k++)if(!k||esq&&i===i0)V.push(vt(i,j+P-k));if(V.length===4)ix.push(V[0],V[3],V[1],V[1],V[3],V[2]);else{const m=vt(i+P/2,j+P/2);for(let k=0;k<V.length;k++)ix.push(m,V[(k+1)%V.length],V[k])}}if(++nq%4===0)yield}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);const m=new THREE.Mesh(g,matChao());m.receiveShadow=true;m.visible=false;m.userData.parado=1;m.userData.cx=cx;return{m,cx,v:false,g:null}}
/* um bairro chegou: refaz os quadrados grandes onde ele encosta */
function* refazChao(L){const K=(m,T)=>{const q=m.userData.q;return floor((q[0]+q[2])/2/T)+floor((q[1]+q[3])/2/T)*64},meus=CHAOS.filter(m=>m.userData.L===L),
 poe=(C,k,N)=>{const v=C.get(k);C.set(k,N);cena.add(N.m);if(v){v.m.visible=false;cena.remove(v.m);const g=v.m.geometry;setTimeout(()=>{const b=GEOS.get(g);GEOS.delete(g);b?.dispose()},400)}trocaChao.n=-1};
 for(const k of new Set(meus.map(m=>K(m,6)))){const l=CHAOS.filter(m=>m.userData.L.vis!==0&&K(m,6)===k),N=yield*juntaChao(l,4);N.g=CH1.get(k)?.g||null;poe(CH1,k,N);for(const m of l)m.userData.f=N;yield}
 for(const k of new Set(meus.map(m=>K(m,12)))){const l=CHAOS.filter(m=>m.userData.L.vis!==0&&K(m,12)===k),N=yield*juntaChao(l,8);poe(CH2,k,N);for(const m of l)if(m.userData.f)m.userData.f.g=N;yield}}
const PASSO=4,GX=NQX*QL/PASSO,GZ=NQZ*QL/PASSO,ALTURA=new Float32Array((GX+1)*(GZ+1));
const crv=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
/* no Borboleta vale a tabela de altitudes dele; em volta, a grade da cidade, com uma passagem suave entre as duas. As mesmas contas estão em cid/cidade.mjs */
const pesoBo=(px,py)=>sst(-10,60,px)*(1-sst(1090,1170,px))*sst(-60,0,py)*(1-sst(860,940,py));
const cubica=(u,v,g)=>{const i=floor(u),j=floor(v),f=u-i,r=[];for(let k=-1;k<3;k++)r.push(crv(g(i-1,j+k),g(i,j+k),g(i+1,j+k),g(i+2,j+k),f));return crv(...r,v-j)};
const brAnt=(px,py)=>cubica(clamp((px-60)/122,0,9),clamp(py/100,0,9),(a,b)=>ALT[clamp(b,0,9)][clamp(a,0,9)])-756;
const brNov=(px,py)=>{const[x0,y0,p,w,h]=CID.grade,v=CID.alt.v;return cubica(clamp((px-x0)/p,0,w-1.001),clamp((py-y0)/p,0,h-1.001),(a,b)=>v[clamp(b,0,h-1)*w+clamp(a,0,w-1)]/10)};
function bruto(x,z){const px=x/K+PX0,py=z/K+PY0,w=pesoBo(px,py);return w>=1?brAnt(px,py):w<=0?brNov(px,py):lerp(brNov(px,py),brAnt(px,py),w)}
/* pátios dos blocos da Humberto Menini, quase no nível da rua: [x, y, ângulo, meia largura, meio fundo, altura] */
const PLAT_MEN=[[260,641,17,10,29,69.7],[289,536,-14,10,13,72.5],[299.5,506,12,10,20,74.3],[304,479,10,10,13,76.2],[309,446,8,10,19,78.0]];
const PLAT=[];// platôs {x,z,a,hw,hd,b,y}
function platos(){PLAT.push({...CAMPO,hw:36,hd:23,b:14},{x:POI.matriz[0],z:POI.matriz[1],a:1.9,hw:9,hd:17,b:7},{x:POI.luterana[0],z:POI.luterana[1],a:.3,hw:8,hd:11,b:7},{x:POI.monumento[0],z:POI.monumento[1],a:0,hw:6,hd:6,b:6},{x:POI.condominio[0],z:POI.condominio[1],a:-.12,hw:44,hd:17,b:12});
 for(const[px,py,a,hw,hd,y]of PLAT_MEN)PLAT.push({x:wx(px),z:wz(py),a:a*PI/180,hw,hd,b:7,y});for(const p of PLAT)p.y??=bruto(p.x,p.z)}
const terrenoNu=(x,z,P)=>{const a=pesoBo(x/K+PX0,z/K+PY0);let h=bruto(x,z)+(fbm(x*.03+50,z*.03+50,0,3)-.45)*lerp(1,3,a);for(const p of P){const c=cos(p.a),s=sin(p.a),dx=x-p.x,dz=z-p.z,u=dx*c-dz*s,v=dx*s+dz*c,d=hypot(max(0,abs(u)-p.hw),max(0,abs(v)-p.hd));if(d<p.b)h=lerp(p.gu?p.y+p.gu*(u+p.cu)+p.gv*(v+p.cv):p.y,h,sst(0,p.b,d))}return h};
/* trechos de rua que passam a menos de m metros do retângulo */
const treEm=(x0,z0,x1,z1,m)=>TRE.filter(t=>{const a=NOS[t.a],b=NOS[t.b];return max(a.x,b.x)>x0-m&&min(a.x,b.x)<x1+m&&max(a.z,b.z)>z0-m&&min(a.z,b.z)<z1+m});
const FOLGA=48;/* cada bairro calcula o chão um pouco além da divisa, para o que fica na beirada ter onde pisar */
function* relevo(L){const W=GX+1;for(const[x0,z0,x1,z1]of L.rets){const i0=max(0,round((x0-FOLGA-X0)/PASSO)),i1=min(GX,round((x1+FOLGA-X0)/PASSO)),j0=max(0,round((z0-FOLGA-Z0)/PASSO)),j1=min(GZ,round((z1+FOLGA-Z0)/PASSO)),w=i1-i0+1,h=j1-j0+1,hs=new Float32Array(w*h),ws=new Float32Array(w*h),ds=new Float32Array(w*h).fill(99),dr=new Float32Array(w*h).fill(99),P=PLAT.filter(p=>p.x>x0-120&&p.x<x1+120&&p.z>z0-120&&p.z<z1+120);let n=0;
 const faixa=(a,b,r,f)=>{for(let j=max(j0,floor((min(a[1],b[1])-r-Z0)/PASSO));j<=min(j1,(max(a[1],b[1])+r-Z0)/PASSO);j++)for(let i=max(i0,floor((min(a[0],b[0])-r-X0)/PASSO));i<=min(i1,(max(a[0],b[0])+r-X0)/PASSO);i++){const[d,q]=segd(X0+i*PASSO,Z0+j*PASSO,a[0],a[1],b[0],b[1]);f((j-j0)*w+i-i0,d,q)}};
 for(const t of treEm(x0,z0,x1,z1,FOLGA+24)){const a=NOS[t.a],b=NOS[t.b];faixa([a.x,a.z],[b.x,b.z],t.hw+17,(k,d,q)=>{const e=d-t.hw;if(e>17)return;const v=1/(d*d+1)**2;hs[k]+=v*lerp(a.y,b.y,q);ws[k]+=v;if(e<ds[k])ds[k]=e});if(++n%40===0)yield}
 for(const l of RIOS)for(let q=0;q<l.length-1;q++)faixa(l[q],l[q+1],9,(k,d)=>{if(d<dr[k])dr[k]=d});
 for(let j=j0;j<=j1;j++){for(let i=i0;i<=i1;i++){const k=(j-j0)*w+i-i0,x=X0+i*PASSO,z=Z0+j*PASSO;let h=terrenoNu(x,z,P);if(ws[k])h=lerp(hs[k]/ws[k],h,sst(5,17,ds[k]));if(dr[k]<8&&ds[k]>3)h-=2.4*sst(8,2,dr[k]);ALTURA[j*W+i]=h}if(j%3===0)yield}}}
function altB(x,z){const u=clamp((x-X0)/PASSO,0,GX-.001),v=clamp((z-Z0)/PASSO,0,GZ-.001),i=floor(u),j=floor(v),f=u-i,g=v-j,W=GX+1,a=ALTURA[j*W+i],b=ALTURA[j*W+i+1],c=ALTURA[(j+1)*W+i],d=ALTURA[(j+1)*W+i+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)}
/* a calçada fica 13 cm acima da rua */
/* pisos construídos (pátio, escada, corredor, campo): valem como chão no lugar do terreno, que é cortado embaixo deles */
const PISO=new Map(),PISOS=[];
function piso(p,y,o={}){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of p){x0=min(x0,x);x1=max(x1,x);z0=min(z0,z);z1=max(z1,z)}const q={p,x0,x1,z0,z1,y:typeof y==='function'?y:()=>y,...o};PISOS.push(q);for(let i=floor(x0/8);i<=floor(x1/8);i++)for(let j=floor(z0/8);j<=floor(z1/8);j++){const k=i*8192+j;PISO.has(k)?PISO.get(k).push(q):PISO.set(k,[q])}return q}
const noPiso=(x,z)=>{const L=PISO.get(floor(x/8)*8192+floor(z/8));if(L)for(const q of L)if(x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1&&dentro(q.p,x,z))return q;return null};
const GUIA=.13;let GUIAS=false,SALA_Y=null;/* dentro de um cômodo o chão é um só */function alt(x,z){if(SALA_Y!==null)return SALA_Y;if(PISO.size){const q=noPiso(x,z);if(q)return q.y(x,z)}const h=altB(x,z);if(!GUIAS)return h;const e=sdf(x,z);return e>0&&e<2.6?h+GUIA*(e<.04?e/.04:e>2?1-(e-2)/.6:1):h}
const noPerto2=(x,z)=>{const k=round(x/6)*1e4+round(z/6);let n=noPerto2.c.get(k);if(n==null)noPerto2.c.set(k,n=noPerto(x,z));return n};noPerto2.c=new Map();
// campo de distância até a borda do asfalto + máscaras: 45 pontos por quadra, guardados em 1/512 de metro
const SQ=45,SW=NQX*SQ,SH=NQZ*SQ,SE=512,SDF=new Int16Array(SW*SH).fill(30*SE),MSK=new Uint8Array(SW*SH);
const sdf=(x,z)=>{const u=clamp((x-X0)/LX*SW-.5,0,SW-1.001),v=clamp((z-Z0)/LZ*SH-.5,0,SH-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*SW+i;return lerp(lerp(SDF[k],SDF[k+1],f),lerp(SDF[k+SW],SDF[k+SW+1],f),g)/SE};
const naMata=(x,z)=>MSK[clamp(floor((z-Z0)/LZ*SH),0,SH-1)*SW+clamp(floor((x-X0)/LX*SW),0,SW-1)]===1;
const noCampo=(x,z,m=0)=>{const c=cos(CAMPO.a),s=sin(CAMPO.a),dx=x-CAMPO.x,dz=z-CAMPO.z;return abs(dx*c-dz*s)<CAMPO.hw+m&&abs(dx*s+dz*c)<CAMPO.hd+m};
let texSdf;const PEDRA=[];// trechos com calçamento de pedra: rua, começo e fim em metros
function calcadas(){for(const[r,a,b]of[[4,172,322]]){const P=RUAS[r][2];let s=0;for(let i=2;i<P.length;i+=2){const x0=wx(P[i-2]),z0=wz(P[i-1]),x1=wx(P[i]),z1=wz(P[i+1]),l=hypot(x1-x0,z1-z0),u=max(0,(a-s)/l),v=min(1,(b-s)/l);if(v>u)PEDRA.push([lerp(x0,x1,u),lerp(z0,z1,u),lerp(x0,x1,v),lerp(z0,z1,v)]);s+=l}}}
/* largos cimentados fora da calçada comum: centro em px do mapa e raio em metros */
const PAV=[[950,265,23],[958,270,16],[938,279,9]].map(([a,b,r])=>[wx(a),wz(b),r*r]),PAVF=(x,z)=>PAV.some(p=>(x-p[0])**2+(z-p[1])**2<p[2]);
/* mapa do chão na placa de vídeo. vermelho: distância da borda do asfalto (1 a 255 = +6,4 a -6,4 m; 0 = bairro que ainda não chegou); verde: mata ou pedra; azul: terra; alfa: cimento */
function preparaMapas(){texSdf=new B.RawTexture(null,SW,SH,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE);texSdf.wrapU=texSdf.wrapV=0;preparaOcl();calcadas()}
function* campos(L){const sx=LX/SW,sz=LZ/SH,bo=L.z==='bo';let n=0;/* a distância fora do asfalto é esticada para a calçada estreita ocupar a mesma faixa das contas (2,2) */
 for(const[x0,z0,x1,z1]of L.rets){const i0=max(0,round((x0-FOLGA-X0)/sx)),i1=min(SW,round((x1+FOLGA-X0)/sx)),j0=max(0,round((z0-FOLGA-Z0)/sz)),j1=min(SH,round((z1+FOLGA-Z0)/sz));
  for(const t of treEm(x0,z0,x1,z1,FOLGA+28)){const a=NOS[t.a],b=NOS[t.b],r=t.hw+22,kc=2.2/t.ca;for(let j=max(j0,floor((min(a.z,b.z)-r-Z0)/sz));j<min(j1,(max(a.z,b.z)+r-Z0)/sz);j++)for(let i=max(i0,floor((min(a.x,b.x)-r-X0)/sx));i<min(i1,(max(a.x,b.x)+r-X0)/sx);i++){const d=segd(X0+(i+.5)*sx,Z0+(j+.5)*sz,a.x,a.z,b.x,b.z)[0]-t.hw,k=j*SW+i,e=(d>0?d*kc:d)*SE;if(e<SDF[k])SDF[k]=e}if(++n%12===0)yield}
  /* asfalto que não é pista (áreas zebradas) */
  for(const[a0,b0,a1,b1,w]of L.d?.asfalto||[]){const ax=wx(a0),az=wz(b0),bx=wx(a1),bz=wz(b1),r=w+16;for(let j=max(j0,floor((min(az,bz)-r-Z0)/sz));j<min(j1,(max(az,bz)+r-Z0)/sz);j++)for(let i=max(i0,floor((min(ax,bx)-r-X0)/sx));i<min(i1,(max(ax,bx)+r-X0)/sx);i++){const d=segd(X0+(i+.5)*sx,Z0+(j+.5)*sz,ax,az,bx,bz)[0]-w,k=j*SW+i,e=(d>0?d*1.4:d)*SE;if(e<SDF[k])SDF[k]=e}}
  for(const[px,py,,r]of[...RODAS,...(bo?[ILHA,PATIO]:[])]){const x=wx(px),z=wz(py);if(x<x0-90||x>x1+90||z<z0-90||z>z1+90)continue;for(let j=max(j0,floor((z-r-24-Z0)/sz));j<min(j1,(z+r+24-Z0)/sz);j++)for(let i=max(i0,floor((x-r-24-X0)/sx));i<min(i1,(x+r+24-X0)/sx);i++){const d=(hypot(X0+(i+.5)*sx-x,Z0+(j+.5)*sz-z)-r)*SE,k=j*SW+i;if(d<SDF[k])SDF[k]=d}}
  yield;
  const a0=round((x0-X0)/sx),a1=round((x1-X0)/sx),b0=round((z0-Z0)/sz),b1=round((z1-Z0)/sz),w=a1-a0,h=b1-b0,D=new Uint8Array(w*h*4);
  for(let j=b0;j<b1;j++){for(let i=a0;i<a1;i++){const k=j*SW+i,x=X0+(i+.5)*sx,z=Z0+(j+.5)*sz,u=clamp((i+.5)/SW*SOLO_W-.5,0,SOLO_W-1.001),v=clamp((j+.5)/SH*SOLO_H-.5,0,SOLO_H-1.001),a=u|0,b=v|0,f=u-a,g=v-b,o=b*SOLO_W+a,q=[0,0,0,0],e=SDF[k]/SE;q[SOLO[o]]+=(1-f)*(1-g);q[SOLO[o+1]]+=f*(1-g);q[SOLO[o+SOLO_W]]+=(1-f)*g;q[SOLO[o+SOLO_W+1]]+=f*g;
    const m=bo&&noCampo(x,z,1)?2:q[1]>.5?1:0;if(m===2){q[2]=.4+q[2]*.6;q[1]=q[3]=0}else if(bo){if(PAVF(x,z)){q[0]=q[1]=q[2]=0;q[3]=1}else{const u=e>2.5&&terraMorro(x,z);if(u)for(const c of[0,1,2,3])q[c]=u[c];const t=terraEsc(x,z);if(t){q[2]=max(q[2],t);for(const c of[0,1,3])q[c]*=1-t}}}
    MSK[k]=m;if(e<0)q[1]=bo&&PEDRA.some(t=>segd(x,z,...t)[0]<4.6)?1:0;const r=((j-b0)*w+i-a0)*4;D[r]=clamp(round((6.4-e)*19.84)+1,1,255);D[r+1]=q[1]*255;D[r+2]=q[2]*255;D[r+3]=q[3]*255}if(j%6===0)yield}
  // caminho de terra batida no meio da mata
  if(bo)for(const[x,z]of TRP_)for(let j=floor((z-2.2-Z0)/sz);j<=(z+2.2-Z0)/sz;j++)for(let i=floor((x-2.2-X0)/sx);i<=(x+2.2-X0)/sx;i++){if(i<a0||i>=a1||j<b0||j>=b1)continue;const d=hypot(X0+(i+.5)*sx-x,Z0+(j+.5)*sz-z),k=j*SW+i;if(d>2.2||SDF[k]<1.6*SE)continue;MSK[k]=0;if(d<1.25){const r=((j-b0)*w+i-a0)*4;D[r+1]=0;D[r+2]=255;D[r+3]=0}}
  for(let j=0;j<h;j+=180){subTex(texSdf,D.subarray(j*w*4),a0,b0+j,w,min(180,h-j));yield}}}
let CHAOMAT=null;const matChao=()=>{if(!CHAOMAT){CHAOMAT=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});CHAOMAT.userData.tipo='chao'}return CHAOMAT};
function* chao(L){const mat=matChao();
 /* pedaços do triângulo que ficam fora de todos os pisos */
 const TRIP=(L.z==='bo'?PISOS:[]).filter(q=>!q.semCorte).flatMap(q=>{const c=q.p.map(p=>new THREE.Vector2(p[0],p[1])),t=THREE.ShapeUtils.triangulateShape(c,[]);return t.map(t=>{let a=t.map(i=>q.p[i]);if((a[1][0]-a[0][0])*(a[2][1]-a[0][1])-(a[1][1]-a[0][1])*(a[2][0]-a[0][0])<0)a=[a[0],a[2],a[1]];return{a,x0:min(a[0][0],a[1][0],a[2][0]),x1:max(a[0][0],a[1][0],a[2][0]),z0:min(a[0][1],a[1][1],a[2][1]),z1:max(a[0][1],a[1][1],a[2][1])}})});
 const fora=(T,L)=>{let r=[T];for(const t of L){const n=[];for(let pl of r){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of pl){x0=min(x0,v[0]);x1=max(x1,v[0]);z0=min(z0,v[2]);z1=max(z1,v[2])}if(x1<=t.x0||x0>=t.x1||z1<=t.z0||z0>=t.z1){n.push(pl);continue}
    for(let e=0;e<3&&pl.length>2;e++){const A=t.a[e],B_=t.a[(e+1)%3],ex=B_[0]-A[0],ez=B_[1]-A[1],D=v=>ex*(v[2]-A[1])-ez*(v[0]-A[0]),a=[],b=[];for(let i=0;i<pl.length;i++){const p=pl[i],q=pl[(i+1)%pl.length],x=D(p),y=D(q);(x>0?a:b).push(p);if(x>0!==y>0){const k=x/(x-y),m=p.map((v,j)=>v+(q[j]-v)*k);a.push(m);b.push(m)}}if(b.length>2)n.push(b);pl=a}}r=n;if(!r.length)break}return r};
 const MT=new Set,tem=(i,j)=>MT.has(j*4096+i);for(const t of TRIP){const a=floor((t.x0-X0)/PASSO),c=floor((t.x1-X0)/PASSO),d=floor((t.z0-Z0)/PASSO),e=floor((t.z1-Z0)/PASSO);for(let j=d;j<=e;j++)for(let i=a;i<=c;i++)MT.add(j*4096+i)}
 const W=GX+1,CQ=QL/PASSO,nrm=(i,j)=>{const q=(a,b)=>ALTURA[clamp(b,0,GZ)*W+clamp(a,0,GX)],x=q(i-1,j)-q(i+1,j),z=q(i,j-1)-q(i,j+1),l=hypot(x,2*PASSO,z);return[x/l,2*PASSO/l,z/l]};
 for(const[c0,r0,c1,r1]of L.rq)for(let r=r0;r<r1;r+=3)for(let c=c0;c<c1;c+=3){const i0=c*CQ,i1=min(c+3,c1)*CQ,j0=r*CQ,j1=min(r+3,r1)*CQ,p=[],n=[],ix=[],w=i1-i0+1;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){p.push(X0+i*PASSO,ALTURA[j*W+i],Z0+j*PASSO);n.push(...nrm(i,j))}
  const qi=new Map();let ua=-1;const fecha=()=>{if(ua>=0)qi.get(ua)[1]=ix.length};for(let j=0;j<j1-j0;j++)for(let i=0;i<w-1;i++){fecha();ua=j*w+i;qi.set(ua,[ix.length,0]);const a=j*w+i,x=X0+(i0+i)*PASSO,z=Z0+(j0+j)*PASSO,L=tem(i0+i,j0+j)?TRIP.filter(t=>x<t.x1&&x+PASSO>t.x0&&z<t.z1&&z+PASSO>t.z0):VAZIO_;if(!L.length){ix.push(a,a+w,a+1,a+1,a+w,a+w+1);continue}const V=k=>[p[k*3],p[k*3+1],p[k*3+2],n[k*3],n[k*3+1],n[k*3+2]];for(const T of[[a,a+w,a+1],[a+1,a+w,a+w+1]])for(const pl of fora(T.map(V),L)){const b=p.length/3;for(const v of pl){p.push(v[0],v[1],v[2]);n.push(v[3],v[4],v[5])}for(let k=1;k<pl.length-1;k++)ix.push(b,b+k,b+k+1)}}fecha();
  /* de longe a malha fica mais larga (8 m e depois 16 m), mas a beirada do pedaço continua inteira para não abrir fresta com o vizinho */
  const H=j1-j0,LODS=[[0,ix.length]];for(const P of[2,4]){const n0=ix.length;for(let j=0;j<H;j+=P)for(let i=0;i<w-1;i+=P){const a=j*w+i,i2=min(P,w-1-i),j2=min(P,H-j);let co=i2<P||j2<P;for(let q=0;q<j2&&!co;q++)for(let r=0;r<i2&&!co;r++)co=tem(i0+i+r,j0+j+q);
   if(co){for(let q=0;q<j2;q++)for(let r=0;r<i2;r++){const s=qi.get((j+q)*w+i+r);for(let k=s[0];k<s[1];k++)ix.push(ix[k])}continue}
   const c=a+(w+1)*P/2,V=[];for(let k=0;k<P;k++)if(!k||j===0)V.push(a+k);for(let k=0;k<P;k++)if(!k||i+P>=w-1)V.push(a+P+k*w);for(let k=0;k<P;k++)if(!k||j+P>=H)V.push(a+P*w+P-k);for(let k=0;k<P;k++)if(!k||i===0)V.push(a+(P-k)*w);if(V.length===4)ix.push(a,a+P*w,a+P,a+P,a+P*w,a+P*w+P);else for(let k=0;k<V.length;k++)ix.push(c,V[(k+1)%V.length],V[k])}LODS.push([n0,ix.length-n0])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);g.userData.lod=LODS;const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.visible=L.vis!==0;m.userData.parado=1;m.userData.k=0;m.userData.cx=[X0+i0*PASSO,Z0+j0*PASSO,X0+i1*PASSO,Z0+j1*PASSO];CHAOS.push(m);L.malhas.push(m);cena.add(m);m.userData.q=[c,r,min(c+3,c1),min(r+3,r1)];m.userData.L=L;yield}
 // água dos córregos
 {const p=[],ix=[];for(const l of RIOS){const C=[l[0]];for(let i=1;i<l.length;i++){const a=l[i-1],q=l[i],n=max(1,round(hypot(q[0]-a[0],q[1]-a[1])/5));for(let k=1;k<=n;k++)C.push([lerp(a[0],q[0],k/n),lerp(a[1],q[1],k/n)])}let ant=-1;C.forEach(([x,z],i)=>{if(donoDe(x,z)!==L.i){ant=-1;return}const a=C[max(0,i-1)],b=C[min(C.length-1,i+1)],e=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/e*3,nz=(b[0]-a[0])/e*3,y=altB(x,z)+.75,o=p.length/3;p.push(x-nx,y,z-nz,x+nx,y,z+nz);if(ant>=0)ix.push(ant,ant+1,o,ant+1,o+1,o);ant=o})}
  if(ix.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x2c3226,roughness:.08,metalness:.1,side:2}));m.visible=L.vis!==0;L.malhas.push(m);cena.add(m)}}
}
/* serras em volta e o relevo dos bairros que ainda não chegaram: malha larga, que afunda onde o chão de verdade já existe */
let MORROS=null;
function morros(){const eixo=(a,n)=>{const l=[];let v=a;for(const d of[512,384,256,192,128,96]){l.push(v-=d)}l.sort((p,q)=>p-q);for(let i=0;i<=n;i++)l.push(a+i*QL);v=a+n*QL;for(const d of[96,128,192,256,384,512])l.push(v+=d);return l},AX=eixo(X0,NQX),AZ=eixo(Z0,NQZ),p=[],ix=[],w=AX.length;
 for(const z of AZ)for(const x of AX){const o=hypot(max(0,X0-x,x-X1),max(0,Z0-z,z-Z1));let y;if(o>0)y=bruto(clamp(x,X0,X1),clamp(z,Z0,Z1))+(fbm(x*.0032+9,z*.0032+9,0,4)-.42)*230*sst(0,900,o)-3;else{let n=0;for(const[a,b]of[[-9,-9],[9,-9],[-9,9],[9,9]])n+=pronto(x+a,z+b)?1:0;y=bruto(x,z)-(n===4?18:n?4.5:2)}p.push(x,y,z)}
 for(let j=0;j<AZ.length-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(MORROS){cena.remove(MORROS)}MORROS=new THREE.Mesh(g,matChao());MORROS.userData.parado=1;cena.add(MORROS)}

/* Meio-fio e calçada de verdade: segue a borda do asfalto (contorno do campo de distância) */
function* guias(L){GUIAS=true;for(const r of L.rets)yield* guiasEm(r)}
/* para que lado a calçada fica. Fora da função de baixo de propósito: o que fica guardado na quadra não pode segurar as listas grandes da montagem */
const grSdf=(x,z)=>{const h=.4,a=sdf(x+h,z)-sdf(x-h,z),b=sdf(x,z+h)-sdf(x,z-h),l=hypot(a,b)||1;return[a/l,b/l]},guiaDe=(P_,i0,i1)=>()=>desenhaGuia(P_,i0,i1,grSdf);
function* guiasEm([X0_,Z0_,X1_,Z1_]){const nx=round((X1_-X0_)/1.1),nz=round((Z1_-Z0_)/1.1),PX=(X1_-X0_)/nx,PZ=(Z1_-Z0_)/nz,seg=new Map(),V=new Float32Array((nx+1)*(nz+1));for(let j=0;j<=nz;j++){for(let i=0;i<=nx;i++)V[j*(nx+1)+i]=sdf(X0_+i*PX,Z0_+j*PZ);if(j%12===0)yield}
 const at=(i,j)=>V[j*(nx+1)+i],pt=(k)=>{const v=k&1,q=k>>1,i=q%(nx+1),j=floor(q/(nx+1)),a=at(i,j),b=v?at(i,j+1):at(i+1,j),t=clamp(a/(a-b),0,1);return[X0_+(i+(v?0:t))*PX,Z0_+(j+(v?t:0))*PZ]};
 for(let j=0;j<nz;j++){if(j%24===0)yield;for(let i=0;i<nx;i++){const a=at(i,j)>0,b=at(i+1,j)>0,c=at(i+1,j+1)>0,d=at(i,j+1)>0,n=a+b+c+d;if(!n||n===4)continue;const h=(i,j)=>(j*(nx+1)+i)*2,v=(i,j)=>(j*(nx+1)+i)*2+1,T=h(i,j),R_=v(i+1,j),Bx=h(i,j+1),L=v(i,j),ad=(p,q)=>seg.set(p,q);// anda com a calçada à esquerda
  const k=(a?1:0)|(b?2:0)|(c?4:0)|(d?8:0);({1:()=>ad(T,L),2:()=>ad(R_,T),3:()=>ad(R_,L),4:()=>ad(Bx,R_),6:()=>ad(Bx,T),7:()=>ad(Bx,L),8:()=>ad(L,Bx),9:()=>ad(T,Bx),11:()=>ad(R_,Bx),12:()=>ad(L,R_),13:()=>ad(T,R_),14:()=>ad(L,T),5:()=>{ad(T,L);ad(Bx,R_)},10:()=>{ad(R_,T);ad(L,Bx)}})[k]?.()}}
 yield;
 const ini=new Set(seg.keys());for(const q of seg.values())ini.delete(q);const lin_=[];const usa=k0=>{const l=[];let k=k0;while(seg.has(k)){const q=seg.get(k);l.push(pt(k));seg.delete(k);k=q;if(k===k0)break}l.push(pt(k));if(l.length>3)lin_.push([l,k===k0])};yield;let nu=0;for(const k of ini){usa(k);if(++nu%12===0)yield}for(const k of[...seg.keys()])if(seg.has(k)){usa(k);if(++nu%12===0)yield}
 const gr=grSdf;
 // cada trecho fica guardado como linha e só vira malha quando a quadra dele é montada
 for(const[l0,fecha]of lin_){yield;let l=l0;for(let r=0;r<3;r++)l=l.map((p,i)=>{if(!fecha&&(i===0||i===l.length-1))return p;const a=l[i-1]||(fecha?l[l.length-2]:p),b=l[i+1]||(fecha?l[1]:p);return[p[0]*.5+(a[0]+b[0])*.25,p[1]*.5+(a[1]+b[1])*.25]});
  const P_=new Float32Array(l.length*3);let s=0;l.forEach(([x,z],i)=>{const[a,b]=gr(x,z),e=sdf(x,z);P_[i*3]=x-a*e;P_[i*3+1]=z-b*e;if(i)s+=hypot(P_[i*3]-P_[i*3-3],P_[i*3+1]-P_[i*3-2]);P_[i*3+2]=s});
  let a=0;for(let i=1;i<=l.length;i++){const f=i===l.length||quadraK(P_[i*3],P_[i*3+1])!==quadraK(P_[a*3],P_[a*3+1]);if(f){const i0=a,i1=min(i,l.length-1);if(i1>i0)registra(P_[a*3],P_[a*3+1],guiaDe(P_,i0,i1));a=i}}}}
const MARGK=new Set;// quadradinhos de 5 m onde a rua não tem calçada, só terra e mato
const PERFIL=[[0,-.05,0],[.012,GUIA,0],[.15,GUIA+.004,0],[.15,GUIA,1],[1.05,GUIA,2],[1.95,GUIA,3],[2.55,-.03,3.6]];
/* canteiro estreito entre duas pistas: até onde vai a calçada de cada lado, para as duas não se atropelarem no meio (9 = não é canteiro) */
function meioCanteiro(P_,i0,i1,gr){const D=[];let tem=0;for(let i=i0;i<=i1;i++){const x=P_[i*3],z=P_[i*3+1],[a,b]=gr(x,z);let dm=9;if(sdf(x+a*2.4,z+b*2.4)<2.1){let m=-9;for(let d=.3;d<2.6;d+=.1){const e=sdf(x+a*d,z+b*d);if(e<=m+.012){dm=d-.1;break}m=e}}if(dm<9)tem=1;D.push(dm)}if(!tem)return null;return D.map((v,i)=>{let s=0,n=0;for(let k=-6;k<=6;k++){const q=D[i+k];if(q<9){s+=q;n++}}return v<9||n>7?max(.2,s/n-.24):9})}
function desenhaGuia(P_,i0,i1,gr){let ant=null;const G=ALVO.par,DM=meioCanteiro(P_,i0,i1,gr);for(let i=i0;i<=i1;i++){const x=P_[i*3],z=P_[i*3+1],s=P_[i*3+2];if(!donoDe(x,z)){ant=null;continue}const[a,b]=gr(x,z);if(PATIOS.length&&noPatio(x+a*.6,z+b*.6)){ant=null;continue}const y=altB(x,z),dm=DM?DM[i-i0]:9,c=PERFIL.map(([d,h,u],k)=>{if(d>dm){h=k===6?-.06:GUIA;d=dm+(k===6?.03:0)}const X=x+a*d,Z=z+b*d;return[X,(d<.2?y:altB(X,Z))+h,Z,u]});
  if(ant&&(sdf(x+a*1.4,z+b*1.4)>.9||dm<2.6)){const m=hypot(x-wx(985),z-wz(250))<125,mg=MARGK.has(floor((x+a*2.4)/5)*8192+floor((z+b*2.4)/5)),h=hsh(floor(s/8.5),floor(x/90)+7),cm=calcMen(x,z),lote=cm||(mg?3:m&&h<.42?2:h>.86?1:0),s0=ant.s%48,s1=s0+s-ant.s;for(let k=0;k<6;k++)if(k!==2){const p=ant.c[k],q=c[k],r=c[k+1],t=ant.c[k+1];G.livre([p,q,r,t],[p[3],s0],[q[3],s1],[r[3],s1],[t[3],s0],13,lote,[-a,.2,-b])}}ant={c,s}}}
