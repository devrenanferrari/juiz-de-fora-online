/* ================= GEOMETRIA ================= */
const E0=[0,0,0,0,0,0];
const nb=v=>round(clamp(v,-1,1)*127);
/* malha pequena e avulsa (peças de carro, caixotes, placas), no formato do pacote "three" */
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 quad(a,b,c,d,uv,cb,ct=cb){const o=this.p.length/3,q=d[0]===a[0]&&d[1]===a[1]&&d[2]===a[2]?c:d,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=q[0]-a[0],vy=q[1]-a[1],vz=q[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz)||1;this.p.push(...a,...b,...c,...d);for(let k=0;k<4;k++)this.n.push(nx/l,ny/l,nz/l);this.u.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);this.c.push(...cb,...cb,...ct,...ct);this.i.push(o,o+1,o+2,o,o+2,o+3)}
 add(g,m,col){const o=this.p.length/3,A=g.attributes.position.array,E=g.attributes.normal.array,n=g.attributes.position.count,M=m.elements,N=NMAT.getNormalMatrix(m).elements,W=this.uv?g.attributes.uv.array:null;for(let k=0;k<n;k++){const x=A[k*3],y=A[k*3+1],z=A[k*3+2],a=E[k*3],b=E[k*3+1],c=E[k*3+2],nx=N[0]*a+N[3]*b+N[6]*c,ny=N[1]*a+N[4]*b+N[7]*c,nz=N[2]*a+N[5]*b+N[8]*c,l=hypot(nx,ny,nz)||1;this.p.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]);this.n.push(nx/l,ny/l,nz/l);this.u.push(W?W[k*2]:0,W?W[k*2+1]:0);this.c.push(col[0],col[1],col[2])}if(g.index)for(const q of g.index.array)this.i.push(o+q);else for(let q=0;q<n;q++)this.i.push(o+q)}
 build(){const g=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);g.setAttribute('position',A(this.p,3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(this.n,nb),3,true));g.setAttribute('uv',A(this.u,2));g.setAttribute('color',A(this.c,3));g.setIndex(new THREE.BufferAttribute(new(this.p.length/3>65535?Uint32Array:Uint16Array)(this.i),1));return g}}
const NMAT=new THREE.Matrix3();
/* OBRA: malha da cidade, 32 bytes por ponto num vetor só, reaproveitado de quadra em quadra.
   0 posição 3×f32 · 12 normal 4×i8 · 16 uv 2×u16 · 20 cor 4×u8 (raiz de c/4) · 24 metros 2×i16 (1/256 m) · 28 tipo, faixa, sujeira, brilho 4×u8 */
const cq=v=>{const q=Math.sqrt(v*.25)*255;return q>255?255:q<0?0:(q+.5)|0},uq=v=>v<=0?0:v>=1?65535:(v*65535+.5)|0;
/* de que canto sai o valor que vale para a face inteira: do primeiro, quando a placa deixa escolher, ou do último */
const PRI=!!eng.__pv;
class Obra{constructor(n=12000){this.nv=this.ni=0;this.abre(n);this.ix=new Uint32Array(n*2);this.zera()}
 abre(n){const b=new ArrayBuffer(n*32);if(this.b)new Uint8Array(b).set(new Uint8Array(this.b,0,this.nv*32));this.b=b;this.f=new Float32Array(b);this.i8=new Int8Array(b);this.u8=new Uint8Array(b);this.u16=new Uint16Array(b);this.i16=new Int16Array(b);this.cap=n}
 zera(){this.nv=this.ni=0;this.y0=1e9;this.y1=-1e9;this.x0=this.z0=1e9;this.x1=this.z1=-1e9}
 cabe(v,i){if(this.nv+v>this.cap)this.abre(ceil(this.cap*1.5)+v);if(this.ni+i>this.ix.length){const a=new Uint32Array(ceil(this.ix.length*1.5)+i);a.set(this.ix);this.ix=a}}
 v(x,y,z,nx,ny,nz,u,w,r,g,b,mx,my,t,fx,sj,br){const k=this.nv++,f=k*8,o=k*32,h=k*16;this.f[f]=x;this.f[f+1]=y;this.f[f+2]=z;this.i8[o+12]=nx;this.i8[o+13]=ny;this.i8[o+14]=nz;this.u16[h+8]=u;this.u16[h+9]=w;this.u8[o+20]=r;this.u8[o+21]=g;this.u8[o+22]=b;this.i16[h+12]=mx;this.i16[h+13]=my;this.u8[o+28]=t;this.u8[o+29]=fx;this.u8[o+30]=sj;this.u8[o+31]=br;if(y<this.y0)this.y0=y;if(y>this.y1)this.y1=y;if(x<this.x0)this.x0=x;if(x>this.x1)this.x1=x;if(z<this.z0)this.z0=z;if(z>this.z1)this.z1=z}
 /* o primeiro canto fecha os dois triângulos: é dele que saem os números iguais no quadrilátero todo (janela acesa) */
 tri4(o){const i=this.ix;let n=this.ni;if(PRI){i[n++]=o;i[n++]=o+1;i[n++]=o+2;i[n++]=o;i[n++]=o+2;i[n++]=o+3}else{i[n++]=o+1;i[n++]=o+2;i[n++]=o;i[n++]=o+2;i[n++]=o+3;i[n++]=o}this.ni=n}
 /* repete o que entrou depois de (v0, i0) virado para o outro lado: coisa fina, sem espessura, que se vê dos dois lados */
 dobra(v0,i0){const n=this.nv-v0,m=this.ni-i0;if(!n)return;this.cabe(n,m);const o=this.nv,q=this.ix,B8=this.i8;this.u8.copyWithin(o*32,v0*32,(v0+n)*32);for(let k=o;k<o+n;k++)for(let j=12;j<15;j++){const p=k*32+j;B8[p]=-max(-127,B8[p])}this.nv+=n;let w=this.ni;for(let j=i0;j<i0+m;j+=3){const a=q[j]+n,b=q[j+1]+n,c=q[j+2]+n;if(PRI){q[w++]=a;q[w++]=c;q[w++]=b}else{q[w++]=b;q[w++]=a;q[w++]=c}}this.ni=w}}
/* PENA: desenha na obra com um tipo de superfície */
class Pena{constructor(ob,tipo){this.ob=ob;this.t=tipo}
 /* malha livre: pontos [x,y,z, nx,ny,nz, r,g,b, u,v em metros] e lista de triângulos */
 malha(V,I,t){const ob=this.ob;ob.cabe(V.length,I.length);const o=ob.nv,lx=this.lx||0,lz=this.lz||0;for(const v of V)ob.v(v[0],v[1],v[2],nb(v[3]),nb(v[4]),nb(v[5]),lx,lz,cq(v[6]),cq(v[7]),cq(v[8]),v[9]*256|0,v[10]*256|0,t,0,0,0);const q=ob.ix;let k=ob.ni;for(const i of I)q[k++]=o+i;ob.ni=k}
 quad(a,b,c,d,uv,cb,ct=cb,ab,at,e=E0){const ob=this.ob;ob.cabe(4,6);const o=ob.nv,q=d[0]===a[0]&&d[1]===a[1]&&d[2]===a[2]?c:d,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=q[0]-a[0],vy=q[1]-a[1],vz=q[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz)||1;nx=nb(nx/l);ny=nb(ny/l);nz=nb(nz/l);
  const r=cq(cb[0]),g=cq(cb[1]),h=cq(cb[2]),r2=ct===cb?r:cq(ct[0]),g2=ct===cb?g:cq(ct[1]),h2=ct===cb?h:cq(ct[2]);let t=this.t,x0,y0,x1,y1,fx=0,sj=0,sb=0,br=0,u0=0,w0=0,u1=0,w1=0;
  if(t===0){t=e[4]||0;x0=e[0];y0=e[1];x1=e[2];y1=e[3];if(e[5]<0)br=255;else{fx=e[5]||0;sj=e[6]?min(255,e[6]*255|0):0;sb=e[7]?min(255,e[7]*255|0):0}if(this.br)br=this.br;else if(!br&&uv[0]<.8745)br=4+(abs(a[0]*31.7+a[1]*17.3+a[2]*23.9)*7|0)%118;u0=uq(uv[0]);w0=uq(uv[1]);u1=uq(uv[2]);w1=uq(uv[3])}else{x0=uv[0]*2.1;y0=uv[1]*2.1;x1=uv[2]*2.1;y1=uv[3]*2.1}
  if(this.lx!=null){u0=u1=this.lx;w0=w1=this.lz}
  const w=x0>60||x1>120?floor(min(x0,x1)/48)*48:0,X0_=(x0-w)*256|0,X1_=(x1-w)*256|0,Y0_=y0*256|0,Y1_=y1*256|0;
  ob.v(a[0],a[1],a[2],nx,ny,nz,u0,w0,r,g,h,X0_,Y0_,t,fx,sb,br);ob.v(b[0],b[1],b[2],nx,ny,nz,u1,w0,r,g,h,X1_,Y0_,t,fx,sb,br);ob.v(c[0],c[1],c[2],nx,ny,nz,u1,w1,r2,g2,h2,X1_,Y1_,t,fx,sj,br);ob.v(d[0],d[1],d[2],nx,ny,nz,u0,w1,r2,g2,h2,X0_,Y1_,t,fx,sj,br);ob.tri4(o)}
 /* quadrilátero com metros próprios em cada ponta, virado para o lado pedido */
 livre(p,ma,mb,mc,md,t,fx,lado,cor=BR){const ob=this.ob;ob.cabe(4,6);const[a,b,c,d]=p,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz)||1;const k=nx*lado[0]+ny*lado[1]+nz*lado[2]<0;if(k)l=-l;nx=nb(nx/l);ny=nb(ny/l);nz=nb(nz/l);const o=ob.nv,r=cq(cor[0]),g=cq(cor[1]),h=cq(cor[2]),P=k?[[a,ma],[d,md],[c,mc],[b,mb]]:[[a,ma],[b,mb],[c,mc],[d,md]];for(const[v,m]of P)ob.v(v[0],v[1],v[2],nx,ny,nz,0,0,r,g,h,m[0]*256|0,m[1]*256|0,t,fx,0,0);ob.tri4(o)}
 avesso(){const o=this.ob;o.dobra(o.nv-4,o.ni-6)}
 add(g,m,col){const ob=this.ob,A=g.attributes.position.array,E=g.attributes.normal.array,n=g.attributes.position.count,I=g.index?g.index.array:null;ob.cabe(n,I?I.length:n);const o=ob.nv,M=m.elements,N=NMAT.getNormalMatrix(m).elements,r=cq(col[0]),gg=cq(col[1]),h=cq(col[2]),t=this.t||12;
  for(let k=0;k<n;k++){const x=A[k*3],y=A[k*3+1],z=A[k*3+2],a=E[k*3],b=E[k*3+1],c=E[k*3+2],nx=N[0]*a+N[3]*b+N[6]*c,ny=N[1]*a+N[4]*b+N[7]*c,nz=N[2]*a+N[5]*b+N[8]*c,l=hypot(nx,ny,nz)||1;ob.v(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14],nb(nx/l),nb(ny/l),nb(nz/l),this.lx||0,this.lz||0,r,gg,h,0,0,t,0,0,0)}
  const q=ob.ix;let k=ob.ni;if(I)for(let j=0;j<I.length;j++)q[k++]=o+I[j];else for(let j=0;j<n;j++)q[k++]=o+j;ob.ni=k}}
const jogo_=ob=>({par:new Pena(ob,0),tel:new Pena(ob,10),met:new Pena(ob,11),sol:new Pena(ob,12)});
const NADA={quad(){},add(){},livre(){},malha(){},avesso(){}},NULO={par:NADA,tel:{...NADA},met:{...NADA},sol:{...NADA}};
/* ALVO diz onde as construções desenham; COLIDE liga a criação dos obstáculos (só na abertura) */
let ALVO=NULO,COLIDE=true;const bloco=()=>ALVO;
/* célula do atlas de fachada + 100 x base da parede (0 reboco pintado, 1 tijolo, 2 concreto, 3 pedra, 4 azulejo) */
const CEL={reboco:31,tijolo:131,laje:231,pedra:331,azulejo:431,janela:0,janelaB:1,janGrade:2,veneziana:3,janAzul:4,porta:5,portaA:6,garGrade:7,garChapa:8,rolo:9,sacada:10,basc:11,predio:12,medidor:13,portaoP:14,vitrine:15,vitral:24,portaIg:25,rosacea:26,chapaX:27,janVerde:28,roloP:29,janFerro:30,bloco:531,xadrez:631,chapisco:731,filete:831,grade:7,muro:31,tijJan:100,ubs:15};
const M4=()=>new THREE.Matrix4(),EU=new THREE.Euler(),QT=new THREE.Quaternion(),V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const MTX=M4(),MP=V3(),MQ=new THREE.Quaternion(),MS=V3(),mtx=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>MTX.compose(MP.set(x,y,z),MQ.setFromEuler(EU.set(rx,ry,rz,'YXZ')),MS.set(sx,sy,sz));
const PR={box:new THREE.BoxGeometry(1,1,1),cil:new THREE.CylinderGeometry(1,1,1,12),cil6:new THREE.CylinderGeometry(1,1,1,6),cone:new THREE.ConeGeometry(1,1,12),pir:new THREE.ConeGeometry(1,1,4).rotateY(PI/4).toNonIndexed(),esf:new THREE.SphereGeometry(1,12,8)};PR.pir.computeVertexNormals();
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
/* recorte dentro da célula: frações a partir do canto de cima à esquerda */
const UVR=(k,x0,x1,y0,y1)=>{k%=100;const x=k%8/8,y=1-floor(k/8)/7;return[x+x0/8,y-y1/7,x+x1/8,y-y0/7]};
const UVC=(k,mx=0)=>{k%=100;const x=k%8/8,y=1-floor(k/8)/7,e=.0012,h=1/7;return mx?[x+.125-e,y-h+e,x+e,y-e]:[x+e,y-h+e,x+.125-e,y-e]};
/* ================= COLISÃO ================= */
const CEL_C=14,GRA=new Map();
const LIXO={};function colisor(x,z,a,hw,hd,y0,y1,tag){if(!COLIDE||!noMapa(x,z,60))return LIXO;const o={x,z,c:cos(a),s:sin(a),hw,hd,y0,y1,tag},r=hypot(hw,hd);for(let i=floor((x-r)/CEL_C);i<=floor((x+r)/CEL_C);i++)for(let j=floor((z-r)/CEL_C);j<=floor((z+r)/CEL_C);j++){const k=i*4096+j;let l=GRA.get(k);l||GRA.set(k,l=[]);l.push(o)}return o}
function tiraColisor(o){const r=hypot(o.hw,o.hd);for(let i=floor((o.x-r)/CEL_C);i<=floor((o.x+r)/CEL_C);i++)for(let j=floor((o.z-r)/CEL_C);j<=floor((o.z+r)/CEL_C);j++){const l=GRA.get(i*4096+j),q=l?l.indexOf(o):-1;if(q>=0)l.splice(q,1)}}
function empurra(p,r,y,h=1.6){let bateu=null;for(let it=0;it<2;it++){const l=GRA.get(floor(p.x/CEL_C)*4096+floor(p.z/CEL_C));const viz=[l];const i=floor(p.x/CEL_C),j=floor(p.z/CEL_C),fx=p.x/CEL_C-i,fz=p.z/CEL_C-j,q=r/CEL_C;if(fx<q)viz.push(GRA.get((i-1)*4096+j));if(fx>1-q)viz.push(GRA.get((i+1)*4096+j));if(fz<q)viz.push(GRA.get(i*4096+j-1));if(fz>1-q)viz.push(GRA.get(i*4096+j+1));
 for(const L of viz)if(L)for(const o of L){if(y>o.y1-.05||y+h<o.y0)continue;const dx=p.x-o.x,dz=p.z-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c,ax=o.hw+r-abs(lx),az=o.hd+r-abs(lz);if(ax<=0||az<=0)continue;let ex=max(0,abs(lx)-o.hw),ez=max(0,abs(lz)-o.hd),nx,nz,d;if(ex>0&&ez>0){const e=hypot(ex,ez);if(e>=r)continue;d=r-e;nx=ex/e*Math.sign(lx);nz=ez/e*Math.sign(lz)}else if(ax<az){d=ax;nx=Math.sign(lx)||1;nz=0}else{d=az;nx=0;nz=Math.sign(lz)||1}
  const gx=nx*o.c+nz*o.s,gz=-nx*o.s+nz*o.c;p.x+=gx*d;p.z+=gz*d;bateu={x:gx,z:gz,o}}}
 return bateu}
const noSolido=(x,y,z)=>{const L=GRA.get(floor(x/CEL_C)*4096+floor(z/CEL_C));if(L)for(const o of L){if(y>o.y1||y<o.y0)continue;const dx=x-o.x,dz=z-o.z;if(abs(dx*o.c-dz*o.s)<o.hw&&abs(dx*o.s+dz*o.c)<o.hd)return o}return null};
/* distância livre numa direção, medida na parede de verdade e não de passo em passo: muro fino não escapa. r = folga em volta da câmera.
   poste e tronco não contam: a câmera passa por trás deles, como em qualquer jogo grande */
function livreAte(ox,oy,oz,dx,dy,dz,mx,r){let m=mx;const xf=ox+dx*mx,zf=oz+dz*mx,i0=floor((min(ox,xf)-r)/CEL_C),i1=floor((max(ox,xf)+r)/CEL_C),j0=floor((min(oz,zf)-r)/CEL_C),j1=floor((max(oz,zf)+r)/CEL_C);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=GRA.get(i*4096+j);if(!L)continue;for(let n=0;n<L.length;n++){const q=L[n];if(q.hw<.3&&q.hd<.3)continue;
  const ax=ox-q.x,az=oz-q.z,X=ax*q.c-az*q.s,Z=ax*q.s+az*q.c,vx=dx*q.c-dz*q.s,vz=dx*q.s+dz*q.c;let R=r;
  /* já encostado na parede: confere sem a folga, senão a câmera grudaria na nuca */if(abs(X)<q.hw+r&&abs(Z)<q.hd+r&&oy<q.y1+r&&oy>q.y0-r)R=0;
  let a=0,b=m,t0,t1;const W=q.hw+R,D=q.hd+R;
  if(abs(vx)<1e-6){if(abs(X)>W)continue}else{t0=(-W-X)/vx;t1=(W-X)/vx;if(t0>t1){const t=t0;t0=t1;t1=t}if(t0>a)a=t0;if(t1<b)b=t1;if(a>b)continue}
  if(abs(vz)<1e-6){if(abs(Z)>D)continue}else{t0=(-D-Z)/vz;t1=(D-Z)/vz;if(t0>t1){const t=t0;t0=t1;t1=t}if(t0>a)a=t0;if(t1<b)b=t1;if(a>b)continue}
  if(abs(dy)<1e-6){if(oy>q.y1+R||oy<q.y0-R)continue}else{t0=(q.y0-R-oy)/dy;t1=(q.y1+R-oy)/dy;if(t0>t1){const t=t0;t0=t1;t1=t}if(t0>a)a=t0;if(t1<b)b=t1;if(a>b)continue}
  if(a<m)m=a}}
 for(let t=.3;t<m;t+=.3)if(oy+dy*t<alt(ox+dx*t,oz+dz*t)+.12){m=max(0,t-.25);break}
 return m}
function raio(o,d,mx,p=.6){for(let t=.3;t<mx;t+=p){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<alt(x,z)||noSolido(x,y,z)){let a=t-p,b=t;for(let k=0;k<5;k++){const m=(a+b)/2,X=o.x+d.x*m,Y=o.y+d.y*m,Z=o.z+d.z*m;if(Y<alt(X,Z)||noSolido(X,Y,Z))b=m;else a=m}return a}}return mx}

/* ================= CASAS ================= */
const TINTA=['#f3f0e8','#efe9da','#eeeae2','#f0e4c6','#e6d6b2','#e9e6df','#dccbb0','#f4f2ee','#e8c9b0','#d8a884','#c9d0b0','#e2d9c8','#dcdcd6','#e6b9a6','#d99468','#cf7d68','#ecd98f','#a9b894','#cfe0dc','#f1ede4'].map(h=>{const c=lin(h),m=(c[0]+c[1]+c[2])/3;return c.map(v=>lerp(v,m,.22)*.9)}),BR=[1,1,1];
function loc(x,z,a){const c=cos(a),s=sin(a);return(lx,y,lz)=>[x+lx*c+lz*s,y,z-lx*s+lz*c]}
// caixa de paredes com células da fachada. f(lado,andar,coluna,colunas)->célula. lado 0 frente(+z),1 dir(+x),2 fundo,3 esq
/* largura do vão de cada janela, para o relevo do peitoril e das molduras */
const LARG_J={0:.54,1:.54,2:.54,3:.36,4:.54,12:.54,28:.72,30:.66,32:.44,34:.72,35:.78,43:.66,46:.72,48:.42};
const PL_M=[.335,.158,.098];let RELEVO=null;
function paredes(G,L,x0,x1,z0,z1,y0,y1,nA,cor_,f,barr=0,gE=0,suj=0){const H=(y1-y0)/nA,q=[[[x0,z1],[x1,z1]],[[x1,z1],[x1,z0]],[[x1,z0],[x0,z0]],[[x0,z0],[x0,z1]]];
 q.forEach(([a,b],s)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/3.1)),cor=typeof cor_==='function'?cor_(s):cor_;for(let k=0;k<nA;k++)for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,ax=lerp(a[0],b[0],t),az=lerp(a[1],b[1],t),bx=lerp(a[0],b[0],u),bz=lerp(a[1],b[1],u),ya=y0+k*H,yb=ya+H,ao=k||gE?1:.72,c4=f(s,k,i,n),tn=floor(c4/1e4),c=c4%1e4,bs=floor(c/100);G.par.quad(L(ax,ya,az),L(bx,ya,bz),L(bx,yb,bz),L(ax,yb,az),UVC(c),cor,cor,ao,1,[t*l+s*3.7,ya-y0,u*l+s*3.7,yb-y0,bs,c%100>14&&c%100<24||c%100===53||c%100===40?-1:(s?0:barr)+tn*16,k===nA-1?suj*(s?1:.72):0]);if(RELEVO&&s===0){const q=c%100,W=(u-t)*l;if(LARG_J[q]){const p=L(lerp(ax,bx,q===12?.33:.5),ya+H*.325,lerp(az,bz,.5)+.05),w=W*LARG_J[q];G.sol.add(PR.box,mtx(p[0],p[1]-.01,p[2],0,RELEVO.A,0,w,.07,.2),[.62,.60,.56]);G.sol.add(PR.box,mtx(p[0],p[1]+H*.43,p[2],0,RELEVO.A,0,w,.09,.16),RELEVO.c);for(const e of[-1,1]){const v=L(lerp(ax,bx,q===12?.33:.5)+e*w*.48,0,lerp(az,bz,.5)+.04);G.sol.add(PR.box,mtx(v[0],p[1]+H*.21,v[2],0,RELEVO.A,0,.07,H*.43,.11),RELEVO.c)}}else if((q===5||q===6)&&W>1.5){const p=L(lerp(ax,bx,.5),ya+H*.80,lerp(az,bz,.5)+.22);G.sol.add(PR.box,mtx(p[0],p[1],p[2],0,RELEVO.A,0,1.35,.08,.5),[.6,.58,.54])}}}})}
function lajeQ(G,L,x0,x1,z0,z1,y,k=CEL.laje,cor=BR){const n=max(1,round((x1-x0)/5)),m=max(1,round((z1-z0)/5));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n),c=lerp(z0,z1,j/m),d=lerp(z0,z1,(j+1)/m);G.par.quad(L(a,y,d),L(b,y,d),L(b,y,c),L(a,y,c),UVC(31),cor,cor,.95,.95,[a,2+d,b,2+c,floor(k/100),0])}}
function caixa(G,L,x0,x1,z0,z1,y0,y1,k,cor=BR,ao=.8,barr=0,suj=0){const cel=k%100!==31,u=UVC(k),bs=floor(k/100),q=[[x0,z1,x1,z1],[x1,z1,x1,z0],[x1,z0,x0,z0],[x0,z0,x0,z1]];q.forEach(([a,b,c,d],s)=>{const l=hypot(c-a,d-b);G.par.quad(L(a,y0,b),L(c,y0,d),L(c,y1,d),L(a,y1,b),cel&&s%2===0&&l>.6?u:UVC(31),cor,cor,ao,1,[a+b,0,a+b+l,y1-y0,bs,barr,suj])});G.par.quad(L(x0,y1,z1),L(x1,y1,z1),L(x1,y1,z0),L(x0,y1,z0),UVC(31),cor,cor,1,1,[x0,2+z1,x1,2+z0,bs,0]);G.par.quad(L(x0,y0,z0),L(x1,y0,z0),L(x1,y0,z1),L(x0,y0,z1),UVC(31),cor,cor,.5,.5,[x0,2+z0,x1,2+z1,bs,0])}
const oitao=(G,a,b,c,l,h,cor)=>G.par.quad(a,b,c,c,UVC(31),cor,cor,1,1,[0,2,l,2+h,0,0]);
const cume=(G,a,b,c)=>{if(G.tel===G.met)return;const l=hypot(b[0]-a[0],b[2]-a[2]);if(l<.3)return;G.sol.add(PR.cil6,mtx((a[0]+b[0])/2,a[1]+.03,(a[2]+b[2])/2,PI/2,atan2(b[0]-a[0],b[2]-a[2]),0,.13,l,.10),c.map((v,i)=>min(1,v*PL_M[i]*1.1)))};
function telhado(G,L,x0,x1,z0,z1,y,h,quatro,cor,wc=[.75,.72,.66],eixo=null){const o=.6;x0-=o;x1+=o;z0-=o;z1+=o;y-=.12;const T=G.tel,s=1/2.1,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,es=.13;
 const q=(a,b,c,e,lu,lv,tr)=>{if(tr)T.quad(a,b,c,e,[0,0,lu*s,lv*s],cor);else T.quad(a,b,c,e,[0,0,lu*s,lv*s],cor);G.par.quad([a[0],a[1]-es,a[2]],[b[0],b[1]-es,b[2]],b,a,UVC(31),[.33,.24,.17],[.33,.24,.17],1,1,[0,2,3,2.1,2,0])};
 if(eixo!=null?eixo===0:w>=d){const r=quatro?min(d/2,w/2-.3):0,sl=hypot(d/2,h);cume(G,L(x0+r,y+h,cz),L(x1-r,y+h,cz),cor);q(L(x0,y,z1),L(x1,y,z1),L(x1-r,y+h,cz),L(x0+r,y+h,cz),w,sl);q(L(x1,y,z0),L(x0,y,z0),L(x0+r,y+h,cz),L(x1-r,y+h,cz),w,sl);
  if(quatro){q(L(x1,y,z1),L(x1,y,z0),L(x1-r,y+h,cz),L(x1-r,y+h,cz),d,sl,1);q(L(x0,y,z0),L(x0,y,z1),L(x0+r,y+h,cz),L(x0+r,y+h,cz),d,sl,1)}
  else for(const[X,a,b]of[[x1-o,z1-o,z0+o],[x0+o,z0+o,z1-o]])oitao(G,L(X,y,a),L(X,y,b),L(X,y+h*.93,cz),d,h,wc)}
 else{const r=quatro?min(w/2,d/2-.3):0,sl=hypot(w/2,h);cume(G,L(cx,y+h,z0+r),L(cx,y+h,z1-r),cor);q(L(x1,y,z1),L(x1,y,z0),L(cx,y+h,z0+r),L(cx,y+h,z1-r),d,sl);q(L(x0,y,z0),L(x0,y,z1),L(cx,y+h,z1-r),L(cx,y+h,z0+r),d,sl);
  if(quatro){q(L(x0,y,z1),L(x1,y,z1),L(cx,y+h,z1-r),L(cx,y+h,z1-r),w,sl,1);q(L(x1,y,z0),L(x0,y,z0),L(cx,y+h,z0+r),L(cx,y+h,z0+r),w,sl,1)}
  else for(const[Z,a,b]of[[z1-o,x0+o,x1-o],[z0+o,x1-o,x0+o]])oitao(G,L(a,y,Z),L(b,y,Z),L(cx,y+h*.93,Z),w,h,wc)}
 G.par.quad(L(x0,y-es,z0),L(x1,y-es,z0),L(x1,y-es,z1),L(x0,y-es,z1),UVC(31),[.45,.4,.35],[.45,.4,.35],.5,.5,[0,2,3,5,2,0])}
const caixaDagua=(G,L,x,y,z)=>{const p=L(x,y,z);G.sol.add(PR.cil,mtx(p[0],y+.45,p[2],0,0,0,.72,.9,.72),lin('#2f6fb5'));G.sol.add(PR.cil,mtx(p[0],y+.94,p[2],0,0,0,.78,.1,.78),lin('#3b7fc6'))};
const OCUP=[];const livre=(x,z,r)=>{for(const o of OCUP)if((o[0]-x)**2+(o[1]-z)**2<(o[2]+r)**2)return false;return true};
/* Comércios reais: [nome, rua, número, ramo]. A numeração das ruas segue a distância em metros. */
const COMERCIO=[// nome, rua, número, ramo, lugar conferido no mapa (px)
["Supermercado Pais e Filhos","Rua Irmão Menrado",17,'mercado'],
["Agropet Borboleta","Rua José Carlos Scheffer",0,'agro',[886,264]],
["Bife & Cia","Rua Irmão Menrado",113,'carne',[891,321]],
["Patrícia Castro","Rua Irmão Menrado",196,'salao',[831,347]],
["Igreja Cristã Maranata","Rua Irmão Menrado",430,'fe',[677,465]],
["+1 Biscoito de Polvilho","Rua Guilherme Debussy",321,'biscoito',[718,577]],
["Casa de Frango Borboleta","Rua Irmão Menrado",0,'carne',[873,335]],
["Radici Pizzeria","Rua Irmão Menrado",62,'pizza',[894,300]],
["Makro Material de Construção","Rua Irmão Menrado",240,'loja',[800,365]],
["Veículos Antigos de Juiz de Fora","Rua Irmão Menrado",0,'cultura',[615,545]],
["Padaria Pão de Minas","Rua Irmão Menrado",304,'pao',[766,402]],
["FEABE Aurílio Braga Esteves","Rua Irmão Menrado",510,'cultura',[636,515]],
["Zaka's Gastro Beer","Rua Tenente Paulo Maria Delage",292,'bar',[972.7,229]],
["Drogaria Borboleta","Rua Tenente Paulo Maria Delage",328,'saude',[945.5,235]],
["Produtos Carla Franco","Rua Madre Adelina",0,'pao',[868.4,287]],
["Karioka's Lanche e Açaí","Rua Tenente Paulo Maria Delage",0,'lanche',[951,241]],
["Apice Lanchonete","Rua Tenente Paulo Maria Delage",0,'lanche',[1002,230]],
["Encanto Confeitaria e Café","Rua Tenente Paulo Maria Delage",0,'pao',[1004.7,245]],
["Bar do Botina","Rua Humberto Menini",0,'bar',[484,536]],
["Biscoitos Delícias da Vovó","Rua Irmão Menrado",0,'biscoito',[847,339]],
["Cozinha da Paty","Rua São Cosme",0,'lanche',[811,417]],
["LICCA","Rua Tenente Paulo Maria Delage",0,'roupa',[981,249]],
["Drogaria Juiz de Fora","Rua Tenente Paulo Maria Delage",0,'saude',[985,253]],
["MOVTEC Academia","Rua Tenente Paulo Maria Delage",0,'academia',[1009,229]],
["Borboleta Saúde","Rua Tenente Paulo Maria Delage",0,'saude',[1015,243]],
["Bravo do Corte","Rua Tenente Paulo Maria Delage",0,'salao',[1037.5,239]],
["Adonai Informática","Rua Irmão Menrado",0,'info',[864,345]],
["Disney Vídeo Locadora","Rua Irmão Menrado",0,'locadora',[858,349]],
["Mondai Fight Club","Rua Irmão Menrado",0,'academia',[771,396]],
["Denize Uniformes","Rua Irmão Menrado",0,'roupa',[741,434]],
["Nova Linha Uniformes","Rua Guilherme Debussy",0,'roupa',[736,446]],
["Rondi Gás e Água","Rua São Cosme",0,'gas',[792,431]],
["Loja 10","Rua Doutor Euvaldo Lodi",0,'roupa',[774,476]],
["IRB Fitness","Rua Doutor Euvaldo Lodi",0,'roupa',[778,496]],
["Bar do Caju","Rua Pedro Van der Pol",0,'bar',[386,498]],
["Brechó do Cantinho","Rua Humberto Menini",0,'roupa',[581,520]],
["Rodrigo Gás e Água","Rua Simão Gabriel Sffeir",0,'gas',[596,474]],
["Boteco O Canto da Cidade","Rua Tenente Paulo Maria Delage",0,'bar',[643.6,188]],
["Hard & Soft Informática","Rua Tenente Paulo Maria Delage",0,'info',[689,203]],
["Material de Construção","Rua Tenente Paulo Maria Delage",0,'loja',[764.4,197]],
["Real Gás e Água","Rua Desembargador Eurico Cunha",0,'gas',[561,212]],
["Centro Automotivo Scarpati","Rua Guilherme Debussy",0,'oficina',[747,631]],
["Zappa Marcenaria","Rua Guilherme Debussy",0,'marcenaria',[748,660]],
["Info Petermann","Rua Doutor Euvaldo Lodi",0,'info',[884,600]],
["Assembleia de Deus","Rua Guilherme Debussy",0,'fe',[727,529]],
["Igreja Quadrangular","Rua Irmão Menrado",0,'fe',[860,328]],
["Templo de Adoração ao Deus Vivo","Rua Humberto Menini",0,'fe',[392,588]],
["Igreja Jesus é Vitória","Rua Humberto Menini",0,'fe',[528.6,493]],
["Quadra do GRES Borboleta","Rua Humberto Menini",0,'cultura',[570,491]],
["Restaurante e Açaiteria Siconelli","Rua Humberto Menini",311,'lanche',[368,652],()=>casaMen(CTR,-6.3,-2.2)],
["Bar e Mercearia Entre Amigos","Rua Humberto Menini",311,'bar',[368,643],()=>casaMen(CTR,3.2,-2.3)],
["Bar dos Amigos","Rua Humberto Menini",788,'bar',[331,476],()=>casaMen(BDA,-1.4,.9)]];
/* ramo: [fundo da placa, letra, célula, toldo, linha de baixo, produto, preço, vida] */
const RAMO={mercado:['#1f4f86','#fff',16,'#1f4f86','supermercado','Marmita',18,45],carne:['#8f1f1f','#fff',17,'#a3262a','carnes','Espetinho',9,25],bar:['#2a2320','#f3d9a0',18,'#6b1f1c','bar e restaurante','Porção de torresmo',25,55],lanche:['#d9a21b','#2a1708',18,'#c9372c','lanches','X-tudo',20,50],pizza:['#5b1a18','#fff',22,'#2c6b3f','pizzaria','Fatia de pizza',12,30],pao:['#b8782a','#fff8e8',19,'#8a4a1e','padaria','Pão de queijo',6,20],saude:['#1c6b45','#fff',20,'#1c6b45','farmácia','Curativo completo',40,100],loja:['#e8e4da','#22303c',21,'#d06a1c','material de construção','Água gelada',4,15],agro:['#2f6b32','#fff',23,'#2f6b32','ração e jardim','Água gelada',4,15],salao:['#1d1a1a','#e6c65a',15,'#6d5a48','salão de beleza','',0,0],fe:['#b5162c','#fff',15,null,'igreja','',0,0],biscoito:['#ffffff','#c2223f',19,'#c2223f','biscoitos','Biscoito de polvilho',6,20],cultura:['#f1ede2','#2b2b2b',15,null,'associação','',0,0],roupa:['#f3f0ea','#2a2530',15,'#6d5a78','roupas','',0,0],gas:['#1d4f9a','#fff',21,null,'gás e água','Água gelada',4,15],info:['#10324f','#fff',15,'#10324f','informática','',0,0],locadora:['#1a1430','#ffd84a',15,'#3a2a6a','vídeo locadora','',0,0],academia:['#141414','#f2c21a',15,null,'academia','Isotônico',8,25],oficina:['#2b2b2b','#fff',21,null,'oficina','',0,0],marcenaria:['#5a3a22','#f6e7c8',21,null,'marcenaria','',0,0]};
const NUMERO={'Rua Tenente Paulo Maria Delage':n=>n<=325?147+(n-229)*1.48:289+(n-325),'Rua Irmão Menrado':n=>n*.93+4};
function pontoRua(nome,num){const r=RUAS.find(r=>r[0]===nome)||RUAS_BO.find(r=>r[0]===nome),p=P2(r[2]);let s=(NUMERO[nome]||(n=>n))(num);for(let i=0;i<p.length-1;i++){const l=hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(s<=l||i===p.length-2){const dx=(p[i+1][0]-p[i][0])/l,dz=(p[i+1][1]-p[i][1])/l;return{x:p[i][0]+dx*s,z:p[i][1]+dz*s,dx,dz,hw:r[1]}}s-=l}}

const cor3=h=>new THREE.Color().setRGB(parseInt(h[0],16)/15,parseInt(h[1],16)/15,parseInt(h[2],16)/15,THREE.SRGBColorSpace);
/* Prédios conferidos na imagem de satélite pela sombra: [x, y, largura m, fundo m, ângulo, andares, tipo, cor] */
/* Conjunto do fim da Humberto Menini: cada bloco tem quatro alas em volta da escada, como no satélite. [x, y, ângulo, andares sobre os pilotis, cor] */
const BLOCOS=[[314,434.5,-9,4,1],[310,454.5,-9,4,2],[312.6,626.3,-38,4,0],[330.6,639.2,-38,4,1],[336.6,619.2,-38,4,0],[342.6,602.2,-38,3,2],[302.6,660.2,-38,3,1],[315.6,668,-38,3,0],[328,671.8,-38,3,2],[350.4,665.2,-38,3,1],[391,665.2,4,3,1],[387,681.2,-6,3,1],
[263,620.2,-17,3,0],[262.6,638.4,-17,3,2],[262,658.2,-17,3,1],[317.4,575,-10,3,0],[321.4,557.5,-12,3,2],[324.4,539,-12,3,1],[288.4,533.2,14,3,2],[299.6,512.2,-12,3,0],[303.4,493.2,-12,3,1],[308.4,475.2,-12,3,0]];
const PREDIOS=[...BLOCOS.flatMap(([x,y,a,n,c])=>{const q=cos(a*PI/180),s=sin(a*PI/180);return[[-5.5,-4.5,9.4,9.2,1],[5.2,-6.3,9.4,9.2,2],[-4.9,5.9,9.2,9.4,3],[5.8,4.3,9.4,9.4,4],[.2,-.2,3.6,5.2,5]].map(([u,v,w,d,k])=>[x+(u*q-v*s)/K,y+(u*s+v*q)/K,w,d,a,n,'bloco',c,k])}),
[828,198,54,13,-1,7,'torre',0],[1006,208,20,28,-6,8,'torre',1],[1014,231,27,10,-6,6,'torre',1],[1031,204,20,24,-6,8,'torre',2],[1049,217,20,22,-6,8,'torre',1],[1065,209,17,30,-6,8,'torre',2],
[922,345,30,15,-35,5,'bloco',2],[1081,670,27,18,15,4,'bloco',1],[418,458,17,20,20,4,'bloco',2]];
/* T: textos das casas (todas ou um pedaço); de: número da primeira; fim: junta os prédios */
function lerCasas(L,T_,de=0,fim=1){const bo=L.z==='bo',PD=bo?PREDIOS:L.d.predios||[],id0=bo?0:1e4*(L.i-1),P=!fim?[]:PD.map(p=>[p[0]*10,p[1]*10,p[2]*10,p[3]*10,p[4],p[5],2,p[7]===1?'cba':'ccc',5000].join());return[...(T_||CASAS_SAT.split(' ')).map((l,i)=>l+','+(id0+de+i)).filter(l=>{const a=l.split(',');return!PD.some(p=>{const dx=(a[0]/10-p[0])*K,dz=(a[1]/10-p[1])*K,c=cos(p[4]*PI/180),q=sin(p[4]*PI/180);return abs(dx*c+dz*q)<p[2]/2+min(a[2],a[3])/20*.7&&abs(-dx*q+dz*c)<p[3]/2+min(a[2],a[3])/20*.7})}),...P].map((l,id,T)=>{const pr=id>=T.length-P.length?PD[id-T.length+P.length]:null;const a=l.split(','),n=a.map(Number);let x=wx(n[0]/10),z=wz(n[1]/10),w=n[2]/10,d=n[3]/10,A=-n[4]*PI/180;const no=NOS[noPerto2(x,z)],rx=no.x-x,rz=no.z-z;let b=-1e9,k=0;for(let i=0;i<4;i++){const q=A+i*PI/2,v=(sin(q)*rx+cos(q)*rz)/(hypot(rx,rz)||1)+(i%2?0:.02);if(v>b){b=v;k=i}}if(k%2)[w,d]=[d,w];A+=k*PI/2;const f=[x+sin(A)*d/2,z+cos(A)*d/2];return{id:pr?(bo?6000:id0+9000)+id-T.length+P.length:n[8],x,z,w,d,A,f,e:sdf(f[0],f[1]),no,predio:pr,gem:n[5]===15,and:pr?pr[5]:n[5]===15?1:n[5]>6&&n[0]>9920&&n[0]<11080&&n[1]>1720&&n[1]<2360?n[5]:min(n[5],w*d>150?4:w*d>60?3:2),tel:n[6],cor:cor3(a[7]),area:w*d}})}
const CJ=[0,2,0,3,1,4],PCOR=[['#eeeae2','#cbb9a6'],['#e9e4dc','#c4a796'],['#e6d3c6','#f0ece4']].map(a=>a.map(lin));
const sb=(G,L,A,x,y,z,sx,sy,sz,c)=>{const p=L(x,y,z);G.sol.add(PR.box,mtx(p[0],p[1],p[2],0,A,0,sx,sy,sz),c)};
/* Prédio: bloco de apartamentos com escada saliente ou torre com sacadas */
function predio(o){if(o.predio[6]==='bloco')return blocoAp(o);const{x,z,w,d,A}=o,[,,,,,an,tipo,ci]=o.predio,G=bloco(x,z),L=loc(x,z,A),hw=w/2,hd=d/2,[c1,c2]=PCOR[ci];let mn=1e9,mx=-1e9;for(const[u,v]of[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd]]){const p=L(u,0,v),h=alt(p[0],p[2]);mn=min(mn,h);mx=max(mx,h)}
 const y=max(alt(...o.f),mx-2.6)+.15,H=2.85,h=an*H,torre=tipo==='torre';if(y-mn>.2)paredes(G,L,-hw,hw,-hd,hd,mn-.8,y,max(1,round((y-mn)/2.8)),c1.map(v=>v*.7),(s,k,i)=>k&&i%2?CEL.basc:CEL.reboco,0,1);
 paredes(G,L,-hw,hw,-hd,hd,y,y+h,an,c1,(s,k,i,n)=>{if(k===0)return torre?(s===0?(i%3===1?CEL.garChapa:i%3?CEL.garGrade:CEL.vitrine):CEL.reboco):s===0&&i===floor(n/2)?CEL.portaoP:i%2?CEL.janGrade:CEL.basc;if(s%2)return i%2?CEL.basc:CEL.predio;return torre&&s===0?(i%2?CEL.sacada:CEL.predio):[CEL.predio,CEL.janelaB,CEL.basc][i%3]});
 // faixas entre andares e volume da escada
 for(let k=1;k<=an;k++)caixa(G,L,-hw-.07,hw+.07,-hd-.07,hd+.07,y+k*H-.16,y+k*H+.02,CEL.reboco,c2);
 const nv=max(1,round(w/18));for(let i=0;i<nv;i++)for(const s of[1,-1]){const cx=-hw+(i+.5)*w/nv+(torre?0:1.6),z0=s>0?hd-.05:-hd-.95,z1=s>0?hd+.95:-hd+.05;caixa(G,L,cx-1.5,cx+1.5,z0,z1,y-1,y+h+1.5,CEL.reboco,c2);for(let k=0;k<an;k++)if(s>0&&!torre||k)G.par.quad(L(cx-1.5,y+k*H+.4,s*(hd+.965)),...(s>0?[L(cx+1.5,y+k*H+.4,hd+.965),L(cx+1.5,y+k*H+3.35,hd+.965),L(cx-1.5,y+k*H+3.35,hd+.965)]:[L(cx-1.5,y+k*H+3.35,-hd-.965),L(cx+1.5,y+k*H+3.35,-hd-.965),L(cx+1.5,y+k*H+.4,-hd-.965)]),UVC(CEL.basc),c2,c2,1,1,[0,2,3,5,0,0]);
  if(!torre&&s>0){caixa(G,L,cx-1.7,cx+1.7,hd+.9,hd+2.3,y+2.45,y+2.6,CEL.laje);G.par.quad(L(cx-1.4,y,hd+.98),L(cx+1.4,y,hd+.98),L(cx+1.4,y+2.8,hd+.98),L(cx-1.4,y+2.8,hd+.98),UVC(CEL.portaoP),c2,c2,1,1,[0,0,3,3,0,0])}}
 if(torre)for(let k=1;k<an;k++){const n=max(1,round(w/3.1));for(let i=1;i<n;i+=2){const a=-hw+i*w/n+.1,b=a+w/n-.2,yy=y+k*H;caixa(G,L,a,b,hd,hd+1.25,yy-.14,yy,CEL.reboco,c2);caixa(G,L,a,b,hd+1.17,hd+1.25,yy,yy+.34,CEL.reboco,c1);sb(G,L,A,(a+b)/2,yy+1.02,hd+1.21,b-a,.05,.06,[.6,.6,.6]);sb(G,L,A,(a+b)/2,yy+.68,hd+1.21,b-a,.6,.015,[.16,.24,.27]);if((k+i)%3===0)sb(G,L,A,a+.5,yy+.4,hd+.5,.5,.8,.4,[.05,.2,.06])}}
 // cobertura
 const yt=y+h;lajeQ(G,L,-hw,hw,-hd,hd,yt+.05,CEL.laje,[.9,.9,.88]);for(const q of[[-hw,hw,hd-.16,hd],[-hw,hw,-hd,-hd+.16],[-hw,-hw+.16,-hd,hd],[hw-.16,hw,-hd,hd]])caixa(G,L,...q,yt,yt+.95,CEL.reboco,c1);
 for(let i=0;i<nv;i++){const cx=-hw+(i+.5)*w/nv;caixa(G,L,cx-2.4,cx+2.4,-2.4,2.2,yt,yt+3.3,CEL.reboco,c2);caixa(G,L,cx-2.7,cx+2.7,-2.7,2.5,yt+3.3,yt+3.45,CEL.laje);if(!torre){caixaDagua(G,L,cx-4,yt+.05,0);caixaDagua(G,L,cx-4,yt+.05,1.9)}}
 for(let i=0;i<w/5;i++){const p=L(-hw+2+i*5,yt+.9,hd*.6);G.sol.add(PR.cil6,mtx(p[0],p[1]+.6,p[2],0,0,0,.02,2,.02),[.5,.5,.5]);G.sol.add(PR.box,mtx(p[0],p[1]+1.4,p[2],0,A+.4,0,.9,.03,.03),[.6,.6,.6])}
 // ar-condicionado
 for(let i=0;i<an*3;i++){const k=1+i%(an-1),u=(hsh(i,o.id)-.5)*(w-3),s=hsh(i+7,o.id)<.5?1:-1;sb(G,L,A,u,y+k*H+.35,s*(hd+.2),.8,.55,.32,[.75,.76,.76]);sb(G,L,A,u-.1,y+k*H+.35,s*(hd+.365),.42,.42,.01,[.1,.1,.1])}
 colisor(x,z,A,hw+.05,hd+.9,mn-6,yt+1,'predio')}

/* av: quanto a sacada ou o andar de cima avança sobre a calçada. Com avanço, a placa vai presa na frente dele; encostada na parede ela ficava cortada pela laje */
function comercio(o,G,L,y,hw,hd,alH,av=0,HA=0){const A=o.A,b=o.biz,U=b.u||0,q=COMERCIO[b.i],r=RAMO[q[3]],w2=min(hw*.97,3.6),h2=w2*.205,yb=av?y+HA-.36:y+2.62,zs=hd+av,cT=r[3]&&lin(r[3]);
 if(COLIDE){const Q=(a,c,zz=zs+.24)=>L(a,c,zz);LETREIROS.push([Q(-w2,yb),Q(w2,yb),Q(w2,yb+h2),Q(-w2,yb+h2),'loja'+b.i])}sb(G,L,A,0,yb+h2/2,zs+.12,w2*2+.1,h2+.1,.2,[.12,.12,.12]);
 // refletores da placa
 for(const s of[-.6,.6]){sb(G,L,A,s*w2,yb+h2+.18,zs+.45,.04,.04,.5,[.2,.2,.2]);sb(G,L,A,s*w2,yb+h2+.14,zs+.7,.16,.1,.14,[.8,.78,.7])}
 if(cT){const n=max(4,round(w2*2/.42)),z0=hd+.05,z1=hd+1.25,ya=y+2.54,yc=y+2.07;for(let i=0;i<n;i++){const a=-w2+i*2*w2/n,c=a+2*w2/n,k=i%2?[.86,.85,.8]:cT;G.sol.quad(L(a,yc,z1),L(c,yc,z1),L(c,ya,z0),L(a,ya,z0),[0,0,0,0],k);G.sol.quad(L(a,yc-.02,z1),L(a,ya-.02,z0),L(c,ya-.02,z0),L(c,yc-.02,z1),[0,0,0,0],k.map(v=>v*.5));G.sol.quad(L(a,yc-.2,z1),L(c,yc-.2,z1),L(c,yc,z1),L(a,yc,z1),[0,0,0,0],k)}}
 const chao=(a,zz)=>{const p=L(a,0,zz);return alt(p[0],p[2])},livre2=(a,zz)=>{const p=L(a,0,zz);return sdf(p[0],p[2])>.35};
 const cadeira=(a,zz,g,c)=>{const p=L(a,0,zz),yy=alt(p[0],p[2]),B=A+g,F=loc(p[0],p[2],B),bx=(x,y,z,sx,sy,sz)=>{const k=F(x,yy+y,z);G.sol.add(PR.box,mtx(k[0],k[1],k[2],0,B,0,sx,sy,sz),c)};bx(0,.44,0,.42,.035,.42);bx(0,.68,-.2,.42,.42,.03);for(const i of[-.18,.18])for(const j of[-.18,.18])bx(i,.22,j,.035,.44,.035);for(const i of[-.2,.2]){bx(i,.62,0,.035,.03,.36)}COLIDE&&ASSENTOS.push({x:p[0],y:yy,z:p[2],a:B})};
 const mesa=(a,zz,c)=>{const p=L(a,0,zz),yy=alt(p[0],p[2]);G.sol.add(PR.box,mtx(p[0],yy+.72,p[2],0,A,0,.7,.035,.7),c);for(const i of[-.3,.3])for(const j of[-.3,.3]){const k=L(a+i,0,zz+j);G.sol.add(PR.box,mtx(k[0],yy+.36,k[2],0,A,0,.04,.72,.04),c)}for(let i=0;i<2;i++){const k=L(a+.1-i*.22,0,zz+.1*i);G.sol.add(PR.cil6,mtx(k[0],yy+.86,k[2],0,0,0,.032,.24,.032),i?[.18,.07,.02]:[.75,.6,.2])}};
 const am=[.85,.55,.03],vm=[.6,.04,.03];
 if(['bar','lanche','pizza'].includes(q[3]))for(const i of[-1,1]){/* mesa dos dois lados da porta, nunca na frente dela */let a=U+i*2.3;if(abs(a)>hw)a=U+i*-4.2;const zz=hd+1.05;if(abs(a)>hw||!livre2(a,zz))continue;const c=q[3]==='bar'?am:vm;mesa(a,zz,c);cadeira(a-.62,zz,PI/2,c);cadeira(a+.62,zz,-PI/2,c)}
 if(q[3]==='mercado')for(let i=0;i<5;i++){const a=-hw*.8+i*.62;if(abs(a-U)<1.15||!livre2(a,hd+.4))continue;const yy=chao(a,hd+.4);sb(G,L,A,a,yy+.35,hd+.4,.56,.7,.42,[.28,.17,.08]);for(let k=0;k<9;k++){const p=L(a+(k%3-1)*.16,yy+.74,hd+.4+(floor(k/3)-1)*.12);G.sol.add(PR.esf,mtx(p[0],p[1],p[2],0,0,0,.075,.07,.075),[[.75,.2,.03],[.55,.03,.02],[.2,.45,.05],[.8,.6,.05],[.25,.1,.2]][i])}}
 if(q[3]==='agro'||q[3]==='loja')for(let i=0;i<6;i++){const a0=hw*.75-i%2*.75,a=abs(hw*.75-.37-U)<1.5?-a0:a0,k=floor(i/2);if(abs(a-U)>1&&livre2(a,hd+.45))sb(G,L,A,a,chao(a,hd+.45)+.12+k*.2,hd+.45,.7,.19,.45,q[3]==='agro'?[[.7,.55,.15],[.1,.35,.12],[.6,.1,.08]][k]:[.5,.5,.47])}
 if(q[3]==='saude'){const g=[.02,.5,.16];sb(G,L,A,hw-.3,yb+h2+.8,hd+.55,.1,.75,.24,g);sb(G,L,A,hw-.3,yb+h2+.8,hd+.55,.1,.24,.75,g)}
 /* o ponto de entrada é a porta de verdade da fachada; pe e dent são por onde a freguesia passa */b.pos=L(U,y,hd+1.15);b.porta=L(U,y,hd);b.pe=L(U,y,hd+1.0);b.dent=L(U,y,hd-.95)}

let CASAS=[];
/* casas conferidas no lugar: geometria e estilo próprios */
const PLANTAS=[],PLACAS_R=[];
const REAIS_TXT=new Map;function lerReais(){return(REAIS.trim()+REAIS_MORRO.trimEnd()).split('\n').map(l=>{const a=l.split('|');REAIS_TXT.set(+a[0],a.slice(6).join('|'));const x=wx(+a[1]),z=wz(+a[2]),w=+a[3],d=+a[4],A=a[5]*PI/180,conf=leEstilo(a.slice(6).join('|')),f=[x+sin(A)*d/2,z+cos(A)*d/2],no=NOS[noPerto2(f[0],f[1])];return{id:+a[0],x,z,w,d,A,f,e:sdf(f[0],f[1]),no,predio:null,and:conf.and,tel:{Z:2,P:2,T:0,A:0,B:1}[conf.teto]??2,cor:new THREE.Color(conf.teto==='T'||conf.teto==='A'?'#b5704e':'#a9a9a6'),area:w*d,conf,real:1,loja:conf.lj||0}})}
const dentroDe=(o,x,z,m=0)=>{const dx=x-o.x,dz=z-o.z,c=cos(o.A),s=sin(o.A);return abs(dx*c-dz*s)<o.w/2+m&&abs(dx*s+dz*c)<o.d/2+m};
/* as construções de um bairro. O Borboleta tem casas conferidas uma a uma na rua; os outros vêm do satélite, no tamanho e no lugar certos, com o jeito das casas conferidas */
/* quantos de quatro pontos na frente da fachada caem dentro de outra construção */
const tapada=(o,C,eu=o)=>{let n=0;const s=sin(o.A),c=cos(o.A);for(const[d,u]of[[2.5,0],[4.5,0],[2.5,-.3],[2.5,.3]]){const x=o.f[0]+s*d+c*u*o.w,z=o.f[1]+c*d-s*u*o.w;for(const p of C)if(p!==eu&&p.tel!==3&&abs(p.x-x)<30&&abs(p.z-z)<30&&dentroDe(p,x,z,-.1)){n++;break}}return n};
let JEITOS=null;const foraCaixa=(o,x,z)=>{const c=cos(o.A),s=sin(o.A),dx=x-o.x,dz=z-o.z;return hypot(max(0,abs(dx*c-dz*s)-o.w/2),max(0,abs(dx*s+dz*c)-o.d/2))};
/* o contorno inteiro fica fora do asfalto e da calçada: encolhe o lado que passa; se já é estreito, empurra */
const foraDaRua=(o,m=2.12)=>{for(let it=0;it<9;it++){const L=loc(o.x,o.z,o.A),hw=o.w/2,hd=o.d/2,nu=max(2,ceil(o.w/.8)),nv=max(2,ceil(o.d/.8));let e=1e9,U=0,V=0;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){if(i&&i<nu&&j&&j<nv)continue;const u=lerp(-hw,hw,i/nu),v=lerp(-hd,hd,j/nv),p=L(u,0,v),q=sdf(p[0],p[2]);if(q<e){e=q;U=u;V=v}}
   if(e>=m-.05)break;const r=min(m-e,1.1),p=L(U,0,V),gx=sdf(p[0]+.6,p[2])-sdf(p[0]-.6,p[2]),gz=sdf(p[0],p[2]+.6)-sdf(p[0],p[2]-.6),gl=hypot(gx,gz)||1,c=cos(o.A),s=sin(o.A),gu=(gx*c-gz*s)/gl,gv=(gx*s+gz*c)/gl,emV=abs(gv)>=abs(gu),n=emV?o.d:o.w;
   if(n-r>3.6&&!o.fixo){const k=r*.9,q=emV?L(0,0,Math.sign(gv)*k/2):L(Math.sign(gu)*k/2,0,0);if(emV)o.d-=k;else o.w-=k;o.x=q[0];o.z=q[2]}else{o.x+=gx/gl*r*.8;o.z+=gz/gl*r*.8}}
  o.area=o.w*o.d;o.f=[o.x+sin(o.A)*o.d/2,o.z+cos(o.A)*o.d/2];o.e=sdf(...o.f);if(o.predio){o.predio[2]=o.w;o.predio[3]=o.d}};
/* garagem coberta de chapa branca na frente das casinhas do condomínio */
function coberta(o){if(hsh(o.id,83)>.66)return;const L=loc(o.x,o.z,o.A),lado=hsh(o.id,84)<.5?-1:1,w=min(2.9,o.w*.44),c=L(lado*(o.w/2-w/2-.1),0,o.d/2+2.55);for(const[a,b]of[[-w/2,2.4],[w/2,2.4],[0,2.4]]){const p=L(lado*(o.w/2-w/2-.1)+a,0,o.d/2+2.55+b);if(sdf(p[0],p[2])<2.05)return}
 const k=.78+hsh(o.id,85)*.14,cor=[k,k,k*.98];registra(c[0],c[2],()=>{const G=ALVO,M=loc(c[0],c[2],o.A),y=alt(c[0],c[2]);sb(G,M,o.A,0,y+2.5,0,w,.07,5,cor);for(const s of[-1,1])sb(G,M,o.A,s*(w/2-.08),y+1.2,2.3,.08,2.6,.08,[.6,.6,.6])});
 delonge(c[0],c[2],G=>{const M=loc(c[0],c[2],o.A),y=alt(c[0],c[2])+2.52;G.sol.quad(M(-w/2,y,2.5),M(w/2,y,2.5),M(w/2,y,-2.5),M(-w/2,y,-2.5),[0,0,0,0],cor)},1)}
function* casas(L){let nc=0,C;const bo=L.z==='bo';let reais=[];
 if(bo){for(const[k,r]of[['matriz',15],['luterana',8],['ubs',7],['campo',28],['antena',2]])OCUP.push([...POI[k],r]);for(const[x,y,r]of[[915,274,8],[929,263,8],[905,259,9],[914,287,5],[938,266,7],[928,277,6],[398,641,14],[409,650,9],[389,634,7],[418,653,5],[386,652.5,5]])OCUP.push([wx(x),wz(y),r]);for(let i=0;i<TRP_.length;i+=3)OCUP.push([...TRP_[i],3]);
 reais=lerReais();{const M=new Map(FUNDO_REAL.split(' ').map(l=>{const a=l.split(',').map(Number);return[a[0]+'_'+a[1],a[2]/10]}));let n=0;for(const r of reais)for(const[a,b]of[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const e=M.get((round(r.x*10)+a)+'_'+(round(r.z*10)+b));if(e){r.d+=e;r.x-=sin(r.A)*e/2;r.z-=cos(r.A)*e/2;r.area=r.w*r.d;n++;break}}window.__fundo=n}yield;
 C=[...reais.filter(r=>!TIRA_REAL.has(r.id)&&!TIRA_MORRO.has(r.id)),...lerCasas(L).filter(o=>o.predio||!FORA_REAIS.has(o.id)&&!TIRA_SAT.has(o.id)&&!reais.some(r=>abs(r.x-o.x)+abs(r.z-o.z)<40&&(dentroDe(r,o.x,o.z,.5)||dentroDe(o,r.x,r.z))))].filter(o=>L.dentro(o.x,o.z,4)&&livre(o.x,o.z,min(o.w,o.d)/2)&&sdf(o.x,o.z)>1.5&&!noLote(o.x,o.z)&&(o.predio||!semCasaMen(o)&&(o.real||!semCasaMorro(o))));
 /* o conjunto continua no alto, depois do ponto final: o que o satélite mostra ali são alas de bloco, não casas */
 for(const o of C)if(!o.predio&&!o.real&&dentro(MEN_ALTO,o.x,o.z)){o.x+=1.7;o.z-=1.7;const g=o.area>34;o.predio=[0,0,o.w,o.d,0,g?4:3,'bloco',o.id%3,g?1+o.id%4:5]}}
 else{C=[];const T=L.d.casas.split(' '),pd=130;for(let i=0;i<T.length;i+=pd){yield;for(const o of lerCasas(L,T.slice(i,i+pd),i,i+pd>=T.length))if(L.dentro(o.x,o.z,4)&&livre(o.x,o.z,min(o.w,o.d)/2)&&sdf(o.x,o.z)>1.5)C.push(o)}}
 yield;
 // recua quem invade a calçada
 for(const o of C){if(++nc%40===0)yield;if(o.predio)continue;if(o.e<1.95&&o.tel!==3){const r=min(1.95-o.e,o.d*.4);o.d-=r;o.x-=sin(o.A)*r/2;o.z-=cos(o.A)*r/2;o.f=[o.x+sin(o.A)*o.d/2,o.z+cos(o.A)*o.d/2];o.e=sdf(...o.f);o.area=o.w*o.d}for(const s of[-1,1]){const L=loc(o.x,o.z,o.A),p=L(s*o.w/2,0,o.d/2),e=sdf(p[0],p[2]);if(e<1.6){const r=min(1.7-e,o.w*.3);o.w-=r;const q=L(-s*r/2,0,0);o.x=q[0];o.z=q[2];o.area=o.w*o.d}}}
 for(const o of C)if(o.esp!=='pf'){if(++nc%12===0)yield;foraDaRua(o)}
 C=C.filter(o=>o.w>2.4&&o.d>2.4&&sdf(o.x,o.z)>1.5);
 // comércios reais nos seus números
 let lj;if(bo){for(const[px,py,r]of CONF){if(reais.some(q=>dentroDe(q,wx(px),wz(py),4)))continue;let b=13,B=null;for(const o of C){if(o.predio||o.conf||o.tel===3||o.area<30)continue;const v=hypot(o.x-wx(px),o.z-wz(py));if(v<b){b=v;B=o}}if(B){B.conf=r;if(r.loja)B.loja=r.loja}}
  CASAS=C;const PF=mercadoPF();C=CASAS;lj=COMERCIO.map((q,i)=>i);lj.pf=PF}else lj=(L.d.comercio||[]).map(q=>COMERCIO.push(q)-1);
 nc=0;for(const i of lj){if(!bo&&++nc%6===0)yield;const q=COMERCIO[i];if(q[5]){q.casa=q[5]();continue}let B=bo?i?C.find(o=>o.conf?.biz===i):lj.pf:null;
  if(!B&&!q[4])continue;if(!B){const x=wx(q[4][0]),z=wz(q[4][1]);let b=99;for(const o of C){if(o.biz||o.predio||o.tel===3||o.area<18||o.e>14||o.conf&&(o.conf.placa||o.conf.biz!=null))continue;let v=foraCaixa(o,x,z)+hypot(o.f[0]-x,o.f[1]-z)*.12+(o.area<30?1.5:0);if(v>=16||v>=b)continue;/* loja não fica nos fundos, com outra construção na frente da porta */v+=max(0,tapada(o,C)-1)*4;if(v<b){b=v;B=o}}
   if(B&&tapada(B,C)>2)for(const g of[PI/2,-PI/2,PI]){const T={x:B.x,z:B.z,A:B.A+g,w:g===PI?B.w:B.d,d:g===PI?B.d:B.w};T.f=[T.x+sin(T.A)*T.d/2,T.z+cos(T.A)*T.d/2];if(tapada(T,C,B)<2&&sdf(T.f[0]+sin(T.A)*1.5,T.f[1]+cos(T.A)*1.5)<14){Object.assign(B,{A:T.A,w:T.w,d:T.d,f:T.f,e:sdf(...T.f)});break}}}
  if(B){B.biz={nome:q[0],i};B.loja=1;q.casa=B}}
 yield;
 // casa que não deu para conferir na rua: recebe o jeito de uma casa conferida do Borboleta, com o mesmo tipo de telhado
 if(!JEITOS){JEITOS=[[],[]];for(const r of reais){const c=r.conf,l=REAIS_TXT.get(r.id);if(!l||c.placa||c.biz!=null||c.lj===5||c.and>3||r.w<4.5)continue;JEITOS[c.teto==='T'||c.teto==='A'?1:0].push([l,c.and,r.w,c.cru||c.base===1||c.base===5||c.base===7?1:0])}}
 /* casinha geminada de condomínio (15 no lugar dos andares): todas do mesmo projeto, só muda a cor da parede e a janela */
 if(!bo)for(const o of C)if(o.gem){o.conf=leEstilo('1 '+['f1eadb','efe6d2','f4f0e6','ead9bc','e6e2d6'][floor(hsh(o.id,31)*5)]+' T w'+[28,30,2][floor(hsh(o.id,33)*3)]+' p14 L0');o.and=1;o.loja=0;o.tipico=1;coberta(o)}
 const fino=L.d?.fino||0;for(const o of C){if(o.real||o.predio||o.conf||o.biz||o.loja||o.tel===3||o.e>=7||o.area<26)continue;if(++nc%60===0)yield;const P=JEITOS[o.tel===0?1:0];if(!P.length)continue;/* bairro de casas bem acabadas: menos tijolo à vista, quase nada acima de dois andares */const F=fino&&hsh(o.id,19)<fino?1:0;let B=null;for(let k=0;k<(F?14:6);k++){const q=P[floor(hsh(o.id*3+k,41)*P.length)],v=abs(q[2]-o.w)*.5+(o.area<40&&q[1]>2?9:0)+(o.area>90&&q[1]<2?1.5:0)+(F?q[3]*9+max(0,q[1]-2)*5:0);if(!B||v<B[1])B=[q,v]}const c=leEstilo(B[0][0].replace(/ m\d+:\S+/,''));if(F){c.limpo=1;c.cru=0;if(c.lat&&hsh(o.id,23)<.8)c.lat=0;if(hsh(o.id,37)<.75)c.cob=0}o.conf=c;o.and=c.and;o.loja=c.lj||0;o.tipico=1}
 /* rua de comércio: quase toda casa da frente tem porta de enrolar embaixo */
 if(L.d?.comerciais){const S_=new Set(L.d.comerciais);for(const o of C)if(!o.biz&&!o.predio&&!o.real&&o.tel!==3&&o.e<5.5&&o.area>40&&S_.has(RUAS[TRE[o.no.adj[0].t].rua][0])&&hsh(o.id,71)<.74){o.loja=1;if(o.and<2&&hsh(o.id,72)<.6)o.and=2}}
 if(bo)for(const o of C)if(!o.biz&&!o.predio&&!o.real&&o.e<4&&RUAS[TRE[o.no.adj[0].t].rua][0]==='Rua Irmão Menrado'&&o.no.x>wx(745)&&o.area>45&&hsh(o.id,3)<.45)o.loja=1;
 // obstáculos agora; paredes e telhados quando o jogador chegar perto
 for(const o of C){if(++nc%12===0)yield;if(o.tel===3)obra(o.x,o.z,()=>piscina(o));else tenta('casa',()=>poeCasa(o))}
 L.casas=C;CASAS=bo?C:CASAS.concat(C)}
function piscina(o){const L=loc(o.x,o.z,o.A),G=bloco(),y=alt(o.x,o.z)+.25;caixa(G,L,-o.w/2,o.w/2,-o.d/2,o.d/2,y-1.5,y,CEL.laje);G.sol.add(PR.box,mtx(o.x,y,o.z,0,o.A,0,o.w-.6,.04,o.d-.6),[.05,.42,.6])}
const ASSENTOS=[],ARV=[],LUZ=[];
/* marcas no chão: ficam inscritas na quadra e só são desenhadas de perto */
const MARC={quad(a,b,c,d,uv,cor){if(ALVO!==PN)registra(a[0],a[2],()=>ALVO.sol.quad(a,b,c,d,[0,0,0,0],cor))}};
function marcos(){obra(...POI.matriz,matriz);obra(...POI.luterana,luterana);obra(...POI.ubs,ubs);obra(CAMPO.x,CAMPO.z,campoBola);obra(...POI.antena,torreRadio);
 {const{x,z,a,y}=IGR,L=loc(x,z,a),C=lin('#f6f3ea').map(v=>v*.95),O=lin('#c8923f');/* na mesma quadra da igreja detalhada, senão uma some antes de a outra aparecer */delonge(...POI.matriz,G=>{const c=[.62,.60,.56],t=THREE.ShapeUtils.triangulateShape([...IGR.cerca,...IGR.fundo].map(p=>new THREE.Vector2(p[0],p[1])),[]),P=[...IGR.cerca,...IGR.fundo];for(const q of t){let[a,b,d]=q.map(i=>P[i]);if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])>0)[b,d]=[d,b];const e=p=>[p[0],y,p[1]];G.sol.quad(e(a),e(b),e(d),e(d),[0,0,0,0],c)}for(let i=0;i<IGR.cerca.length-1;i++){const p=IGR.cerca[i],q=IGR.cerca[i+1];G.sol.quad([q[0],y-1.4,q[1]],[p[0],y-1.4,p[1]],[p[0],y+.9,p[1]],[q[0],y+.9,q[1]],[0,0,0,0],[.5,.45,.38]);G.sol.quad([p[0],y-1.4,p[1]],[q[0],y-1.4,q[1]],[q[0],y+.9,q[1]],[p[0],y+.9,p[1]],[0,0,0,0],[.5,.45,.38])}
  caixaL(G,L,-6,6,-25.5,0,y-1,y+1.72,O,O,0,0,0);caixaL(G,L,-5.95,5.95,-25.5,0,y+1.72,y+7.35,C,C,0,0,0);telhado(G,L,-5.95,5.95,-25.5,.05,y+7.35,2.2,false,[1.22,1.02,.90],C);caixaL(G,L,-9.2,7.6,-32,-25.4,y-1.5,y+7.5,C,C,0,0,0);telhado(G,L,-9.2,7.6,-32,-25.4,y+7.5,1.5,false,[1.22,1.02,.90],C,1);caixaL(G,L,-9,3.4,-39.5,-31.9,y-2,y+6.9,C,C,0,0,0);caixaL(G,L,-1.82,1.82,-3.3,.34,y,y+14.3,C,C,0,0,0);const A=L(0,y+18.3,-1.5),q=[[-1.85,.4],[1.85,.4],[1.85,-3.35],[-1.85,-3.35]].map(([u,v])=>L(u,y+14.3,v));for(let i=0;i<4;i++)G.sol.quad(q[i],q[(i+1)%4],A,A,[0,0,0,0],[.50,.29,.18]);G.sol.quad(L(-1.3,y+2.1,.4),L(1.3,y+2.1,.4),L(1.3,y+5.5,.4),L(-1.3,y+5.5,.4),[0,0,0,0],[.06,.06,.07])});
  const x2=wx(905.6),z2=wz(258.7),A2=PI-.045,M=loc(x2,z2,A2);delonge(...POI.matriz,G=>{caixaL(G,M,-8.3,8.3,-4.7,4.7,y-2,y+6.5,C,C,3,3,60);telhado(G,M,-8.3,8.3,-4.7,4.7,y+6.6,1.7,true,[1.30,.98,.92],C)})}
 {const[x,z]=POI.luterana,y=PLAT[2].y+.1,L=loc(x,z,-1.2),C=lin('#f4efe2');delonge(x,z,G=>{caixaL(G,L,-4,4,-8,5,y-1,y+5.4,C,C,0,0,80);telhado(G,L,-4,4,-8,5,y+5.4,4.2,false,[.8,.72,.7]);caixaL(G,L,-1.6,1.6,4.6,7.8,y,y+9.6,C,C,0,0,0);const A=L(0,y+16.4,6.2),q=[[-1.6,7.8],[1.6,7.8],[1.6,4.6],[-1.6,4.6]].map(([u,v])=>L(u,y+9.6,v));for(let i=0;i<4;i++)G.sol.quad(q[i],q[(i+1)%4],A,A,[0,0,0,0],lin('#3d4a50'))})}
 {const[x,z]=POI.ubs,n=NOS[noPerto(x,z)],L=loc(x,z,atan2(n.x-x,n.z-z)),y=alt(x,z)+.2;delonge(x,z,G=>{caixaL(G,L,-7,7,-4,4,y-3,y+3.3,lin('#f1f3f4'));caixaL(G,L,-7.3,7.3,-4.3,5.6,y+3.3,y+3.75,lin('#2a66ad'),undefined,0,0,0)})}
 {const[x,z]=POI.antena,y=alt(x,z);delonge(x,z,G=>{for(let i=0;i<9;i++)for(const[a,b]of[[1,0],[0,1]]){const w=1.4-i*.13,c=i%2?[.8,.8,.8]:[.7,.12,.08];for(const s of[-1,1])G.sol.quad([x+a*w*s-b*.06,y+i*4,z+b*w*s-a*.06],[x+a*w*s+b*.06,y+i*4,z+b*w*s+a*.06],[x+a*w*s+b*.06,y+i*4+4,z+b*w*s+a*.06],[x+a*w*s-b*.06,y+i*4+4,z+b*w*s-a*.06],[0,0,0,0],c)}},1)}}
function luterana(){const[x,z]=POI.luterana,a=-1.2,y=PLAT[2].y+.1,G=bloco(x,z),L=loc(x,z,a),C=lin('#f4efe2');caixa(G,L,-6,6,-9,9,y-4,y,CEL.pedra);
  paredes(G,L,-4,4,-8,5,y,y+5.4,1,C,(s,k,i)=>s===0?CEL.reboco:i%2?CEL.vitral:CEL.reboco);telhado(G,L,-4,4,-8,5,y+5.4,4.2,false,[.8,.72,.7]);paredes(G,L,-1.6,1.6,4.6,7.8,y,y+9.6,3,C,(s,k)=>s===0&&k===0?CEL.portaIg:k===2?CEL.vitral:CEL.reboco);
  const p=L(0,0,6.2);G.sol.add(PR.pir,mtx(p[0],y+13,p[2],0,a,0,2.3,6.8,2.3),lin('#3d4a50'));G.sol.add(PR.box,mtx(p[0],y+17.1,p[2],0,a,0,.1,1.5,.1),[.85,.8,.6]);G.sol.add(PR.box,mtx(p[0],y+17.3,p[2],0,a,0,.8,.1,.1),[.85,.8,.6]);const q=L(0,0,0);colisor(q[0],q[2],a,4.1,8,y-4,y+9,'igreja')}
function ubs(){const[x,z]=POI.ubs,n=NOS[noPerto(x,z)],a=atan2(n.x-x,n.z-z),y=alt(x,z)+.2,G=bloco(x,z),L=loc(x,z,a);caixa(G,L,-7.6,7.6,-4.6,4.6,y-4,y,CEL.laje);paredes(G,L,-7,7,-4,4,y,y+3.3,1,lin('#f1f3f4'),(s,k,i,n)=>s===0?(i===2?CEL.vitrine:CEL.janelaB):CEL.janelaB);caixa(G,L,-7.3,7.3,-4.3,5.6,y+3.3,y+3.75,CEL.reboco,lin('#2a66ad'));colisor(x,z,a,7,4,y-4,y+3.7,'ubs')}
function campoBola(){const p=CAMPO,y=PLAT[0].y,G=bloco(p.x,p.z),L=loc(p.x,p.z,p.a),W=[.92,.92,.9],lh=(x0,x1,z0,z1)=>{const n=max(1,round(max(x1-x0,z1-z0)/4));for(let i=0;i<n;i++){const v=x1-x0>z1-z0,a=v?lerp(x0,x1,i/n):x0,b=v?lerp(x0,x1,(i+1)/n):x1,c=v?z0:lerp(z0,z1,i/n),d=v?z1:lerp(z0,z1,(i+1)/n),q=(x,z)=>{const r=L(x,0,z);r[1]=alt(r[0],r[2])+.035;return r};MARC.quad(q(a,d),q(b,d),q(b,c),q(a,c),[0,0,0,0],W)}},A=30,B=17.5,e=.06;
  lh(-A,A,-B-e,-B+e);lh(-A,A,B-e,B+e);lh(-A-e,-A+e,-B,B);lh(A-e,A+e,-B,B);lh(-e,e,-B,B);for(const s of[1,-1]){const a=s*A,b=s*(A-9);lh(min(a,b),max(a,b),-9-e,-9+e);lh(min(a,b),max(a,b),9-e,9+e);lh(b-e,b+e,-9,9);
   for(const k of[-3.2,3.2]){const q=L(s*A,0,k);G.sol.add(PR.cil6,mtx(q[0],y+1.2,q[2],0,0,0,.06,2.4,.06),[.95,.95,.95])}const q=L(s*A,0,0);G.sol.add(PR.cil6,mtx(q[0],y+2.4,q[2],PI/2,p.a,0,.06,6.4,.06),[.95,.95,.95])}
  for(let i=0;i<32;i++){const t=i/32*2*PI,u=(i+1)/32*2*PI,q=(a,r)=>{const k=L(cos(a)*r,0,sin(a)*r);k[1]=alt(k[0],k[2])+.035;return k};MARC.quad(q(u,6.1),q(t,6.1),q(t,5.98),q(u,5.98),[0,0,0,0],W)}
  for(const[a,b]of[[-33,-20],[33,-20]]){const q=L(a,0,b);G.sol.add(PR.cil6,mtx(q[0],y+6,q[2],0,0,0,.14,14,.14),[.6,.6,.6]);G.sol.add(PR.box,mtx(q[0],y+12.8,q[2],0,p.a,0,2.4,.8,.3),[.85,.85,.8]);colisor(q[0],q[2],0,.2,.2,y-1,y+13,'poste')}}
function torreRadio(){const[x,z]=POI.antena,y=alt(x,z),G=bloco(x,z);for(let i=0;i<9;i++)for(let k=0;k<4;k++){const w=1.5-i*.13,s=[[1,1],[1,-1],[-1,-1],[-1,1]][k];G.sol.add(PR.box,mtx(x+s[0]*w,y+i*4+2,z+s[1]*w,0,0,0,.1,4.05,.1),i%2?[.8,.8,.8]:[.7,.12,.08]);G.sol.add(PR.box,mtx(x+(k%2?0:s[0]*w),y+i*4,z+(k%2?s[1]*w:0),0,k%2?0:PI/2,0,w*2,.07,.07),[.6,.6,.6])}colisor(x,z,0,1.6,1.6,y-2,y+36,'antena')}
function poste(x,y,z,dx,dz,tr){if(COLIDE)LAMPS.push([x+dz*1.95,y+7.22,z-dx*1.95]);const G=ALVO,an=atan2(dx,dz),PC=[.56,.54,.51];G.sol.add(PR.cil6,mtx(x,y+4.4,z,0,0,0,.13,9.4,.13),PC);G.sol.add(PR.box,mtx(x,y+8.7,z,0,an,0,1.9,.11,.11),[.4,.32,.25]);G.sol.add(PR.box,mtx(x+dz*.95,y+7.2,z-dx*.95,0,an,.12,1.9,.06,.06),[.6,.6,.6]);G.sol.add(PR.box,mtx(x+dz*1.95,y+7.32,z-dx*1.95,0,an,0,.55,.12,.24),[.85,.85,.8]);if(tr)G.sol.add(PR.cil,mtx(x+dx*.4,y+7.6,z+dz*.4,0,0,0,.3,.9,.3),[.5,.52,.52]);
    }
/* faixa amarela do meio: uma fita só por rua, em curva lisa, sem quina nem falha nas emendas */
function faixaAmarela(linhas){for(const q in linhas){const nr=RUAS[q][0],L=linhas[q],hw=RUAS[q][1],mu=RUAS[q][4],cf=mu?[.74,.74,.72]:[.62,.40,.10],ct=/Menini|Guilherme/.test(nr)&&hw>3.2;if(!(hw>4||ct))continue;
  // junta os trechos em sequências
  const seq=[];let c=null;for(const t of L){if(c&&c[c.length-1]===t.a)c.push(t.b);else seq.push(c=[t.a,t.b])}
  for(const l of seq){const P=l.map(i=>[NOS[i].x,NOS[i].z]),R_=[];let s=0;for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],d=P[i+1],e=P[min(P.length-1,i+2)],n=max(1,round(hypot(d[0]-b[0],d[1]-b[1])/1.4));for(let k=i?1:0;k<=n;k++){const t=k/n,x=crv(a[0],b[0],d[0],e[0],t),z=crv(a[1],b[1],d[1],e[1],t);if(R_.length)s+=hypot(x-R_[R_.length-1][0],z-R_[R_.length-1][1]);R_.push([x,z,s,lerp(NOS[l[i]].hw,NOS[l[i+1]].hw,t)])}}
   for(let r=0;r<3;r++)for(let i=1;i<R_.length-1;i++){R_[i][0]=R_[i][0]*.5+(R_[i-1][0]+R_[i+1][0])*.25;R_[i][1]=R_[i][1]*.5+(R_[i-1][1]+R_[i+1][1])*.25}
   const livre_=p=>![...RODAS,ILHA].some(r=>hypot(wx(r[0])-p[0],wz(r[1])-p[1])<r[3]-.5),lado=i=>{const a=R_[max(0,i-1)],b=R_[min(R_.length-1,i+1)],m=hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/m,(b[0]-a[0])/m]},w=.06;
   for(let i=0;i<R_.length-1;i+=6){const f=min(R_.length-1,i+6),m=R_[floor((i+f)/2)],des=(G,e,pas)=>{for(let k=i;k<f;k+=pas){const j=min(f,k+pas),a=R_[k],b=R_[j];if(!livre_(a)||!livre_(b))continue;const n=lado(k),o=lado(j),p=(q,v,s)=>{const X=q[0]+v[0]*s,Z=q[1]+v[1]*s;return[X,alt(X,Z)+e,Z]},risca=(u,t,c)=>G.sol.quad(p(a,n,u+w),p(b,o,t+w),p(b,o,t-w),p(a,n,u-w),[0,0,0,0],c);
    if(mu){/* mão única: linha cheia na beira de dentro e tracejado entre as faixas */risca(.45-a[3],.45-b[3],cf);if((a[2]%10)<4.4)for(const v of a[3]>5.4?[-1/3,1/3]:[0])risca(a[3]*v,b[3]*v,cf);continue}
    if(!ct&&(a[2]%5.4)>3.2)continue;risca(0,0,cf)}};registra(m[0],m[1],()=>des(ALVO,.03,1));delonge(m[0],m[1],G=>des(G,.07,ct?6:1))}}}}
/* nos trevos (contornos "aberto" do bairro) não há poste nem placa no meio */
const noTrevo=(L,x,z)=>!!L.d?.aberto&&L.d.aberto.some(p=>dentro(p,x/K+675,z/K+440));
function* mobiliario(L){
 const fios=[],bo=L.z==='bo';
 const linhas={};L.tre.forEach(t=>(linhas[t.rua]||(linhas[t.rua]=[])).push(t));
 for(const q in linhas){yield;let falta=10,ult=null;for(const t of linhas[q]){const a=NOS[t.a],b=NOS[t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len;let u=0;
   while(u+falta<t.len){u+=falta;falta=30;const D=t.hw+.55,x=a.x+dx*u-dz*D,z=a.z+dz*u+dx*D;if(sdf(x,z)<.3||noPatio(x,z)||noTrevo(L,x,z)){ult=null;falta=8;continue}if(noObra(x,z,2.4)){falta=8;continue}const y=alt(x,z);
    const tr=R()<.22;(L.poD||(L.poD=[])).push([x,y,z]);obra(x,z,()=>{poste(x,y,z,dx,dz,tr);colisor(x,z,0,.17,.17,y-1,y+9,'poste')});delonge(x,z,G=>{for(const[a,b]of[[.12,0],[0,.12]])G.sol.quad([x-a,y-.2,z-b],[x+a,y-.2,z+b],[x+a,y+9.1,z+b],[x-a,y+9.1,z-b],[0,0,0,0],[.56,.54,.51]);G.sol.quad([x-dz*.95,y+8.6,z+dx*.95],[x+dz*.95,y+8.6,z-dx*.95],[x+dz*.95,y+8.8,z-dx*.95],[x-dz*.95,y+8.8,z+dx*.95],[0,0,0,0],[.4,.32,.25])},1);const pt=[x,y,z,dx,dz];if(ult&&hypot(ult[0]-x,ult[2]-z)<48)POSTES_.push([ult,pt]);if(ult&&hypot(ult[0]-x,ult[2]-z)<48)for(const[o,h]of[[-.85,8.8],[0,8.85],[.85,8.8],[.1,6.7],[.15,6.4]]){const A=[ult[0]-ult[4]*o,ult[1]+h,ult[2]+ult[3]*o],B=[x-dz*o,y+h,z+dx*o];let p=A;for(let k=1;k<=6;k++){const s=k/6,n=[lerp(A[0],B[0],s),lerp(A[1],B[1],s)-sin(s*PI)*(h>8?.55:.85),lerp(A[2],B[2],s)];fios.push(...p,...n);p=n}}ult=pt}
   falta-=t.len-u;
  }}
 yield;yield* cabos(fios,L);if(bo)for(const v of FIOS_M)fios.push(v);yield;yield*etapaG('fios',malhaFios(fios,L));yield;for(const q in linhas){faixaAmarela({[q]:linhas[q]});yield}
 // faixas de pedestre perto dos marcos
 for(const k of bo?['matriz','luterana','ubs','padaria']:[]){const t=L.tre.map((t,i)=>[t,(NOS[t.a].x-POI[k][0])**2+(NOS[t.a].z-POI[k][1])**2]).filter(t=>t[0].hw>3.5).sort((a,b)=>a[1]-b[1])[0][0],a=NOS[t.a],b=NOS[t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len;for(let e=-t.hw+.5;e<t.hw-.4;e+=1){const p=(s,o)=>{const X=a.x+dx*s-dz*o,Z=a.z+dz*s+dx*o;return[X,alt(X,Z)+.032,Z]};for(const[s0,s1]of[[1.4,2.9],[2.9,4.4]])MARC.quad(p(s0,e+.5),p(s1,e+.5),p(s1,e),p(s0,e),[0,0,0,0],[.85,.85,.83])}}
 rotatorias(L);if(bo)pintura();
 // placas com o nome das ruas
 for(const q in linhas){const l=linhas[q];for(const[t,fim]of[[l[0],0],[l[l.length-1],1]]){const a=NOS[fim?t.b:t.a],b=NOS[fim?t.a:t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len;let ok=false;for(let s=6;s<26&&!ok;s+=2){const x=a.x+dx*s-dz*(t.hw+.5),z=a.z+dz*s+dx*(t.hw+.5);if(sdf(x,z)<.3||sdf(x,z)>1.6||noPatio(x,z)||noTrevo(L,x,z))continue;ok=true;const y=alt(x,z);registra(x,z,()=>ALVO.sol.add(PR.cil6,mtx(x,y+1.3,z,0,0,0,.035,2.7,.035),[.6,.6,.6]));const X=dx*.9,Z=dz*.9,k=-dz*.012,w=dx*.012,n='rua'+nomeRua(q,x,z);LETREIROS.push([[x-X+k,y+2.25,z-Z+w],[x+X+k,y+2.25,z+Z+w],[x+X+k,y+2.6,z+Z+w],[x-X+k,y+2.6,z-Z+w],n],[[x+X-k,y+2.25,z+Z-w],[x-X-k,y+2.25,z-Z-w],[x-X-k,y+2.6,z-Z-w],[x+X-k,y+2.6,z+Z-w],n])}}}
}
/* ================= VEGETAÇÃO ================= */
const ESPS=['carv','freixo','arbusto','palmeira','banana'],ARVS=[];let tufos,tuX=1e9,tuZ=0,tuQ=-1,pertos=[],aX=1e9,aZ=0,aQ=-1;const AGR=new Map();
function* vegetacao(L){const bo=L.z==='bo';
 const pts=[],pousa=(X,Z,m,r)=>!noParque(X,Z)&&!noObra(X,Z,1)&&!([...RODAS,ILHA].some(q=>hypot(wx(q[0])-X,wz(q[1])-Z)<q[3]+(q[2]>3?15:6))||sdf(X,Z)<(m?3.4:2.7)||noCampo(X,Z,3)||semPlanta(X,Z)||noLote(X,Z)&&hsh(round(X),round(Z))>.40||noSolido(X,alt(X,Z)+1,Z)||empurra({x:X,z:Z},r,alt(X,Z)));
 /* cada árvore no lugar onde a copa aparece na foto de satélite; se o tronco cair na rua, na calçada ou dentro de uma casa, vai para o ponto livre mais perto, ou não entra */
 {const A=L.arv.arvores,[ox,oz,es=40]=L.arv.o||[0,0],VZ=[[0,0]];for(const r of[1.2,2.4,3.4])for(let i=0;i<8;i++)VZ.push([cos(i*PI/4)*r,sin(i*PI/4)*r]);for(let i=0;i<A.k.length;i++){if(i%160===0)yield;const x=A.x[i]/es+ox,z=A.z[i]/es+oz,q=A.k[i]&15,e=q%5,m=q>4?1:0,s=.42+(A.k[i]>>4)*.08;if(!L.dentro(x,z,3))continue;for(const[a,b]of VZ)if(pousa(x+a,z+b,0,e===2?.45:.6)){pts.push([x+a,z+b,e,s,m]);break}}}
 L.arv=null;for(const p of PLANTAS)if(L.dentro(p[0],p[1]))pts.push(p);PLANTAS.length=0;
 if(bo)for(const p of mataFora())pts.push(p);
 if(!pertos.length)matasPerto();
 // árvores de longe: placas voltadas para a câmera
 const vis=[];L.arvs=[];let nv=0;for(const p of pts){if(++nv%400===0)yield;p.y=p[4]===2?bordaAlt(p[0],p[1]):alt(p[0],p[1])-.1+(p[5]||0);vis.push(p);if(p[4]<2){ARVS.push(p);L.arvs.push(p);p.id=ARVS.length;p.f=p.vai=0;const q=floor(p[0]/20)*4096+floor(p[1]/20);(AGR.get(q)||AGR.set(q,[]).get(q)).push(p);if(p[2]!==2)colisor(p[0],p[1],0,.2*p[3],.2*p[3],p.y-1,p.y+4,'arvore')}}
 yield;yield* placasArv(vis,L);yield* sombrasArv(L)}
/* o que fica fora dos bairros: mata espalhada nas bordas do mapa */
function mataFora(){const l=[],D=new Int8Array((NQX+12)*(NQZ+12)).fill(9),w=NQX+12;let f=[];for(let j=0;j<NQZ;j++)for(let i=0;i<NQX;i++)if(QDONO[i+j*64]){D[(j+6)*w+i+6]=0;f.push((j+6)*w+i+6)}for(let d=1;d<6;d++){const g=[];for(const k of f)for(const e of[1,-1,w,-w]){const q=k+e;if(q>=0&&q<D.length&&D[q]===9&&abs(q%w-k%w)<2){D[q]=d;g.push(q)}}f=g}
 for(let i=0;i<60000&&l.length<3200;i++){const k=floor(R()*D.length),d=D[k];if(d<1||d>5||R()>(1.05-d/6)**1.7)continue;l.push([X0+(k%w-6+R())*QL,Z0+(floor(k/w)-6+R())*QL,R()<.65?0:1,1+R()*.6,2])}return l}
/* árvores de perto: malha de verdade em duas versões, completa e média */
function matasPerto(){
 const mat=new THREE.MeshStandardMaterial({map:TX.arv,alphaTest:.42,side:2,roughness:.85});mat.userData={tipo:'arv',folha:1};
 const N=[84,64,48,28,40];ESPS.forEach((k,i)=>{const d=BARV[k];if(!d)return;const lod=[0,1].map(q=>{const g=geoDe(d,{ao:new THREE.BufferAttribute(d.o,1,true)}),o=new THREE.InstancedMesh(g,mat,N[i]);g.setAttribute('iF',new THREE.InstancedBufferAttribute(new Float32Array(N[i]).fill(1),1));o.userData.lod=q;o.userData.lodSombra=2;o.count=0;o.frustumCulled=false;o.castShadow=false;cena.add(o);return o});pertos[i]={lod,n:[0,0],max:N[i]}});
 // capim
 {const[c,g]=cv(128);for(let i=0;i<70;i++){const x=10+R()*108,h=45+R()*75;g.strokeStyle=`hsl(${60+R()*28},${30+R()*16}%,${26+R()*24}%)`;g.lineWidth=1.5+R()*2;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x,128-h*.6,x+(R()-.5)*45,128-h);g.stroke()}TX.tufo=tex(c,false)}
 const T=new Geo;for(const a of[0,1.05,2.1]){const c=cos(a)*.5,s=sin(a)*.5;T.quad([-c,-.05,-s],[c,-.05,s],[c,.46,s],[-c,.46,-s],[0,0,1,1],BR);for(let i=0;i<4;i++){const o=T.n.length-3-i*3;T.n[o]=0;T.n[o+1]=1;T.n[o+2]=0}}
 const mc=new THREE.MeshStandardMaterial({map:TX.tufo,alphaTest:.4,side:2,roughness:1});mc.userData={tipo:'capim',folha:1};
 tufos=new THREE.InstancedMesh(T.build(),mc,NIVEL[2].tufo);tufos.frustumCulled=false;tufos.receiveShadow=true;cena.add(tufos);
}
/* um desenho por pedaço de 768 m, para não pintar a mata que está atrás de você. Cada árvore são 4 pontos; a ordem delas muda conforme
   você anda, das mais perto para as mais longe, porque o que fica escondido atrás de outra copa não precisa ser pintado */
let IMPM=null;const PLACA_V=[];function* placasArv(l,L){if(!IMPM){const mi=new THREE.MeshStandardMaterial({roughness:1,side:2});mi.userData={tipo:'imp',folha:1};IMPM=matDe(mi);S.setRenderingOrder(0,null,(a,b)=>{const A=a.getMesh(),C=b.getMesh();return(A.material?.uniqueId||0)-(C.material?.uniqueId||0)||(A._dp||0)-(C._dp||0)||A.uniqueId-C.uniqueId},null)}const G=new Map();for(const p of l){const k=floor(p[0]/768)*256+floor(p[1]/768);(G.get(k)||G.set(k,[]).get(k)).push(p)}
 for(const l of G.values()){const n=l.length,b=new ArrayBuffer(n*96),f=new Float32Array(b),u=new Uint8Array(b),a=[1e9,1e9,1e9],c=[-1e9,-1e9,-1e9],P=new Float32Array(n*2),F=B.VertexBuffer;l.forEach((p,i)=>{const g=(BARV[ESPS[p[2]]]||{r:3}).r*p[3],id=p.id&&p.id<=fvDados.length?p.id:0;P[i*2]=p[0];P[i*2+1]=p[1];for(let k=0;k<4;k++){const o=(i*4+k)*6;f[o]=p[0];f[o+1]=p.y;f[o+2]=p[1];u[o*4+12]=k;u[o*4+13]=p[2];f[o+4]=g;f[o+5]=id}a[0]=min(a[0],p[0]-9);a[1]=min(a[1],p.y-2);a[2]=min(a[2],p[1]-9);c[0]=max(c[0],p[0]+9);c[1]=max(c[1],p.y+20);c[2]=max(c[2],p[1]+9)});
  yield;const m=new B.Mesh('placas',S),buf=new B.Buffer(eng,new Uint8Array(b),false,24,false,false,true),V=(k,offset,size,type)=>new F(eng,buf,k,{offset,size,stride:24,type,normalized:false,useBytes:true}),g=new B.Geometry('placas',S,undefined,false);g.setVerticesBuffer(V('iK',12,4,F.UNSIGNED_BYTE));g.setVerticesBuffer(V('iG',16,2,F.FLOAT));g.setVerticesBuffer(V('position',0,3,F.FLOAT),n*4);
  const I=m._I=n*4<65536?new Uint16Array(n*6):new Uint32Array(n*6);for(let i=0;i<n;i++)I.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);g.setIndices(I,n*4,true);g.applyToMesh(m);buf._data=null;g._positions=null;m._P=P;m._ox=1e9;m._oz=0;
  m.material=IMPM;m.hasVertexAlpha=false;PLACA_V.push(m);m.setBoundingInfo(new B.BoundingInfo(new B.Vector3(...a),new B.Vector3(...c)));m.doNotSyncBoundingInfo=true;m.isPickable=false;m.freezeWorldMatrix();m.isVisible=L.vis!==0;L.malhas.push(m);SOME.push({m,L,R:LEVE?[1000,1250,1500][CFG.qual]:9e3,cx:m._cx=[a[0],a[2],c[0],c[2]]});yield}}
/* um pedaço por vez: o que está mais desarrumado em relação a onde você está */
const CONTA_=new Uint32Array(1025);let CHAVE_=new Uint16Array(4096);
function ordenaPlacas(x,z){let b=null,w=1;for(const m of PLACA_V){if(!m.isVisible)continue;const c=m._cx,d=m._dp=hypot(max(c[0]-x,0,x-c[2]),max(c[1]-z,0,z-c[3])),v=hypot(x-m._ox,z-m._oz)/(14+d*.16);if(v>w){w=v;b=m}}if(!b)return;
 const P=b._P,n=P.length>>1,I=b._I,c=b._cx,far=hypot(max(x-c[0],c[2]-x),max(z-c[1],c[3]-z))+1,e=1023/far;b._ox=x;b._oz=z;if(CHAVE_.length<n)CHAVE_=new Uint16Array(n*1.3|0);CONTA_.fill(0);for(let i=0;i<n;i++){const u=P[i*2]-x,v=P[i*2+1]-z,k=sqrt(u*u+v*v)*e|0;CHAVE_[i]=k;CONTA_[k+1]++}for(let k=1;k<1025;k++)CONTA_[k]+=CONTA_[k-1];
 for(let i=0;i<n;i++){let o=CONTA_[CHAVE_[i]]++*6;const a=i*4;I[o++]=a;I[o++]=a+1;I[o++]=a+2;I[o++]=a;I[o++]=a+2;I[o]=a+3}b.updateIndices(I,0,true)}
/* sombra das árvores: uma placa em pé virada para o sol, com o recorte da copa. Todas de uma vez, no mapa do bairro (03e_sombra.js) */
let SOMAT=null;function* sombrasArv(L){if(!SOMAT){const r=PECAS.letra({map:TX.imp,alphaTest:.45});r.corte=.45;SOMAT=fazMat(r,{dois:1})}const P=[[],[],[],[],[]];for(const p of L.arvs)P[p[2]].push(p);for(let i=0;i<5;i++){if(!BARV[ESPS[i]]||!P[i].length)continue;yield;const m=new B.Mesh('sa'+i,S),d=new B.VertexData(),u0=(i%3+.01)/3,u1=(i%3+.99)/3,f=floor(i/3)+1,v0=1-(f-.01)/2,v1=1-(f-.99)/2;d.positions=[-1,-.1,0,1,-.1,0,1,1.9,0,-1,1.9,0];d.normals=[0,0,1,0,0,1,0,0,1,0,0,1];d.uvs=[u0,v0,u1,v0,u1,v1,u0,v1];d.indices=[0,1,2,0,2,3];d.applyToMesh(m);m.material=SOMAT;m.layerMask=0x10000000;m.isPickable=false;m.alwaysSelectAsActiveMesh=true;m._a=P[i];m._L=L;m._velho=1;m._M=new Float32Array(P[i].length*16);m.thinInstanceSetBuffer('matrix',m._M,16,false);m.thinInstanceCount=0;m._e=i;SOMARV.push(m);if(loteA(L,cam.position.x,cam.position.z)<820)solArv(m)}sujaRua=1;if(SB.bairro)SB.bairro.suja=1}
const bordaAlt=(x,z)=>{const o=hypot(max(0,X0-x,x-X1),max(0,Z0-z,z-Z1));return bruto(clamp(x,X0,X1),clamp(z,Z0,Z1))+(fbm(x*.0032+9,z*.0032+9,0,4)-.42)*230*sst(0,900,o)-3.2};
/* perto, malha de verdade; longe, placa. A troca é árvore por árvore, pontilhada, e nenhuma fica sem desenho: quem não couber na lista continua como placa */
let arvS=[],arvM=0;
function vegTick(x,z,dt=0){const nv=NV(),RR=nv.arv;
 if(hypot(x-aX,z-aZ)>1.5||aQ!==CFG.qual){aX=x;aZ=z;aQ=CFG.qual;const c=[0,0,0,0,0],l=[],novo=new Set(),R3=RR+4;for(let i=floor((x-R3)/20);i<=floor((x+R3)/20);i++)for(let j=floor((z-R3)/20);j<=floor((z+R3)/20);j++)for(const p of AGR.get(i*4096+j)||[]){const d=p.d=hypot(p[0]-x,p[1]-z);if(d<(p.vai?R3:RR)&&p.id<=fvDados.length)l.push(p)}
  l.sort((a,b)=>a.d-b.d);for(const p of l){const q=pertos[p[2]];if(!q||c[p[2]]>=q.max-14)continue;c[p[2]]++;novo.add(p)}for(const p of arvS)if(!novo.has(p))p.vai=0;for(const p of novo)if(!p.vai){p.vai=1;if(!arvS.includes(p))arvS.push(p)}arvM=1}
 let mx=0;for(const p of arvS)if(p.f!==p.vai){p.f=dt>0?clamp(p.f+(p.vai?1:-1)*dt/.4,0,1):p.vai;fvDados[p.id-1]=round(p.f*255);mx=1}
 if(mx)texFv.update(fvDados);if(mx||arvM){arvM=0;arvS=arvS.filter(p=>p.vai||p.f>0).sort((a,b)=>a.d-b.d);for(const p of pertos)if(p)p.n[0]=p.n[1]=0;for(const p of arvS){const q=pertos[p[2]],k=p.k=p.d<(p.k===0?11:9)?0:1;if(q.n[k]>=q.max)continue;const s=p[3],o=q.lod[k],n=q.n[k]++;o.setMatrixAt(n,mtx(p[0],p.y,p[1],0,p[0]*7,0,s,s,s));o.geometry.attributes.iF.array[n]=p.f}
  for(const p of pertos)if(p)p.lod.forEach((o,k)=>{o.count=p.n[k];o.instanceMatrix.needsUpdate=true;o.geometry.attributes.iF.needsUpdate=true})}
 if(!tufos)return;const mt=nv.tufo;tufos.visible=mt>0;if(!mt||hypot(x-tuX,z-tuZ)<4&&tuQ===CFG.qual)return;tuX=x;tuZ=z;tuQ=CFG.qual;let n=0;
 /* mato que nasce sozinho: na junta do asfalto com a guia e no pé do muro */
 {const c=.8,R2=13.5,lim=min(170,mt*.2|0);for(let j=floor((z-R2)/c);j<=(z+R2)/c&&n<lim;j++)for(let i=floor((x-R2)/c);i<=(x+R2)/c&&n<lim;i++){const h=hsh(i*5+3,j*7+1);if(h>.34)continue;let X=(i+hsh(i,j+41))*c,Z=(j+hsh(i+41,j))*c;if(hypot(X-x,Z-z)>R2)continue;const e=sdf(X,Z);if(e<-.42||e>2.9||noPatio(X,Z)||naTrilha(X,Z))continue;const gx=(sdf(X+.2,Z)-sdf(X-.2,Z))*2.5,gz=(sdf(X,Z+.2)-sdf(X,Z-.2))*2.5;let k;if(e<.38){if(h>.22)continue;X-=gx*(e+.05);Z-=gz*(e+.05);k=.13+h*.55}else if(e>1.2){let t=0;for(const q of[.12,.24,.36,.48,.60])if(noSolido(X+gx*q,alt(X,Z)+.3,Z+gz*q)){t=q;break}if(!t)continue;X+=gx*(t-.10);Z+=gz*(t-.10);k=.16+h*.75}else continue;tufos.setMatrixAt(n++,mtx(X,alt(X,Z)-.01,Z,0,h*90,0,k,k*(.7+hsh(i,j+7)*.8),k))}}
 const s=1.15,r=(mt>900?24:16)+4;for(let j=floor((z-r)/s);j<(z+r)/s&&n<mt;j++)for(let i=floor((x-r)/s);i<(x+r)/s&&n<mt;i++){const h=hsh(i,j);if(h<.3)continue;const X=(i+hsh(i,j+99))*s,Z=(j+hsh(i+99,j))*s;if(hypot(X-x,Z-z)>r||sdf(X,Z)<2.3||SOLO[clamp(floor((Z-Z0)/LZ*SOLO_H),0,SOLO_H-1)*SOLO_W+clamp(floor((X-X0)/LX*SOLO_W),0,SOLO_W-1)]>1||noCampo(X,Z)||semCapim(X,Z)||noSolido(X,alt(X,Z)+.3,Z))continue;const k=.5+h*.8;tufos.setMatrixAt(n++,mtx(X,alt(X,Z),Z,0,h*40,0,k*1.1,k*(.32+hsh(i,j+7)*.55),k*1.1))}tufos.count=n;tufos.instanceMatrix.needsUpdate=true}
