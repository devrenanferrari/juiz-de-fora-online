/* ================= NOITE E CHÃO MOLHADO =================
   As luzes dos postes ficam somadas num mapa do bairro (um ponto a cada metro e meio), então iluminar 470 postes custa uma leitura só.
   O reflexo do chão molhado também sai de um mapa do bairro, com a altura das casas e das copas. Nada disso anda com o jogador. */
const LAMPS=[],PMT=2,POW_=NQX*QL/PMT,POH_=NQZ*QL/PMT;/* um ponto a cada 2 m */
let POMAPA=null;
const FAIXA_Y=[0,1];
/* POMAPA. vermelho: luz dos postes; verde: altura do chão; azul: onde a água junta; alfa: a lâmpada, para o reflexo no molhado.
   ALMAPA. vermelho: altura do que tem em cima (casa, muro, copa); verde: parede clara ou escura; azul: planta */
let ALMAPA=null;
/* feito aos poucos, para não travar quem já está jogando; na abertura à noite ou no molhado, de uma vez */
function* mapaPostes(L){if(L.luz)return;L.luz=1;const a=FAIXA_Y[0],s=PMT;for(const[c0,r0,c1,r1]of L.rq){const m=QL/PMT,I0=c0*m,J0=r0*m,W=(c1-c0)*m,H=(r1-r0)*m,x0=X0+I0*s,z0=Z0+J0*s,x1=x0+W*s,z1=z0+H*s,D=new Uint8Array(W*H*4),E=new Float32Array(W*H),L_=new Float32Array(W*H);let n=0;
 for(const[x,y,z,f=1]of LAMPS){const h=7,R_=20;if(x<x0-R_||x>x1+R_||z<z0-R_||z>z1+R_)continue;for(let j=max(0,floor((z-R_-z0)/s));j<=min(H-1,(z+R_-z0)/s);j++)for(let i=max(0,floor((x-R_-x0)/s));i<=min(W-1,(x+R_-x0)/s);i++){const dx=x0+(i+.5)*s-x,dz=z0+(j+.5)*s-z,r=hypot(dx,dz),q=h*h/(r*r+h*h);E[j*W+i]+=f*q*sqrt(q)*sst(R_,R_*.6,r);if(r<4)L_[j*W+i]=max(L_[j*W+i],exp(-r*r/2.6))}if(++n%16===0)yield}
 for(let j=0,k=0;j<H;j++){for(let i=0;i<W;i++,k++){const x=x0+(i+.5)*s,z=z0+(j+.5)*s,o=k*4;D[o]=255*sqrt(min(1,E[k]/1.7));const h=altB(x,z);D[o+1]=255*clamp((h-a)/FAIXA_Y[1],0,1);D[o+3]=255*L_[k];const e=sdf(x,z);if(e<1&&!noCampo(x,z)){const gx=(altB(x+2,z)-altB(x-2,z))/4,gz=(altB(x,z+2)-altB(x,z-2))/4,pl=1-sst(.03,.085,hypot(gx,gz)),c=exp(-(((e+.75)/.8)**2));D[o+2]=255*clamp(pl*(.34+.34*c)+(fbm(x*.13+7,z*.13,0,3)-.45)*1.25*(.35+.65*pl),0,1)}}if(j%8===0)yield}
 for(let j=0;j<H;j+=140){subTex(POMAPA,D.subarray(j*W*4),I0,J0+j,W,min(140,H-j));yield}}if(CLIMA.molha)yield* mapaAlturas(L)}
/* o que tem em cima de cada ponto, para o reflexo no molhado. Com o chão seco ninguém lê: só existe quando chove */
function* mapaAlturas(L){if(L.alturas)return;L.alturas=1;if(ALMAPA._vazio){const t=new B.RawTexture(null,POW_,POH_,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE),v=ALMAPA._texture;ALMAPA._texture=t._texture;t._texture=null;ALMAPA._vazio=0;v?.dispose()}
 const a=FAIXA_Y[0],s=PMT,K=255/(FAIXA_Y[1]+40);for(const[c0,r0,c1,r1]of L.rq){const m=QL/PMT,I0=c0*m,J0=r0*m,W=(c1-c0)*m,H=(r1-r0)*m,x0=X0+I0*s,z0=Z0+J0*s,x1=x0+W*s,z1=z0+H*s;let n=0;
 const A=new Uint8Array(W*H*4);for(let j=0,k=0;j<H;j++){for(let i=0;i<W;i++,k++)A[k*4]=max(0,(altB(x0+(i+.5)*s,z0+(j+.5)*s)-a-.4)*K);if(j%8===0)yield}
 for(const o of solidosEm(x0,z0,x1,z1)){if(++n%200===0)yield;if(o.tag==='arvore'||max(o.hw,o.hd)<.7||o.y1-max(o.y0,-900)<1.4)continue;const r=hypot(o.hw,o.hd)+1,tom=70+185*hsh(floor(o.x*.09),floor(o.z*.09)),v=min(255,(o.y1-a)*K);for(let j=max(0,floor((o.z-r-z0)/s));j<=min(H-1,(o.z+r-z0)/s);j++)for(let i=max(0,floor((o.x-r-x0)/s));i<=min(W-1,(o.x+r-x0)/s);i++){const dx=x0+(i+.5)*s-o.x,dz=z0+(j+.5)*s-o.z;if(abs(dx*o.c-dz*o.s)>o.hw+s*.4||abs(dx*o.s+dz*o.c)>o.hd+s*.4)continue;const q=(j*W+i)*4;if(v>A[q]){A[q]=v;A[q+1]=tom;A[q+2]=0}}}
 for(const p of L.arvs||[]){if(p[4]>1||p[2]===2||p[0]<x0||p[0]>x1||p[1]<z0||p[1]>z1)continue;if(++n%300===0)yield;const g=(BARV[ESPS[p[2]]]?.r||3)*p[3],r=g*.62,v=min(255,(p.y+g*1.55-a)*K);for(let j=max(0,floor((p[1]-r-z0)/s));j<=min(H-1,(p[1]+r-z0)/s);j++)for(let i=max(0,floor((p[0]-r-x0)/s));i<=min(W-1,(p[0]+r-x0)/s);i++){const d=hypot(x0+(i+.5)*s-p[0],z0+(j+.5)*s-p[1])/r;if(d>1)continue;const q=(j*W+i)*4,w=v*(1-d*d*.12);if(w>A[q]){A[q]=w;A[q+1]=90;A[q+2]=255}}}
 for(let j=0;j<H;j+=140){subTex(ALMAPA,A.subarray(j*W*4),I0,J0+j,W,min(140,H-j));yield}}}
POMAPA=new B.RawTexture(null,POW_,POH_,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE);POMAPA.wrapU=POMAPA.wrapV=0;
ALMAPA=new B.RawTexture(new Uint8Array(16),2,2,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE);ALMAPA.wrapU=ALMAPA.wrapV=0;ALMAPA._vazio=1;
/* noite: 0 dia, 1 noite. molha: 0 seco, 1 depois da chuva */
const CLIMA={noite:0,molha:0,luz:0,jan:.6,far:0};
let arvMesh=null;
/* ---------- luzes acesas: halo e facho no ar de cada poste, e a mancha de luz na frente dos carros ---------- */
const LUZES_M=[],LUZ_I=[];let CHAOL=null;
/* postes de um bairro que acabou de chegar */
const poeLuzes=m=>{const M=new Float32Array(LAMPS.length*16);LAMPS.forEach(([x,y,z,f=1,so],i)=>{const e=so?0:1;/* luz embutida em forro não tem halo */M.set([e,0,0,0,0,e,0,0,0,0,e,0,x,so?-900:y,z,f],i*16)});m.thinInstanceSetBuffer('matrix',M,16,true)};
function montaLuzes(){if(!LAMPS.length)return;if(LUZ_I.length){LUZ_I.forEach(poeLuzes);return}
 const VSH=CABV+`attribute vec3 position;attribute vec4 world0,world1,world2,world3;varying vec3 q;varying float d;`,mk=(nome,vs,fs)=>{const k='luz_'+nome;B.Effect.ShadersStore[k+'VertexShader']=vs;B.Effect.ShadersStore[k+'FragmentShader']=fs;const b=new B.ShaderMaterial(k,S,k,{attributes:['position','world0','world1','world2','world3'],uniforms:['world'],uniformBuffers:['Quadro'],needAlphaBlending:true});b.setUniformBuffer('Quadro',QD);b.backFaceCulling=false;b.disableDepthWrite=true;b.alphaMode=B.Constants.ALPHA_COMBINE;b.onBindObservable.add(()=>cobertura(false));b.freeze();return b};
 const inst=(m,l,k)=>{poeLuzes(m);LUZ_I.push(m);m.alwaysSelectAsActiveMesh=true;m.isPickable=false;m.isVisible=false;m.alphaIndex=k;m.freezeWorldMatrix();LUZES_M.push(m)};
 const h=new B.Mesh('halo',S),vh=new B.VertexData();vh.positions=[-1,-1,0,1,-1,0,1,1,0,-1,1,0];vh.indices=[0,1,2,0,2,3];vh.applyToMesh(h);h.material=mk('halo',VSH+`void main(){vec3 c=world3.xyz,z=c-uCam.xyz;d=length(z);z/=d;vec3 x=normalize(vec3(z.z,0.,-z.x)+1e-5),y=cross(x,z);float s=(.55+d*.016);q=position;gl_Position=uVP*vec4(c-z*.35+(x*position.x+y*position.y)*s,1.);}`,
  CABF+`varying vec3 q;varying float d;void main(){float r=dot(q.xy,q.xy);if(r>1.)discard;float a=exp(-r*7.)*.62+exp(-r*60.)*.9;a*=(1.-r)*uTel.z;vec3 c=vec3(1.,.80,.52)*mix(3.,26.,exp(-r*40.));gl_FragColor=vec4(tom(c),min(a,1.));}`);inst(h,LAMPS,5200);
 const f=new B.Mesh('facho',S),vf=new B.VertexData(),FP=[],FI=[];for(let i=0;i<=16;i++){const q=i/16*2*PI,c=cos(q)*.5,s=sin(q)*.5;FP.push(c*.06,.5,s*.06,c,-.5,s);if(i<16)FI.push(2*i,2*i+1,2*i+3,2*i,2*i+3,2*i+2)}vf.positions=FP;vf.indices=FI;vf.applyToMesh(f);f.material=mk('facho',VSH+`varying float v,pt;void main(){vec3 c=world3.xyz;float R=5.2,A=7.1;pt=smoothstep(6.,13.,distance(c.xz,uCam.xz));vec3 p=vec3(position.x*R,(position.y-.5)*A,position.z*R)+c;v=.5-position.y;q=normalize(vec3(position.x,.18,position.z)+1e-5);d=length(p-uCam.xyz);vec3 V=normalize(uCam.xyz-p);q.x=abs(dot(q,V));gl_Position=uVP*vec4(p,1.);}`,
  CABF+`varying vec3 q;varying float d,v,pt;void main(){float a=pt*pow(1.-v,1.6)*.20*pow(clamp(q.x,0.,1.),2.2)*smoothstep(.0,.06,v)*smoothstep(1.2,5.,d)*(1.-smoothstep(70.,140.,d));gl_FragColor=vec4(tom(vec3(1.,.80,.52)*1.5),a*uTel.z);}`);inst(f,LAMPS,5100);
 // luz do farol no chão, uma cópia por carro
 const c=CHAOL=new B.Mesh('farolchao',S),vc=new B.VertexData(),P=[],I=[];for(let j=0;j<=6;j++)for(let i=0;i<=4;i++)P.push(i/4*2-1,j/6,0);for(let j=0;j<6;j++)for(let i=0;i<4;i++){const o=j*5+i;I.push(o,o+1,o+6,o,o+6,o+5)}vc.positions=P;vc.indices=I;vc.applyToMesh(c);c.material=mk('farol',CABV+`attribute vec3 position;attribute vec4 world0,world1,world2,world3;varying vec3 q;varying float d;void main(){mat4 W=mat4(world0,world1,world2,world3);float z=position.y;q=position;vec4 p=W*vec4(position.x*(.9+z*2.4),.07+z*.05,z*13.+.2,1.);d=distance(p.xyz,uCam.xyz);gl_Position=uVP*p;gl_Position.z-=.0006*gl_Position.w;}`,
  CABF+`varying vec3 q;varying float d;void main(){float x=q.x,z=q.y,a=exp(-pow(abs(x)*1.25,2.4))*smoothstep(0.,.10,z)*pow(1.-z,1.5)*.62;gl_FragColor=vec4(tom(vec3(1.,.93,.80)*1.25),a*uTel.z*(1.-smoothstep(60.,95.,d)));}`);c.M=new Float32Array(24*16);c.thinInstanceSetBuffer('matrix',c.M,16,false);c.thinInstanceCount=0;c.alwaysSelectAsActiveMesh=true;c.isPickable=false;c.isVisible=false;c.alphaIndex=5000;c.freezeWorldMatrix()}
/* quem está de farol aceso */
const aceso=c=>CLIMA.luz>.35&&c.hp>0&&!c.boom&&(c===jog.carro||c.luz||!!c.ia&&!c.vaga);
function luzesTick(px,pz){const n=CLIMA.luz>.01;for(const m of LUZES_M)if(m.isVisible!==n)m.isVisible=n;if(!CHAOL)return;if(!n){CHAOL.isVisible=false;CLIMA.far=0;return}
 let k=0;for(const c of CARROS){if(k>=24)break;if(c===jog.carro||!aceso(c)||(c.x-px)**2+(c.z-pz)**2>90*90)continue;const T=TIPOS[c.tipo],e=c.m.elements,o=k*16,f=c.mm?.9:(T.l||2);CHAOL.M.set(e,o);CHAOL.M[o+12]+=e[8]*f;CHAOL.M[o+13]+=e[9]*f;CHAOL.M[o+14]+=e[10]*f;k++}
 CHAOL.thinInstanceCount=k;CHAOL.isVisible=k>0;if(k)CHAOL.thinInstanceBufferUpdated('matrix');const c=jog.carro;CLIMA.far=c&&aceso(c)?1:0}
