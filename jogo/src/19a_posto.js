/* ================= POSTO DE GASOLINA =================
   O posto do Vale do Ipê segue as fotos da rua: cobertura comprida com testeira branca, amarela e verde, quatro ilhas, pátio de bloquete
   sextavado com faixa vermelha e branca nas entradas, loja grafite, totens de preço, muro de bloco e faixas na cerca do fundo.
   Os postos do Casablanca usam as mesmas peças com as cores deles. Nenhuma marca de combustível é copiada. */
const PATIOS=[],FIXOS_B=[],VERDE_P=[.002,.060,.026],AMAR_P=[.80,.385,.004],BRAN_P=[.83,.84,.84],VERM_P=[.55,.025,.018];
/* antes do relevo: reserva o terreno e pede o chão plano */
function terrenoPosto(L,o){const[,px,py,g,w,d,nome,,q]=o,x=wx(px),z=wz(py),A=g*PI/180,F=loc(x,z,A);if(!q?.patio){const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const c=F(a*w/2,0,b*d/2);return[c[0],c[2]]});PATIOS.push({p,x,z,A,F,L,w,d,nome,liso:1,bb:caixaDe(p)});return}
 const D=q.plano,c=F(D.c[0],0,D.c[1]);
 const p=q.patio.map(([a,b])=>[wx(a),wz(b)]);PATIOS.push({p,tp:q.borda,x,z,A,F,L,nome,bb:caixaDe(p)});PLAT.push({x:c[0],z:c[2],a:A,hw:D.hw,hd:D.hd,b:D.b,y:D.y,gu:D.gu,gv:D.gv,cu:D.c[0],cv:D.c[1]})}
const caixaDe=p=>p.reduce((b,[x,z])=>[min(b[0],x),min(b[1],z),max(b[2],x),max(b[3],z)],[1e9,1e9,-1e9,-1e9]);
const noPatio=(x,z)=>{for(const q of PATIOS)if(x>q.bb[0]&&x<q.bb[2]&&z>q.bb[1]&&z<q.bb[3]&&dentro(q.p,x,z))return q;return null};
/* depois que o asfalto está medido: a beirada do pátio encosta certinho nele. tp: e = entrada, c = canto com guia, m = muro ou loja */
function patiosPosto(L){for(const q of PATIOS){if(q.L!==L||q.ok)continue;q.ok=1;
  if(q.liso){/* posto comum: a laje vai até onde a rua deixa, em cada lado; onde encosta nela é entrada */const{w,d,F}=q,e=(a,b)=>{const c=F(a,0,b);return sdf(c[0],c[2])},M=[[-1,0,4],[1,0,4],[0,-1,5.5],[0,1,5.5]].map(([a,b,mx])=>{for(let m=0;m<mx;m+=.2)for(const k of[-1,-.6,-.2,.2,.6,1])if((a?e(a*(w/2+m),k*(d/2+1)):e(k*(w/2+1),b*(d/2+m)))<.12)return[max(.3,m-.1),'e'];return[mx-1.4,'m']}),U=[-w/2-M[0][0],w/2+M[1][0]],V=[-d/2-M[2][0],d/2+M[3][0]];
   q.p=[[U[0],V[0]],[U[1],V[0]],[U[1],V[1]],[U[0],V[1]]].map(([a,b])=>{const c=F(a,0,b);return[c[0],c[2]]});q.tp=[M[2][1],M[1][1],M[3][1],M[0][1]]}
  const B_=[],n=q.p.length;
  for(let i=0;i<n;i++){const a=q.p[i],b=q.p[(i+1)%n],t=q.tp[i],m=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/.95));for(let k=0;k<m;k++)B_.push([lerp(a[0],b[0],k/m),lerp(a[1],b[1],k/m),t])}
  for(const p of B_){if(p[2]==='m')continue;for(let r=0;r<5;r++){const h=.45,gx=(sdf(p[0]+h,p[1])-sdf(p[0]-h,p[1]))/(2*h),gz=(sdf(p[0],p[1]+h)-sdf(p[0],p[1]-h))/(2*h),g=gx*gx+gz*gz,e=sdf(p[0],p[1])-.01;if(g<.05||abs(e)>(q.liso?2.2:9))break;p[0]-=gx*e/g;p[1]-=gz*e/g}}
  /* alisa e refaz os pontos com passo igual, para as faixas saírem do mesmo tamanho */
  for(let r=0;r<2;r++)for(let i=0;i<B_.length;i++){const p=B_[i],a=B_[(i+B_.length-1)%B_.length],b=B_[(i+1)%B_.length];if(p[2]==='m'||a[2]==='m')continue;p[0]=p[0]*.6+(a[0]+b[0])*.2;p[1]=p[1]*.6+(a[1]+b[1])*.2}
  /* passa um palmo por cima do asfalto, para não sobrar fresta de mato entre os dois */
  for(const p of B_)if(p[2]!=='m')for(let r=0;r<3;r++){const h=.45,gx=(sdf(p[0]+h,p[1])-sdf(p[0]-h,p[1]))/(2*h),gz=(sdf(p[0],p[1]+h)-sdf(p[0],p[1]-h))/(2*h),g=gx*gx+gz*gz,e=sdf(p[0],p[1])+.13;if(g<.05||abs(e)>1.5)break;p[0]-=gx*e/g;p[1]-=gz*e/g}
  const K_=B_.map(p=>p[2]==='c'?1:0);q.g=K_.map((v,i)=>{let s=0;for(let k=-1;k<=1;k++)s+=K_[(i+k+K_.length)%K_.length];return s/3});
  q.b=B_;q.p=B_.map(p=>[p[0],p[1]]);q.bb=caixaDe(q.p);q.piso=piso(q.p,(x,z)=>altPatio(q,x,z),{nome:'patio',semCorte:1})}}
/* altura do pátio: nível de calçada; na entrada desce em rampa até o asfalto, no canto termina em guia */
function altPatio(q,x,z){const h=altB(x,z),e=sdf(x,z);if(e>2.6)return h+.10;let m=1e9,k=0;for(let i=0;i<q.b.length;i++){const p=q.b[i];if(p[2]==='m')continue;const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m){m=d;k=q.g[i]}}return h+lerp(.012+.088*sst(0,2.6,e),lerp(.13,.10,sst(.4,2.6,e)),k)}
/* o bloquete: sextavado de concreto, 2,4 m por repetição */
PECAS.patio=()=>({vs:CABV+`attribute vec3 position,normal;attribute vec4 color;attribute vec2 em;uniform mat4 world;varying vec3 vP,vN,vC;varying vec4 vA;varying vec2 vV,vU;uniform vec4 uB;void main(){vP=position;vec3 n=normalize(normal);vN=n;vA=vec4(ceuL(n),max(0.,dot(n,uSol.xyz)));vC=color.rgb*color.rgb*4.;vU=em*.00390625;vV=(position.xz-uB.xy)/uB.zw;gl_Position=uVP*vec4(position,1.);}`,
 fs:CABF+SOMB+AR+BRI+`varying vec3 vP,vN,vC;varying vec4 vA;varying vec2 vV,vU;uniform sampler2D uK,uR,uG;void main(){vec2 w=vP.xz;vec3 v=vP-uCam.xyz;float d2=dot(v,v);vec3 M=texture(uR,w*.021).rgb,N2=texture(uR,w*.093+.4).rgb,t=lz(texture(uK,vU*.41667).rgb),col=t*vC*(.86+.28*N2.g)*mix(vec3(1.),vec3(.52,.49,.46),smoothstep(.60,.86,M.b*.62+N2.b*.38)*.75);
 float oc=texture(uG,vV).r,sh=vA.w>.001?sombra(vP,vN):0.,mo=uNoi.y;vec3 n=normalize(vN),V=-v*inversesqrt(d2);col*=mix(1.,.55,mo*.9);
 vec3 c=col*(vA.rgb*oc+uSolC.rgb*(vA.w*sh*(.35+.65*oc))+luzes(vP,n)*(.4+.6*oc));if(d2<4900.)c+=reflexo(n,V,mix(.80,.26,mo),vec3(.04),sh)*(1.-smoothstep(1600.,4900.,d2))*oc*mix(.5,1.,mo);if(uLuz.w>.001)c+=col*tiro(vP,n);gl_FragColor=vec4(fim(c,vP),1.);}`,
 tx:{uK:TX.bloquete,uR:TX.manchas,uG:texOcl},cubo:1,at:['position','normal','color','em'],un:['uB'],liga(m,e){e.setFloat4('uB',X0,Z0,LX,LZ)}});
function texBloquete(){const N=512,[c,g]=cv(N),R_=rng(77);/* 8 colunas por 9,24 linhas não fecha; a linha estica um pouco para a emenda não aparecer */
 g.fillStyle='#8d8a83';g.fillRect(0,0,N,N);const nx=8,ny=10,sx=N/nx,sy=N/ny;for(let j=-1;j<=ny;j++)for(let i=-1;i<=nx;i++){const x=(i+(j&1?.5:0))*sx+sx/2,y=j*sy+sy/2,q=rng(((i+nx)%nx)*31+((j+ny)%ny)*977+5)(),v=196+q*26|0,P=k=>{const s=k*PI/3+PI/6;return[x+cos(s)*sx*.535,y+sin(s)*sy*.625]};
  g.beginPath();for(let k=0;k<6;k++)g.lineTo(...P(k));g.closePath();g.fillStyle=`rgb(${v},${v-2},${v-9})`;g.fill();g.lineWidth=1.9;g.strokeStyle='#827f77';g.stroke();g.lineWidth=1.4;g.strokeStyle='#ffffff55';g.beginPath();for(const k of[3,4,5])g.lineTo(...P(k).map((t,m)=>t+(m?1.8:1.4)));g.stroke()}
 const I=g.getImageData(0,0,N,N),D=I.data;for(let i=0;i<D.length;i+=4){const n=(R_()-.5)*17;D[i]+=n;D[i+1]+=n;D[i+2]+=n}g.putImageData(I,0,0);return tex(c)}
/* piso do pátio: quadradinhos de 1,5 m recortados na beirada, com as faixas coloridas por cima */
function malhaPatio(q){const P=new Obra(6000),G=new Pena(P,12),A=q.A,c=cos(A),s=sin(A),loUV=(x,z)=>{const dx=x-q.x,dz=z-q.z;return[dx*c-dz*s,dx*s+dz*c]},Y=(x,z)=>altPatio(q,x,z),vt=(x,z,o,k)=>{const y=Y(x,z)+o,h=.5,a=Y(x-h,z)-Y(x+h,z),b=Y(x,z-h)-Y(x,z+h),l=hypot(a,1,b),[u,v]=loUV(x,z);return[x,y,z,a/l,1/l,b/l,...k,...(q.liso?LISO:[u,v])]},LISO=[.15,.12];
 const pu=q.p.map(p=>loUV(...p)),T=THREE.ShapeUtils.triangulateShape(pu.map(p=>new THREE.Vector2(...p)),[]),D=1.5,CZ=q.liso?[.36,.355,.34]:[.62,.615,.59];
 const corta=(p,e,v,m)=>{const r=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],x=(a[e]-v)*m,y=(b[e]-v)*m;if(x>=0)r.push(a);if(x>=0!==y>=0){const t=x/(x-y);r.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}}return r};
 for(const t of T){let p=t.map(i=>pu[i]);const x0=floor(min(p[0][0],p[1][0],p[2][0])/D),x1=ceil(max(p[0][0],p[1][0],p[2][0])/D),y0=floor(min(p[0][1],p[1][1],p[2][1])/D),y1=ceil(max(p[0][1],p[1][1],p[2][1])/D);if((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])>0)p=[p[0],p[2],p[1]];
  for(let i=x0;i<x1;i++){const a=corta(corta(p,0,i*D,1),0,(i+1)*D,-1);if(a.length<3)continue;for(let j=y0;j<y1;j++){const b=corta(corta(a,1,j*D,1),1,(j+1)*D,-1);if(b.length<3)continue;const V=b.map(([u,v])=>{const w=q.F(u,0,v);return vt(w[0],w[2],0,CZ)}),I=[];for(let k=1;k<b.length-1;k++)I.push(0,k,k+1);G.malha(V,I,12)}}}
 /* faixas: nas entradas, duas fileiras de blocos vermelhos e brancos desencontradas; nos cantos, piso vermelho com o alerta claro no meio */
 const n=q.b.length,nm=q.b.map((p,i)=>{const a=q.b[(i+n-1)%n],b=q.b[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1;let nx=-dz/l,nz=dx/l;if(!dentro(q.p,p[0]+nx*.4,p[1]+nz*.4)){nx=-nx;nz=-nz}return[nx,nz]}),VM=[.36,.105,.075],BC=[.80,.79,.75],TA=[.78,.68,.47];
 const faixa=(i,j,d0,d1,k,o=.014)=>{const a=q.b[i],b=q.b[j],m=nm[i],r=nm[j],p=(p,m,d)=>vt(p[0]+m[0]*d,p[1]+m[1]*d,o,k),V=[p(a,m,d0),p(b,r,d0),p(b,r,d1),p(a,m,d1)],s=(V[1][0]-V[0][0])*(V[2][2]-V[0][2])-(V[1][2]-V[0][2])*(V[2][0]-V[0][0]);G.malha(V,s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],12)};
 let e=0;for(let i=0;i<n;i++){const j=(i+1)%n,t=q.b[i][2];if(t==='m'||q.b[j][2]==='m')continue;if(q.liso){faixa(i,j,.04,.34,[.52,.51,.48]);continue}if(t==='e'){e++;faixa(i,j,.02,.92,e%2?VM:BC);faixa(i,j,.92,1.82,e%2?BC:VM)}else{faixa(i,j,.13,1.05,VM);faixa(i,j,1.05,1.32,TA);faixa(i,j,1.32,2.5,VM);faixa(i,j,0,.13,[.42,.41,.39],.012)}}
 const mt=new THREE.MeshStandardMaterial();mt.userData.tipo='patio';const M=malhaPatio.m||(malhaPatio.m=matDe(mt)),m=malhaCidade(P,M,'patio',true);return m}
/* guia de concreto nos cantos */
function guiaPatio(q){const n=q.b.length;for(let i=0;i<n;i++){const j=(i+1)%n,a=q.b[i],b=q.b[j];if(a[2]==='m'||b[2]==='m'||q.g[i]+q.g[j]<.1)continue;const ya=altB(a[0],a[1]),yb=altB(b[0],b[1]),ha=altPatio(q,a[0],a[1])+.012,hb=altPatio(q,b[0],b[1])+.012,C=[.30,.295,.28];registra(a[0],a[1],()=>{const p=[a[0],ya-.06,a[1]],r=[b[0],yb-.06,b[1]],s=[b[0],hb,b[1]],t=[a[0],ha,a[1]],dx=b[0]-a[0],dz=b[1]-a[1],k=[-dz,0,dx];ALVO.sol.livre([p,r,s,t],[0,0],[1,0],[1,.2],[0,.2],12,0,dentro(q.p,(a[0]+b[0])/2+k[0]*.3,(a[1]+b[1])/2+k[2]*.3)?[dz,0,-dx]:k,C)})}}

/* ---------- placas, faixas e painéis num mapa só ---------- */
const RP={};let MATP=null;
const SEG7=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgedc','abc','abcdefg','abcdfg'];
/* números de painel luminoso */
function digitos(g,t,x,y,h,cor,ap,la=.56){const w=h*la,e=h*.135;for(const c of t){if(c===','){g.fillStyle=cor;g.fillRect(x-e*.1,y+h-e*1.15,e*1.15,e*1.15);x+=e*1.7;continue}const on=SEG7[+c]||'';for(const s of'abcdefg'){const L=on.includes(s);if(!L&&!ap)continue;g.fillStyle=L?cor:ap;const r={a:[e*.55,0,w-e*1.1,e],d:[e*.55,h-e,w-e*1.1,e],g:[e*.55,h/2-e/2,w-e*1.1,e],f:[0,e*.55,e,h/2-e*.75],b:[w-e,e*.55,e,h/2-e*.75],e:[0,h/2+e*.2,e,h/2-e*.75],c:[w-e,h/2+e*.2,e,h/2-e*.75]}[s];g.fillRect(x+r[0],y+r[1],r[2],r[3])}x+=w+e*.85}return x}
function* texPosto(){if(MATP)return;const W=1024,H=1024,[c,g]=cv(W,H),F='"Barlow Condensed","Arial Narrow",Arial';g.lineJoin='round';
 const cel=(n,x,y,w,h,f)=>{RP[n]=[(x+1)/W,1-(y+h-1)/H,(x+w-1)/W,1-(y+1)/H];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(w,h);g.restore()},R_=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},T=(t,x,y,h,k,m,a='center',p=700)=>{g.font=p+' '+h+'px '+F;g.fillStyle=k;g.textAlign=a;g.textBaseline='middle';g.fillText(t,x,y,m)};
 cel('nome0',0,0,512,96,(w,h)=>{R_(0,0,w,h,'#eceeed');R_(16,18,58,60,'#0d7a3a');g.fillStyle='#f3b719';g.beginPath();g.moveTo(16,18);g.lineTo(74,18);g.lineTo(16,58);g.fill();T('POSTO ROYAL',290,51,70,'#0b6a33',400)});
 cel('nome1',512,0,512,96,(w,h)=>{R_(0,0,w,h,'#f2b71b');T('POSTO',256,51,78,'#12408f',330)});
 cel('nome2',0,96,512,96,(w,h)=>{R_(0,0,w,h,'#f1f1ee');T('POSTO',256,51,78,'#c5161d',330)});
 const fx=(n,x,y,t,a)=>cel(n,x,y,512,96,(w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#37a043');q.addColorStop(1,'#25822f');R_(0,0,w,h,q);R_(0,0,w,7,'#f5cf20');R_(0,h-7,w,7,'#f5cf20');T(t,256,50,a,'#ffe646',486,'center',700)});
 fx('fx1',512,96,'Já abasteceu hoje?',62);fx('fx2',0,192,'Bem-vindo ao Posto Royal',54);yield;
 cel('adit',512,192,512,96,(w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#f0632a');q.addColorStop(1,'#d8431b');R_(0,0,w,h,q);T('GASOLINA',118,30,34,'#fff',200);T('ADITIVADA',142,66,48,'#ffe24a',250);g.fillStyle='#2e9b45';g.beginPath();g.ellipse(312,50,36,28,-.4,0,7);g.fill();T('+',312,48,60,'#fff');for(const[i,t]of['mais limpeza','menos atrito','motor em dia'].entries())T('+ '+t,372,24+i*24,22,'#fff',130,'left',600)});
 cel('royal',0,288,400,130,(w,h)=>{R_(0,0,w,h,'#191a1c');g.fillStyle='#c4161c';g.beginPath();g.moveTo(16,18);g.lineTo(388,8);g.lineTo(378,98);g.lineTo(22,112);g.fill();g.save();g.translate(236,58);g.transform(1,-.03,-.16,1,0,0);T('Royal',0,0,86,'#fff',250);g.restore();g.fillStyle='#f4c22b';g.beginPath();g.arc(66,62,27,0,7);g.fill();g.fillStyle='#7a2a12';g.beginPath();g.arc(66,62,15,0,7);g.fill();T('LOJA DE CONVENIÊNCIA',200,118,17,'#e8e4dc',360,'center',600)});
 const pre=(x,y,k,l,v,h,dc,ap)=>{const r=h*.36;g.fillStyle=k;g.beginPath();g.arc(x+r,y+h*.5,r,0,7);g.fill();T(l,x+r,y+h*.54,h*.62,'#fff');digitos(g,v,x+h*.86,y,h,dc,ap,.40)};
 cel('totem',400,288,180,430,(w,h)=>{R_(0,0,w,h,'#0b0c0d');R_(6,6,w-12,84,'#c4161c');g.save();g.translate(90,48);g.transform(1,-.03,-.16,1,0,0);T('Royal',0,0,58,'#fff',150);g.restore();pre(10,118,'#d3222a','G','6,49',66,'#ff4a2c','#2a0d08');pre(10,214,'#1d9a48','E','4,75',66,'#ff4a2c','#2a0d08');pre(10,310,'#e28a16','D','5,89',66,'#ff4a2c','#2a0d08');T('preço por litro',90,404,22,'#cfd2d4',150,'center',500)});yield;
 cel('precos',580,288,200,320,(w,h)=>{R_(0,0,w,h,'#f0f1ef');R_(0,h-58,w,58,'#0d7a3a');R_(0,h-66,w,8,'#f3b719');for(const[i,[l,k,v]]of[['G','#d3222a','6,49'],['A','#8f2bb0','6,69'],['E','#1d9a48','4,75'],['D','#e28a16','5,89'],['S10','#d9531e','5,99']].entries()){const y=18+i*46;R_(14,y+4,54,26,k);T(l,41,y+18,24,'#fff',48);R_(84,y,100,34,'#16181a');digitos(g,v,96,y+6,22,'#fff')}});
 cel('marca',780,288,244,200,(w,h)=>{R_(0,0,w,h,'#0d7a3a');g.fillStyle='#f3b719';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,36);g.lineTo(0,66);g.fill();g.fillStyle='#f4f5f2';g.beginPath();g.moveTo(0,66);g.lineTo(w,36);g.lineTo(w,46);g.lineTo(0,76);g.fill();T('POSTO',122,104,46,'#fff',200);T('ROYAL',122,154,66,'#fff',220)});
 cel('d599',0,418,330,130,(w,h)=>{R_(0,0,w,h,'#e2531d');R_(0,0,w,5,'#23262a');R_(0,h-5,w,5,'#23262a');T('D',52,48,88,'#fff');T('S10',52,104,36,'#fff');R_(112,16,206,98,'#17191b');digitos(g,'5,99',126,28,74,'#f6f7f4','#2a2d30')});
 cel('n669',580,608,220,100,(w,h)=>{R_(0,0,w,h,'#131516');digitos(g,'6,69',18,18,64,'#f6f7f4','#26292c')});yield;
 /* frente da bomba: visor, bicos e teclado */
 cel('bomba',800,488,150,300,(w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#1c2321');q.addColorStop(.5,'#2b3431');q.addColorStop(1,'#1a201e');R_(0,0,w,h,q);R_(0,0,w,40,'#0d7a3a');R_(0,40,w,7,'#f3b719');T('POSTO',75,21,30,'#fff',120);R_(18,58,114,76,'#0c0f10');R_(23,63,104,28,'#b9c9b4');R_(23,97,104,28,'#b9c9b4');digitos(g,'0,00',64,67,20,'#16211a');digitos(g,'0,00',64,101,20,'#16211a');T('R$',30,78,16,'#16211a',30,'left');T('L',30,112,16,'#16211a',30,'left');
  for(const[i,k]of['#d3222a','#8f2bb0','#1d9a48'].entries()){R_(18+i*40,144,34,20,k);T(['G','A','E'][i],35+i*40,155,18,'#fff')}for(let j=0;j<3;j++)for(let i=0;i<3;i++)R_(54+i*15,174+j*13,11,9,'#aab0ae');R_(18,218,114,64,'#e9ebe8');T('DESLIGUE',75,236,18,'#b01820',104);T('O MOTOR',75,254,18,'#b01820',104);T('não fume',75,272,14,'#333',104,'center',600)});
 cel('cav',0,548,130,200,(w,h)=>{R_(0,0,w,h,'#c4161c');R_(8,8,w-16,44,'#f4f2ec');T('OFERTA',65,31,34,'#c4161c',106);T('TROCA',65,80,36,'#fff',110);T('DE ÓLEO',65,112,34,'#fff',110);T('e filtro',65,142,28,'#ffd84a',100,'center',600);R_(14,162,w-28,26,'#7d0d12');T('fale com a equipe',65,176,17,'#fff',96,'center',500)});
 cel('an1',130,548,80,120,(w,h)=>{R_(0,0,w,h,'#f4f3ef');R_(0,0,w,46,'#e2531d');T('ÓLEO',40,24,28,'#fff',72);R_(26,56,28,44,'#22262a');R_(33,50,14,8,'#22262a');R_(28,70,24,16,'#f3b719');T('-10%',40,110,18,'#c4161c',70)});
 cel('an2',210,548,80,120,(w,h)=>{R_(0,0,w,h,'#0d7a3a');R_(6,6,w-12,40,'#f3b719');T('AR E',40,18,18,'#0b3f20',70);T('ÁGUA',40,36,18,'#0b3f20',70);g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(40,80,20,0,7);g.stroke();T('grátis',40,111,16,'#fff',70)});
 cel('luz',290,548,72,72,(w,h)=>{R_(0,0,w,h,'#d9dcdc');R_(5,5,w-10,h-10,'#fdfefe');g.strokeStyle='#c9cfd1';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(5+i*15.5,5);g.lineTo(5+i*15.5,h-5);g.stroke()}});
 {const x=400,y=718,q=120;RP.pare=[(x+1)/W,1-(y+q-1)/H,(x+q-1)/W,1-(y+1)/H];const oc=(r,k)=>{g.fillStyle=k;g.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;g.lineTo(x+q/2+cos(a)*r,y+q/2+sin(a)*r)}g.fill()};oc(62,'#f4f4f2');oc(56,'#c0141b');T('PARE',x+q/2,y+q/2+3,48,'#fff',96)}
 yield;
 cel('tot1',0,748,190,270,(w,h)=>{R_(0,0,w,h,'#12408f');R_(0,0,w,64,'#f2b71b');T('POSTO',95,35,48,'#12408f',160);for(const[i,[l,v]]of[['G','6,49'],['E','4,75'],['D','5,89']].entries())pre(12,80+i*62,'#f2b71b',l,v,48,'#fff','#0d2f6b')});
 /* o que se vê pelo vidro da loja: teto claro, geladeiras acesas, gôndolas coloridas e o balcão */
 cel('vidro',800,792,220,224,(w,h)=>{const R1=rng(41),q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#77797a');q.addColorStop(.3,'#565450');q.addColorStop(1,'#2c2a27');R_(0,0,w,h,q);for(let i=0;i<3;i++){g.fillStyle='#f4f6f2';g.beginPath();g.moveTo(20+i*70,14+i%2*5);g.lineTo(64+i*70,14+i%2*5);g.lineTo(58+i*70,21+i%2*5);g.lineTo(26+i*70,21+i%2*5);g.fill()}
  for(let i=0;i<3;i++){const x=8+i*36;R_(x,44,33,104,'#dfeaf0');for(let k=0;k<5;k++)for(let j=0;j<6;j++)R_(x+2+j*5,50+k*19,4,14,pick(['#c4161c','#1d7a3a','#e8a01c','#1c4fa3','#6a3a1c','#ececec'],R1));R_(x+32,44,2,104,'#9aa4a8')}
  for(let k=0;k<4;k++){const y=74+k*27;R_(122,y+22,92,4,'#cfcac0');for(let j=0;j<11;j++)R_(124+j*8,y+22-(9+R1()*10),7,19,pick(['#d23b2a','#e8b21c','#2a7fc4','#3aa04a','#f0ece0','#a83a8a','#e8762a'],R1))}
  R_(0,150,118,52,'#3b2c22');R_(0,146,118,6,'#b9a98c');R_(24,128,24,18,'#22262a');g.fillStyle='#ffffff14';g.beginPath();g.moveTo(60,0);g.lineTo(120,0);g.lineTo(40,h);g.lineTo(-20,h);g.fill();g.beginPath();g.moveTo(150,0);g.lineTo(172,0);g.lineTo(92,h);g.lineTo(70,h);g.fill()});
 const bf=(n,y,k,t,v)=>cel(n,520,y,270,118,(w,h)=>{R_(0,0,w,h,k);T(t,14,20,24,'#fff',240,'left');R_(48,36,w-62,h-44,'#0e1011');T('R$',26,52,20,'#fff');digitos(g,v,66,44,62,'#f4f5f2','#24272a')});bf('b475',720,'#0f7a3c','ETANOL COMUM','4,75');bf('b649',845,'#d01f26','GASOLINA COMUM','6,49');
 const t=tex(c,false);const mt=new THREE.MeshStandardMaterial({map:t,alphaTest:.35,roughness:.6,side:0});MATP=matDe(mt);MATP.tipoCidade=0;TX.bloquete=texBloquete();yield}

/* ---------- peças ---------- */
/* placa do mapa: centro (u,v) no terreno, altura, largura e lado para onde olha (0 +v, 1 +u, 2 -v, 3 -u) */
const LADO_P=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]];
function placaP(P,n,L,u,v,y0,y1,w,lado,af=0){const[a,b,c,d]=LADO_P[lado],r=RP[n],x=u+c*af,z=v+d*af,h=w/2;P.quad(L(x-a*h,y0,z-b*h),L(x+a*h,y0,z+b*h),L(x+a*h,y1,z+b*h),L(x-a*h,y1,z-b*h),r,BR,BR,1,1,E0)}
/* desenho da testeira: [até onde vai (m a partir da ponta +u), cor]; o resto fica com a última cor */
const TESTE=[
 {c:(()=>{const Y=AMAR_P,W=BRAN_P,G=VERDE_P;return[[4.7,W],[4.8,Y],[5.05,W],[5.2,Y],[5.42,W],[5.66,Y],[5.82,W],[16.6,Y],[16.68,G],[17,Y],[17.14,G],[17.4,Y],[17.62,G],[17.82,Y],[99,G]]})(),p:(()=>{const Y=AMAR_P,W=BRAN_P,G=VERDE_P;return[[.8,W],[.86,Y],[1.06,W],[1.16,Y],[1.33,W],[1.5,Y],[1.62,W],[2.5,Y],[2.58,G],[2.75,Y],[2.88,G],[3,Y],[4,G]]})(),f:[[99,VERDE_P]],n:'nome0',nw:4.4,ns:.1},
 {c:[[99,AMAR_P]],p:[[99,AMAR_P]],f:[[99,AMAR_P]],l:[[.10,.34,[.018,.075,.29]],[.36,.42,[.80,.20,.02]]],n:'nome1',nw:3.6,ns:1.2},
 {c:[[99,BRAN_P]],p:[[99,BRAN_P]],f:[[99,BRAN_P]],l:[[.02,.17,VERM_P],[.17,.62,AMAR_P]],n:'nome2',nw:0,ns:1.2}];
function coberturaP(G,L,y,w,d,est,lo){const e=TESTE[est],S=G.sol,Z=[0,0,0,0],hw=w/2,hd=d/2,h0=y+4.9,h1=y+5.95,q=(a,b,c,k)=>S.quad(a,b,c[0],c[1],Z,k),LF=[1.18,1.20,1.22];
 const lado=(l,X,co)=>{let s=0;for(const[t,k]of co){const f=min(t,l);if(f>s){q(X(s,h0),X(f,h0),[X(f,h1),X(s,h1)],k);s=f}if(s>=l)break}for(const[a,b,k]of e.l||[])q(X(0,h0+a,.012),X(l,h0+a,.012),[X(l,h0+b,.012),X(0,h0+b,.012)],k)};
 /* o lado +v é lido da direita para a esquerda, para a ponta branca ficar sempre na ponta +u */
 {let s=0;const X=(s,y,o=0)=>L(hw-s,y,hd+o);for(const[t,k]of e.c){const f=min(t,w);if(f>s){q(X(f,h0),X(s,h0),[X(s,h1),X(f,h1)],k);s=f}if(s>=w)break}for(const[a,b,k]of e.l||[])q(X(w,h0+a,.012),X(0,h0+a,.012),[X(0,h0+b,.012),X(w,h0+b,.012)],k)}
 lado(w,(s,y,o=0)=>L(hw-s,y,-hd-o),e.c);
 {const n=e.p.length,m=e.p.slice(0,-1);/* a ponta é igual dos dois lados do meio */for(let i=n-1;i>=0;i--)m.push([i?d-e.p[i-1][0]:d,e.p[i][1]]);lado(d,(s,y,o=0)=>L(hw+o,y,hd-s),m);lado(d,(s,y,o=0)=>L(-hw-o,y,-hd+s),e.f)}
 /* forro branco e telhado em faixas com caimento para os lados */
 const n=lo?1:max(2,round(w/6.4));for(let i=0;i<n;i++){const a=-hw+w*i/n,b=-hw+w*(i+1)/n;q(L(a,h0,-hd),L(b,h0,-hd),[L(b,h0,hd),L(a,h0,hd)],LF)}
 const m=lo?2:max(4,round(w/1.9));for(let i=0;i<m;i++){const a=-hw+w*i/m,b=-hw+w*(i+1)/m,k=i%2?[.74,.75,.76]:[.83,.84,.85];q(L(a,h1-.45,hd),L(b,h1-.45,hd),[L(b,h1-.12,0),L(a,h1-.12,0)],k);q(L(a,h1-.12,0),L(b,h1-.12,0),[L(b,h1-.45,-hd),L(a,h1-.45,-hd)],k)}
 if(!lo)for(const[a,b,c,f]of[[-hw,hd,hw,hd],[hw,-hd,-hw,-hd],[hw,hd,hw,-hd],[-hw,-hd,-hw,hd]])q(L(c*.996,h1,f*.985),L(a*.996,h1,b*.985),[L(a*.996,h1-.5,b*.985),L(c*.996,h1-.5,f*.985)],[.62,.63,.63])}
/* ilha com coluna, bomba alta dos dois lados, mangueiras, lixeira e quadro de avisos */
function ilhaBomba(G,P,L,A,u,v,y,yc,est,lado=1,sc=1){const S=G.sol,co=[VERDE_P,[.018,.075,.29],VERM_P][est],c2=AMAR_P,PT=est===2?[.72,.72,.71]:[.030,.033,.034];
 caixa(G,L,u-2.35,u+2.35,v-.62,v+.62,y-.35,y+.16,CEL.laje,est===1?[.72,.40,.02]:[.50,.055,.035],.95);S.quad(L(u-2.24,y+.165,v+.51),L(u+2.24,y+.165,v+.51),L(u+2.24,y+.165,v-.51),L(u-2.24,y+.165,v-.51),[0,0,0,0],[.50,.50,.48]);
 if(sc){caixa(G,L,u-.23,u+.23,v-.23,v+.23,y,yc,CEL.reboco,[.86,.87,.87],.96);sb(G,L,A,u,y+.62,v,.50,.9,.50,co);sb(G,L,A,u,y+1.09,v,.505,.05,.505,c2);for(const k of[0,2])placaP(P,k?'an2':'an1',L,u,v,y+1.55,y+2.15,.40,k,.236);for(const k of[0,2])placaP(P,'an1',L,u,v,yc-1.0,yc-.32,.45,k,.24)}
 const b=u+1.28*lado,y0=y+.165;sb(G,L,A,b,y0+.07,v,1.0,.14,.62,[.05,.05,.052]);sb(G,L,A,b,y0+1.12,v,.92,1.98,.50,PT);sb(G,L,A,b,y0+2.16,v,1.0,.12,.60,c2);sb(G,L,A,b,y0+2.24,v,1.0,.05,.60,co);for(const k of[-1,1]){sb(G,L,A,b+k*.47,y0+1.12,v,.05,2.0,.56,co);sb(G,L,A,b+k*.60,y0+1.98,v,.26,.07,.09,[.10,.10,.10])}
 for(const s of[-1,1]){placaP(P,'bomba',L,b,v,y0+.18,y0+2.02,.86,s>0?0:2,.262);
  for(const[i,k]of[[-1,[.42,.02,.02]],[1,[.01,.20,.07]]]){const x=b+i*.62,p=L(x,0,v+s*.17);/* bico no berço e mangueira que desce e volta */sb(G,L,A,x,y0+1.12,v+s*.17,.10,.24,.13,k);sb(G,L,A,x,y0+1.30,v+s*.17,.06,.14,.20,[.03,.03,.03]);
   let a=[p[0],y0+1.96,p[2]];const q=L(x+i*.10,0,v+s*.24),r=L(x+i*.02,0,v+s*.20);for(const t of[[q[0],y0+1.25,q[2]],[q[0],y0+.42,q[2]],[r[0],y0+.36,r[2]],[r[0],y0+1.05,r[2]]]){const dx=t[0]-a[0],dy=t[1]-a[1],dz=t[2]-a[2],l=hypot(dx,dy,dz);S.add(PR.cil6,mtx((a[0]+t[0])/2,(a[1]+t[1])/2,(a[2]+t[2])/2,Math.acos(clamp(dy/l,-1,1)),atan2(dx,dz),0,.019,l,.019),[.018,.018,.018]);a=t}}}
 const t=u-1.35*lado;caixa(G,L,t-.17,t+.17,v-.17,v+.17,y0,y0+.78,CEL.reboco,[.02,.16,.06],1);sb(G,L,A,t,y0+.81,v,.38,.07,.38,[.03,.03,.03]);if(sc){const f=u-.62*lado;S.add(PR.cil,mtx(...L(f,y0+.26,v),0,0,0,.085,.52,.085),[.50,.02,.015]);S.add(PR.cil6,mtx(...L(f,y0+.56,v),0,0,0,.03,.10,.03),[.04,.04,.04])}}
/* loja: caixa grafite com faixa verde no alto, frente de vidro e o nome em vermelho */
function lojaPosto(G,P,L,A,w,d,y,lo){const S=G.sol,Z=[0,0,0,0],hw=w/2,hd=d/2,H=4.15,GR=[.062,.064,.068];caixa(G,L,-hw,hw,-hd,hd,y-1.2,y+H,CEL.reboco,GR,.9);S.quad(L(-hw+.15,y+H-.25,hd-.15),L(hw-.15,y+H-.25,hd-.15),L(hw-.15,y+H-.25,-hd+.15),L(-hw+.15,y+H-.25,-hd+.15),Z,[.50,.50,.49]);S.quad(L(-hw,y+H+.02,hd),L(hw,y+H+.02,hd),L(hw,y+H+.02,-hd),L(-hw,y+H+.02,-hd),Z,[.46,.465,.46]);
 for(const[a,b,c,e]of[[-hw-.02,hd+.02,hw+.02,hd+.02],[hw+.02,hd+.02,hw+.02,-hd-.02],[hw+.02,-hd-.02,-hw-.02,-hd-.02],[-hw-.02,-hd-.02,-hw-.02,hd+.02]])S.quad(L(a,y+H-.42,b),L(c,y+H-.42,e),L(c,y+H+.03,e),L(a,y+H+.03,b),Z,VERDE_P);
 const g0=-hw+.35,g1=hw-.9,n=lo?1:8;for(let i=0;i<n;i++){const a=lerp(g0,g1,i/n),b=lerp(g0,g1,(i+1)/n);if(lo){S.quad(L(a,y+.1,hd+.03),L(b,y+.1,hd+.03),L(b,y+2.9,hd+.03),L(a,y+2.9,hd+.03),Z,[.05,.06,.065]);continue}S.quad(L(a,y+.08,hd+.025),L(b,y+.08,hd+.025),L(b,y+2.85,hd+.025),L(a,y+2.85,hd+.025),Z,[.05,.055,.06]);if(i%2===0){const e=lerp(g0,g1,(i+2)/n);placaP(P,'vidro',L,(a+e)/2,hd,y+.08,y+2.85,e-a,0,.032)}}
 if(lo)return;const M=[.80,.80,.79];for(let i=0;i<=n;i++){const a=lerp(g0,g1,i/n);sb(G,L,A,a,y+1.46,hd+.06,.065,2.8,.07,M)}for(const h of[.08,2.12,2.86])sb(G,L,A,(g0+g1)/2,y+h,hd+.06,g1-g0+.06,.07,.07,M);
 /* porta de duas folhas no meio, com puxadores e tapete */
 for(const k of[-1,1])sb(G,L,A,k*.16+lerp(g0,g1,.5),y+1.1,hd+.13,.045,.75,.05,[.55,.55,.55]);{const m=lerp(g0,g1,.5);sb(G,L,A,m,y+.02,hd+.75,1.9,.03,1.1,[.05,.05,.055]);placaP(P,'royal',L,m-1.2,hd,y+2.98,y+4.02,3.2,0,.10);sb(G,L,A,m-1.2,y+3.5,hd+.04,3.3,1.14,.08,[.02,.02,.022])}
 placaP(P,'royal',L,-hw,.6,y+2.0,y+3.3,4.0,3,.10);placaP(P,'vidro',L,-hw,hd-1.5,y+.08,y+2.0,2.8,3,.04);sb(G,L,A,-hw-.04,y+2.65,.6,.09,1.4,4.1,[.02,.02,.022]);
 /* vidro da quina, virado para a rua */
 for(const[a,b]of[[hd-2.9,hd-1.5],[hd-1.5,hd-.1]]){S.quad(L(-hw-.03,y+.08,a),L(-hw-.03,y+.08,b),L(-hw-.03,y+2.0,b),L(-hw-.03,y+2.0,a),Z,[.05,.055,.06]);sb(G,L,A,-hw-.06,y+1.04,a,.07,1.95,.06,M)}
 for(const k of[0,1]){sb(G,L,A,hw+.22,y+2.4,-1.2-k*1.4,.36,.62,.9,[.70,.71,.71]);sb(G,L,A,hw+.41,y+2.4,-1.35-k*1.4,.01,.46,.46,[.06,.06,.06])}
 /* gelo e botijão na calçada da loja */
 {const u=g1-.2,v=hd+.5;caixa(G,L,u-.7,u+.7,v-.38,v+.38,y,y+1.55,CEL.reboco,[.72,.76,.80],1);sb(G,L,A,u,y+1.62,v,1.44,.16,.80,[.02,.13,.42]);sb(G,L,A,u,y+.95,v+.39,1.1,.62,.015,[.03,.10,.30])}}
/* muro de bloco escuro com o topo em degraus */
function muroPosto(a,b,h,cor){const l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/5));for(let i=0;i<n;i++){const p=[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)],q=[lerp(a[0],b[0],(i+1)/n),lerp(a[1],b[1],(i+1)/n)],mx_=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,A=atan2(q[0]-p[0],q[1]-p[1])-PI/2,L=loc(mx_,mz,A),m=l/n/2,y=max(alt(...p),alt(...q)),y0=min(alt(...p),alt(...q));registra(mx_,mz,()=>{caixa(ALVO,L,-m,m,-.10,.10,y0-.7,y+h,CEL.reboco,cor,.92,0,.35);caixa(ALVO,L,-m,m,-.14,.14,y+h,y+h+.07,CEL.laje,[.42,.42,.41],1)});colisor(mx_,mz,A,m,.14,y0-1,y+h,'muro')}}
/* cerca do fundo com as faixas penduradas */
function cercaPosto(P,pts,h=1.25){let nf=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(l/5.2)),A=atan2(b[0]-a[0],b[1]-a[1])-PI/2;for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],q=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)],m=l/n/2,mx_=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,L=loc(mx_,mz,A),y=max(alt(...p),alt(...q)),v=nf++%2?'fx2':'fx1',yy=[alt(...p),alt(...q)];
   registra(mx_,mz,()=>{const G=ALVO;for(const[u,g]of[[-m,yy[0]],[0,(yy[0]+yy[1])/2]])sb(G,L,A,u,(g+y+h)/2,0,.06,y+h-g+.1,.06,[.62,.63,.62]);for(const g of[h,h-.98])sb(G,L,A,0,y+g,0,m*2,.045,.045,[.62,.63,.62])});
   for(const s of[0,2])placaP(P,v,L,0,0,y+h-.95,y+h-.02,m*2-.12,s,.035);colisor(mx_,mz,A,m,.08,y-1,y+h,'cerca')}}}
/* totem de preço sobre base, com as duas faces iguais */
function totemPosto(P,L,A,u,v,n,w,h0,h1,lado,cor,py=.32){const y=alt(L(u,0,v)[0],L(u,0,v)[2]),[a,b]=LADO_P[lado],lw=abs(a)>.5?w+.08:py,ld=abs(a)>.5?py:w+.08;obra(L(u,0,v)[0],L(u,0,v)[2],()=>{const G=ALVO;sb(G,L,A,u,y+.10,v,lw+.5,.36,ld+.5,[.07,.07,.072]);if(h0>.4)sb(G,L,A,u,y+h0/2,v,.30,h0,.30,[.80,.80,.79]);sb(G,L,A,u,y+(h0+h1)/2,v,lw,h1-h0+.06,ld,cor)});for(const k of[lado,(lado+2)%4])placaP(P,n,L,u,v,y+h0,y+h1,w,k,py/2+.012);const p=L(u,0,v);colisor(p[0],p[2],A,max(.2,lw/2),max(.2,ld/2),y-1,y+h1,'poste')}

/* ---------- o posto inteiro ---------- */
Object.assign(PECA_B,{posto(x,z,A,w=20,d=9,nome='',est=0,det=null){if(Array.isArray(est))est=est[1]>.3?2:1;const L=loc(x,z,A),q=PATIOS.find(q=>q.x===x&&q.z===z),k=max(1,round(w/9.4)),us=k>2?Array.from({length:k},(_,i)=>(i-(k-1)/2)*w/(k+.32)):[-w*.27,w*.27],vs=d>9?[-d*.25,d*.25]:[0],il=[];for(const v of vs)for(const u of us)il.push([u,v]);POSTOS_M.push({x,z,A,w,d,nome,est,det,L,q,il,lote:LOTE})}});
const POSTOS_M=[];
/* a montagem vem depois das outras obras, um pedaço de cada vez */
function* montaPostos(Lo){const meus=POSTOS_M.filter(p=>p.lote===Lo);if(!meus.length)return;yield*texPosto();for(const p of meus){const{x,z,A,w,d,nome,est,det,L,q,il}=p,ob=new Obra(900),P=new Pena(ob,0),chao_=(u,v)=>{const a=L(u,0,v);return alt(a[0],a[2])};let y;
  y=max(...il.map(([u,v])=>chao_(u,v)))-.05;
  POSTOS_G.push({x,z,L,y,nome,A,w,d});const ys=il.map(([u,v])=>chao_(u,v)),yc=y+4.9;yield;
  /* cobertura e ilhas */
  obra(x,z,()=>coberturaP(ALVO,L,y,w,d,est,0));il.forEach(([u,v],i)=>{const lado=u<0?-1:1,c=L(u,0,v);obra(c[0],c[2],()=>ilhaBomba(ALVO,NULO.par,L,A,u,v,ys[i],yc,est,lado));ilhaBomba(NULO,P,L,A,u,v,ys[i],yc,est,lado);colisor(c[0],c[2],A,2.3,.56,ys[i]-1,ys[i]+2.4,'bomba')});
  delonge(x,z,G=>{coberturaP(G,L,y,w,d,est,1);for(const[i,[u,v]]of il.entries()){caixa(G,L,u-.23,u+.23,v-.23,v+.23,ys[i]-.3,yc,CEL.reboco,[.86,.87,.87],.96);caixa(G,L,u+(u<0?-1.75:.8),u+(u<0?-.8:1.75),v-.27,v+.27,ys[i],ys[i]+2.4,CEL.reboco,est===2?[.7,.7,.69]:[.06,.09,.07],1)}});
  {const e=TESTE[est],u=w/2-e.ns-e.nw/2;if(e.nw)for(const s of[0,2])placaP(P,e.n,L,u,s?-d/2:d/2,yc+(est?.46:.12),yc+(est?1.0:.95),e.nw*(est?.9:1),s,.02);
   const n=max(3,round(w/3.6));for(let i=0;i<n;i++)for(const v of[-d*.25,d*.25]){const c=-w/2+(i+.5)*w/n,r=RP.luz;P.quad(L(c-.36,yc-.012,v-.36),L(c+.36,yc-.012,v-.36),L(c+.36,yc-.012,v+.36),L(c-.36,yc-.012,v+.36),r,BR,BR,1,1,E0)}for(const u of k4(w)){const c=L(u,0,0);LAMPS.push([c[0],yc-.2,c[2],1.15,1])}}
  yield;
  if(det)postoRoyal(p,P,y,yc);else if(est===2)/* faixas de preço penduradas na beirada, dos dois lados da rua */for(const[s,v]of[[0,d/2],[2,-d/2]])for(const[i,n]of['b475','b649'].entries())for(const o of[s,(s+2)%4])placaP(P,n,L,(s?-1:1)*(i?w*.33:w*.33-2.75),v,yc-1.25,yc-.10,2.7,o,.03);
  else{/* totem na ponta, virado para quem chega */const u=-w/2-2,v=d/2+1.7;totemPosto(P,L,A,u,v,'tot'+est,1.5,2.0,4.15,1,[.018,.075,.29])}
  yield;if(ob.nv){const m=malhaCidade(ob,MATP,'placas do posto',true);m.isVisible=Lo.vis!==0;Lo.malhas.push(m);SOME.push({m,L:Lo,R:LEVE?[190,240,300][CFG.qual]:420,cx:[ob.x0,ob.z0,ob.x1,ob.z1]})}yield;
  if(q){guiaPatio(q);yield;const m=malhaPatio(q);m.isVisible=Lo.vis!==0;Lo.malhas.push(m);SOME.push({m,L:Lo,R:LEVE?[190,240,300][CFG.qual]:420,cx:q.bb});yield}}}
const k4=w=>w>25?[-w*.36,-w*.12,w*.12,w*.36]:[-w*.22,w*.22];
/* o que só o posto do Vale do Ipê tem */
function postoRoyal(p,P,y,yc){const{x,z,A,L,w,d,det}=p,px=q=>q.map(([a,b])=>[wx(a),wz(b)]);
 /* loja */
 if(LOJA_P){const o=LOJA_P,S=o.L,c=[o.x,o.z];obra(c[0],c[1],()=>lojaPosto(ALVO,NULO.par,S,o.A,o.w,o.d,o.y,0));lojaPosto(NULO,P,S,o.A,o.w,o.d,o.y,0);delonge(c[0],c[1],G=>lojaPosto(G,NULO.par,S,o.A,o.w,o.d,o.y,1));colisor(c[0],c[1],o.A,o.w/2,o.d/2,o.y-2,o.y+4.2,'loja')}
 /* muro da rua, painéis de preço encostados nele e o totem alto */
 if(det.muro){const m=px(det.muro);for(let i=0;i<m.length-1;i++)muroPosto(m[i],m[i+1],1.9,[.085,.087,.092])}
 for(const[a,b,g,n,W,H]of det.paineis||[]){const X=wx(a),Z=wz(b),B=g*PI/180,M=loc(X,Z,B),h=alt(X,Z);obra(X,Z,()=>{const G=ALVO;sb(G,M,B,0,h+H/2+.16,-.05,W+.06,H+.06,.06,[.05,.05,.052]);for(const k of[-1,1]){sb(G,M,B,k*W*.36,h+.35,-.30,.05,.74,.05,[.20,.20,.21]);sb(G,M,B,k*W*.36,h+.03,-.12,.05,.05,.5,[.20,.20,.21])}});placaP(P,n,M,0,0,h+.16,h+.16+H,W,0,0);colisor(X,Z,B,W/2,.14,h-1,h+H+.2,'painel')}
 for(const[a,b,n,W,h0,h1,l,cor]of det.totens||[]){const c=cos(A),s=sin(A),dx=wx(a)-x,dz=wz(b)-z;totemPosto(P,L,A,dx*c-dz*s,dx*s+dz*c,n,W,h0,h1,l,cor)}
 /* faixa laranja pendurada na ponta da cobertura */
 placaP(P,'adit',L,w/2+.02,-.6,yc-1.02,yc-.08,4.6,1,.03);placaP(P,'adit',L,w/2+.02,-.6,yc-1.02,yc-.08,4.6,3,.03);
 if(det.cerca)cercaPosto(P,px(det.cerca));
 /* cavalete na calçada */
 for(const[a,b,g]of det.cavaletes||[]){const X=wx(a),Z=wz(b),B=g*PI/180,M=loc(X,Z,B),h=alt(X,Z);obra(X,Z,()=>{const G=ALVO;for(const k of[-1,1])for(const s of[-1,1]){const q=M(k*.42,h+.62,s*.20);G.sol.add(PR.box,mtx(q[0],q[1],q[2],-s*.30,B,0,.05,1.32,.05),[.80,.80,.79])}});for(const s of[0,2]){const r=RP.cav,t=s?-1:1;P.quad(M(-t*.40,h+.16,t*.36),M(t*.40,h+.16,t*.36),M(t*.40,h+1.24,t*.03),M(-t*.40,h+1.24,t*.03),r,BR,BR,1,1,E0)}colisor(X,Z,B,.45,.35,h-1,h+1.2,'cavalete')}
 /* placas de parada */
 for(const[a,b,g]of det.pare||[]){const X=wx(a),Z=wz(b),B=g*PI/180,M=loc(X,Z,B),h=alt(X,Z);obra(X,Z,()=>{ALVO.sol.add(PR.cil6,mtx(X,h+1.35,Z,0,0,0,.035,2.8,.035),[.62,.63,.63]);sb(ALVO,M,B,0,h+2.35,.018,.42,.42,.014,[.42,.42,.42])});placaP(P,'pare',M,0,0,h+2.0,h+2.7,.70,0,.045);colisor(X,Z,0,.06,.06,h-1,h+2.7,'placa')}
 for(const[a,b,g]of det.frentistas||[])FIXOS_B.push({x:wx(a),z:wz(b),yaw:g*PI/180})}
/* a loja entra na lista do comércio antes de a cidade ser montada, para ter porta e balcão como as outras */
let LOJA_P=null;
function lojaDoPosto(L){for(const q of PATIOS){if(q.L!==L)continue;const o=L.d.obras.find(o=>o[0]==='posto'&&o[8]?.loja);if(!o)continue;const[u,v,w,d]=o[8].loja,c=q.F(u,0,v),A=q.A+PI/2,S=loc(c[0],c[2],A),f=S(0,0,d/2+1),y=alt(f[0],f[2])+.03;LOJA_P={x:c[0],z:c[2],A,L:S,w,d,y};OCUP.push([c[0],c[2],max(w,d)/2+1]);for(const[a,b,e,k]of L.d.plantas||[])PLANTAS.push([wx(a),wz(b),e,k,0]);const m=-.275;L.d.comercio=[...(L.d.comercio||[]),[o[8].lojaNome||'Loja do posto','Rua Benjamin Guimarães',0,'mercado',0,()=>({x:c[0],z:c[2],A,e:3,f:[f[0],f[2]],biz:{nome:o[8].lojaNome,i:-1,porta:S(m,y,d/2),pos:S(m,y,d/2+1.05)}})]]}}
/* áreas zebradas do trevo: contorno e faixas inclinadas, sobre o asfalto */
function zebras(L){for(const Pz of L.d?.zebra||[]){const p=Pz.map(([a,b])=>[wx(a),wz(b)]),c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);if(!L.dentro(c[0],c[1]))continue;const Y=[.74,.44,.045],n=p.length;let me=0,di=[1,0];for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>me){me=l;di=[(b[0]-a[0])/l,(b[1]-a[1])/l]}}
  const an=atan2(di[1],di[0])+PI/4,D=[cos(an),sin(an)],N=[-D[1],D[0]],t=p.map(q=>q[0]*N[0]+q[1]*N[1]),R_=[];for(let s=min(...t)+.7;s<max(...t);s+=1.45){const X=[];for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],e=t[i]-s,f=t[(i+1)%n]-s;if(e>0!==f>0){const k=e/(e-f),x=lerp(a[0],b[0],k),z=lerp(a[1],b[1],k);X.push(x*D[0]+z*D[1])}}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)if(X[i+1]-X[i]>.5)R_.push([X[i],X[i+1],s])}
  registra(c[0],c[1],()=>{const G=ALVO,q=(u,s)=>[D[0]*u+N[0]*s,D[1]*u+N[1]*s];for(const[a,b,s]of R_)pinta(G,[q(a,s-.17),q(b,s-.17),q(b,s+.17),q(a,s+.17)],Y,.03);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1,ox=-(b[1]-a[1])/l*.07,oz=(b[0]-a[0])/l*.07;pinta(G,[[a[0]-ox,a[1]-oz],[b[0]-ox,b[1]-oz],[b[0]+ox,b[1]+oz],[a[0]+ox,a[1]+oz]],Y,.032)}})}}
/* perto das bombas não nasce muro de casa */
const pertoPosto=(x,z)=>{for(const p of POSTOS_M){const dx=x-p.x,dz=z-p.z,c=cos(p.A),s=sin(p.A);if(abs(dx*c-dz*s)<p.w/2+8&&abs(dx*s+dz*c)<p.d/2+7.5)return true}return false};
