/* ================= OBJETOS DA RUA =================
   Lixeira de ferro, saco de lixo, caixa, engradado, pneu, tambor: modelos prontos (Poly Haven, CC0) espalhados na calçada de cada bairro, sempre nos
   mesmos lugares. Tudo que é solto voa quando leva carro, tiro, chute ou explosão, rola, bate no muro e para deitado. Só existe perto do jogador. */
/* r: meia largura para encostar · m: peso · f: fixo no chão · n: quantos cabem na tela · s: som · z: eixo em que nunca volta a ficar de pé */
const OBJT={lixeira:{r:.38,m:9,n:40,s:'m',z:1,so:.17},saco:{r:.27,m:5,n:72,s:'p'},caixa:{r:.24,m:2,n:44,s:'c',inc:1},engradado:{r:.20,m:2.5,n:44,s:'c',inc:1},pneu:{r:.30,m:8,n:26,s:'p',so:.26},caixote:{r:.42,m:12,n:14,s:'c',inc:1},tambor:{r:.33,m:20,n:14,s:'m'},botijao:{r:.18,m:14,n:12,s:'m'},barreira:{r:.60,m:60,n:8,s:'k',inc:1},armario:{r:.28,f:1,n:10,h:1.12},armario2:{r:.46,f:1,n:10,h:1.12},bueiro:{r:0,f:1,n:14,chao:1},cone:{r:.17,m:1.6,n:14,s:'p',so:.2},carrinho:{r:.42,m:13,n:12,s:'m',inc:1,so:.4}},OBN=Object.keys(OBJT);
const OJ={x:[],y:[],z:[],r:[],t:[],sm:0,g:new Map(),mov:new Map(),px:1e9,pz:0,R:44,suja:1,ok:0,M:{},cap:0},obCel=(x,z)=>floor(x/16)*8192+floor(z/16)+4096;
/* cor uniforme, luz, sombra e um brilho fraco de coisa usada. De longe a peça encolhe até sumir, sem estalo */
PECAS.objeto=()=>({vs:CABV+MOVV+MOVP+'attribute vec2 uv;varying vec2 vU;varying vec3 vC;uniform float uR;void main(){mat4 W=onde();\n#ifdef INSTANCESCOLOR\n vC=instanceColor.rgb;\n#else\n vC=vec3(1.);\n#endif\n float d=distance(W[3].xz,uCam.xz),g=1.-smoothstep(uR*.84,uR,d);vec4 p=W*vec4(position*g,1.);vP=p.xyz;vN=mat3(W)*normal;vA=ceuL(normalize(vN));vU=uv;gl_Position=uVP*p;}',
 fs:CABF+SOMB+AR+BRI+'varying vec3 vP,vN,vA,vC;varying vec2 vU;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=clamp((t.a-.5)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.02)discard;vec3 n=normalize(vN),V=normalize(uCam.xyz-vP);if(dot(n,V)<-.2)n=-n;vec3 al=t.rgb*vC*mix(.62,1.,smoothstep(-.8,.35,n.y));'+luzMov('al','c+=reflexo(n,V,.42,vec3(.045),sh)*.75;')+'gl_FragColor=vec4(fim(c,vP),a);}',
 tx:{uK:TX.obj},at:['position','normal','uv'],un:['uR'],cubo:1,corte:1,liga(q,e){e.setFloat('uR',OJ.R);return true}});
/* ---------- onde ficam ---------- */
const obPoe=(t,x,z,r=0,dy=0)=>{const i=OJ.x.length,k=obCel(x,z);OJ.x.push(x);OJ.y.push(alt(x,z)+dy);OJ.z.push(z);OJ.r.push(r);OJ.t.push(OBN.indexOf(t));const l=OJ.g.get(k);l?l.push(i):OJ.g.set(k,[i]);return i};
/* lugar bom: na calçada, sem poste, muro, árvore, porta de loja, ponto de ônibus ou obra no caminho */
const obLivre=(L,x,z,r,loja)=>{const s=sdf(x,z);if(s<.22||s>2.7&&!loja||noPatio(x,z)||noTrevo(L,x,z)||noObra(x,z,.6)||noNegocio(x,z)||naTrilha(x,z)||noPiso(x,z)||noParque(x,z))return false;const y=alt(x,z)+.5;for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(noSolido(x+a,y,z+b))return false;for(const q of OBPOR.get(floor(x/8)*8192+floor(z/8))||[])if(hypot(q[0]-x,q[1]-z)<1.15+r)return false;return true};
const OBPOR=new Map();
function* objetos(L){const bo=L.z==='bo';OBPOR.clear();for(const q of COMERCIO){const s=q.casa?.biz?.pos;if(!s||!L.dentro(s[0],s[2]))continue;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(floor(s[0]/8)+i)*8192+floor(s[2]/8)+j;(OBPOR.get(k)||OBPOR.set(k,[]).get(k)).push([s[0],s[2]])}}
 /* anda pela rua inteira, de ponta a ponta, uma vez em cada calçada: os trechos do mapa são curtinhos */
 let n=0;const linhas={};L.tre.forEach(t=>(linhas[t.rua]||(linhas[t.rua]=[])).push(t));
 for(const q in linhas){yield;const l=linhas[q],Q=l[0].a*7+l[0].b*3;
  for(const s of[-1,1]){let falta=4+hsh(Q+s,601)*9,i=0;for(const t of l){if(t.hw<2.2){continue}const a=NOS[t.a],b=NOS[t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len,ru=atan2(dx,dz),P=(u,o)=>[a.x+dx*u-dz*o,a.z+dz*u+dx*o];if(++n%120===0)yield;let u=0;
   while(u+falta<t.len){u+=falta;i++;const h=hsh(Q+s*31+i*7,607+i),g=hsh(Q+s*17+i*11,613+i);falta=6.5+g*8;
    const poe=(tp,U,o,r=0,dy=0)=>{const[x,z]=P(U,s*(t.hw+o));if(!obLivre(L,x,z,OBJT[tp].r*.8))return false;const id=obPoe(tp,x,z,r,dy);if(OBJT[tp].f&&OBJT[tp].h)colisor(x,z,r,OBJT[tp].r,.21,OJ.y[id]-1,OJ.y[id]+OBJT[tp].h,'armario');return true};
    /* encostado no muro: procura a parede para lá da calçada */
    const muro=r=>{for(let o=1.1;o<2.75;o+=.12){const[x,z]=P(u,s*(t.hw+o+r));if(noSolido(x,alt(x,z)+.5,z)||sdf(x,z)>2.68)return o-.10>1.45+r?o-.10:0}return 2.0};/* 0: a calçada é estreita, a peça ficaria no caminho de quem anda */
    const fr=ru+(s>0?-PI/2:PI/2);
    if(h<.20){/* lixeira na beira da calçada, quase sempre com saco do lado */if(poe('lixeira',u,.66,ru)&&g<.62){poe('saco',u+.72,.60+.12*g,g*6);if(g<.34)poe('saco',u+1.18,.72,g*11);if(g<.12)poe('saco',u-.74,.66,g*17)}}
    else if(h<.29){const o=muro(.3);if(o){poe('saco',u,o,g*6);if(g<.6)poe('saco',u+.55,o-.05,g*9);if(g<.3)poe('caixa',u-.55,o,fr+g)}}
    else if(h<.345){const o=muro(.28),r=fr+(g-.5)*.5;if(o&&poe('caixa',u,o,r)&&g<.55)poe('caixa',u,o,r+.35,.33);if(o&&g>.4)poe('caixa',u+.52,o-.04,r-.4)}
    else if(h<.37){const o=muro(.3);if(o&&poe('pneu',u,o,fr,.30)&&g<.4)poe('pneu',u+.72,o,fr+.2,.30)}
    else if(h<.40&&t.hw>2.8){const o=muro(.34);if(o)poe(g<.5?'armario':'armario2',u,o-.12,fr)}
    else if(h<.415){const o=muro(.36);if(o)poe('tambor',u,o,g*6)}
    else if(h<.428){const o=muro(.46);if(o)poe('caixote',u,o,fr+PI/2)}
    else if(h<.446){poe('cone',u,.40,ru);if(g<.45)poe('cone',u+1.5,.40,ru)}
    }
   falta-=t.len-u}}
  /* tampa de bueiro na faixa de rolamento */
  {let falta=14+hsh(Q,641)*30,i=0;for(const t of l){if(t.hw<2.6)continue;const a=NOS[t.a],b=NOS[t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len;let u=0;while(u+falta<t.len){u+=falta;i++;falta=34+hsh(Q+i,643)*46;const o=(hsh(Q+i,647)<.5?-1:1)*t.hw*.38,x=a.x+dx*u-dz*o,z=a.z+dz*u+dx*o;if(sdf(x,z)<-.8&&!noTrevo(L,x,z))obPoe('bueiro',x,z,hsh(Q+i,653)*6,.012)}falta-=t.len-u}}}
 yield;
 /* porta de comércio: engradado no bar e no mercado, pneu e tambor na oficina, caixa nas outras */
 for(const q of COMERCIO){const c=q.casa,s=c?.biz?.pos;if(!s||!L.dentro(s[0],s[2]))continue;const A=c.A,co=cos(A),si=sin(A),S0=round(s[0]*3+s[2]*5),r=q[3],h=hsh(S0,661),lado=h<.5?-1:1,T=(o,f)=>[s[0]+co*o+si*f,s[2]-si*o+co*f],poe=(tp,o,f,a=0,dy=0)=>{const[x,z]=T(o,f);if(!obLivre(L,x,z,OBJT[tp].r*.7,1))return false;obPoe(tp,x,z,A+a,dy);return true};/* a parede da loja fica 1,15 m atrás do ponto da porta */
  const E=(r==='bar'||r==='mercado'||r==='lanche'||r==='pizza'||r==='pao')&&h<.8?'engradado':r==='oficina'?'pneu':h<.45?'caixa':null;if(!E)continue;
  if(E==='engradado')for(let i=0;i<2;i++){const m=1+floor(hsh(S0+i,667)*3.4);for(let k=0;k<m;k++)if(!poe('engradado',lado*(1.30+i*.36),-.90,(hsh(S0+i*5+k,671)-.5)*.25,k*.262))break}
  else if(E==='pneu'){for(let k=0;k<3;k++)poe('pneu',lado*(1.55+k*.54),-1.0,(k-1)*.10,.30);poe('tambor',lado*3.3,-.78,h)}else{poe('caixa',lado*1.42,-.86,h*.4);if(h<.25)poe('caixa',lado*1.42,-.86,h+.3,.33)}}

 /* carrinhos na porta do supermercado: quatro encaixados e dois largados */
 if(bo){const c=COMERCIO[0].casa,s=c.biz.pos,A=c.A,co=cos(A),si=sin(A);for(const[o,f,a]of[[6.2,-.35,0],[6.55,-.35,0],[6.9,-.35,0],[7.25,-.35,0],[4.6,.25,.5],[-6.4,-.1,-2.2]]){const x=s[0]+co*o+si*f,z=s[2]-si*o+co*f;if(sdf(x,z)>.2&&!noSolido(x,alt(x,z)+.5,z))obPoe('carrinho',x,z,A+PI/2+a)}}
 OJ.suja=1}
/* ---------- desenho ---------- */
async function carregaObjetos(){if(OJ.ok)return;const b=await carregaBin('obj1.json');TX.obj=await carregaTex('obj1_c',{ext:'.webp',rep:false});const m=new THREE.MeshStandardMaterial({map:TX.obj,alphaTest:.5,roughness:.8});m.userData.tipo='objeto';
 for(const k of OBN){const d=b[k];if(!d)continue;const T=OBJT[k];T.a=d.a;T.e=d.s.map(v=>v/2);T.c=d.a.map((v,i)=>v+d.s[i]/2);const o=copias(geoDe(d),m,T.n,{sombra:1,u:{somFixa:1,cor:1}});OJ.M[k]=o;for(let i=0;i<T.n;i++)o.setColorAt(i,BRANCO)}
 {const g=new Geo;g.quad([-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[0,0,1,1],BR);const s=new THREE.MeshStandardMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});s.userData.tipo='mancha';s.userData.puxa=.05;OJ.S=copias(g.build(),s,72)}
 OJ.ok=1;OJ.suja=1;aperta(TX.obj)}
const OQ=new THREE.Quaternion(),OV=V3(),OW=V3(),OE=V3(1,1,1),OMX=M4(),OMY=M4(),OEU=new THREE.Euler(),UP_=V3(0,1,0);
/* matriz de quem está quieto no lugar dele: de pé, acompanhando a ladeira quando é peça de chão */
function obQuieto(i,o){const T=OBJT[OBN[OJ.t[i]]],x=OJ.x[i],y=OJ.y[i],z=OJ.z[i];if(T.chao||T.inc){const e=.4,a=(alt(x+e,z)-alt(x-e,z))/(2*e),b=(alt(x,z+e)-alt(x,z-e))/(2*e),c=cos(OJ.r[i]),s=sin(OJ.r[i]);return o.set(c,0,s,x,c*a-s*b,1,s*a+c*b,y,-s,0,c,z,0,0,0,1)}return o.makeRotationY(OJ.r[i]).setPosition(x,y,z)}
function obDesenha(){if(!OJ.ok)return;const cx=cam.position.x,cz=cam.position.z,R=OJ.R=(LEVE?[34,46,56][CFG.qual]:90)*DG().pe,n={};let ns=0;
 if(OJ.suja||hypot(cx-OJ.px,cz-OJ.pz)>2.5||OJ.Rv!==R){OJ.suja=0;OJ.px=cx;OJ.pz=cz;OJ.Rv=R;const l=[];for(let i=floor((cx-R)/16);i<=floor((cx+R)/16);i++)for(let j=floor((cz-R)/16);j<=floor((cz+R)/16);j++){const g=OJ.g.get(i*8192+j+4096);if(g)for(const k of g){if(OJ.mov.has(k))continue;const d=(OJ.x[k]-cx)**2+(OJ.z[k]-cz)**2;if(d<(R+3)**2)l.push([d,k])}}
  /* quem saiu do lugar continua na lista de quem se mexeu */
  for(const[k,o]of OJ.mov){const d=(o.x-cx)**2+(o.z-cz)**2;if(d<(R+3)**2)l.push([d,k])}l.sort((a,b)=>a[0]-b[0]);OJ.l=l;OJ.novo=1}
 if(OJ.novo||OJ.anda){for(const k of OBN)n[k]=0;for(const[d,k]of OJ.l){const nm=OBN[OJ.t[k]],o=OJ.M[nm];if(!o||n[nm]>=OBJT[nm].n)continue;const q=OJ.mov.get(k);if(q)obMat(q,OMX);else obQuieto(k,OMX);if(nm==='saco')o.setColorAt(n[nm],SACOS[k*7%10]);o.setMatrixAt(n[nm]++,OMX);
   if(ns<72&&d<700&&!OBJT[nm].chao){const T=OBJT[nm],x=q?q.x:OJ.x[k],z=q?q.z:OJ.z[k],y=alt(x,z),r=q?T.r*.85:T.so||T.r+.12,e=.3;if((q?q.y-T.e[1]:OJ.y[k])<y+.5){const a=(alt(x+e,z)-alt(x-e,z))/(2*e),b=(alt(x,z+e)-alt(x,z-e))/(2*e);OMY.set(r,0,0,x,a*r,1,b*r,y+.03,0,0,r*.95,z,0,0,0,1);OJ.S.setMatrixAt(ns++,OMY)}}}
  for(const k in OJ.M){const o=OJ.M[k];o.count=n[k];o.visible=n[k]>0;o.instanceMatrix.needsUpdate=true;if(k==='saco')o.instanceColor.needsUpdate=true}OJ.S.count=ns;OJ.S.visible=ns>0;OJ.S.instanceMatrix.needsUpdate=true;OJ.novo=0}}
/* ---------- quem leva pancada ---------- */
const obMat=(o,m)=>{const T=OBJT[o.n];OV.set(-T.c[0],-T.c[1],-T.c[2]).applyQuaternion(o.q);return m.compose(OW.set(o.x+OV.x,o.y+OV.y,o.z+OV.z),o.q,OE)};
function obSolta(i){let o=OJ.mov.get(i);if(o){o.dorme=0;o.t=0;return o}const n=OBN[OJ.t[i]],T=OBJT[n];if(T.f||!T.e)return null;if(OJ.mov.size>44){let l=null,m=0;for(const[k,v]of OJ.mov){const d=(v.x-J.x)**2+(v.z-J.z)**2;if(v.dorme&&d>m){m=d;l=k}}if(l!=null)OJ.mov.delete(l)}o={n,i,q:new THREE.Quaternion().setFromAxisAngle(UP_,OJ.r[i]),vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,t:0,dorme:0,bate:0};OV.set(...T.c).applyQuaternion(o.q);o.x=OJ.x[i]+OV.x;o.y=OJ.y[i]+OV.y;o.z=OJ.z[i]+OV.z;OJ.mov.set(i,o);OJ.novo=1;OJ.suja=1;return o}
const OBSOM={m:v=>[sorteia('m',3),.85],p:()=>[sorteia('b',3),1.25],c:()=>[sorteia('w',2),.85],k:()=>[sorteia('k',2),1]};
function obBate(o,v){if(o.bate>tempo)return;o.bate=tempo+.12;const[s,r]=OBSOM[OBJT[o.n].s](v);somEm(s,o.x,o.z,min(.95,.10+v*.085),{k:.06,r:r*(.92+random()*.16)});if(v>5&&OBJT[o.n].s==='m')somEm('k0',o.x,o.z,min(.7,v*.05),{k:.06,r:1.25})}
/* empurrão: direção e força em metros por segundo; quanto mais pesado, menos sai do lugar */
function obChuta(i,vx,vy,vz,gira=1){const o=obSolta(i);if(!o)return;const T=OBJT[o.n],k=min(1.15,9/(T.m+4)+.35);o.vx+=vx*k;o.vy+=vy*k;o.vz+=vz*k;const g=gira*5/(T.r+.35);o.wx+=vz*.55*g*(.4+random()*.5);o.wz-=vx*.55*g*(.4+random()*.5);o.wy+=(random()-.5)*g*2;const m=hypot(o.wx,o.wy,o.wz);if(m>17){o.wx*=17/m;o.wy*=17/m;o.wz*=17/m}OJ.anda=1;return o}
/* todos num raio, para carro, pessoa, tiro e explosão */
function* obPerto(x,z,r){for(let i=floor((x-r)/16);i<=floor((x+r)/16);i++)for(let j=floor((z-r)/16);j<=floor((z+r)/16);j++){const g=OJ.g.get(i*8192+j+4096);if(g)for(const k of g)if(!OJ.mov.has(k)&&!OBJT[OBN[OJ.t[k]]].f&&abs(OJ.x[k]-x)<r&&abs(OJ.z[k]-z)<r)yield[k,OJ.x[k],OJ.y[k]+.35,OJ.z[k]]}for(const[k,o]of OJ.mov)if(abs(o.x-x)<r&&abs(o.z-z)<r)yield[k,o.x,o.y,o.z]}
function obExplode(x,y,z,r){for(const[k,a,b,c]of[...obPerto(x,z,r*1.7)]){const dx=a-x,dz=c-z,d=max(.8,hypot(dx,dz)),f=(1-d/(r*1.9))*11;if(f>1)obChuta(k,dx/d*f,3+f*.55*random()+f*.2,dz/d*f,1.4)}}
/* bala: devolve a distância do objeto que ela acerta primeiro */
function obTiro(o,q,ate){let b=null,m=ate;const X=o.x+q.x*min(14,ate),Z=o.z+q.z*min(14,ate);for(const e of obPerto(X,Z,16)){const T=OBJT[OBN[OJ.t[e[0]]]],d=esferaT(o,q,e[1],e[2],e[3],T.r*.95);if(d!=null&&d<m){m=d;b=e}}return b&&{t:m,i:b[0]}}
const esferaT=(o,q,x,y,z,r)=>{const a=o.x-x,b=o.y-y,c=o.z-z,B=a*q.x+b*q.y+c*q.z,C=a*a+b*b+c*c-r*r,D=B*B-C;if(D<0)return null;const t=-B-sqrt(D);return t>.3?t:null};
function obBala(h,q){const v=OBJT[OBN[OJ.t[h.i]]];obChuta(h.i,q.x*(2.2+random()*1.6),1.2+random()*1.4,q.z*(2.2+random()*1.6),.9);const o=OJ.mov.get(h.i);if(o)somImpacto(v.s==='m'?'metal':v.s==='c'?'madeira':'terra',0,o.x,o.z)}
function objTick(dt){if(!OJ.ok||SALA.on)return;
 /* carros em movimento e o próprio jogador */
 for(const c of CARROS){const v=hypot(c.vx,c.vz);if(v<.7||abs(c.x-cam.position.x)>60||abs(c.z-cam.position.z)>60)continue;const T=TIPOS[c.tipo],s=sin(c.yaw),k=cos(c.yaw),L=T.L/2+.10,W=T.w+.04;for(const[i,x,y,z]of obPerto(c.x,c.z,L+1)){const dx=x-c.x,dz=z-c.z,lz=dx*s+dz*k,lx=dx*k-dz*s,O=OBJT[OBN[OJ.t[i]]],r=O.r*.85;if(abs(lz)>L+r||abs(lx)>W+r||abs(y-c.y-.5)>1.3)continue;const q=OJ.mov.get(i);if(q&&q.t<.18)continue;
   const fr=(lz>0?1:-1)*(c.f>=0?1:-1),e=clamp(lx/W,-1,1),vx=c.vx*1.12+k*e*v*.34,vz=c.vz*1.12-s*e*v*.34,o=obChuta(i,vx*(fr>0?1:.5),.8+v*.13+random()*v*.07,vz*(fr>0?1:.5));if(!o)continue;o.t=0;const f=L+r+.04;if(abs(lx)<W){o.x=c.x+s*f*Math.sign(lz)+k*lx;o.z=c.z+k*f*Math.sign(lz)-s*lx}obBate(o,v);const p=O.m/1400*(c.mm?5:1);c.vx*=1-p;c.vz*=1-p;if(c===jog.carro&&v>6)abala(min(.22,.04+O.m*.004+v*.003));if(v>5){poeira(x,y,z,4,[.5,.47,.42]);if(O.s==='p'||O.s==='c')for(let n=0;n<4;n++)fx(8,x,y+.2,z,1.2+random(),{vx:vx*.5+(random()-.5)*4,vy:1.5+random()*2.5,vz:vz*.5+(random()-.5)*4,gr:5,ch:1,s:.02+random()*.03,r:.55,g:.50,b:.42,vr:(random()-.5)*18,rot:random()*6,fa:random()*6})}}}
 if(!jog.carro&&!jog.morto&&J.vv>.4)for(const[i,x,y,z]of obPerto(J.x,J.z,1.2)){const O=OBJT[OBN[OJ.t[i]]],dx=x-J.x,dz=z-J.z,d=hypot(dx,dz),r=O.r+.24;if(d>r||abs(y-J.y-.4)>.9)continue;const q=OJ.mov.get(i),f=fwd(J.va||0),ux=d>.01?dx/d:f[0],uz=d>.01?dz/d:f[1];
   /* leve sai do caminho com um chute; pesado segura quem anda e só cai com quem vem correndo */
   if((O.m<6||J.vv>5.2||q&&!O.z&&O.m<10)&&!(q&&q.t<.25)){const v=J.vv*(O.m<6?.75:.55),o=obChuta(i,ux*v,.5+v*.12,uz*v,.8);if(o){o.t=0;obBate(o,1.2+J.vv*.5)}if(O.m>6)J.vv*=.6}else{J.x-=ux*(r-d);J.z-=uz*(r-d)}}
 if(OJ.anda&&(OJ.sm-=dt)<0){OJ.sm=.3;sujaRua=1}OJ.anda=0;for(const[i,o]of OJ.mov){if(o.dorme)continue;OJ.anda=1;const T=OBJT[o.n];o.t+=dt;o.vy-=9.8*dt;if(T.m<6){/* leve e largo: o ar segura */const k=1-min(.5,dt*.045*hypot(o.vx,o.vy,o.vz));o.vx*=k;o.vy*=k;o.vz*=k}o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;
  /* giro */const w=hypot(o.wx,o.wy,o.wz);if(w>.01){OQ.setFromAxisAngle(OV.set(o.wx/w,o.wy/w,o.wz/w),w*dt);o.q.premultiply(OQ).normalize()}
  /* altura do ponto mais baixo da caixa girada */const ax=OV.set(1,0,0).applyQuaternion(o.q).y,ay=OV.set(0,1,0).applyQuaternion(o.q).y,az=OV.set(0,0,1).applyQuaternion(o.q).y,h=abs(ax)*T.e[0]+abs(ay)*T.e[1]+abs(az)*T.e[2],g=alt(o.x,o.z)+h*(T.s==='p'?.86:.97);
  if(o.y<g){const v=-o.vy;o.y=g;if(v>.9){obBate(o,v*.8+hypot(o.vx,o.vz)*.12);o.vy=v*(T.s==='m'?.34:T.s==='p'?.12:.24)}else o.vy=0;const f=exp(-dt*(T.s==='p'&&o.n==='saco'?6.5:3.1)-(v>.9?.18:0));o.vx*=f;o.vz*=f;const R=max(.18,h),k=1-exp(-dt*7);o.wx=lerp(o.wx,o.vz/R*.85,k);o.wz=lerp(o.wz,-o.vx/R*.85,k);o.wy*=exp(-dt*2.5);
   const vh=hypot(o.vx,o.vz);if(vh<.55&&abs(o.vy)<.6){/* parando: deita na face mais próxima do chão */let e=abs(ax)>=abs(ay)&&abs(ax)>=abs(az)?0:abs(ay)>=abs(az)?1:2;if(e===1&&T.z)e=abs(ax)>abs(az)?0:2;const s=[ax,ay,az][e]<0?-1:1;OV.set(e===0?s:0,e===1?s:0,e===2?s:0).applyQuaternion(o.q);OQ.setFromUnitVectors(OV,UP_);const ang=2*Math.acos(min(1,abs(OQ.w)));if(ang>.02){OQ.slerp(IDQ_,1-min(1,dt*6));o.q.premultiply(OQ).normalize()}o.wx*=.7;o.wy*=.7;o.wz*=.7;o.vx*=exp(-dt*5);o.vz*=exp(-dt*5);if((ang<.04&&vh<.10||o.t>9)&&o.vy<=.01){o.dorme=1;OJ.novo=1;sujaRua=1}}}
  /* parede */{const b=empurra(o,T.r*.8,o.y-.2,.4);if(b){const v=o.vx*b.x+o.vz*b.z;if(v<0){obBate(o,-v*.8);o.vx-=b.x*v*1.4;o.vz-=b.z*v*1.4;o.wy+=(random()-.5)*4}}}
  if((o.x-J.x)**2+(o.z-J.z)**2>9e3){OJ.mov.delete(i);OJ.suja=1}}
 /* o que ficou para trás volta para o lugar quando ninguém vê */
 if((OJ.cap+=dt)>3){OJ.cap=0;for(const[i,o]of OJ.mov)if(o.dorme&&hypot(o.x-J.x,o.z-J.z)>95){OJ.mov.delete(i);OJ.suja=1}}}
const IDQ_=new THREE.Quaternion(),SACOS=[[.075,.075,.08],[.075,.075,.08],[.06,.06,.065],[.05,.14,.42],[.075,.075,.08],[.62,.62,.60],[.05,.14,.42],[.09,.09,.095],[.07,.075,.08],[.10,.34,.20]].map(c=>new THREE.Color().setRGB(...c));
