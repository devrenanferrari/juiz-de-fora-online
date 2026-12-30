/* ================= ARMA E BRAÇOS EM PRIMEIRA PESSOA =================
   Como nos jogos de tiro: a arma e os braços são pintados por cima da cena, com lente própria, para nunca entrar na parede,
   e recebem a luz do lugar (sol com sombra, céu, poste, reflexo da rua). A pose vem pronta de cada arma e, por cima dela,
   entram em camadas: respiração, passada, giro da câmera, coice, corrida, recarga e troca. */
const VISTA=(()=>{const g=eng._gl,K=2,V_='1',NOME={p9:'m1911',r38:'p226',sub:'mp5a5',r12:'shotgun',ak:'ak47',m4:'m4a1',scar:'scarl',r308:'m24'},
 /* em: empurra a arma para a frente no quadril · al: do olho até a alça de mira · cu: curso do ferrolho · bo: curso da bomba · pi: pistola · rk: peso do coice · dr: quanto a mão de apoio desce na mira, para os dedos não taparem a massa · co: pose de corrida · om: ombro esquerdo mais baixo, para o cotovelo ficar fora da tela */
 AJ={p9:{em:1.24,al:.43,cu:.090,pi:1,rk:1.15,om:[0,-.21,-.02]},r38:{em:1.24,al:.43,cu:.085,pi:1,rk:1,om:[0,-.21,-.02]},sub:{em:1.12,al:.21,so:.006,cu:0,rk:.62},r12:{em:1.02,al:.33,so:.010,bo:.16,rk:2,dr:.095,om:[0,-.22,-.03]},ak:{em:1.06,al:.31,so:.013,cu:.13,rk:1,dr:.060,om:[-.04,-.14,.02]},m4:{em:1.12,al:.125,cu:0,rk:.75},scar:{em:1.15,al:.125,cu:.12,rk:.95},r308:{em:1.14,al:.10,lu:1,rk:2.1,om:[-.02,-.36,-.08]}};
 const A={},T=new Map();let prog=null,U={},sam=null,luva=null,on=false,at=null,tD=0;
 const VS=()=>`#version 300 es
`+CABV+`in vec3 q,n;in vec2 t,b,c;uniform vec3 uA,uT;uniform vec4 uB[18];uniform mat4 uM;uniform vec4 uL;uniform mat3 uC;out vec3 vP,vN;out vec2 vU;out float vO;
void main(){vec4 p=vec4(uA+q*uT,1.);int i=int(b.x+.5)*3,j=int(b.y+.5)*3;vec4 x=mix(uB[j],uB[i],c.x),y=mix(uB[j+1],uB[i+1],c.x),z=mix(uB[j+2],uB[i+2],c.x);
 vec3 r=(uM*vec4(dot(x,p),dot(y,p),dot(z,p),1.)).xyz,m=mat3(uM)*vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n));vP=uCam.xyz+uC*r;vN=uC*m;vU=t;vO=c.y;gl_Position=vec4(r.xy*uL.xy,r.z*uL.z+uL.w,-r.z);}`,
 FS=()=>`#version 300 es
`+CABF+CEUL+SOMBF+AR+BRI+`in vec3 vP,vN;in vec2 vU;in float vO;out vec4 cor;uniform sampler2D uK,uW;uniform vec4 uTi;
void main(){vec4 A=texture(uK,vU),Q=texture(uW,vU);float a=clamp(A.a*2.-1.,0.,1.),ao=clamp(Q.a*2.-1.,0.,1.)*mix(.35,1.,vO),ru=Q.b;vec3 N=normalize(vN),V=normalize(uCam.xyz-vP);
 /* relevo: a base sai do próprio desenho */
 {vec2 c=dFdx(vU),d=dFdy(vU);vec3 e=dFdx(vP),f=dFdy(vP),h=cross(f,N),k=cross(N,e),Tg=h*c.x+k*d.x,Bt=h*c.y+k*d.y;float i=inversesqrt(max(max(dot(Tg,Tg),dot(Bt,Bt)),1e-20));vec2 m=(Q.rg*2.-1.)*uTi.w;N=normalize(N+(Tg*m.x-Bt*m.y)*i);}
 if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 bool ar=uTi.x>=0.;float met=ar?0.:a*.80;vec3 par=ar?mix(A.rgb,A.rgb*uTi.rgb*3.1,a):A.rgb;if(ar)ru=mix(ru,.9,a*.6);
 float sol=max(0.,dot(N,uSol.xyz)),sh=sombraF(vP);vec3 f0=mix(vec3(.035),par,met),am=max(ceuL(N),vec3(0.)),lu=am*ao+uSolC.rgb*(sol*sh*mix(.6,1.,ao))+luzes(vP,N)*ao;
 vec3 cL=par*(1.-met)*lu+reflexo(N,V,ru,f0,sh)*mix(ao*ao,1.,.12)*(ar?.55:1.);
 if(uLuz.w>.001)cL+=(par*(1.-met)+f0*1.6)*tiro(vP,N)*.55;
 cor=vec4(tom(cL),1.);}`;
 const es3=s=>s.replace(/\bvarying\b/g,'in').replace(/\battribute\b/g,'in');
 function monta(){const f=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,es3(s));g.compileShader(h);return h};prog=g.createProgram();prog.v=f(g.VERTEX_SHADER,VS());prog.f=f(g.FRAGMENT_SHADER,FS());g.attachShader(prog,prog.v);g.attachShader(prog,prog.f);['q','n','t','b','c'].forEach((a,i)=>g.bindAttribLocation(prog,i,a));g.linkProgram(prog)}
 function pronto_(){if(prog.ok!=null)return prog.ok;if(!g.getProgramParameter(prog,g.LINK_STATUS)){DIARIO.erro('arma na mão: '+(g.getShaderInfoLog(prog.v)||g.getShaderInfoLog(prog.f)||g.getProgramInfoLog(prog)||'').slice(0,300));return prog.ok=false}
  for(const n of['uA','uT','uB','uM','uL','uC','uK','uW','uTi','uE','uSa','uSb','uPo'])U[n]=g.getUniformLocation(prog,n);g.uniformBlockBinding(prog,g.getUniformBlockIndex(prog,'Quadro'),12);
  sam=g.createSampler();for(const[k,v]of[[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LESS],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.samplerParameteri(sam,k,v);return prog.ok=true}
 /* ---- arquivos ---- */
 const baixa=async n=>{for(let k=0;k<3;k++){try{const r=await pega(n,k);if(r.ok)return r}catch(e){}await new Promise(q=>setTimeout(q,600*(k+1)))}throw Error('arquivo '+n)};
 async function imagem(n,srgb){const bl=await(await baixa(n)).blob();let im;try{im=await createImageBitmap(bl,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){im=await new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=er;i.src='g/'+n})}
  const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,0);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,0);g.pixelStorei(g.UNPACK_ALIGNMENT,4);const L=1+floor(Math.log2(max(im.width,im.height)));g.texStorage2D(g.TEXTURE_2D,L,srgb?g.SRGB8_ALPHA8:g.RGBA8,im.width,im.height);g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,LEVE?2:8);const iw=im.width,ih=im.height,ani=()=>{if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,LEVE?2:8)};im.close?.();eng._unpackFlipYCached=null;eng.wipeCaches(true);eng.resetTextureCache();
  if(ASTC&&srgb)try{const n=await apertaGL(t,iw,ih,L,true,true);if(n&&!n.D){g.deleteTexture(t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,n);ani();eng.resetTextureCache();return n}}catch(e){DIARIO.erro('apertar arma: '+(e&&e.message||e))}return t}
 const par=async n=>{const c=await imagem('fp_'+n+V_+'_c.webp',1);await folga(30);return[c,await imagem('fp_'+n+V_+'_n.webp',0)]};
 function malha(d,bones){const v=g.createVertexArray(),B_=(l,a,n,t,no,st=0,of=0,novo=1)=>{if(novo){g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW)}g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,t,no,st,of)},al=(a,n,m)=>{const c=a.length/n,o=new a.constructor(c*m);for(let i=0;i<c;i++)for(let j=0;j<n;j++)o[i*m+j]=a[i*n+j];return o};let k=d.b;if(!k){const s=d.k,c=s.length/2;k=new Uint8Array(c*4);for(let i=0;i<c;i++){k[i*4]=k[i*4+1]=s[i*2];k[i*4+2]=255;k[i*4+3]=s[i*2+1]}}
  g.bindVertexArray(v);B_(0,al(d.q,3,4),3,g.UNSIGNED_SHORT,true,8);B_(1,al(d.n,3,4),3,g.BYTE,true,4);B_(2,d.u,2,g.UNSIGNED_SHORT,true,4);B_(3,k,2,g.UNSIGNED_BYTE,false,4);B_(4,0,2,g.UNSIGNED_BYTE,true,4,2,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,d.i,g.STATIC_DRAW);g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);eng._cachedVertexArrayObject=null;eng.wipeCaches(true);return{v,n:d.i.length,ca:d.ca,cs:d.cs}}
 function carrega(k){if(!NOME[k]||!POS)return Promise.resolve();const a=A[k]||(A[k]={k});return a.p||(a.p=(async()=>{if(!prog)monta();const d=await carregaBin('fp_'+NOME[k]+V_+'.json');if(!luva)luva=par('luva');a.arma=malha(d.arma);a.bra=malha(d.bra);a.m=d.m;prepara(a,AJ[k]);T.luva||(T.luva=await luva);await veste(a);a.ok=1})().catch(e=>{DIARIO.erro('arma na mão '+k+': '+(e&&e.message||e));a.p=null;a.falhou=(a.falhou||0)+1}))}
 /* só as duas últimas armas ficam com a imagem na placa de vídeo; o resto volta a ser lido quando você troca */
 const USO=[];async function veste(a){const i=USO.indexOf(a);if(i>=0)USO.splice(i,1);USO.push(a);if(!a.tx&&!a.vt){a.vt=par(NOME[a.k]).then(t=>{a.tx=t;a.vt=null})}while(USO.length>(LEVE?2:6)){const x=USO.shift();if(x.tx)x.tx.forEach(t=>g.deleteTexture(t));x.tx=null}if(a.vt)await a.vt}
 /* ---- contas de pose: tudo no espaço da câmera, x para a direita, y para cima, -z para a frente, em metros ---- */
 const GR=PI/180,V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),E_=new THREE.Euler(0,0,0,'YXZ'),rot=(q,x,y,z)=>q.setFromEuler(E_.set(x,y,z,'YXZ'));
 function prepara(a,j){const m=a.m,h=m.hip,v=l=>V().fromArray(l),c=l=>V().set(l[0],l[2],-l[1]);a.j=j;a.gr=v(m.gr).divideScalar(K);const q=rot(Q(),h.rot[0]*GR,h.rot[1]*GR,h.rot[2]*GR),o=c(h.pos).multiplyScalar(j.em);/* onde fica a empunhadura no quadril e na mira */a.qh=q;a.ph=a.gr.clone().sub(c(h.boreRef)).applyQuaternion(q).add(o);
  let R,F;if(m.mira){R=v(m.mira[0]);F=v(m.mira[1]);/* olho um tantinho acima da alça: a massa aparece inteira no meio da tela */R.y+=j.so||0}else{R=V().set(0,.156,.555);F=V().set(0,.156,-.04)}R.divideScalar(K);F.divideScalar(K);a.qm=Q().setFromUnitVectors(F.clone().sub(R).normalize(),V().set(0,0,-1));a.pm=a.gr.clone().sub(R).applyQuaternion(a.qm).add(V().set(0,0,-j.al));
  a.S=v(m.L.S);a.SO=a.S.clone().add(v(j.om||[0,0,0]));a.E=v(m.L.E);a.W=v(m.L.W);a.la=a.E.distanceTo(a.S);a.lb=a.W.distanceTo(a.E);a.bo=v(m.bo);a.ej=v(m.ej);a.pa=m.mg?v(m.mg):null;a.mag=m.mag?v(m.mag):null;a.gl=v(m.gl||m.L.W)}
 const B6=new Float32Array(72);const ident=i=>{const o=i*12;for(let k=0;k<12;k++)B6[o+k]=k===0||k===5||k===10?1:0},M3=new THREE.Matrix4();
 /* osso i: gira q em torno de c e vai para d (o ponto c cai em d) */
 const osso=(i,q,c,d)=>{const e=M3.makeRotationFromQuaternion(q).elements,o=i*12;for(let l=0;l<3;l++){const x=e[l],y=e[4+l],z=e[8+l];B6[o+l*4]=x;B6[o+l*4+1]=y;B6[o+l*4+2]=z;B6[o+l*4+3]=(l===0?d.x:l===1?d.y:d.z)-(x*c.x+y*c.y+z*c.z)}};
 const v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),q1=Q(),q2=Q(),q3=Q(),q4_=Q(),MG=new THREE.Matrix4(),MI=new THREE.Matrix4(),MC=new Float32Array(9),UM=V().set(1,1,1),pos=V(),qua=Q(),Hp=V(),Hq=Q(),I_=Q();
 /* molas: a arma tem peso, passa um pouco do ponto e volta */
 const mola=(n,k,z)=>({x:new Float64Array(n),v:new Float64Array(n),k,z,vai(dt,al){const w=this.k;for(let s=0,d=min(dt,.05)/3;s<3;s++)for(let i=0;i<n;i++){this.v[i]+=(((al?al[i]:0)-this.x[i])*w*w-2*this.z*w*this.v[i])*d;this.x[i]+=this.v[i]*d}},bate(i,f){this.v[i]+=f}}),
  CO=mola(6,24,.62),GI=mola(4,13,.72),QU=mola(2,11,.55),AL4=[0,0,0,0];let cy=null,cp=0,vy0=0,cano=V(),porta=V(),cz=0,co=0,k0=0,rel=0;
 /* tabelas de pose: [tempo 0..1, x, y, z em cm, sobe, vira, tomba em graus] em torno da empunhadura */
 const TAB={fuzil:[[0,0,0,0,0,0,0],[.10,-2.4,2.6,-1.4,10,7,-32],[.16,-2.4,1.6,-1.4,7,7,-38],[.25,-2.6,2.8,-1.5,11,8,-35],[.50,-2.8,3,-1.5,11.5,8,-37],[.57,-2.8,1.9,-1.4,9,8,-40],[.61,-2.8,4,-1.5,14,8,-33],[.69,-2.4,2.8,-1.2,10,6,-28],[.84,-.3,.3,0,1,1,-3],[.95,0,0,0,0,0,0]],
  pistola:[[0,0,0,0,0,0,0],[.10,.4,2,-2.8,10,3,-40],[.15,.4,2.6,-3,13,3,-46],[.40,.2,2.4,-3,11,4,-47],[.54,.2,1.6,-3,9,4,-48],[.60,.2,3.6,-3,15,4,-41],[.70,.8,1.8,-1,4,3,-28],[.75,.8,2.8,-.5,10,2,-22],[.88,-.1,.3,0,1,.5,-2],[.96,0,0,0,0,0,0]],
  cartucho:[[0,0,0,0,0,0,0],[.10,-2,1.2,-1,8,5,-44],[.86,-2,1.4,-1,9,5,-46],[.97,0,0,0,0,0,0]]};
 /* corrida: x, y, z em metros e o giro em radianos */
 const CORR={lg:[-.028,-.050,-.065,.25,.60,-.18],pi:[.055,-.045,.02,.32,-.09,-.24]};
 const le=(t,u,o)=>{let i=0;while(i<t.length-2&&t[i+1][0]<u)i++;const a=t[i],b=t[i+1];let w=clamp((u-a[0])/(b[0]-a[0]),0,1);w=w*w*(3-2*w);for(let j=0;j<6;j++)o[j]=lerp(a[j+1],b[j+1],w);return o},R6=[0,0,0,0,0,0];
 /* mão esquerda na recarga: 0 na arma · 1 no carregador. O carregador sai com ela, some lá embaixo e volta novo */
 function maoRecarga(a,u){const pi=a.j.pi,cart=!a.pa;Hq.identity();Hp.set(0,0,0);let mv=0,mz=0,ve=1;if(cart){/* cartucho por cartucho */const n=ARMAS[jog.arma].cart||3,f=clamp((u-.10)/.76,0,.9999)*n,w=f-floor(f),e=sst_(.02,.12,u)*(1-sst_(.86,.97,u)),d=sin(w*PI);const px=a.m.bm?0:.02,py=a.m.bm?-.05:.02,pz=.28;v1.set(px,py,pz).sub(a.gl).add(v2.set(-.10,-.05,.02));Hp.copy(v1).multiplyScalar(e);Hp.x-=.18*d*e;Hp.y-=.50*d*e;Hp.z+=.12*d*e;rot(Hq,.35*e,0,-.5*e);return{y:0,ve:1}}
  /* do guarda-mão até o carregador */
  const vai=sst_(.02,.10,u)*(1-sst_(.64,.82,u)),sai=u<.36?sst_(.11,.25,u):1-sst_(.31,.57,u);v1.copy(a.pa).sub(a.gl);if(pi)v1.set(-.03,-.16,.02);Hp.copy(v1).multiplyScalar(vai);if(!pi){Hp.x-=.05*vai;Hp.y-=.015*vai}
  const f=pi?.62:.70;Hp.x-=.30*sai*vai;Hp.y-=f*sai*vai;Hp.z+=.34*sai*vai;rot(Hq,(pi?.5:.30)*vai+.2*sai,(pi?.2:-.25)*vai,(pi?.1:-.55)*vai);
  /* carregador: acompanha a mão; na pistola o velho cai sozinho */
  let my,mx=0;if(u<.31){const d=sst_(.11,.30,u);my=-f*d;mx=pi?0:-.30*d;mz=pi?.10*d:.34*d;ve=u<.295}else{const d=1-sst_(.31,.57,u);my=-f*d;mx=-.30*d;mz=.34*d;ve=u>.33}return{y:my,x:mx,z:mz,ve,g:u<.31&&pi?0:.45*(1-sst_(.40,.56,u))*(u>.31?1:0)+(u<.31&&!pi?.35*sst_(.11,.30,u):0)}}
 function tick(dt,fp){const k=ARMAS[jog.arma]?.k,a=k&&A[k];tD-=dt;if(k&&NOME[k]&&(!a||!a.p)&&!(a&&a.falhou>2)&&EST!=='menu')carrega(k);else if(a&&a.ok&&!a.tx&&!a.vt)veste(a).catch(()=>{});
  const quer=fp&&jog.arma!=='mao'&&!jog.esc&&J.def&&a&&a.ok&&a.tx&&T.luva&&!jog.morto;on=!!quer;at=quer?a:null;if(!quer){cy=null;return false}
  const j=a.j,D=J.def,s=jog.tS??9,A_=ARMAS[jog.arma],kk=jog.ads,m=kk*kk*(3-2*kk),mm=1-m,t=tempo;
  /* tiro: um golpe nas molas */
  if(s<=dt*1.01&&a.ult!==jog.giro){a.ult=jog.giro;const f=j.rk*(m>.5?.62:1);CO.bate(2,.62*f);CO.bate(1,(.10+random()*.06)*f*mm);CO.bate(3,(m>.5?.55:1.55)*f*(.85+random()*.3));CO.bate(4,(random()-.5)*(m>.5?.35:1.1)*f);CO.bate(5,(random()-.5)*(m>.5?.9:2.2)*f)}
  CO.vai(dt);
  /* giro da câmera: a arma fica um pouco para trás */
  if(cy==null){cy=camY;cp=camP}const wy=clamp(angd(cy,camY)/max(dt,.004),-9,9),wp=clamp((camP-cp)/max(dt,.004),-7,7);cy=camY;cp=camP;const la=(J.vv||0)*sin(angd(J.va||0,camY)),fr=(J.vv||0)*cos(angd(J.va||0,camY));AL4[0]=-wy*.017;AL4[1]=-wp*.015;AL4[2]=la*.012;AL4[3]=clamp(jog.chao?0:-(jog.vy||0)*.010,-.05,.05);GI.vai(dt,AL4);
  if(jog.chao&&vy0<-2.5)QU.bate(0,max(-1.1,vy0*.10));vy0=jog.chao?0:jog.vy;QU.vai(dt);
  const ph=J.fase*4*PI,an=min(1,abs(J.v)/4)*(jog.chao?1:0),bal=an*lerp(1,.12,m),cor=co=lerp(co,jog.cor*mm*(jog.rec>0?0:1),1-exp(-dt*11)),sg=jog.troca>0?sin(clamp(jog.troca/.38,0,1)*PI):0,oc=max(jog.curaT>0?1:0,jog.lanca>.05?.8*jog.lanca:0),pr=jog.par||0;
  pos.copy(a.ph).lerp(a.pm,m);pos.y-=.012*sin(m*PI);qua.copy(a.qh).slerp(a.qm,m);
  let x=0,y=0,z=0,rx=0,ry=0,rz=0;
  /* respiração e passada (um oito deitado, com o corpo pesando em cada pé) */
  const ca=lerp(1,.16,m);y+=sin(t*1.75)*.0018*ca;x+=sin(t*.88+.7)*.0011*ca;rx+=sin(t*1.75+.9)*.0050*ca;rz+=sin(t*.88)*.0045*ca;
  x+=sin(ph*.5)*.0075*bal;y-=(abs(cos(ph*.5))-.5)*.0085*bal;rz+=sin(ph*.5)*.014*bal;rx+=sin(ph)*.008*bal;ry+=cos(ph*.5)*.010*bal;
  /* giro, passo de lado, pulo e queda */
  const g4=lerp(1,.32,m);ry+=GI.x[0]*g4;rx+=GI.x[1]*g4;x-=GI.x[0]*.16*g4;y+=GI.x[1]*.14*g4;rz+=(GI.x[0]*.55-GI.x[2]*1.3)*g4;x-=GI.x[2]*.10*g4;y+=(GI.x[3]+QU.x[0]*.45)*lerp(1,.35,m);rx-=QU.x[0]*.6*lerp(1,.3,m);if(J.agacha&&!SALA.on){rz+=.06*mm;x-=.006*mm}if(jog.desliza>0)rz+=.20*mm;
  /* coice */
  z+=CO.x[2];y+=CO.x[1]*.25;rx+=CO.x[3];ry+=CO.x[4];rz+=CO.x[5];
  /* corrida: a arma atravessa o peito e balança com o passo */
  if(cor>.002){const c=cor*cor*(3-2*cor);const o=j.co||(j.pi?CORR.pi:CORR.lg);x+=o[0]*c;y+=o[1]*c;z+=o[2]*c;rx+=o[3]*c;ry+=o[4]*c;rz+=o[5]*c;x+=sin(ph*.5)*.016*c;y-=(abs(cos(ph*.5))-.5)*.020*c;rx+=sin(ph)*.030*c;rz+=sin(ph*.5)*.06*c;ry+=cos(ph*.5)*.035*c}
  /* perto da parede recolhe; troca, granada e curativo tiram a arma da frente */
  y-=pr*.045*mm+sg*.17+oc*.19;z+=pr*.10*mm;rx+=pr*.42*mm-sg*.95-oc*.75;rz+=sg*.25;x+=sg*.02;
  /* recarga */
  const u=jog.rec>0?1-jog.rec/A_.rec:-1;let mg=null,tir=0;ident(0);ident(1);ident(2);ident(3);ident(4);ident(5);
  if(u>=0){le(j.pi?TAB.pistola:a.pa?TAB.fuzil:TAB.cartucho,u,R6);x+=R6[0]*.01;y+=R6[1]*.01;z+=R6[2]*.01;rx+=R6[3]*GR;ry+=R6[4]*GR;rz+=R6[5]*GR;mg=maoRecarga(a,u)}else{Hp.set(0,0,0);Hq.identity()}
  /* ferrolho, bomba e o tranco do rifle de repetição */
  if(j.cu){const vz=jog.inv[jog.arma]?.[0]===0;tir=j.pi&&(vz&&u<0||u>=0&&u<.73&&a.vz)?1:s<.10?sin(clamp(s/.10,0,1)*PI):0;if(!(u>=0))a.vz=vz;if(!j.pi&&u>.72&&u<.86)tir=max(tir,sin((u-.72)/.14*PI))}
  let bz=0;if(j.bo){bz=sst_(.16,.30,s)*(1-sst_(.38,.54,s));z+=.012*bz;rx+=.05*bz;rz-=.06*bz}
  if(j.lu&&s<1.05&&u<0){const c=sst_(.22,.36,s)*(1-sst_(.78,1.02,s)),p=sst_(.36,.48,s)*(1-sst_(.60,.76,s));rz-=.24*c;rx+=.09*c;z+=.022*p;y-=.010*c;x+=.012*c}
  if(tir)osso(1,I_,v1.set(0,0,0),v2.set(0,0,j.cu*tir));
  if(mg&&a.mag){if(!mg.ve)osso(2,I_,v1.set(0,0,0),v2.set(0,-9,0));else osso(2,rot(q1,mg.g||0,0,0),a.mag,v2.copy(a.mag).add(v1.set(mg.x||0,mg.y,mg.z||0)))}
  if(bz)osso(3,I_,v1.set(0,0,0),v2.set(0,0,j.bo*bz));
  /* junta: gira em torno da empunhadura */
  pos.x+=x;pos.y+=y;pos.z+=z;qua.premultiply(rot(q1,rx,ry,rz));
  v1.copy(a.gr).applyQuaternion(qua);v2.copy(pos).sub(v1);MG.compose(v2,qua,v3.setScalar(1/K));
  a.B=a.B||new Float32Array(72);a.B.set(B6);
  /* braço esquerdo: o ombro fica preso ao corpo, a mão vai com a arma ou para onde a recarga manda */
  if(bz)Hp.z+=j.bo*bz;if(j.dr)Hp.y-=j.dr*m;braco(a,m);
  /* boca do cano e janela de ejeção, no espaço da câmera */
  cano.copy(a.bo).applyMatrix4(MG);porta.copy(a.ej).applyMatrix4(MG);cz=m;return true}
 const SO=V(),EL=V(),WR=V();
 function braco(a,m){for(let i=0;i<6;i++)ident(i);
  /* ombro na posição de descanso, visto da câmera, trazido para o espaço da arma como ela está agora */
  v1.copy(a.SO).divideScalar(K).sub(a.gr).applyQuaternion(a.qh).add(a.ph);v2.copy(a.SO).divideScalar(K).sub(a.gr).applyQuaternion(a.qm).add(a.pm);v1.lerp(v2,m);SO.copy(v1).applyMatrix4(MI.copy(MG).invert());
  WR.copy(a.W).add(Hp);let d=WR.distanceTo(SO);const mx=(a.la+a.lb)*.998;v1.copy(WR).sub(SO).normalize();if(d>mx){SO.addScaledVector(v1,d-mx);d=mx}else if(d<abs(a.la-a.lb)+.02){d=abs(a.la-a.lb)+.02}
  /* cotovelo: mesmo plano da pose pronta, girado para a direção nova */
  v2.copy(a.W).sub(a.S).normalize();v3.copy(a.E).sub(a.S);v3.addScaledVector(v2,-v3.dot(v2));q1.setFromUnitVectors(v2,v1);v3.applyQuaternion(q1);v3.addScaledVector(v1,-v3.dot(v1)).normalize();const ca=clamp((a.la*a.la+d*d-a.lb*a.lb)/(2*a.la*d),-1,1),sa=sqrt(1-ca*ca);EL.copy(SO).addScaledVector(v1,ca*a.la).addScaledVector(v3,sa*a.la);
  q2.setFromUnitVectors(v4.copy(a.E).sub(a.S).normalize(),v5.copy(EL).sub(SO).normalize());osso(1,q2,a.S,SO);
  v4.copy(a.W).sub(a.E).normalize();v5.copy(WR).sub(EL).normalize();q3.setFromUnitVectors(v4,v5);
  /* a torção da mão se espalha pelo antebraço, para a manga não rasgar no punho */
  q4_.copy(q3).invert().multiply(Hq);const tw=2*atan2(q4_.x*v4.x+q4_.y*v4.y+q4_.z*v4.z,q4_.w),tt=tw>PI?tw-2*PI:tw<-PI?tw+2*PI:tw;const tor=(i,f)=>{q1.setFromAxisAngle(v5,tt*f).multiply(q3);osso(i,q1,a.E,EL)};osso(2,q3,a.E,EL);tor(3,.42);tor(4,.80);osso(5,Hq,a.W,WR);a.L=a.L||new Float32Array(72);a.L.set(B6)}
 /* ponto do espaço da arma -> ponto do mundo que cai no mesmo lugar da tela (as lentes são diferentes) */
 const lente=()=>{const f=(52-10*cz)*GR,y=1/Math.tan(f/2);return[y/cam.aspect,y]};
 function noMundo(p,o){const[lx,ly]=lente(),e=cam.projectionMatrix.elements,z=-p.z,D=max(.18,z*e[5]/ly);return o.set(p.x*lx/z/e[0]*D,p.y*ly/z/e[5]*D,-D).applyMatrix4(cam.matrixWorld)}
 const UA=new Float32Array(4),TX_=t=>t&&(t._texture||t)._hardwareTexture?.underlyingResource;
 function pinta(){if(!on||!at||!prog||!pronto_())return;const lu=ARMAS[jog.arma]?.luneta&&jog.ads>.85;if(lu)return;const a=at,tx=(i,t,al)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(al||g.TEXTURE_2D,t)};
  g.useProgram(prog);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.colorMask(true,true,true,true);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);g.disable(g.SCISSOR_TEST);g.disable(g.STENCIL_TEST);g.depthRange(0,.02);g.viewport(0,0,QI.w,QI.h);
  g.bindBufferBase(g.UNIFORM_BUFFER,12,QD.getBuffer().underlyingResource);const[lx,ly]=lente(),n=.02,f=4;g.uniform4f(U.uL,lx,ly,-(f+n)/(f-n),-2*f*n/(f-n));g.uniformMatrix4fv(U.uM,false,MG.elements);{const e=cam.matrixWorld.elements;MC[0]=e[0];MC[1]=e[1];MC[2]=e[2];MC[3]=e[4];MC[4]=e[5];MC[5]=e[6];MC[6]=e[8];MC[7]=e[9];MC[8]=e[10];g.uniformMatrix3fv(U.uC,false,MC)}
  for(let i=0;i<6;i++)g.bindSampler(i,null);tx(2,TX_(ILU.cubo),g.TEXTURE_CUBE_MAP);g.uniform1i(U.uE,2);tx(3,TX_(SB.bairro.getShadowMap().depthStencilTexture));g.bindSampler(3,sam);g.uniform1i(U.uSa,3);tx(4,TX_(SB.rua.getShadowMap().depthStencilTexture));g.bindSampler(4,sam);g.uniform1i(U.uSb,4);if(U.uPo){tx(5,TX_(POMAPA));g.uniform1i(U.uPo,5)}g.uniform1i(U.uK,0);g.uniform1i(U.uW,1);
  const des=(m,t,b,ti)=>{tx(0,t[0]);tx(1,t[1]);g.uniform3fv(U.uA,m.ca);g.uniform3fv(U.uT,m.cs);g.uniform4fv(U.uB,b);g.uniform4f(U.uTi,ti[0],ti[1],ti[2],ti[3]);g.bindVertexArray(m.v);g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0)};
  des(a.arma,a.tx,a.B,[-1,0,0,1]);des(a.bra,T.luva,a.L,[MANGA[0],MANGA[1],MANGA[2],1.15]);g.bindSampler(3,null);g.bindSampler(4,null);g.depthRange(0,1);g.bindVertexArray(null);QI.arma=1}
 /* cor da manga: a mesma da roupa do personagem */
 const MANGA=[.34,.055,.050];
 return{carrega,tick,pinta,MANGA,NOME,A,AJ,TAB,CORR,get on(){return on},get at(){return at},boca:o=>noMundo(cano,o),ejeta:o=>noMundo(porta,o)}})();
QI.antes=VISTA.pinta;
