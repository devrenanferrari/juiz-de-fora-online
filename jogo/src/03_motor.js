/* ================= MOTOR: Babylon.js =================
   Os objetos que se mexem são descritos com objetos leves do pacote "three" (só matemática e hierarquia)
   e desenhados pelo Babylon, com materiais próprios e leves (03b_pecas.js), sombra em cascata e bordas lisas (MSAA).
   A cidade parada vai direto para a placa de vídeo, uma quadra por vez (ver 05c_corrente.js). */
const B=BABYLON;
const app=$('#app'),TELA={w:1,h:1,gira:false};
const toque=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
/* No celular em pé o jogo inteiro vira de lado: tiro em primeira pessoa precisa de tela larga */
function mede(){const W=innerWidth,H=innerHeight,g=toque&&H>W;TELA.gira=g;TELA.w=g?H:W;TELA.h=g?W:H;app.classList.toggle('gira',g);app.style.width=TELA.w+'px';app.style.height=TELA.h+'px'}
const ponto=e=>TELA.gira?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
/* aparelho com pouca memória usa imagens menores e menos gente ao mesmo tempo */
const LEVE=toque||(navigator.deviceMemory||8)<4;
let CFG={rel:16.1,tempo:1,qual:1,som:1,auto:toque?1:0,ajuda:1,sensN:2,cam:1,camV:1,v:9};try{const s=JSON.parse(localStorage.getItem('borboleta')||'{}');if(s.v!==9){delete s.cam;delete s.camV;s.v=9}Object.assign(CFG,s)}catch(e){}
if(!CFG.v8){CFG.v8=1;CFG.qual=1}/* a luz nova estreia no fim da tarde */if(!CFG.v14){CFG.v14=1;CFG.rel=16.1}/* até a 16, sair da página no meio da abertura rebaixava a qualidade para sempre: quem ficou assim volta para a média, uma vez */if(!CFG.v16){CFG.v16=1;if(CFG.qual===0)CFG.qual=1}
/* conta as aberturas que não chegaram ao fim; depois de duas, tenta no nível mais leve */
const TENT=(()=>{try{const n=+localStorage.getItem('borboleta-abre8')||0;localStorage.setItem('borboleta-abre8',n+1);return n}catch(e){return 0}})();/* o rebaixamento vale só para esta abertura e não fica guardado */let QERA=-1;if(TENT>1&&CFG.qual){QERA=CFG.qual;CFG.qual=0}
/* quem fecha a página ou troca de aplicativo no meio não teve problema nenhum: só conta a abertura que morreu sozinha */{const p=n=>{if(!PRONTO_())try{localStorage.setItem('borboleta-abre8',n)}catch(e){}};addEventListener('pagehide',()=>p(TENT));document.addEventListener('visibilitychange',()=>p(document.hidden?TENT:TENT+1))}
/* níveis de gráfico: leve, médio, alto. esc: pontos por pixel; perto: raio da cidade detalhada;
   arv: raio das árvores de verdade; tufo: tufos de capim; gente e carro: quantos ao mesmo tempo */
const NIVEL=LEVE?[{esc:1.3,perto:60,arv:18,tufo:0,gente:6,carro:3},{esc:1.75,perto:78,arv:22,tufo:760,gente:8,carro:4},{esc:2.2,perto:96,arv:27,tufo:1500,gente:10,carro:5}]
 :[{esc:1,perto:80,arv:20,tufo:0,gente:9,carro:5},{esc:1.5,perto:120,arv:34,tufo:1300,gente:12,carro:6},{esc:2,perto:170,arv:50,tufo:2200,gente:14,carro:7}];
const NV=()=>NIVEL[CFG.qual];
/* POS: a cena é pintada num quadro interno e acabada em 03c_quadro.js; as bordas lisas ficam lá, não na tela */
const POS=!window.__semPos,LISO=!window.__semAA&&!POS,eng=new B.Engine($('#c'),LISO,{stencil:false,preserveDrawingBuffer:false,antialias:LISO,alpha:false,powerPreference:'high-performance',audioEngine:false,premultipliedAlpha:false,/* a profundidade mora no quadro interno; a da tela só ocupava memória e banda */depth:!POS},false);
/* no iPhone, valor igual para o triângulo inteiro vem do primeiro canto. Pelo último, que é o costume, a placa refaz a lista de triângulos das casas, do horizonte e das árvores a cada desenho */
try{const v=eng._gl.getExtension('WEBGL_provoking_vertex');v&&v.provokingVertexWEBGL(v.FIRST_VERTEX_CONVENTION_WEBGL);eng.__pv=window.__pv??(v?1:0)}catch(e){}
{const g=eng._gl,x=g.getExtension('WEBGL_debug_renderer_info');DIARIO.info('gpu',[x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'',g.getParameter(g.MAX_TEXTURE_SIZE),eng.webGLVersion].join(' '))}
eng.enableOfflineSupport=false;eng.disableManifestCheck=true;
const S=new B.Scene(eng,{useGeometryUniqueIdsMap:true,useMaterialMeshMap:true,useClonedMeshMap:true});/* só entra na conta de cada quadro a malha que está ligada: as centenas escondidas não gastam nada */const CANDS={data:[],length:0};S.getActiveMeshCandidates=()=>{const l=S.meshes,d=CANDS.data;let n=0;for(let i=0;i<l.length;i++){const m=l[i];if(m.isVisible)d[n++]=m}d.length=CANDS.length=n;return CANDS};S.useRightHandedSystem=true;S.clearColor=new B.Color4(.6,.7,.8,1);S.autoClear=true;S.skipPointerMovePicking=S.skipPointerDownPicking=S.skipPointerUpPicking=true;S.detachControl();S.blockMaterialDirtyMechanism=false;S.ambientColor=new B.Color3(0,0,0);
S.fogMode=B.Scene.FOGMODE_NONE;S.postProcessesEnabled=false;S.particlesEnabled=S.spritesEnabled=S.lensFlaresEnabled=S.probesEnabled=S.proceduralTexturesEnabled=S.collisionsEnabled=S.physicsEnabled=S.audioEnabled=false;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.14,2400);
/* câmera: usa direto as matrizes calculadas pelo jogo */
const VM=new B.Matrix(),PM=new B.Matrix(),VPM=new B.Matrix(),bcam=new B.Camera('cam',B.Vector3.Zero(),S);bcam._getViewMatrix=()=>VM;bcam._isSynchronizedViewMatrix=()=>false;bcam.inputs?.clear?.();S.activeCamera=bcam;
function poeCam(){cam.updateMatrixWorld(true);cam.updateProjectionMatrix();B.Matrix.FromArrayToRef(cam.matrixWorldInverse.elements,0,VM);VM.markAsUpdated?.();B.Matrix.FromArrayToRef(cam.projectionMatrix.elements,0,PM);bcam.position.set(cam.position.x,cam.position.y,cam.position.z);bcam.minZ=cam.near;bcam.maxZ=cam.far;bcam.fov=cam.fov*PI/180;bcam.freezeProjectionMatrix(PM);VM.multiplyToRef(PM,VPM)}
/* luz */
const SOLD=new THREE.Vector3(0,1,0);/* para onde fica a luz que vale agora: o sol ou a lua */

/* ---------- arquivos ---------- */
/* uma peça que falha não derruba o jogo inteiro */
const FALHAS=[];function tenta(n,f){try{return f()}catch(e){FALHAS.length<20&&FALHAS.push(n+': '+e.message);DIARIO.erro('peça '+n+': '+e.message);console.warn('peça',n,e)}}
const TX={},carregados={n:0,t:1};
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
const barra=()=>{if(!PRONTO&&PROG<.5)prog(.02+.48*min(1,carregados.n/carregados.t),'Baixando a cidade')};
const cfgT=(t,rep,aniso)=>{t.wrapU=t.wrapV=rep?1:0;t.anisotropicFilteringLevel=aniso||(LEVE?4:8);return t};
/* desenho feito em tela 2D vira textura e a tela some da memória */
let nT=0;const tex=(c,rep=true,srgb=true)=>{const t=new B.DynamicTexture('t'+nT++,c,S,true,B.Texture.TRILINEAR_SAMPLINGMODE);t.update(true);c.width=c.height=1;t.gammaSpace=srgb;t.hasAlpha=true;return cfgT(t,rep)};
/* poucas imagens por vez, para não abrir todas na memória juntas; se uma não vier, tenta de novo e depois usa uma cor lisa */
let vagas=LEVE?3:10;const filaT=[];const pegaVaga=()=>vagas>0?(vagas--,Promise.resolve()):new Promise(r=>filaT.push(r)),largaVaga=()=>{const f=filaT.shift();f?f():vagas++};
/* nome novo quando a imagem muda, para o celular não usar a antiga guardada */
const ARQ={fach_c:'fach2_c',fach_n:'fach2_n',carro_c:'carro4'};
const LISA={fach_n:[128,128,0],manchas:[128,128,128]},MINI=new Set(['ceu_dia','ceu_tarde','carro_c','fach_c','fach_n']);
async function carregaTex(n,o={}){const{rep=true,srgb=true,mip=true,ext='.jpg',aniso}=o,url='g/'+(LEVE&&MINI.has(n)?'m_':'')+(ARQ[n]||n)+ext;await pegaVaga();try{for(let k=0;k<3;k++){const t=await new Promise(ok=>{let f=0;const fim=v=>{if(!f){f=1;ok(v)}},t=new B.Texture(url+(k?'?t='+k:''),S,{noMipmap:!mip,invertY:true,samplingMode:mip?B.Texture.TRILINEAR_SAMPLINGMODE:B.Texture.BILINEAR_SAMPLINGMODE,useSRGBBuffer:srgb,format:B.Constants.TEXTUREFORMAT_RGBA,onLoad:()=>fim(t),onError:()=>{try{t.dispose()}catch(e){}fim(null)}});setTimeout(()=>fim(null),25000)});if(t){t.gammaSpace=srgb;t.hasAlpha=ext==='.webp';return cfgT(t,rep,aniso)}await new Promise(r=>setTimeout(r,400*(k+1)))}
  FALHAS.push('imagem '+n);DIARIO.erro('imagem '+n);const c=LISA[n]||[150,146,138],d=new Uint8Array(4*4*4);for(let i=0;i<64;i+=4)d.set([...c,ext==='.webp'&&!n.includes('_n')?0:255],i);const t=new B.RawTexture(d,4,4,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE,0,0,srgb);t.gammaSpace=srgb;return cfgT(t,rep,1)}finally{carregados.n++;barra();largaVaga()}}
/* imagem comprimida (ASTC): a placa do celular lê direto, gasta um oitavo da memória e desenha mais rápido. Quem não tem usa a imagem comum */
/* enquanto o celular monta o bairro, a rede já vai trazendo o que falta */
const PRE=new Map(),puxa=n=>{if(!PRE.has(n))PRE.set(n,fetch('g/'+n).then(r=>r.ok?r:null).catch(()=>null))},pega=async(n,k)=>{const p=!k&&PRE.get(n);if(p){PRE.delete(n);const r=await p;if(r)return r}return fetch('g/'+n+(k?'?t='+k:''))};
const ASTC=(()=>{try{return!/semastc/.test(location.search)&&!!eng._gl.getExtension('WEBGL_compressed_texture_astc')}catch(e){return false}})();
async function leAstc(n,pilha){const r=await pega(n);if(!r.ok)throw Error('arquivo '+n);const b=await r.arrayBuffer(),[mg,w,h,bl,nm,nc,rgb]=new Uint32Array(b,0,8);if(mg!==0x43545341)throw Error('formato '+n);
 const g=eng._gl,it=new B.InternalTexture(eng,0),T=pilha?g.TEXTURE_2D_ARRAY:g.TEXTURE_2D,F=(rgb?0x93D0:0x93B0)+{4:0,5:2,6:4,8:7}[bl];Object.assign(it,{is2DArray:!!pilha,width:w,height:h,baseWidth:w,baseHeight:h,depth:pilha?nc:0,baseDepth:pilha?nc:1,generateMipMaps:true,samplingMode:3,format:5,type:0});while(g.getError());eng._bindTextureDirectly(T,it,true);
 let o=32,W=w,H=h;for(let l=0;l<nm;l++){const t=ceil(W/bl)*ceil(H/bl)*16*nc,d=new Uint8Array(b,o,t);pilha?g.compressedTexImage3D(T,l,F,W,H,nc,0,d):g.compressedTexImage2D(T,l,F,W,H,0,d);o+=t;W=max(1,W>>1);H=max(1,H>>1)}
 g.texParameteri(T,g.TEXTURE_MAX_LEVEL,nm-1);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);const er=g.getError();if(er){it.dispose();throw Error('astc '+n+' '+er)}it.isReady=true;return it}
/* ---- a própria placa comprime as imagens que o jogo desenha na hora ou recebe abertas (letreiros, arma na mão, copas das árvores): um quarto da
   memória e leitura mais rápida. Cada quadradinho de 4x4 pontos vira duas cores e 16 pesos, no formato ASTC. Roda aos poucos, sem parar o jogo ---- */
const APT={p:{},n:0,mb:0},apTeste=()=>!!globalThis.__apTeste;
function apProg(srgb,alfa){const k=srgb*2+alfa;if(APT.p[k])return APT.p[k];const g=eng._gl,p=g.createProgram(),VS=`#version 300 es
void main(){gl_Position=vec4(vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.,0.,1.);}`,FS=`#version 300 es
precision highp float;precision highp int;uniform highp sampler2D t;uniform ivec4 d;out highp uvec4 o;
vec4 le(ivec2 p){vec4 c=texelFetch(t,min(p,d.zw-1),d.y);${srgb?'c.rgb=mix(c.rgb*12.92,1.055*pow(max(c.rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(vec3(.0031308),c.rgb));':''}${alfa?'':'c.a=1.;'}return c;}
uvec4 r_=uvec4(0u);void poe(int f,uint v,int n){int w=f>>5,s=f&31;r_[w]|=v<<uint(s);if(s+n>32)r_[w+1]|=v>>uint(32-s);}
void main(){ivec2 b=(ivec2(gl_FragCoord.xy)-ivec2(0,d.x))*4;vec4 c[16],m=vec4(0.);for(int i=0;i<16;i++){c[i]=le(b+ivec2(i&3,i>>2));m+=c[i];}m*=.0625;
 mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 q=c[i]-m;C+=outerProduct(q,q);}
 vec4 x=C[0];if(C[1][1]>x[0])x=C[1];if(C[2][2]>max(C[0][0],C[1][1]))x=C[2];if(C[3][3]>max(C[0][0],max(C[1][1],C[2][2])))x=C[3];
 for(int i=0;i<4;i++){x=C*x;x/=max(max(max(abs(x.x),abs(x.y)),max(abs(x.z),abs(x.w))),1e-9);}float l=length(x);x=l>1e-5?x/l:vec4(0.);
 float a=1e9,z=-1e9;for(int i=0;i<16;i++){float q=dot(c[i]-m,x);a=min(a,q);z=max(z,q);}
 uvec4 e=uvec4(clamp(m+x*a,0.,1.)*255.+.5),f=uvec4(clamp(m+x*z,0.,1.)*255.+.5);if(f.r+f.g+f.b<e.r+e.g+e.b){uvec4 k=e;e=f;f=k;}
 vec4 E=vec4(e)/255.,D=vec4(f)/255.-E;float dd=dot(D,D);
 poe(0,${alfa?'66u':'83u'},11);poe(13,${alfa?'12u':'8u'},4);poe(17,e.r,8);poe(25,f.r,8);poe(33,e.g,8);poe(41,f.g,8);poe(49,e.b,8);poe(57,f.b,8);${alfa?'poe(65,e.a,8);poe(73,f.a,8);':''}
 for(int i=0;i<16;i++){float q=dd>1e-7?clamp(dot(c[i]-E,D)/dd,0.,1.):0.;${alfa?'uint w=uint(q*3.+.5);poe(126-2*i,((w&1u)<<1u)|(w>>1u),2);':'uint w=uint(q*7.+.5);poe(125-3*i,((w&1u)<<2u)|(w&2u)|(w>>2u),3);'}}o=r_;}`;
 for(const[t,q]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,q);g.compileShader(h);g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error('apertar: '+g.getAttachedShaders(p).map(h=>g.getShaderInfoLog(h)).join(' ').slice(0,300));return APT.p[k]={p,d:g.getUniformLocation(p,'d'),t:g.getUniformLocation(p,'t'),v:APT.v||(APT.v=g.createVertexArray())}}
/* antes de trocar, olha as duas lado a lado numa miniatura: se a placa deste aparelho entendeu outra coisa, fica a original */
function apConfere(a,b,niv){const g=eng._gl;if(!APT.c){const p=g.createProgram();for(const[t,q]of[[g.VERTEX_SHADER,`#version 300 es
out vec2 u;void main(){u=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(u*2.-1.,0.,1.);}`],[g.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D t;uniform float l;in vec2 u;out vec4 o;void main(){o=textureLod(t,u,l);}`]]){const h=g.createShader(t);g.shaderSource(h,q);g.compileShader(h);g.attachShader(p,h)}g.linkProgram(p);APT.c={p,l:g.getUniformLocation(p,'l')}}
 const t=g.createTexture(),f=g.createFramebuffer(),D=new Uint8Array(32*16*4);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,32,16);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.useProgram(APT.c.p);g.bindVertexArray(APT.v);for(const k of[g.BLEND,g.DEPTH_TEST,g.CULL_FACE,g.SCISSOR_TEST,g.SAMPLE_ALPHA_TO_COVERAGE,g.SAMPLE_COVERAGE])g.disable(k);g.uniform1f(APT.c.l,max(0,niv-5));
 [a,b].forEach((x,i)=>{g.viewport(i*16,0,16,16);g.bindTexture(g.TEXTURE_2D,x);g.drawArrays(g.TRIANGLES,0,3)});g.readPixels(0,0,32,16,g.RGBA,g.UNSIGNED_BYTE,D);let e=0,n=0;for(let j=0;j<16;j++)for(let i=0;i<16;i++)for(let c=0;c<4;c++){e+=abs(D[(j*32+i)*4+c]-D[(j*32+i+16)*4+c]);n++}
 g.bindVertexArray(null);g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteTexture(t);g.deleteFramebuffer(f);eng._currentFramebuffer=null;eng._cachedVertexArrayObject=null;eng.wipeCaches(true);eng.resetTextureCache();cobre=false;parc=1;return e/n}
/* devolve a imagem comprimida (textura da placa), ou nada se não der. niv = quantos tamanhos ela tem */
async function apertaGL(tex_,W,H,niv,srgb,alfa){if(APT.nao)return null;const g=eng._gl,P=apProg(srgb?1:0,alfa?1:0),N=[];let y=0,tot=0;for(let l=0;l<niv;l++){const w=max(1,W>>l),h=max(1,H>>l),a=ceil(w/4),b=ceil(h/4);N.push({w,h,a,b,y,o:tot});y+=b;tot+=a*b*16}
 const at=g.createTexture(),fb=g.createFramebuffer(),pb=g.createBuffer();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,at);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32UI,N[0].a,y);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,at,0);let s=null;
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE){g.useProgram(P.p);g.bindVertexArray(P.v);for(const k of[g.BLEND,g.DEPTH_TEST,g.CULL_FACE,g.SCISSOR_TEST,g.SAMPLE_ALPHA_TO_COVERAGE,g.SAMPLE_COVERAGE])g.disable(k);parc=1;g.colorMask(true,true,true,true);g.bindTexture(g.TEXTURE_2D,tex_);g.bindSampler?.(0,null);g.uniform1i(P.t,0);
  for(const[l,n]of N.entries()){g.viewport(0,n.y,n.a,n.b);g.uniform4i(P.d,n.y,l,n.w,n.h);g.drawArrays(g.TRIANGLES,0,3)}
  g.bindBuffer(g.PIXEL_PACK_BUFFER,pb);g.bufferData(g.PIXEL_PACK_BUFFER,tot,g.STREAM_READ);g.pixelStorei(g.PACK_ALIGNMENT,4);for(const n of N)g.readPixels(0,n.y,n.a,n.b,g.RGBA_INTEGER,g.UNSIGNED_INT,n.o);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();g.bindVertexArray(null)}
 g.bindFramebuffer(g.FRAMEBUFFER,null);const limpa=()=>{eng._currentFramebuffer=null;eng._cachedVertexArrayObject=null;eng.wipeCaches(true);eng.resetTextureCache()};limpa();cobre=false;
 const fim=()=>{g.deleteTexture(at);g.deleteFramebuffer(fb);g.deleteBuffer(pb);s&&g.deleteSync(s)};if(!s){fim();return null}
 for(let i=0;i<400;i++){await new Promise(r=>setTimeout(r,10));const r=g.clientWaitSync(s,0,0);if(r===g.ALREADY_SIGNALED||r===g.CONDITION_SATISFIED)break;if(r===g.WAIT_FAILED||g.isContextLost()){fim();return null}}
 const D=new Uint8Array(tot);g.bindBuffer(g.PIXEL_PACK_BUFFER,pb);g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,D);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);fim();if(apTeste())return{D,N};while(g.getError());
 const nt=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,nt);g.pixelStorei(g.UNPACK_ALIGNMENT,4);for(const[l,n]of N.entries())g.compressedTexImage2D(g.TEXTURE_2D,l,srgb?0x93D0:0x93B0,n.w,n.h,0,D.subarray(n.o,n.o+n.a*n.b*16));
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAX_LEVEL,niv-1);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,niv>1?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);const er=g.getError();eng.resetTextureCache();if(er){g.deleteTexture(nt);DIARIO.erro('apertar '+er);return null}{const e=apConfere(tex_,nt,niv);if(!(e<14)){g.deleteTexture(nt);DIARIO.erro('apertar: ficou diferente '+(+e).toFixed(0)+' '+W+'x'+H);APT.nao=1;return null}}APT.n++;APT.mb+=W*H*4*1.33/1048576-tot/1048576;return nt}
/* troca a imagem de uma textura do motor pela versão comprimida, uma de cada vez */
let apVez=Promise.resolve();function aperta(t,alfa=true){if(!ASTC)return;const it=t?._texture;if(!it||it.__ap||it.is2DArray||it.width<128||it.format>30000||it._compression)return;it.__ap=1;
 apVez=apVez.then(async()=>{try{const hw=it._hardwareTexture,v=hw?.underlyingResource;if(!v||t._texture!==it)return;const niv=it.generateMipMaps?floor(Math.log2(max(it.width,it.height)))+1:1,n=await apertaGL(v,it.width,it.height,niv,!!it._useSRGBBuffer,alfa);if(!n||n.D)return;if(t._texture!==it||it._hardwareTexture!==hw||hw.underlyingResource!==v){eng._gl.deleteTexture(n);return}
  hw.set(n);it._cachedWrapU=it._cachedWrapV=it._cachedWrapR=it._cachedAnisotropicFilteringLevel=null;eng._gl.deleteTexture(v);eng.resetTextureCache()}catch(e){DIARIO.erro('apertar: '+(e&&e.message||e))}});return apVez}
/* imagem que ainda vai chegar: ocupa o lugar com uma cor lisa. E um aviso ao navegador para já ir buscando um arquivo de imagem */
const vazia=(c=[120,120,120])=>{const d=new Uint8Array(64);for(let i=0;i<64;i+=4)d.set([...c,255],i);const t=new B.RawTexture(d,4,4,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.BILINEAR_SAMPLINGMODE,0,0,true);t.gammaSpace=true;t.hasAlpha=true;return cfgT(t,false,2)};
const QUENTE=[],aquece=u=>{const i=new Image();i.src=u;QUENTE.push(i)};
/* depois que o jogo abriu, as imagens menores do começo dão lugar às completas, já comprimidas */
async function trocaAstc(so){if(!ASTC)return;for(const[k,n]of[['carro_c','carro4.bin'],['fach_c','fach2_c.bin'],['fach_n','fach2_n.bin']]){if(so&&k!==so)continue;const t=TX[k];if(!t||t.__astc)continue;try{const it=await leAstc(n),v=t._texture;t._texture=it;t.__astc=1;v&&v.dispose()}catch(e){DIARIO.erro('astc: '+e.message);if(k==='carro_c')t._texture=(await carregaTex('carro_c',{ext:'.webp',rep:false}))._texture;return}await new Promise(r=>setTimeout(r,so?1:250))}}
/* os 27 padrões de parede e chão ficam numa pilha só de imagens (512x512 cada), em 7 arquivos com 4 padrões um sobre o outro */
const MEDIA=[[255,250,245],[177,117,87],[139,143,143],[136,138,136],[255,255,255],[139,137,131],[240,228,218],[150,143,133],[245,241,236],[150,133,120],[152,83,45],[215,212,206],[255,255,255],[128,127,122],[250,243,234],[236,234,231],[238,216,182],[108,75,54],[92,82,48],[70,82,38],[130,128,124],[78,92,42],[74,74,44],[118,84,62],[88,89,90],[204,204,204],[127,120,108]];
async function carregaPad(nome='pad',srgb=true){if(ASTC)try{const it=await leAstc(nome+'.bin',1);carregados.n+=7;barra();const t=new B.BaseTexture(S);t._texture=it;t.wrapU=t.wrapV=1;t.anisotropicFilteringLevel=LEVE?3:8;return t}catch(e){DIARIO.erro('astc: '+e.message)}
 const g=eng._gl,it=new B.InternalTexture(eng,0),N=512,T=g.TEXTURE_2D_ARRAY,lig=()=>eng._bindTextureDirectly(T,it,true),[c,x]=cv(N);Object.assign(it,{is2DArray:true,width:N,height:N,baseWidth:N,baseHeight:N,depth:NPAD,baseDepth:NPAD,generateMipMaps:true,samplingMode:3,format:5,type:0});
 lig();g.texStorage3D(T,10,srgb?g.SRGB8_ALPHA8:g.RGBA8,N,N,NPAD);const arq_=nome==='pad'?'pad':'padn';
 const poe=i=>{lig();eng._unpackFlipY(false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage3D(T,0,0,0,i,N,N,1,g.RGBA,g.UNSIGNED_BYTE,c)};
 await Promise.all([0,1,2,3,4,5,6].map(async k=>{await pegaVaga();try{let im=null;for(let q=0;q<3&&!im;q++){im=await new Promise(ok=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>ok(null);setTimeout(()=>ok(null),25000);m.src='g/'+arq_+k+'.webp'+(q?'?t='+q:'')});if(!im)await new Promise(r=>setTimeout(r,400*(q+1)))}
  if(!im){FALHAS.push('imagem '+arq_+k);DIARIO.erro('imagem '+arq_+k)}
  for(let i=k*4;i<k*4+4;i++){x.clearRect(0,0,N,N);if(im)x.drawImage(im,0,(i%4)*N,N,N,0,0,N,N);else{x.fillStyle=srgb?`rgb(${(MEDIA[i]||[150,146,138]).map(v=>v/1.24|0)})`:'rgb(128,128,225)';x.fillRect(0,0,N,N)}poe(i)}if(im)im.src=''}finally{carregados.n++;barra();largaVaga()}}));
 lig();g.generateMipmap(T);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);it.isReady=true;c.width=c.height=1;const t=new B.BaseTexture(S);t._texture=it;t.wrapU=t.wrapV=1;t.anisotropicFilteringLevel=LEVE?3:8;return t}
/* relevo e aspereza de cada padrão. Chega depois que o jogo abriu; até lá, uma pilha lisa segura o lugar */
function relevoLiso(){const g=eng._gl,it=new B.InternalTexture(eng,0),T=g.TEXTURE_2D_ARRAY,d=new Uint8Array(4*4*4*NPAD);for(let i=0;i<d.length;i+=4)d.set([128,128,225,255],i);Object.assign(it,{is2DArray:true,width:4,height:4,baseWidth:4,baseHeight:4,depth:NPAD,baseDepth:NPAD,generateMipMaps:false,samplingMode:2,format:5,type:0});eng._bindTextureDirectly(T,it,true);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,0);g.texImage3D(T,0,g.RGBA8,4,4,NPAD,0,g.RGBA,g.UNSIGNED_BYTE,d);g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);it.isReady=true;const t=new B.BaseTexture(S);t._texture=it;t.wrapU=t.wrapV=1;return t}
async function carregaRelevo(){const n=await carregaPad('padn1',false),v=TX.padn._texture;TX.padn._texture=n._texture;TX.padn.anisotropicFilteringLevel=LEVE?2:6;n._texture=null;v&&v.dispose();TX.padn.__ok=1}
const TIPOB={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,i2:Int16Array,u4:Uint32Array,f4:Float32Array};
async function carregaBin(n){let r;for(let k=0;k<3;k++){try{r=await pega(n,k);if(r.ok)break}catch(e){}await new Promise(q=>setTimeout(q,600*(k+1)))}if(!r?.ok)throw Error('arquivo '+n);const t=atob((await r.json()).dados),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);const b=u.buffer,k=new Uint32Array(b,0,1)[0],h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k))),o=4+k;
 for(const q in h){const d=h[q];if(typeof d==='object'&&!Array.isArray(d))for(const c in d)if(Array.isArray(d[c])&&typeof d[c][2]==='string'){const[f,l,t]=d[c];d[c]=new TIPOB[t](b,o+f,l)}
  if(d.p&&d.a){const p=new Float32Array(d.p.length);for(let i=0;i<p.length;i++)p[i]=d.a[i%3]+d.p[i]/65535*d.s[i%3];d.p=p}}carregados.n++;barra();return h}
/* malha com versões simplificadas: todas as versões usam os mesmos pontos, só muda a lista de triângulos */
const geoDe=(d,mais)=>{for(let i=0;i<d.n.length;i+=3)if(!d.n[i]&&!d.n[i+1]&&!d.n[i+2])d.n[i+1]=127;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(d.p,3));g.setAttribute('normal',new THREE.BufferAttribute(d.n,3,true));if(d.u)g.setAttribute('uv',new THREE.BufferAttribute(d.u,2,true));if(mais)for(const k in mais)g.setAttribute(k,mais[k]);
 const L=[d.i,d.i1,d.i2].filter(Boolean);let n=0;const lod=L.map(l=>{const r=[n,l.length];n+=l.length;return r});let ix=L[0];if(L.length>1){ix=new d.i.constructor(n);L.forEach((l,k)=>ix.set(l,lod[k][0]))}g.setIndex(new THREE.BufferAttribute(ix,1));g.userData.lod=lod;return g};

/* ---------- materiais próprios (ver 03b_pecas.js) ---------- */
const UN={t:0,c:new B.Vector3(),r:50},PECAS={},BMATS=new Map();
/* números que todos os materiais usam, mandados uma vez por quadro */
const QD=new B.UniformBuffer(eng,undefined,true,'Quadro');for(const[n,t]of[['uVP',16],['uS0',16],['uS1',16],['uS2',16],['uCam',4],['uSol',4],['uSolC',4],['uNev',4],['uLuz',4],['uPar',4]])QD.addUniform(n,t);QD.addUniform('uSH',4,9);for(const n of['uNoi','uF0','uF1','uTel','uPla'])QD.addUniform(n,4);QD.create();
const ILU={sh:new Float32Array(36),sol:[1,1,1],ex:1,nev:[.6,.7,.8],neb:.001,cubo:null};
/* folhas e letras usam a borda lisa da própria tela (cobertura); só liga quando o material pede */
let cobre=false,parc=1,PARC=1;/* PARC: quanto da malha aparece, em quartos de ponto. A placa mistura com o que está atrás, sem pontilhado */const cobertura=v=>{const g=eng._gl;if(v!==cobre){cobre=v;v?g.enable(g.SAMPLE_ALPHA_TO_COVERAGE):g.disable(g.SAMPLE_ALPHA_TO_COVERAGE)}if(PARC!==parc){parc=PARC;if(parc<1){g.enable(g.SAMPLE_COVERAGE);g.sampleCoverage(parc,false)}else g.disable(g.SAMPLE_COVERAGE)}PARC=1};
function mandaQuadro(){const p=cam.position,c=ILU.sol;QD.updateMatrix('uVP',VPM);if(SB.rua){QD.updateMatrix('uS0',SALA.on?FORA_S:SB.bairro._transformMatrix);QD.updateMatrix('uS1',SB.rua._transformMatrix);QD.updateMatrix('uS2',SB.gente._transformMatrix)}QD.updateFloat4('uCam',p.x,p.y,p.z,UN.t);QD.updateFloat4('uSol',SOLD.x,SOLD.y,SOLD.z,ILU.ex);QD.updateFloat4('uSolC',c[0],c[1],c[2],1);QD.updateFloat4('uNev',ILU.nev[0],ILU.nev[1],ILU.nev[2],ILU.neb*ILU.neb*1.4427);QD.updateFloat4('uLuz',clarao.position.x,clarao.position.y,clarao.position.z,clarao.intensity);QD.updateFloat4('uPar',1/(SB.rua?.tam||1024),1/(SB.bairro?.tam||1024),NV().tufo>900?24:16,1/(SB.gente?.tam||1024));QD.updateFloatArray('uSH',ILU.sh);QD.updateFloat4('uNoi',CLIMA.noite,CLIMA.molha,FAIXA_Y[0],FAIXA_Y[1]);{const f=CLIMA.far&&jog.carro,e=f&&f.m.elements,l=f?(f.mm?.9:TIPOS[f.tipo].l||2):0;if(f){QD.updateFloat4('uF0',e[12]+e[8]*l+e[4]*.75,e[13]+e[9]*l+e[5]*.75,e[14]+e[10]*l+e[6]*.75,9*CLIMA.luz);const x=e[8]-e[4]*.10,y=e[9]-e[5]*.10,z=e[10]-e[6]*.10,q=hypot(x,y,z)||1;QD.updateFloat4('uF1',x/q,y/q,z/q,.80)}else{QD.updateFloat4('uF0',0,0,0,0);QD.updateFloat4('uF1',0,0,1,1)}}QD.updateFloat4('uTel',QI.on?1/QI.w:1,QI.on?1/QI.h:1,CLIMA.luz,(SB.bairro?.dz||.001)*13);QD.updateFloat4('uPla',SALA.on?1:0,0,0,CLIMA.jan);QD.update()}
let nMat=0;
/* monta um material a partir da receita: vs e fs em GLSL, tx = imagens, un = números, liga = o que mandar a cada desenho (devolve se usa cobertura) */
function fazMat(r,o={}){window.__troca?.(r);const n=(r.nome||'g')+nMat++;B.Effect.ShadersStore[n+'VertexShader']=r.vs;B.Effect.ShadersStore[n+'FragmentShader']=r.fs;const tx={...r.tx};if(r.cubo)tx.uE=null;if(/luzes\(vP|uPo,/.test(r.fs.replace(/vec3 (postes|luzes)\([^]*?\n/g,'')))tx.uPo=POMAPA;if(/uAl,/.test(r.fs))tx.uAl=ALMAPA;const so=(r.fs+r.vs).includes('uSa,uSb');
 const b=new B.ShaderMaterial(n,S,n,{attributes:r.at,uniforms:['world','mBones',...(r.un||[])],uniformBuffers:['Quadro'],samplers:[...Object.keys(tx),...(so?['uSa','uSb','uSc']:[])],needAlphaBlending:!!o.mistura,needAlphaTesting:!!r.corte});
 b.setUniformBuffer('Quadro',QD);for(const k in tx)if(tx[k])b.setTexture(k,tx[k]);if(r.cubo)CUBOS.push(b),ILU.cubo&&b.setTexture('uE',ILU.cubo);b.backFaceCulling=!o.dois;b.transparencyMode=o.mistura?2:r.corte?1:0;
 if(r.corte&&tx.uK){const t=tx.uK;b.getAlphaTestTexture=()=>t;b.alphaCutOff=typeof r.corte==='number'?r.corte:.5}
 b.onBindObservable.add(m=>{const e=b.getEffect();if(so&&SB.rua){e.setDepthStencilTexture('uSa',SB.bairro.getShadowMap());e.setDepthStencilTexture('uSb',SB.rua.getShadowMap());e.setDepthStencilTexture('uSc',SB.gente.getShadowMap())}cobertura(!!(r.liga&&r.liga(m,e)===true))});b.freeze();return b}
const CUBOS=[];
function matDe(m){let b=BMATS.get(m);if(b)return b;const u=m.userData||{},luz=m.isMeshStandardMaterial;
 if(u.cria)b=u.cria();else{const t=!luz?'basico':u.tipo||(m.map?'letra':'pv');b=fazMat(Object.assign(PECAS[t](m),{nome:t}),{dois:m.side===2||!luz,mistura:m.transparent});if(m.polygonOffset)b.zOffset=m.polygonOffsetFactor*.5;if(m.depthTest===false){b.disableDepthWrite=true;b.depthFunction=B.Constants.ALWAYS}else if(m.depthWrite===false)b.disableDepthWrite=true}
 BMATS.set(m,b);return b}

/* ---------- ponte: cada objeto que se mexe ganha uma malha do Babylon ---------- */
const GEOS=new Map(),NOMES={position:'position',normal:'normal',uv:'uv',color:'color',skinIndex:'matricesIndices',skinWeight:'matricesWeights'},TVB={Int8Array:5120,Uint8Array:5121,Int16Array:5122,Uint16Array:5123,Uint32Array:5125,Float32Array:5126};
/* manda os números no formato em que estão, sem inflar para 4 bytes cada, alinhando em 4 bytes como a placa gosta */
function vbDe(a,k,dyn){let v=a.array;const n=a.itemSize,tam=v.BYTES_PER_ELEMENT;let passo=n*tam;if(passo%4){const p4=ceil(passo/4)*4,m=p4/tam,c=v.length/n,o=new v.constructor(c*m);for(let i=0;i<c;i++)for(let j=0;j<n;j++)o[i*m+j]=v[i*n+j];v=o;passo=p4}return new B.VertexBuffer(eng,v,k,{updatable:!!dyn,stride:passo,size:k==='normal'?3:n,type:TVB[v.constructor.name],normalized:!!a.normalized,useBytes:true})}
const MOVEIS={push(){}};
function geoBab(g,so){let q=!so&&GEOS.get(g);if(q)return q;q=new B.Geometry('g'+GEOS.size+'_'+PARES.size,S,undefined,false);const dyn=g.userData.dinamica;for(const k in g.attributes){const a=g.attributes[k];if(a.isInstancedBufferAttribute)continue;const b=vbDe(a,NOMES[k]||k,dyn);q.setVerticesBuffer(b,k==='position'?a.array.length/a.itemSize:null);if(!dyn&&!so&&b._buffer)b._buffer._data=null}
 if(g.index)q.setIndices(g.index.array instanceof Uint32Array||g.index.array instanceof Uint16Array?g.index.array:Uint32Array.from(g.index.array),g.attributes.position.array.length/3);so||GEOS.set(g,q);return q}
$('#c').addEventListener('webglcontextlost',e=>{e.preventDefault();DIARIO.erro('contexto de vídeo perdido');window.__parado=true;const d=document.createElement('button');d.className='go';d.textContent='A tela caiu. Toque para reabrir';d.style.cssText='position:fixed;inset:auto 10% 40%;z-index:99';d.onclick=()=>location.reload();
 /* o iPhone solta a placa de vídeo de quem ficou muito tempo fora da tela. Reabre sozinho, no mesmo lugar; se cair de novo logo em seguida, espera o toque */
 try{const K='borboleta-caiu',u=+localStorage.getItem(K)||0,t=Date.now();if(t-u>90000){localStorage.setItem(K,t);if(+localStorage.getItem(K)===t){window.guardaLugar?.();d.textContent='Voltando ao jogo';d.disabled=true;setTimeout(()=>location.reload(),500)}}}catch(e){}document.body.append(d)});
const PARES=new Map();let QUADRO=0;
/* escolhe a versão da malha (0 completa, 1 média, 2 simples) */
const faixaLod=(m,k)=>{const l=m._lod;if(!l||l.length<2)return;k=min(k,l.length-1);const s=m.subMeshes[0];if(s&&s.indexStart!==l[k][0]){s.indexStart=l[k][0];s.indexCount=l[k][1]}m._k=k};
const NADA_F=new Float32Array(0),NADA_I=new Uint16Array(0);
function cria(o){const p={o,v:-1,cv:-1},g=o.geometry;
 if(o.isSprite){const m=B.MeshBuilder.CreatePlane('sp',{size:1},S);m.material=matDe(o.material);m.renderingGroupId=0;m.alphaIndex=9e5;m.isPickable=false;p.m=m;p.sprite=1;return p}
 const m=new B.Mesh('o'+PARES.size,S);m.sideOrientation=1-m.sideOrientation;
 /* peça repetida precisa de malha só dela, senão um modelo apaga as cópias do outro */
 geoBab(g,o.isInstancedMesh).applyToMesh(m);m.material=matDe(o.material);m.isPickable=false;m.hasVertexAlpha=false;m.useVertexColors=!!g.attributes.color;m.receiveShadows=o.receiveShadow;m.doNotSyncBoundingInfo=false;p.m=m;m.alphaIndex=o.renderOrder||0;
 m._lod=g.userData.lod;if(m._lod&&m._lod.length>1){m.releaseSubMeshes();const n=g.attributes.position.array.length/3||m.getTotalVertices(),l=m._lod[o.userData.lod||0]||m._lod[0];new B.SubMesh(0,0,n,l[0],l[1],m,m,false);m._k=o.userData.lod||0;m._ks=o.userData.lodSombra??m._lod.length-1}
 if(o.userData.parado&&o.userData.cx){const a=g.attributes;for(const k in a)a[k].array=NADA_F;if(g.index)g.index.array=NADA_I;if(m._lod&&m._lod.length>1&&m.geometry)m.geometry._indices=NADA_I}
 m.layerMask=0x2FFFFFFF;if(o.userData.soSombra){m.layerMask=0x10000000;p.soSombra=1}
 if(o.isInstancedMesh){p.inst=1;m.thinInstanceSetBuffer('matrix',o.instanceMatrix.array,16,false);if(o.instanceColor||o.userData.cor){if(!o.instanceColor)o.setColorAt(0,new THREE.Color(1,1,1));const c4=p.c4=new Float32Array(o.instanceMatrix.count*4).fill(1);m.thinInstanceSetBuffer('color',c4,4,false)}for(const k in g.attributes){const a=g.attributes[k];if(a.isInstancedBufferAttribute){m.thinInstanceRegisterAttribute(k,a.itemSize);m.thinInstanceSetBuffer(k,a.array,a.itemSize,false);(p.ia=p.ia||[]).push([k,a])}}m.alwaysSelectAsActiveMesh=true}
 if(o.isSkinnedMesh){const sk=new B.Skeleton('e'+PARES.size,'e',S);for(let i=0;i<26;i++)new B.Bone('b'+i,sk,null,B.Matrix.Identity());sk.useTextureToStoreBoneMatrices=false;const arr=new Float32Array(27*16);sk.getTransformMatrices=()=>{arr.set(o.skeleton.boneMatrices.subarray(0,26*16));return arr};sk.prepare=()=>{};sk.computeAbsoluteMatrices=()=>{};m._cor=o.userData.cor;m._du=o.userData;m.skeleton=sk;m.numBoneInfluencers=4;m.setBoundingInfo(new B.BoundingInfo(new B.Vector3(-1.6,-.6,-1.6),new B.Vector3(1.6,2.5,1.6)));m.doNotSyncBoundingInfo=true}
 return p}
function anda(o,vis){vis=vis&&o.visible;if(o.isMesh||o.isSprite){let p=o.__p;if(!p){if(!vis)return desce(o,vis);p=o.__p=cria(o);PARES.set(o,p);if(o.userData.parado&&!o.children.length){/* coisa parada não precisa ter a posição refeita a cada quadro */o.updateMatrixWorld(true);o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false}}p.q=QUADRO;const m=p.m;let v=vis;if(SALA_Y!==null&&v&&(p.inst?!o.userData.dentro:o.matrixWorld.elements[13]>SALA_Y+9))v=false;
  if(p.inst){const n=o.count;v=v&&n>0;if(v){if(p.v!==o.instanceMatrix.version){p.v=o.instanceMatrix.version;m.thinInstanceBufferUpdated('matrix')}if(p.c4&&o.instanceColor&&p.cv!==o.instanceColor.version){p.cv=o.instanceColor.version;const a=o.instanceColor.array;for(let i=0;i<n;i++){p.c4[i*4]=a[i*3];p.c4[i*4+1]=a[i*3+1];p.c4[i*4+2]=a[i*3+2]}m.thinInstanceBufferUpdated('color')}if(p.ia)for(const[k,a]of p.ia)if(a.version!==a._v){a._v=a.version;m.thinInstanceBufferUpdated(k)}m.thinInstanceCount=n}}
  else if(v&&m._lod&&o.userData.k!=null&&o.userData.k!==m._k)faixaLod(m,o.userData.k);
  /* coisa pequena e longe não é desenhada */
  if(v&&!p.inst&&!p.sprite&&!o.userData.cx&&!o.isSkinnedMesh){const e=o.matrixWorld.elements,g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const d=hypot(e[12]-cam.position.x,e[14]-cam.position.z);if(d>70&&g.boundingSphere.radius*max(abs(e[0]),abs(e[5]),1)+hypot(g.boundingSphere.center.x,g.boundingSphere.center.z)<d*(p.lg?.0085:.0095)&&!o.userData.sempre)v=false;p.lg=v}
  if(m.isVisible!==v)m.isVisible=v;
  if(v&&!p.fixo){const W=p.w||(p.w=new B.Matrix());if(p.sprite){const d=o.position.distanceTo(cam.position),e=d*o.scale.x*Math.tan(cam.fov*PI/360)*2.2;MM.compose(o.position,cam.quaternion,VV.set(e,e,e));B.Matrix.FromArrayToRef(MM.elements,0,W)}else B.Matrix.FromArrayToRef(o.matrixWorld.elements,0,W);m.freezeWorldMatrix(W);if(!p.inst)m.getBoundingInfo().update(W);if(o.userData.parado)p.fixo=1}}
 desce(o,vis)}
const MM=new THREE.Matrix4(),VV=new THREE.Vector3();
const desce=(o,v)=>{const c=o.children;for(let i=0;i<c.length;i++)anda(c[i],v)};
function sincroniza(){QUADRO++;cena.updateMatrixWorld();desce(cena,true);PARES.forEach((p,o)=>{if(p.q!==QUADRO){if(noCena(o)){p.m.isVisible=false}else{/* solta a malha antes: o motor apagaria a geometria junto, e a arma guardada voltava invisível */const g=p.m.geometry;if(g&&!p.inst)g.releaseForMesh(p.m);p.m.dispose(true,false);if(p.inst)g?.dispose();PARES.delete(o);o.__p=null}}})}
const noCena=o=>{while(o.parent)o=o.parent;return o===cena};
let escala=1;
function aplicaQual(){escala=maxEsc();if(SB.rua)montaSombra();tam();TX_MUDA?.()}
let TX_MUDA=null;const me_=()=>EST==='menu'||!J?cam.position:J;
const maxEsc=()=>min(devicePixelRatio||1,TENT>2?1:NV().esc);
function tam(){mede();const c=$('#c');c.style.width=TELA.w+'px';c.style.height=TELA.h+'px';eng.setSize(floor(TELA.w*escala),floor(TELA.h*escala));globalThis.QI_?.monta();cam.aspect=TELA.w/TELA.h;cam.updateProjectionMatrix()}
addEventListener('resize',()=>{tam();setTimeout(tam,350)});mede();

S.onAfterRenderTargetsRenderObservable.add(mandaQuadro);
function desenha(){poeCam();ceuM.setVector3('olho',bcam.position);sincroniza();sombraTick();if(!QI.on){S.render();return}QI.dentro=true;eng._bindUnboundFramebuffer(null);try{S.render()}finally{QI.dentro=false}QI.acaba()}
