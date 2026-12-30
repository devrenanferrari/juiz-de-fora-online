/* ================= MIUDEZAS DA RUA =================
   O que faz a rua parecer usada: pichação e cartaz no muro, propaganda no poste, remendo e trinca no asfalto, óleo onde param os carros, marca de freada na
   esquina, grelha de bueiro, monte de folha seca na sarjeta. É uma malha fixa por bairro. Folha solta e papel ficam em volta de quem joga. */
const MIU={pixo0:[3,3,236,150],pixo1:[245,3,236,150],pixo2:[487,3,236,150],pixo3:[729,3,236,150],pixo4:[3,159,236,150],pixo5:[245,159,236,102],pixo6:[487,159,236,110],pixo7:[729,159,236,150],car0:[3,315,150,206],car1:[159,315,150,206],car2:[315,315,150,206],car3:[471,315,150,206],car4:[627,315,150,206],fol0:[783,315,64,64],fol1:[853,315,64,64],fol2:[923,315,64,64],fol3:[3,527,64,64],fol4:[73,527,64,64],fol5:[143,527,64,64],monte0:[213,527,300,84],monte1:[519,527,210,96],pap0:[735,527,74,74],pap1:[815,527,58,80],pap2:[879,527,80,58],pap3:[3,629,64,64],buraco:[73,629,230,230],remendo:[309,629,210,150],trinca:[525,629,250,110],oleo0:[781,629,120,120],oleo1:[3,865,150,96],freada:[159,865,300,46],grelha:[465,865,176,96]},miuUV=n=>{const[x,y,w,h]=MIU[n];return[(x+.6)/1024,1-(y+h-.6)/1024,(x+w-.6)/1024,1-(y+.6)/1024]};
PECAS.decal=()=>({vs:CABV+'attribute vec3 position,normal;attribute vec2 uv;varying vec3 vP,vN,vA;varying vec2 vU;varying float vF;uniform float uR;void main(){vP=position;vN=normalize(normal);vA=ceuL(vN);vU=uv;vF=1.-smoothstep(uR*.65,uR,distance(position,uCam.xyz));gl_Position=vF<.01?vec4(2.,2.,2.,1.):uVP*vec4(position,1.);}',
 fs:CABF+SOMB+AR+'varying vec3 vP,vN,vA;varying vec2 vU;varying float vF;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=t.a*vF;if(a<.015)discard;vec3 n=normalize(vN),al=t.rgb;'+luzMov('al')+'gl_FragColor=vec4(fim(c,vP),a);}',
 tx:{uK:TX.miu},at:['position','normal','uv'],un:['uR'],liga(q,e){e.setFloat('uR',LEVE?[60,80,100][CFG.qual]:160);return 0}});
/* solta no chão: cada uma com o seu recorte (cel) e a sua cor */
PECAS.folha=()=>({vs:CABV+MOVV+MOVP+'attribute vec2 uv;attribute vec4 cel;varying vec2 vU;uniform float uR;void main(){mat4 W=onde();float g=1.-smoothstep(uR*.7,uR,distance(W[3].xz,uCam.xz));vec4 p=W*vec4(position*g,1.);vP=p.xyz;vN=normalize(mat3(W)*normal);vA=ceuL(vN);vU=cel.xy+uv*cel.zw;gl_Position=uVP*p;}',
 fs:CABF+SOMB+AR+'varying vec3 vP,vN,vA;varying vec2 vU;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=clamp((t.a-.4)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.02)discard;vec3 n=normalize(vN),al=t.rgb;'+luzMov('al')+'gl_FragColor=vec4(fim(c,vP),a);}',
 tx:{uK:TX.miu},at:['position','normal','uv'],un:['uR'],corte:.4,liga(q,e){e.setFloat('uR',MIR.R);return true}});
const MIR={R:15,x:1e9,z:0,q:-1,o:null,N:300};
/* tem árvore por perto? as folhas do chão vêm de algum lugar */
const temArv=(x,z,r)=>{for(let i=floor((x-r)/20);i<=floor((x+r)/20);i++)for(let j=floor((z-r)/20);j<=floor((z+r)/20);j++)for(const p of AGR.get(i*4096+j)||[])if(p[2]!==2&&(p[0]-x)**2+(p[1]-z)**2<r*r)return true;return false};
let MDEC=null;
function* decalques(L){if(L.dec||!TX.miu)return;L.dec=1;const ob=new Obra(6000),P=new Pena(ob,0);let n=0;
 const chao=(x,z,A,w,l,nm,nx=1,nz=1)=>{const[u0,v0,u1,v1]=miuUV(nm),c=cos(A),s=sin(A),p=(i,j)=>{const a=(i/nx-.5)*w,b=(j/nz-.5)*l,X=x+c*a+s*b,Z=z-s*a+c*b;return[X,alt(X,Z)+.02,Z]};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)P.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),[lerp(u0,u1,i/nx),lerp(v1,v0,(j+1)/nz),lerp(u0,u1,(i+1)/nx),lerp(v1,v0,j/nz)],BR,BR,1,1,E0)};
 const linhas={};L.tre.forEach(t=>(linhas[t.rua]||(linhas[t.rua]=[])).push(t));
 for(const q in linhas){yield;const l=linhas[q],Q=l[0].a*5+l[0].b*11;let falta=3+hsh(Q,701)*5,i=0;
  for(const t of l){if(t.hw<2.2)continue;const a=NOS[t.a],b=NOS[t.b],dx=(b.x-a.x)/t.len,dz=(b.z-a.z)/t.len,AR=atan2(-dz,dx),pt=(u,o)=>[a.x+dx*u-dz*o,a.z+dz*u+dx*o],ok=(x,z)=>!noTrevo(L,x,z)&&!noPatio(x,z)&&!noObra(x,z,.5);let u=0;
   while(u+falta<t.len){u+=falta;falta=6;i++;if(++n%80===0)yield;const h=hsh(Q+i*7,709),g=hsh(Q+i*3,719),k=hsh(Q+i*13,727),o=(g-.5)*1.25*t.hw,[x,z]=pt(u,o);
    if(ok(x,z)&&sdf(x,z)<-.9){if(h<.10)chao(x,z,AR,1.6+k*1.8,1.0+g*.8,'remendo',3,2);else if(h<.20)chao(x,z,AR+(k-.5)*.7,1.4+k*1.0,.55+g*.35,'trinca',2,2);else if(h<.235)chao(x,z,k*6,1.1+g*.6,1.1+g*.6,'buraco',2,2)}
    if(k<.17){const s=h<.5?-1:1,[X,Z]=pt(u+2,s*(t.hw-1.25));if(ok(X,Z)&&sdf(X,Z)<-.7)chao(X,Z,g*6,.7+g*.7,.7+g*.6,g<.5?'oleo0':'oleo1')}
    if(i%12===5){const s=k<.5?-1:1,[X,Z]=pt(u,s*(t.hw-.27));if(ok(X,Z)&&sdf(X,Z)<-.1)chao(X,Z,AR,.95,.44,'grelha',2,1)}
    for(const s of[-1,1]){const c=hsh(Q+i*17+s,733),[X,Z]=pt(u+1,s*(t.hw-.20));if(c<.62&&ok(X,Z)&&temArv(X,Z,6)){if(sdf(X,Z)<-.05)chao(X,Z,AR+(s>0?0:PI),1.3+c*1.6,.40,'monte0',3,1);if(c<.30){const[A_,B_]=pt(u+2,s*(t.hw+.5+c*4));if(obLivre(L,A_,B_,.3))chao(A_,B_,c*20,1.0+c,.5+c*.5,'monte1',2,1)}}}}
   falta-=t.len-u;
   /* freada antes da esquina */
   const N=NOS[t.b];if(N.adj&&N.adj.length>2&&t.hw>3&&hsh(Q+t.b,739)<.24&&t.len>4){const ln=min(t.len-1,4.5+hsh(Q+t.b,743)*2),o=t.hw*.45*(hsh(Q+t.b,751)<.5?-1:1);for(const e of[-.70,.70]){const[X,Z]=pt(t.len-ln/2-.5,o+e);if(sdf(X,Z)<-.4)chao(X,Z,AR,ln,.20,'freada',4,1)}}}}
 yield;
 /* na parede: a é o canto de baixo à esquerda de quem olha */
 for(const[Ax,Ay,Az,Bx,By,Bz,ox,oz,ha]of L.pD||[]){if(++n%90===0)yield;const S0=round(Ax*7+Az*13),h=hsh(S0,761),g=hsh(S0,769),len=hypot(Bx-Ax,Bz-Az);if(h>.15||len<2)continue;const inv=(Bx-Ax)*oz-(Bz-Az)*ox<0,[p,q]=inv?[[Bx,By,Bz],[Ax,Ay,Az]]:[[Ax,Ay,Az],[Bx,By,Bz]],pa=(m,H)=>{const t=m/len;return[lerp(p[0],q[0],t)+ox*.103,lerp(p[1],q[1],t)+H,lerp(p[2],q[2],t)+oz*.103]},poe=(m,w,H,hh,nm)=>P.quad(pa(m,H),pa(m+w,H),pa(m+w,H+hh),pa(m,H+hh),miuUV(nm),BR,BR,1,1,E0);
  if(h<.072){const nm='pixo'+floor(g*8),c=MIU[nm];let w=min(len-.5,1.5+hsh(S0,773)*1.2),hh=w*c[3]/c[2];if(hh>ha-.45){w*=(ha-.45)/hh;hh=ha-.45}poe((len-w)*(.2+.6*g),w,.28+(ha-.4-hh)*.55*hsh(S0,787),hh,nm)}
  else{const m=1+floor(g*3.3);let u=(len-m*.52)*hsh(S0,797),nm='car'+floor(hsh(S0,809)*5);for(let k=0;k<m;k++){poe(u,.46,min(ha-.85,1.02+hsh(S0+k,811)*.16),.63,nm);u+=.52}}}
 yield;
 for(const[x,y,z]of L.poD||[]){const S0=round(x*11+z*5),h=hsh(S0,821);if(h>.42)continue;const k0=floor(h*97)%6,H=1.15+hsh(S0,823)*.45,[u0,v0,u1,v1]=miuUV('car'+floor(hsh(S0,827)*5)),c=(k,H)=>{const a=k*PI/3;return[x+sin(a)*.136,y+H,z+cos(a)*.136]};for(let j=0;j<3;j++)P.quad(c(k0+j,H),c(k0+j+1,H),c(k0+j+1,H+.53),c(k0+j,H+.53),[lerp(u0,u1,j/3),v0,lerp(u0,u1,(j+1)/3),v1],BR,BR,1,1,E0)}
 L.pD=L.poD=null;if(!ob.nv)return;yield;if(!MDEC){MDEC=fazMat(Object.assign(PECAS.decal(),{nome:'decal'}),{mistura:1});MDEC.zOffset=-1.5;MDEC.disableDepthWrite=true;MDEC.tipoCidade=0}
 const m=malhaCidade(ob,MDEC,'miudezas',true);m.alphaIndex=1;m.isVisible=L.vis!==0;L.malhas.push(m);SOME.push({m,L,R:LEVE?[70,90,110][CFG.qual]:200,cx:[ob.x0,ob.z0,ob.x1,ob.z1]})}
async function carregaMiudo(){TX.miu=await carregaTex('mi1_c',{ext:'.webp',rep:false});aperta(TX.miu);
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,.5,.5,0,.5,.5,0,-.5,-.5,0,-.5]),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));g.setIndex([0,1,2,0,2,3]);g.setAttribute('cel',new THREE.InstancedBufferAttribute(new Float32Array(MIR.N*4),4));const m=new THREE.MeshStandardMaterial({map:TX.miu,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-3,side:2});m.userData.tipo='folha';MIR.o=copias(g,m,MIR.N)}
 for(const L of Object.values(LOTES))if(L.ok&&!L.dec)await aosPoucos(etapaG('miudezas',decalques(L)))}
/* folha e papel soltos: mais na sarjeta e perto de árvore, quase nada no meio da rua */
const FOLN=['fol0','fol1','fol2','fol3','fol4','fol5'],PAPN=['pap0','pap1','pap2','pap3'];
function miuTick(x,z){const o=MIR.o;if(!o)return;if(hypot(x-MIR.x,z-MIR.z)<3&&MIR.q===CFG.qual)return;MIR.x=x;MIR.z=z;MIR.q=CFG.qual;const R=MIR.R=(LEVE?[11,14,17][CFG.qual]:24)*(DG().ge>.7?1:.75),c=.62,ce=o.geometry.attributes.cel,D=ce.array;let n=0;const arv=new Map();
 for(let j=floor((z-R)/c);j<=(z+R)/c&&n<MIR.N;j++)for(let i=floor((x-R)/c);i<=(x+R)/c&&n<MIR.N;i++){const h=hsh(i*3+1,j*5+2);if(h>.5)continue;const X=(i+hsh(i,j+61))*c,Z=(j+hsh(i+61,j))*c;if((X-x)**2+(Z-z)**2>R*R)continue;const e=sdf(X,Z);if(e>6)continue;let p=e<-.5?.012:e<-.04?.26:e<.12?0:e<2.6?.055:.10;if(!p)continue;const k=floor(X/9)*4096+floor(Z/9);let t=arv.get(k);if(t==null)arv.set(k,t=temArv((floor(X/9)+.5)*9,(floor(Z/9)+.5)*9,9)?2.4:.5);if(h>p*t||noPatio(X,Z)||noSolido(X,alt(X,Z)+.2,Z))continue;
  const g=hsh(i+7,j*3),pa=g<(e<2.6?.16:.03),nm=pa?PAPN[floor(g*53)%4]:FOLN[floor(g*997)%6],q=MIU[nm],s=pa?.16+.10*hsh(i,j+5):.085+.07*hsh(i,j+5),a=g*47,d=.25,gx=(alt(X+d,Z)-alt(X-d,Z))/(2*d),gz=(alt(X,Z+d)-alt(X,Z-d))/(2*d),ca=cos(a)*s,sa=sin(a)*s,b1=(hsh(i+3,j)-.5)*.5,b2=(hsh(i,j+3)-.5)*.5,kx=gx+b1,kz=gz+b2,as=q[3]/q[2];
  MR.set(ca,-kx*s,sa*as,X,ca*kx-sa*kz,s,sa*kx*as+ca*kz*as,alt(X,Z)+.014+s*(abs(b1)+abs(b2))*.5,-sa,-kz*s,ca*as,Z,0,0,0,1);o.setMatrixAt(n,MR);D[n*4]=q[0]/1024;D[n*4+1]=1-(q[1]+q[3])/1024;D[n*4+2]=q[2]/1024;D[n*4+3]=q[3]/1024;n++}
 o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;ce.needsUpdate=true}
