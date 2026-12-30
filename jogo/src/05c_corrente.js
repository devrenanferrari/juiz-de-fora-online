/* ================= CIDADE EM QUADRAS =================
   Na abertura cada construção só cria seus obstáculos e se inscreve na quadra dela. A malha detalhada é feita
   quando o jogador chega perto, um pedacinho por quadro, e apagada quando ele se afasta. O resto do bairro
   aparece numa versão simples, toda em um desenho só. */
const CH=64,QUADRAS=new Map();
const quadraK=(x,z)=>floor((x-X0)/CH)+floor((z-Z0)/CH)*64;/* a quadra já desenhada que ganha coisa nova (bairro vizinho que chegou) é refeita */
const quadraDe=(x,z)=>{const i=floor((x-X0)/CH),j=floor((z-Z0)/CH),k=i+j*64;let q=QUADRAS.get(k);q||QUADRAS.set(k,q={k,i,j,x0:X0+i*CH,z0:Z0+j*CH,l:[],m:null,d:0});return q};
const SUJAS=new Set;const registra=(x,z,f)=>{if(!noMapa(x,z,40))return;const q=quadraDe(x,z);q.l.push(f);if(q.m||emObra?.q===q)SUJAS.add(q)};
function obra(x,z,f){if(!noMapa(x,z,4))return;ALVO=NULO;f();registra(x,z,f)}
let MAT={},OB,PN,texQd,qdDados,texFv,fvDados;
function preparaCidade(){OB=new Obra(26000);PN=jogo_(OB);qdDados=new Uint8Array(64*64*4);texQd=B.RawTexture.CreateRGBATexture(qdDados,64,64,S,false,false,B.Texture.NEAREST_SAMPLINGMODE);
 {const w=128,h=896;fvDados=new Uint8Array(w*h);texFv=new B.RawTexture(fvDados,w,h,6,S,false,false,B.Texture.NEAREST_SAMPLINGMODE,0)}
 for(const t of['cidade','longe']){/* as faces das casas olham todas para fora. De longe, as de costas nem vão para a placa de vídeo: metade dos triângulos */const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:t==='longe'?0:2});m.userData.tipo=t;MAT[t]=matDe(m)}}
/* obra pronta vira malha na placa de vídeo; o vetor fica livre para a próxima */
function malhaCidade(ob,mat,nome,sombra){const m=new B.Mesh(nome,S),n=ob.nv,F=B.VertexBuffer,buf=new B.Buffer(eng,new Uint8Array(ob.b,0,n*32),false,32,false,false,true),V=(k,offset,size,type,normalized=false)=>new F(eng,buf,k,{offset,size,stride:32,type,normalized,useBytes:true}),g=new B.Geometry(nome,S,undefined,false);
 g.setVerticesBuffer(V('normal',12,3,F.BYTE,true));g.setVerticesBuffer(V('uv',16,2,F.UNSIGNED_SHORT,true));g.setVerticesBuffer(V('color',20,4,F.UNSIGNED_BYTE,true));if(mat.tipoCidade!==0){g.setVerticesBuffer(V('em',24,2,F.SHORT));g.setVerticesBuffer(V('eb',28,4,F.UNSIGNED_BYTE))}g.setVerticesBuffer(V('position',0,3,F.FLOAT),n);
 g.setIndices(n<65536?new Uint16Array(ob.ix.subarray(0,ob.ni)):ob.ix.slice(0,ob.ni),n);m.sideOrientation=1-m.sideOrientation;g.applyToMesh(m);buf._data=null;m._fd=1;g._positions=null;g._indices=NADA_I;
 m.material=mat;m.isPickable=false;m.hasVertexAlpha=false;m.useVertexColors=mat.tipoCidade!==0;m.receiveShadows=!!sombra;m.setBoundingInfo(new B.BoundingInfo(new B.Vector3(ob.x0,ob.y0,ob.z0),new B.Vector3(ob.x1,ob.y1,ob.z1)));m.doNotSyncBoundingInfo=true;m.freezeWorldMatrix();return m}
/* cada quadra tem um número de 0 a 1: quanto da versão detalhada já apareceu. As duas versões se trocam por um pontilhado, sem estalo */
let FADEQ=0;const FQ=new Set();
const distQ=(q,x,z)=>hypot(max(q.x0-x,0,x-q.x0-CH),max(q.z0-z,0,z-q.z0-CH)),SEM={vazia:1,dispose(){}};
let qdMexe=0;const marcaQd=(q,v)=>{const o=(q.i+q.j*64)*4;if(o>=0&&o<qdDados.length&&qdDados[o]!==v){qdDados[o]=v;qdMexe=1}};
/* o bairro que acabou de chegar entra em quadras que já estavam prontas */
function refazSujas(){for(const q of SUJAS){if(emObra?.q===q)emObra=null;joga_(q);q.f=null;q.vai=null;FQ.delete(q);marcaQd(q,0)}SUJAS.clear();corrX=1e9}
let emObra=null,corrX=1e9,corrZ=0,corrR=0,filaQ=[];const TEMPOQ={n:0,ms:0,max:0,v:0};
function joga_(q){if(q.m&&!q.m.vazia){const g=q.m.geometry;q.m.dispose(true,false);g?.dispose()}q.m=null}
function desmonta(q){q.vai=0;if(q.f==null)q.f=1;FQ.add(q)}
/* anda com as trocas; dt=0 (abertura) resolve na hora */
function trocaQ(dt){FADEQ=0;if(!FQ.size)return;for(const q of FQ){const a=q.vai;q.f=dt>0?clamp((q.f||0)+(a?1:-1)*dt/.45,0,1):a;if(q.m&&!q.m.vazia)q.m._fd=q.f;marcaQd(q,round(q.f*255));if(q.f===a){FQ.delete(q);if(!a)joga_(q)}else FADEQ++}if(qdMexe){qdMexe=0;texQd.update(qdDados)}}
function corrente(x,z,ms,R_=NV().perto*DG().pe){corrente.perto=emObra?emObra.q.d:filaQ.length?filaQ[filaQ.length-1].d:1e9;
 if(hypot(x-corrX,z-corrZ)>4||corrR!==R_){corrX=x;corrZ=z;corrR=R_;filaQ=[];for(const q of QUADRAS.values()){if(!QPRONTA[q.k])continue;const d=q.d=distQ(q,x,z);if(q.m){if(d>R_+28){if(q.vai!==0)desmonta(q)}else if(q.vai===0){q.vai=1;FQ.add(q)}}else if(d<R_&&q!==emObra?.q)filaQ.push(q)}filaQ.sort((a,b)=>b.d-a.d);if(emObra&&emObra.q.d>R_+28)emObra=null}
 if(!emObra&&!filaQ.length)return true;const t0=performance.now();ALVO=PN;COLIDE=false;
 do{if(!emObra){const q=filaQ.pop();if(!q)break;if(q.m)continue;OB.zera();emObra={q,i:0}}const{q}=emObra;if(emObra.i<q.l.length)tenta('quadra',q.l[emObra.i++]);else{q.m=OB.nv?malhaCidade(OB,MAT.cidade,'q'+q.k,true):SEM;TEMPOQ.v=max(TEMPOQ.v,OB.nv);q.vai=1;q.f=0;if(!q.m.vazia)q.m._fd=0;FQ.add(q);emObra=null}}while(performance.now()-t0<ms);
 const t=performance.now()-t0;TEMPOQ.n++;TEMPOQ.ms+=t;TEMPOQ.max=max(TEMPOQ.max,t);ALVO=NULO;COLIDE=true;return!emObra&&!filaQ.length}
/* ---------- a cidade vista de longe: um desenho por bloco de 4 x 4 quadras, para não pintar o que está atrás de você ---------- */
const LONGE=[],LG=[];// funções que desenham a versão simples: [x, z, f(G)]
/* dois = coisa fina que se vê dos dois lados: muro, poste, cobertura solta */
const delonge=(x,z,f,dois=0)=>noMapa(x,z,4)&&LONGE.push([x,z,f,dois]);
function* montaLonge(L){const G=new Map(),ob=new Obra(24000),P=jogo_(ob);for(const[x,z,f,dois]of LONGE){const q=quadraDe(x,z),k=floor(q.i/12)+floor(q.j/12)*64;(G.get(k)||G.set(k,[]).get(k)).push([q,f,dois])}LONGE.length=0;let n=0;
 for(const l of G.values()){ob.zera();for(const[q,f,dois]of l){for(const k in P){P[k].lx=max(0,q.i);P[k].lz=max(0,q.j)}P.par.br=0;const v0=ob.nv,i0=ob.ni;tenta('longe',()=>f(P));if(dois)ob.dobra(v0,i0);if(++n%60===0)yield}if(!ob.nv)continue;yield;const m=malhaCidade(ob,MAT.longe,'longe',false);m.isVisible=L.vis!==0;m._cx=[ob.x0,ob.z0,ob.x1,ob.z1];L.malhas.push(m);LG.push(m);SOME.push({m,L,R:LEVE?[1300,1600,2000][CFG.qual]:9e3,cx:m._cx});yield}}
/* caixa simples com janelas pintadas pelo material; br: 0 sem janela, 80 janelas, 200 janelas e portão no térreo */
function caixaL(G,L,x0,x1,z0,z1,y0,y1,cF,cL=cF,bF=0,bL=bF,br=80,topo=null,brL=br?80:0){const q=[[x0,z1,x1,z1],[x1,z1,x1,z0],[x1,z0,x0,z0],[x0,z0,x0,z1]],U=[0,0,0,0];q.forEach(([a,b,c,d],s)=>{const l=hypot(c-a,d-b),k=s?cL:cF;G.par.br=s?brL:br;G.par.quad(L(a,y0,b),L(c,y0,d),L(c,y1,d),L(a,y1,b),U,k,k,1,1,[0,0,l,y1-y0,s?bL:bF,0,.3])});G.par.br=0;const t=topo||[.55,.54,.52];G.par.quad(L(x0,y1,z1),L(x1,y1,z1),L(x1,y1,z0),L(x0,y1,z0),U,t,t,1,1,[0,2,x1-x0,2+z1-z0,2,0])}
/* fios: um desenho de linhas só para cada bairro */
/* malhas que somem de vez na distância em que já não dá para ver o que são (carros parados, fios). cx: caixa no chão; R: até onde aparece;
   faz: quem tem isso só vira malha quando você chega perto, um por quadro, e sai da memória quando fica longe */
const SOME=[],trocaSome=(x,z)=>{if(trocaSome.n===SOME.length&&hypot(x-trocaSome.x,z-trocaSome.z)<7)return;trocaSome.x=x;trocaSome.z=z;trocaSome.n=SOME.length;let falta=0,b=null,bd=1e9;for(const q of SOME){const c=q.cx,d=hypot(max(0,c[0]-x,x-c[2]),max(0,c[1]-z,z-c[3])),v=q.L.vis!==0&&d<q.R;if(!q.m){if(v||q.L.vis!==0&&d<q.R+25){falta++;if(d<bd){bd=d;b=q}}continue}if(q.faz&&d>q.R+90){const g=q.m.geometry;q.m.dispose(true,false);g?.dispose();q.m=null;q.tira?.();continue}if(q.m.isVisible!==v)q.m.isVisible=v}
 if(b){tenta('de perto',()=>{b.m=b.faz()});if(!b.m)b.R=-1e9;else b.m.isVisible=bd<b.R;if(falta>1)trocaSome.n=-1}};
/* separa uma lista em quadrados de 128 m */
const PED_=128,emPedacos=(n,xz)=>{const G=new Map();for(let i=0;i<n;i++){const p=xz(i),k=floor((p[0]-X0)/PED_)*256+floor((p[1]-Z0)/PED_);(G.get(k)||G.set(k,[]).get(k)).push(i)}return G};
/* fios em pares de pontos: uma malha por pedaço */
function* malhaFios(l,L){for(const g of emPedacos(floor(l.length/6),i=>[l[i*6],l[i*6+2]]).values()){const p=new Float32Array(g.length*6);const c=[1e9,1e9,-1e9,-1e9];g.forEach((i,k)=>{for(let j=0;j<6;j++)p[k*6+j]=l[i*6+j];for(const j of[0,3]){const x=l[i*6+j],z=l[i*6+j+2];c[0]=min(c[0],x);c[1]=min(c[1],z);c[2]=max(c[2],x);c[3]=max(c[3],z)}});SOME.push(fiosDe(p,L,c));yield}}
/* fora da função de cima, para não segurar a lista do bairro inteiro */
const fiosDe=(p,L,cx)=>({m:null,L,R:RFIO,cx,faz:()=>fiosEm(p,L)});
/* a linha tem sempre um ponto de largura; o fio de verdade, um centímetro e meio. Longe ele cobre só um pedaço do ponto, então fica mais claro com a distância, como em foto */
let MFIO=null;const RFIO=LEVE?[80,100,120][CFG.qual]:200;
function matFio(){const b=fazMat({nome:'fio',at:['position'],vs:CABV+`attribute vec3 position;varying vec4 v;void main(){float d=distance(position,uCam.xyz);v=vec4(position,min(.86,8.5/d)*(1.-smoothstep(${(RFIO*.6).toFixed(1)},${RFIO.toFixed(1)},d)));gl_Position=uVP*vec4(position,1.);}`,
 fs:CABF+AR+'varying vec4 v;void main(){gl_FragColor=vec4(fim(vec3(.004)+uSolC.rgb*.008,v.xyz),v.w);}'},{mistura:1,dois:1});b.disableDepthWrite=true;return b}
function fiosEm(l,L){const p=new Float32Array(l),m=B.MeshBuilder.CreateLineSystem('fios',{lines:[[B.Vector3.Zero(),B.Vector3.One()]]},S),I=new Uint32Array(p.length/3);for(let i=0;i<I.length;i++)I[i]=i;const d=new B.VertexData();d.positions=p;d.indices=I;d.applyToMesh(m,false);m.releaseSubMeshes();new B.SubMesh(0,0,I.length,0,I.length,m,m,false);{let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i++){const k=i%3;if(p[i]<a[k])a[k]=p[i];if(p[i]>b[k])b[k]=p[i]}m.setBoundingInfo(new B.BoundingInfo(new B.Vector3(...a),new B.Vector3(...b)));m.doNotSyncBoundingInfo=true}m.isVisible=L.vis!==0;m.material=MFIO||(MFIO=matFio());m.freezeWorldMatrix();m.isPickable=false;const b=m.getVertexBuffer('position')?._buffer;if(b)b._data=null;return m}
/* ---------- letreiros: placas de comércio, nomes de rua e letras no asfalto num mapa só ---------- */
const LETREIROS=[];
function* montaLetreiros(L){if(!LETREIROS.length)return;const bo=L.z==='bo',usa=new Set(LETREIROS.map(l=>l[4])),LJ=COMERCIO.map((q,i)=>i).filter(i=>usa.has('loja'+i)),nomes=[...new Set([...L.tre.map(t=>RUAS[t.rua][0]),...(bo?TRECHOS.map(t=>t[2]):[])])],E=LEVE?1:1.5,W=1024,H=bo?3072:ceil((ceil(LJ.length/2)*56+ceil(nomes.length/4)*32+8)/64)*64,[c,g]=cv(W*E,H*E),R_={};g.scale(E,E);g.textAlign='center';g.textBaseline='middle';const F='"Barlow Condensed","Arial Narrow",Arial';
 let nl=0;for(const[k,i]of LJ.entries()){if(++nl%8===0)yield;const q=COMERCIO[i],x=k%2*512,y=floor(k/2)*56,[f,t,,,l]=i?RAMO[q[3]]:['#131416','#f7f3ec',0,0,'supermercados'];R_['loja'+i]=[x,y,512,56];g.fillStyle=f;g.fillRect(x,y,512,56);const gr=g.createLinearGradient(0,y,0,y+56);gr.addColorStop(0,'#fff2');gr.addColorStop(.5,'#0000');gr.addColorStop(1,'#0003');g.fillStyle=gr;g.fillRect(x,y,512,56);g.fillStyle=t;g.font='700 35px '+F;g.fillText(q[0],x+256,y+22,490);g.font='500 15px '+F;g.fillStyle=i?t:'#f0762a';g.fillText(i?l+'  ·  '+q[1].replace('Rua ','R. ')+(q[2]?', '+q[2]:''):l,x+256,y+46,490)}yield;
 const y0=ceil(LJ.length/2)*56;for(const[i,n]of nomes.entries()){if(++nl%30===0)yield;const x=i%4*256,y=y0+floor(i/4)*32;R_['rua'+n]=[x,y,256,32];g.fillStyle='#fff';g.fillRect(x,y,256,32);g.fillStyle='#123f8c';g.fillRect(x+2,y+2,252,28);g.fillStyle='#fff';g.font='600 19px '+F;g.fillText(n,x+128,y+17,244)}yield;
 const y1=y0+ceil(nomes.length/4)*32+4;if(bo){['PARE','DEVAGAR','ESCOLA'].forEach((t,i)=>{const x=i*256;R_['chao'+i]=[x,y1,256,128];g.save();g.beginPath();g.rect(x,y1,256,128);g.clip();g.fillStyle='#e8e6de';g.translate(x+128,y1+64);g.font='700 100px '+F;g.scale(min(1.4,235/g.measureText(t).width),1.25);g.fillText(t,0,4);g.restore();g.globalCompositeOperation='destination-out';for(let k=0;k<260;k++){g.globalAlpha=R()*.5;g.fillRect(x+R()*256,y1+R()*128,R()*5,R()*2)}g.globalAlpha=1;g.globalCompositeOperation='source-over'});
 {const x=768,y=y1;R_.onibus=[x,y,104,128];g.fillStyle='#f4f4f0';g.fillRect(x,y,104,128);g.fillStyle='#1c4fa3';g.fillRect(x+4,y+4,96,120);g.fillStyle='#fff';g.fillRect(x+16,y+18,72,42);g.fillStyle='#1c4fa3';for(let i=0;i<3;i++)g.fillRect(x+21+i*22,y+24,18,16);g.fillStyle='#fff';for(const u of[32,72]){g.beginPath();g.arc(x+u,y+62,8,0,7);g.fill()}g.font='700 25px '+F;g.fillText('Ônibus',x+52,y+92,86);g.fillRect(x+26,y+108,52,4)}
 const y2=y1+132;const ja=new Map();let i=-1;PLACAS_R.forEach(([n,t,f,l])=>{const ch=t+f+l;if(ja.has(ch)){R_[n]=ja.get(ch);return}i++;const x=i%3*341,y=y2+floor(i/3)*56;if(y+56>H){DIARIO.erro('placa sem lugar '+t);return}ja.set(ch,R_[n]=[x,y,340,56]);g.save();g.beginPath();g.rect(x,y,340,56);g.clip();if(f){g.fillStyle=f;g.fillRect(x,y,340,56)}g.fillStyle=l;g.font='700 34px '+F;g.fillText(t,x+170,y+30,322);g.restore()})}
 yield;const ob=new Obra(4000),P=new Pena(ob,0);for(const[a,b,d,e,n,sub]of LETREIROS){const r=R_[n];if(!r)continue;let u0=(r[0]+.8)/W,u1=(r[0]+r[2]-.8)/W,v1=1-(r[1]+.8)/H,v0=1-(r[1]+r[3]-.8)/H;if(sub){const[a0,b0,a1,b1]=sub,U=u1-u0,V_=v1-v0;[u0,v0,u1,v1]=[u0+U*a0,v0+V_*b0,u0+U*a1,v0+V_*b1]}P.quad(a,b,d,e,[u0,v0,u1,v1],BR,BR,1,1,E0)}
 yield;const tx_=tex(c,false);aperta(tx_);const mt=matDe(new THREE.MeshStandardMaterial({map:tx_,alphaTest:.35,roughness:.6,side:0,polygonOffset:true,polygonOffsetFactor:-3}));mt.tipoCidade=0;const m=malhaCidade(ob,mt,'letreiros',true);m.isVisible=L.vis!==0;L.malhas.push(m);SOME.push({m,L,R:LEVE?[260,320,400][CFG.qual]:600,cx:[ob.x0,ob.z0,ob.x1,ob.z1]});LETREIROS.length=0;return m}

/* ---------- escuro nos cantos: o chão perto de paredes e muros recebe menos luz do céu. Um mapa de 1 ponto por metro, feito na abertura ---------- */
let texOcl;const OCW=NQX*QL,OCH=NQZ*QL;function preparaOcl(){texOcl=new B.RawTexture(null,OCW,OCH,6,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE,0);texOcl.wrapU=texOcl.wrapV=0}
/* todos os obstáculos que encostam num retângulo, uma vez cada */
const solidosEm=(x0,z0,x1,z1)=>{const l=new Set;for(let i=floor(x0/CEL_C);i<=floor(x1/CEL_C);i++)for(let j=floor(z0/CEL_C);j<=floor(z1/CEL_C);j++)for(const o of GRA.get(i*4096+j)||[])l.add(o);return l};
function* oclusao(L){const Bd=4;for(const[c0,r0,c1,r1]of L.rq){const i0=c0*QL-Bd,j0=r0*QL-Bd,W=(c1-c0)*QL+2*Bd,H=(r1-r0)*QL+2*Bd,A=new Float32Array(W*H);let n=0;
  for(const o of solidosEm(X0+i0,Z0+j0,X0+i0+W,Z0+j0+H)){if(++n%300===0)yield;if(o.tag==='arvore'||max(o.hw,o.hd)<.5||o.y1-max(o.y0,-900)<.9)continue;const g=alt(o.x,o.z);if(o.y0>g+1||o.y1<g+.7)continue;const k=min(1,(o.y1-g)/2.2),e=.35,r=hypot(o.hw,o.hd)+1;
   for(let j=max(0,floor(o.z-r-Z0-j0));j<=min(H-1,o.z+r-Z0-j0);j++)for(let i=max(0,floor(o.x-r-X0-i0));i<=min(W-1,o.x+r-X0-i0);i++){const dx=X0+i0+i+.5-o.x,dz=Z0+j0+j+.5-o.z,u=abs(dx*o.c-dz*o.s)-o.hw,v=abs(dx*o.s+dz*o.c)-o.hd,c=clamp(e-max(u,v)+.15,0,1)*k,q=j*W+i;if(c>A[q])A[q]=c}}
  const b=new Float32Array(W*H),K=[.30,.24,.11];for(let p=0;p<2;p++){for(let j=0;j<H;j++){for(let i=0;i<W;i++){let s=A[j*W+i]*K[0];for(let d=1;d<3;d++)s+=K[d]*(A[j*W+max(0,i-d)]+A[j*W+min(W-1,i+d)]);b[j*W+i]=s}if(j%50===0)yield}for(let j=0;j<H;j++){for(let i=0;i<W;i++){let s=b[j*W+i]*K[0];for(let d=1;d<3;d++)s+=K[d]*(b[max(0,j-d)*W+i]+b[min(H-1,j+d)*W+i]);A[j*W+i]=s}if(j%50===0)yield}}
  const w=W-2*Bd,h=H-2*Bd;for(let y=0;y<h;y+=128){const n=min(128,h-y),D=new Uint8Array(w*n);for(let j=0;j<n;j++)for(let i=0;i<w;i++)D[j*w+i]=255*clamp(1-A[(j+y+Bd)*W+i+Bd]*.86,.30,1);subTex(texOcl,D,i0+Bd,j0+Bd+y,w,n,1);yield}}}
