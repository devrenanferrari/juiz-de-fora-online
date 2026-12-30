/* ================= ACABAMENTO DO QUADRO =================
   A cena é pintada em luz de verdade (sem limite de brilho) num quadro à parte, com bordas lisas, e só no fim vira cor de tela.
   Daí saem, quase de graça: brilho das luzes, raios de sol, correção de cor e nitidez que se ajusta sozinha à força do celular. */
const QI={w:0,h:0,s:1,ms:null,sol:[0,0,0],raio:0,teto:0,bom:0,on:POS,mede:[]};
{const g=eng._gl,PV=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
 /* no último passo, vb diz onde cada ponto estava quando o brilho foi calculado: ao girar rápido, a luz do poste não fica para trás */
 PVF=PV.replace('out vec2 u;','out vec2 u;out vec3 vb;uniform mat3 H;').replace('u=p;','u=p;vb=H*vec3(p*2.-1.,1.);'),CB=`#version 300 es
precision highp float;precision highp int;in vec2 u;out vec4 o;
vec3 dec(vec3 e){vec3 q=e*e;return q/(1.-min(max(q.r,max(q.g,q.b)),.982));}
float grao(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
`;
 const GRAU=`uniform vec3 bal,so,al;uniform vec4 g;
/* curva de filme: segura o branco do céu e não deixa a pele e o tijolo ficarem laranja na sombra */
vec3 filme(vec3 v){v=mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*v;v=clamp((log2(max(v,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 a=v*v,c=a*a;v=15.5*c*a-40.14*c*v+31.96*c-6.868*a*v+.4298*a+.1191*v-.00232;return mat3(1.19688,-.0528969,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989611,1.15107)*v;}
vec3 grau(vec3 x){x=filme(x*bal);float l=dot(x,vec3(.2627,.678,.0593));x=max(mix(vec3(l),x,g.y),vec3(0.));
 /* contraste pela claridade, para não deixar pele e tijolo alaranjados na sombra */
 float L=max(l,1e-4),k=pow(L,g.x);x=mix(x*(k/L),pow(x,vec3(g.x)),.30)*g.z;k*=g.z;x*=max(0.,k+g.w)/max(k,1e-4);/* verde de mata seca, não de desenho animado */float gv=clamp((x.g-max(x.r,x.b))*3.2,0.,1.),lv=dot(x,vec3(.2627,.678,.0593));x=mix(x,vec3(lv)*vec3(1.07,1.,.70),gv*.34);return clamp(x*mix(so,al,smoothstep(.12,.78,l)),0.,1.);}
`;
 /* a tabela só vale se o aparelho souber pintar dentro dela */
 const TB=(()=>{if(!POS||globalThis.__semTab)return 0;try{const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_3D,t);g.texStorage3D(g.TEXTURE_3D,1,g.RGB10_A2,32,32,32);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_3D,k,v);
  const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,t,0,31);const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_3D,null);return ok?{t,f}:0}catch(e){return 0}})();QI.tb=TB?1:0;
 const PR_={claro:CB+`uniform sampler2D t;uniform vec2 d;uniform vec4 l;uniform vec4 s;
/* um quarto do tamanho: guarda só o que brilha demais; no alfa, o pedaço de céu perto do sol, que vira raio de luz */
void main(){vec4 a=texture(t,u-d),b=texture(t,u+d),c=texture(t,u+vec2(d.x,-d.y)),e=texture(t,u+vec2(-d.x,d.y));vec3 A=dec(a.rgb),B=dec(b.rgb),C=dec(c.rgb),D=dec(e.rgb);
 vec4 w=1./(1.+vec4(max(A.r,A.g),max(B.r,B.g),max(C.r,C.g),max(D.r,D.g)));vec3 x=(A*w.x+B*w.y+C*w.z+D*w.w)/(w.x+w.y+w.z+w.w);float ceu=1.-.25*(a.a+b.a+c.a+e.a),m=max(x.r,max(x.g,x.b)),k=clamp((m-l.x)/l.y,0.,1.);k*=k;
 x=min(x*k*mix(1.,l.z,ceu),vec3(24.));vec2 q=(u-s.xy)*vec2(s.w,1.);float p=exp(-dot(q,q)*3.2);o=vec4(sqrt(x/24.),ceu*p*s.z*smoothstep(.10,.75,m));}`,
 desce:CB+`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture(t,u)*4.+texture(t,u-d)+texture(t,u+d)+texture(t,u+vec2(d.x,-d.y))+texture(t,u+vec2(-d.x,d.y));o=c*.125;}`,
 sobe:CB+`uniform sampler2D t,v;uniform vec2 d;uniform float k;void main(){vec4 c=texture(t,u+vec2(-d.x*2.,0.))+texture(t,u+vec2(d.x*2.,0.))+texture(t,u+vec2(0.,d.y*2.))+texture(t,u+vec2(0.,-d.y*2.))+(texture(t,u+vec2(-d.x,d.y))+texture(t,u+d)+texture(t,u+vec2(d.x,-d.y))+texture(t,u-d))*2.;o=c/12.*k+texture(v,u)*(1.-k);}`,
 raios:CB+`uniform sampler2D t;uniform vec4 s;void main(){vec2 v=(s.xy-u)*(.86/20.),p=u+v*grao(gl_FragCoord.xy);float a=0.,w=1.,n=0.;for(int i=0;i<20;i++){a+=texture(t,p).a*w;n+=w;w*=.955;p+=v;}o=vec4(a/n);}`,
/* a cor do filme pronta numa tabela de 32x32x32: em vez de refazer a conta inteira em cada ponto da tela, lê o resultado. Erro médio: um décimo de nível em 255 */
 tabela:CB+GRAU+`uniform float z;void main(){o=vec4(grau(dec(vec3((u*32.-.5)/31.,z))),1.);}`,
 /* ---- sombra de contato: onde duas coisas se encontram, a luz do céu entra menos. Sai da profundidade da cena, em metade do tamanho ---- */
 ocl:CB+`uniform highp sampler2D z;uniform vec4 P;uniform vec4 R;uniform vec2 px;
float lin(float d){return P.z*P.w/(P.w-d*(P.w-P.z));}
/* sempre no centro do ponto lido, senão o chão ganha listras */
vec3 pos(vec2 q){ivec2 c=ivec2(clamp(q,vec2(0.),vec2(.9999))*vec2(textureSize(z,0)));float d=lin(texelFetch(z,c,0).r);return vec3(((vec2(c)+.5)/vec2(textureSize(z,0))*2.-1.)*P.xy*d,-d);}
void main(){vec3 C=pos(u);float d=-C.z;/* a arma na mão tem faixa própria de profundidade: já traz a sombra dela */if(d<P.z*1.022){o=vec4(1.,0.,0.,1.);return;}float q8=min(d*.01,.9999)*255.;vec2 pk=vec2(floor(q8)/255.,fract(q8));if(d>90.){o=vec4(1.,pk,1.);return;}
 vec3 l=C-pos(u-vec2(px.x,0.)),r=pos(u+vec2(px.x,0.))-C,b=C-pos(u-vec2(0.,px.y)),t=pos(u+vec2(0.,px.y))-C;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
 float rp=clamp(min(R.x,d*.50)*R.y/d,2.5,R.w),rw=rp*d/R.y,r2=rw*rw,a=0.;
 /* dezesseis giros que se repetem de quatro em quatro pontos: o alisamento abaixo apaga o desenho por completo */
 ivec2 k4=ivec2(gl_FragCoord.xy)&3;float j4=float((k4.x*5+k4.y*7+((k4.x^k4.y)<<2))&15)/16.,g=j4*6.2831853;vec2 v2=vec2(cos(g),sin(g));mat2 G=mat2(-.7373688,.6754903,-.6754903,-.7373688);
 for(int i=0;i<10;i++){v2=G*v2;vec3 v=pos(u+v2*(sqrt((float(i)+.35+.5*j4)/10.)*rp)*px)-C;float vv=dot(v,v),q=max(dot(v,n)-.022-.0028*d,0.)*inversesqrt(vv+1e-4);a+=max(q-.05,0.)*max(0.,1.-vv/r2);}
 a=max(0.,1.-a*R.z*.1);a*=mix(a,1.,.5);o=vec4(mix(a,1.,smoothstep(45.,90.,d)),pk,1.);}`,
 /* alisa sem borrar por cima das quinas: só mistura vizinho que está na mesma distância */
 alisa:CB+`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture(t,u);float z=c.g*255.+c.b,s=c.r*.25,w=.25,k=1.1/(.03+z*.02);for(int i=1;i<3;i++){float p=i==1?.25:.125;vec4 a=texture(t,u+d*float(i)),b=texture(t,u-d*float(i));float wa=p*max(0.,1.-abs(a.g*255.+a.b-z)*k),wb=p*max(0.,1.-abs(b.g*255.+b.b-z)*k);s+=a.r*wa+b.r*wb;w+=wa+wb;}o=vec4(s/w,c.gb,1.);}`,
 /* ---- olho que se adapta: mede a claridade da cena e abre ou fecha aos poucos ---- */
 /* lente de retrato, só no menu: o que está atrás do foco sai borrado. Quem está nítido não vaza para o borrado, porque cada ponto só entra com o próprio desfoque */
 lente:CB+`uniform sampler2D t;uniform highp sampler2D z;uniform vec4 P;uniform vec3 R;uniform float R2;
float cc(vec2 p){float d=texture(z,p).r,v=P.x*P.y/(P.y-d*(P.y-P.x));return clamp((v-P.z)/v*P.w,0.,1.);}
void main(){vec3 n=texture(t,u).rgb;float c=cc(u),l=1.+R2*(1.-smoothstep(0.,.3,c));if(c<.02){n=dec(n)*l;o=vec4(sqrt(n/(1.+max(n.r,max(n.g,n.b)))),1.);return;}
 vec3 s=dec(n);float w=1.,g=grao(gl_FragCoord.xy)*6.2832;vec2 k=R.xy*(R.z*c);
 for(int i=0;i<20;i++){float r=sqrt((float(i)+.6)/20.),a=float(i)*2.39996+g;vec2 p=u+vec2(cos(a),sin(a))*r*k;float q=cc(p),m=clamp((q-r*c)*5.+1.,0.,1.);vec3 x=dec(texture(t,p).rgb);s+=x*m;w+=m;}
 s/=w;s=mix(dec(n),s,smoothstep(.02,.16,c))*l;o=vec4(sqrt(s/(1.+max(s.r,max(s.g,s.b)))),1.);}`,
 mede:CB+`uniform sampler2D t;void main(){vec2 d=vec2(.0105,.019);vec3 a=dec(texture(t,u-d).rgb),b=dec(texture(t,u+d).rgb),c=dec(texture(t,u+vec2(d.x,-d.y)).rgb),e=dec(texture(t,u+vec2(-d.x,d.y)).rgb);const vec3 L=vec3(.2627,.678,.0593);vec2 q=u-vec2(.5,.45);float w=.25+exp(-dot(q,q)*5.);o=vec4(dot(log2(vec4(dot(a,L),dot(b,L),dot(c,L),dot(e,L))+.002),vec4(.25))*w,w,0.,1.);}`,
 abre:CB+`uniform sampler2D t,v;uniform vec4 k;void main(){vec2 m=textureLod(t,vec2(.5),9.).rg;float L=exp2(m.r/max(m.g,1e-4)),E=clamp(pow(k.x/max(L,1e-4),k.y),k.z,k.w),a=texelFetch(v,ivec2(0),0).r;o=vec4(a<.01?E:mix(a,E,E<a?.10:.045),0.,0.,1.);}`,
 fim:CB+(TB?`uniform highp sampler3D l3;vec3 grau(vec3 x){return texture(l3,sqrt(x/(1.+max(x.r,max(x.g,x.b))))*(31./32.)+.5/32.).rgb;}`:GRAU)+`in vec3 vb;uniform sampler2D t,b,r,oc,ex;uniform vec4 d;uniform vec4 f;uniform vec3 rc;uniform vec2 oe;
void main(){vec2 e=d.xy;vec3 c=texture(t,u).rgb;
 /* nitidez que respeita as bordas (mesma ideia do RCAS) */
 {vec3 n=texture(t,u+vec2(0.,e.y)).rgb,s=texture(t,u-vec2(0.,e.y)).rgb,w=texture(t,u-vec2(e.x,0.)).rgb,q=texture(t,u+vec2(e.x,0.)).rgb;vec3 mi=min(min(n,s),min(w,q)),ma=max(max(n,s),max(w,q)),h0=min(mi,c)/(4.*ma+1e-4),h1=(1.-max(ma,c))/(4.*mi-4.0001),l3=max(-h0,h1);float lo=max(-.1875,min(max(l3.r,max(l3.g,l3.b)),0.))*d.z;c=max((lo*(n+s+w+q)+c)/(4.*lo+1.),vec3(0.));}
 vec3 x=dec(c);
 /* a sombra de contato escurece a luz do céu, não a do sol: onde está claro de sol ela quase some */
 if(oe.x>5.){o=vec4(vec3(texture(oc,u).r),1.);return;}
 if(oe.x>0.){float A=texture(oc,u).r,l=dot(x,vec3(.2627,.678,.0593));A=1.-(1.-A)*oe.x*mix(1.,.55,smoothstep(.25,1.3,l));x*=mix(vec3(A),vec3(1.),(1.-A)*vec3(.10,.03,0.));}
 vec2 ub=vb.xy/vb.z*.5+.5;vec3 B=texture(b,ub).rgb;x+=B*B*24.*f.x;float R=texture(r,ub).r;x+=rc*(R*R*(1.6-.6*R)*f.y);
 x=grau(x*(oe.y>0.?texelFetch(ex,ivec2(0),0).r:1.));
 vec2 q=u-.5;x*=1.-f.z*smoothstep(.12,.62,dot(q,q)*1.25);o=vec4(clamp(x,0.,1.)+(grao(gl_FragCoord.xy+d.w)-.5)*f.w,1.);}`};
 const prog={};const faz=(n,fs)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,n==='fim'?PVF:PV],[g.FRAGMENT_SHADER,fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(p,h)}g.linkProgram(p);p.__n=n;return p};
 const U=(p,n)=>{const m=p.__u||(p.__u={});return n in m?m[n]:(m[n]=g.getUniformLocation(p,n))};
 let vao=null,HF=false;
 QI.prepara=()=>{HF=!!(g.getExtension('EXT_color_buffer_half_float')||g.getExtension('EXT_color_buffer_float'));for(const n in PR_)prog[n]=faz(n,PR_[n]);vao=g.createVertexArray();QI.hf=HF?1:0};
 QI.confere=()=>{for(const n in prog)if(!g.getProgramParameter(prog[n],g.LINK_STATUS)){const e=g.getAttachedShaders(prog[n]).map(s=>g.getShaderInfoLog(s)).join(' ')+g.getProgramInfoLog(prog[n]);throw Error('acabamento '+n+': '+e.slice(0,300))}};
 const alvo=(w,h,f)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,f,w,h);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);const q=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,q);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f:q,w,h}};
 const solta=a=>{if(a){a.t&&g.deleteTexture(a.t);a.z&&g.deleteTexture(a.z);a.f&&g.deleteFramebuffer(a.f);a.r&&a.r.forEach(r=>g.deleteRenderbuffer(r))}};
 let MU=null;/* espera a placa acabar de pintar, lendo um pontinho do último quadro */QI.lePonto=()=>{const f=QI.semFim?CE:MU;g.bindFramebuffer(g.READ_FRAMEBUFFER,f.f);QI.semFim?g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_INT_2_10_10_10_REV,new Uint32Array(1)):g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))};QI.soltaMudo=()=>{solta(MU);MU=null};let LE=null;/* QI.lente=[distância do foco, força, raio em partes da altura, luz a mais em quem está em foco] */QI.soltaLente=()=>{solta(LE);LE=null};
 let MS=null,CE=null,N=[],V=[],RA=null,OC=[],EL=null,EX=[],XV=0;const SO_COR=[g.COLOR_ATTACHMENT0],SO_TELA=[g.COLOR],SO_PROF=[g.DEPTH_ATTACHMENT],SO_TUDO=[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT];let VEZ=0;
 /* monta (ou troca) o quadro interno no tamanho pedido */
 QI.monta=()=>{if(!QI.on)return;const W=max(64,floor(TELA.w*escala*QI.s)),H=max(64,floor(TELA.h*escala*QI.s));if(W===QI.w&&H===QI.h&&MS)return;QI.w=W;QI.h=H;[MS,CE,RA,LE,...N,...V,...OC].forEach(solta);LE=null;
  const c=g.createRenderbuffer(),z=g.createRenderbuffer(),n=min(QI.am??4,g.getInternalformatParameter(g.RENDERBUFFER,g.RGB10_A2,g.SAMPLES)[0]||0);g.bindRenderbuffer(g.RENDERBUFFER,c);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.RGB10_A2,W,H);g.bindRenderbuffer(g.RENDERBUFFER,z);g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.DEPTH_COMPONENT24,W,H);g.bindRenderbuffer(g.RENDERBUFFER,null);
  const q=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,q);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,c);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,z);MS={f:q,r:[c,z]};if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('quadro interno');
  CE=alvo(W,H,g.RGB10_A2);/* a profundidade desce junto com a cor, para os efeitos lerem */{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,W,H);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);CE.z=t;QI.pf=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE?1:0;if(!QI.pf)g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,null,0)}
  OC=[0,1].map(()=>alvo(max(8,W>>1),max(8,H>>1),g.RGBA8));
  if(!EL&&HF){EL=alvo(32,16,g.RGBA16F);g.deleteTexture(EL.t);const t=EL.t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,6,g.RGBA16F,32,16);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST_MIPMAP_NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);EX=[0,1].map(()=>alvo(1,1,g.RGBA16F));for(const e of EX){g.bindFramebuffer(g.FRAMEBUFFER,e.f);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT)}}const F=HF?g.RGBA16F:g.RGBA8;N=[];V=[];let w=max(8,W>>2),h=max(8,H>>2);for(let i=0;i<3;i++){N.push(alvo(w,h,F));if(i===1)V.push(alvo(w,h,F));w=max(4,w>>1);h=max(4,h>>1)}RA=alvo(N[0].w,N[0].h,g.RGBA8);g.bindFramebuffer(g.FRAMEBUFFER,null);eng._currentFramebuffer=undefined;eng.wipeCaches(true);QI.ms=MS.f;QI.novo=1};
 const usa=(p,al)=>{g.useProgram(prog[p]);g.bindFramebuffer(g.FRAMEBUFFER,al?al.f:null);g.invalidateFramebuffer(g.FRAMEBUFFER,al?SO_COR:SO_TELA);al?g.viewport(0,0,al.w,al.h):g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight);return prog[p]},im=(p,n,i,t)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(U(p,n),i)},pinta=()=>g.drawArrays(g.TRIANGLES,0,3);
 const O=new Float32Array(4);
 /* onde o sol aparece na tela e com que força entram os raios */
 function solTela(){const m=VPM.m,x=SOLV.x,y=SOLV.y,z=SOLV.z,w=m[3]*x+m[7]*y+m[11]*z;O[2]=0;if(w<=.01)return;const X=(m[0]*x+m[4]*y+m[8]*z)/w*.5+.5,Y=(m[1]*x+m[5]*y+m[9]*z)/w*.5+.5,f=hypot(max(0,abs(X-.5)-.5),max(0,abs(Y-.5)-.5));O[0]=X;O[1]=Y;O[2]=1-sst(.05,.55,f);O[3]=QI.w/QI.h}
 /* H leva a direção vista agora para onde ela estava no quadro em que o brilho foi medido (só giro e abertura da câmera) */
 const HB=new Float32Array([1,0,0,0,1,0,0,0,1]),mB=new Float32Array(9),mV=new Float32Array(9),tres=o=>{const m=VPM.m;o[0]=m[0];o[1]=m[4];o[2]=m[8];o[3]=m[1];o[4]=m[5];o[5]=m[9];o[6]=m[3];o[7]=m[7];o[8]=m[11]};
 const mC=new Float32Array(9);function giroB(){tres(mC);const[a,b,c,d,e,f,p,q,r]=mC,A=e*r-f*q,B_=f*p-d*r,C_=d*q-e*p,D=a*A+b*B_+c*C_;if(!(abs(D)>1e-9)){HB.set([1,0,0,0,1,0,0,0,1]);return}const k=1/D,I=[A*k,(c*q-b*r)*k,(b*f-c*e)*k,B_*k,(a*r-c*p)*k,(c*d-a*f)*k,C_*k,(b*p-a*q)*k,(a*e-b*d)*k];for(let i=0;i<3;i++)for(let j=0;j<3;j++)HB[j*3+i]=mV[i*3]*I[j]+mV[i*3+1]*I[3+j]+mV[i*3+2]*I[6+j]}
 const desce=i=>{const p=usa('desce',N[i]);im(p,'t',0,N[i-1].t);g.uniform2f(U(p,'d'),1.25/N[i-1].w,1.25/N[i-1].h);pinta()};
 /* refaz a tabela só quando a hora do dia muda a cor. Mudança pequena entra aos poucos, quatro fatias por quadro; mudança grande, de uma vez */
 const TQ={v:null,n:32,p:null},cores=(p,C)=>{g.uniform3fv(U(p,'bal'),C.bal);g.uniform3fv(U(p,'so'),C.so);g.uniform3fv(U(p,'al'),C.al);g.uniform4f(U(p,'g'),C.con,C.sat,C.gan,C.pre)};
 function tabela(C){const T=TQ;if(T.n>=32){let m=T.v?0:9;if(T.v){m=max(abs(C.con-T.v.con),abs(C.sat-T.v.sat),abs(C.gan-T.v.gan),abs(C.pre-T.v.pre)*4);for(const k of['bal','so','al'])for(let i=0;i<3;i++)m=max(m,abs(C[k][i]-T.v[k][i]))}if(m<.0015)return;T.v={con:C.con,sat:C.sat,gan:C.gan,pre:C.pre,bal:[...C.bal],so:[...C.so],al:[...C.al]};T.n=0;T.q=m>.02?32:4}
  const p=prog.tabela;g.useProgram(p);g.bindFramebuffer(g.FRAMEBUFFER,TB.f);g.viewport(0,0,32,32);cores(p,T.v);for(let i=0;i<T.q&&T.n<32;i++,T.n++){g.framebufferTextureLayer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,TB.t,0,T.n);g.uniform1f(U(p,'z'),T.n/31);pinta()}}
 QI.leOlho=()=>{if(!EX[XV])return 0;const v=new Float32Array(4);g.bindFramebuffer(g.READ_FRAMEBUFFER,EX[XV].f);g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,v);const w=new Float32Array(4);g.bindFramebuffer(g.READ_FRAMEBUFFER,null);return v[0]};
 QI.acaba=()=>{const C=CORQ();if(QI.antes){g.bindFramebuffer(g.FRAMEBUFFER,MS.f);QI.antes()}
  const ln=QI.pf&&QI.lente&&QI.lente[1]>.01,oc=QI.pf&&!QI.semOcl&&C.ocl>0,pf=oc||ln;g.bindFramebuffer(g.READ_FRAMEBUFFER,MS.f);if(!pf)g.invalidateFramebuffer(g.READ_FRAMEBUFFER,SO_PROF);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,CE.f);g.invalidateFramebuffer(g.DRAW_FRAMEBUFFER,pf?SO_TUDO:SO_COR);g.disable(g.SCISSOR_TEST);g.blitFramebuffer(0,0,QI.w,QI.h,0,0,QI.w,QI.h,pf?g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT:g.COLOR_BUFFER_BIT,g.NEAREST);g.invalidateFramebuffer(g.READ_FRAMEBUFFER,pf?SO_TUDO:SO_COR);
  g.bindVertexArray(vao);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);cobre=false;if(parc<1){parc=1;g.disable(g.SAMPLE_COVERAGE)}g.depthMask(false);g.colorMask(true,true,true,true);for(let i=0;i<6;i++){g.activeTexture(g.TEXTURE0+i);g.bindSampler?.(i,null)}if(TB)tabela(C);
  if(oc){const m=cam.projectionMatrix.elements,tx=1/m[0],ty=1/m[5],w=OC[0].w,h=OC[0].h;let p=usa('ocl',OC[0]);im(p,'z',0,CE.z);g.uniform4f(U(p,'P'),tx,ty,cam.near,cam.far);g.uniform4f(U(p,'R'),QI.oRaio??1.5,h/(2*ty),QI.oForca??4.6,h*.19);g.uniform2f(U(p,'px'),1/w,1/h);pinta();
   p=usa('alisa',OC[1]);im(p,'t',0,OC[0].t);g.uniform2f(U(p,'d'),1/w,0);pinta();p=usa('alisa',OC[0]);im(p,'t',0,OC[1].t);g.uniform2f(U(p,'d'),0,1/h);pinta()}
  /* o olho: mede num quadro de cada quatro */
  const ol=EL&&!QI.semOlho&&C.olho;if(ol&&(QUADRO%4===0||QI.novo)){let p=usa('mede',EL);im(p,'t',0,CE.t);pinta();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,EL.t);g.generateMipmap(g.TEXTURE_2D);XV^=1;p=usa('abre',EX[XV]);im(p,'t',0,EL.t);im(p,'v',1,EX[XV^1].t);g.uniform4f(U(p,'k'),C.olho,C.adapta,C.olhoMin,C.olhoMax);pinta()}
  /* o brilho é macio e muda devagar: metade das contas num quadro, metade no outro. Cada troca de quadro custa caro no celular */
  solTela();const fr=O[2]*C.raio>.004,novo=QI.novo||!LEVE;VEZ^=1;QI.novo=0;let p,a=V[0];if(!QI.semBrilho){if(VEZ||novo){tres(mB);p=usa('claro',N[0]);im(p,'t',0,CE.t);g.uniform2f(U(p,'d'),1/QI.w,1/QI.h);g.uniform4f(U(p,'l'),C.lim,C.joe,C.ceu,0);g.uniform4f(U(p,'s'),O[0],O[1],fr?O[2]:0,O[3]);pinta();desce(1)}
  if(!VEZ||novo){mV.set(mB);desce(2);p=usa('sobe',V[0]);im(p,'t',0,N[2].t);im(p,'v',1,N[1].t);g.uniform2f(U(p,'d'),.95/N[2].w,.95/N[2].h);g.uniform1f(U(p,'k'),.62);pinta();
   if(fr){p=usa('raios',RA);im(p,'t',0,N[0].t);g.uniform4f(U(p,'s'),O[0],O[1],0,0);pinta()}}}
  if(QI.semFim){g.bindVertexArray(null);g.depthMask(true);eng._currentFramebuffer=null;eng._cachedVertexArrayObject=null;eng.wipeCaches(true);return}
  if(ln){if(!LE)LE=alvo(QI.w,QI.h,g.RGB10_A2);p=usa('lente',LE);im(p,'t',0,CE.t);im(p,'z',1,CE.z);g.uniform4f(U(p,'P'),cam.near,cam.far,QI.lente[0],QI.lente[1]);g.uniform3f(U(p,'R'),QI.h/QI.w,1,QI.lente[2]??.016);g.uniform1f(U(p,'R2'),QI.lente[3]||0);pinta()}
  p=usa('fim',QI.mudo?MU||(MU=alvo(g.drawingBufferWidth,g.drawingBufferHeight,g.RGBA8)):null);im(p,'t',0,ln?LE.t:CE.t);im(p,'b',1,a.t);im(p,'r',2,RA.t);im(p,'oc',4,OC[0].t);im(p,'ex',5,EX[XV]?EX[XV].t:null);g.uniform2f(U(p,'oe'),oc?QI.verOcl?9:C.ocl:0,ol?1:0);g.uniform4f(U(p,'d'),1/QI.w,1/QI.h,QI.s<.99?.74:.50,(QUADRO%64)*5.588);g.uniform4f(U(p,'f'),C.brilho,fr?C.raio*O[2]:0,C.vinheta,1/160);g.uniform3fv(U(p,'rc'),C.rc);giroB();g.uniformMatrix3fv(U(p,'H'),false,HB);if(TB){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_3D,TB.t);g.uniform1i(U(p,'l3'),3)}else cores(p,C);pinta();if(TB)g.bindTexture(g.TEXTURE_3D,null);
  g.bindVertexArray(null);g.depthMask(true);eng._currentFramebuffer=null;eng._cachedVertexArrayObject=null;eng.wipeCaches(true)};
 if(POS){/* o Babylon continua achando que pinta na tela; quem recebe é o quadro interno */
  const liga=eng._bindUnboundFramebuffer.bind(eng);QI.dentro=false;eng._bindUnboundFramebuffer=f=>{const d=f===null&&QI.dentro;liga(d?QI.ms:f);if(d&&QI.umPonto){g.enable(g.SCISSOR_TEST);g.scissor(0,0,1,1)}};const rw=eng.getRenderWidth.bind(eng),rh=eng.getRenderHeight.bind(eng);eng.getRenderWidth=(s)=>QI.dentro&&!eng._currentRenderTarget?QI.w:rw(s);eng.getRenderHeight=(s)=>QI.dentro&&!eng._currentRenderTarget?QI.h:rh(s);
  QI.prepara();globalThis.QI_=QI}}
/* correção de cor por hora do dia */
const CORES_Q=[
 {lim:2.6,joe:2.2,ceu:.30,brilho:.75,raio:.36,rc:[1.0,.93,.80],bal:[1.10,1.06,1.045],con:1.38,sat:1.12,gan:1.10,pre:-.011,so:[.91,.985,1.075],al:[1.035,1,.94],vinheta:.26,ocl:1,olho:.34,adapta:.40,olhoMin:.80,olhoMax:1.30},
 {lim:2.2,joe:2.0,ceu:.42,brilho:.92,raio:.85,rc:[1.25,.82,.46],bal:[1.10,1.06,1.03],con:1.40,sat:1.05,gan:1.115,pre:-.013,so:[.87,.98,1.115],al:[1.055,1,.905],vinheta:.32,ocl:.95,olho:.30,adapta:.35,olhoMin:.82,olhoMax:1.30},
 {lim:1.1,joe:1.3,ceu:1,brilho:1.25,raio:0,rc:[0,0,0],bal:[1.02,1,1.02],con:1.20,sat:1.12,gan:1.09,pre:-.007,so:[.90,.985,1.12],al:[1.05,1,.93],vinheta:.34,ocl:.80,olho:.05,adapta:.12,olhoMin:.90,olhoMax:1.15}];
/* ================= FÔLEGO =================
   O jogo sente quando o aparelho aperta e alivia em um ou dois segundos, começando pelo que menos se nota; quando sobra, devolve aos poucos.
   s: pontos do quadro interno · oc: sombra de contato · pe: raio da cidade detalhada ·
   ge: gente e carros na rua · am: lisura das bordas */
/* a sombra de quem se mexe é refeita em todo quadro, em qualquer nível: quando ela pulava quadros, ficava para trás do carro e a lataria escurecia num quadro e clareava no outro */
const DEGRAUS=[{s:.91,oc:1,pe:1,ge:1,am:4},{s:.83,oc:1,pe:1,ge:1,am:4},{s:.75,oc:1,pe:1,ge:1,am:4},{s:.70,oc:0,pe:.92,ge:.85,am:4},{s:.63,oc:0,pe:.82,ge:.7,am:2},{s:.56,oc:0,pe:.72,ge:.6,am:2},{s:.50,oc:0,pe:.62,ge:.5,am:2}];
const FOL_={n:0,t:0,q:0,lon:0,ruim:0,bom:0,trava:0,espera:45,prova:0,pula:2,f:0,log:0},DG=()=>DEGRAUS[FOL_.n],baseFO=()=>LEVE?[3,1,1][CFG.qual]:0;
function poeFO(n,f){n=clamp(n,0,DEGRAUS.length-1);const D=DEGRAUS[n],v=FOL_.n;FOL_.n=n;QI.s=LEVE?D.s:min(1,D.s+.09);QI.semOcl=!D.oc;if((QI.am??4)!==D.am){QI.am=D.am;QI.w=0}FOL_.pula=1;FOL_.ruim=FOL_.bom=0;if(f!=null){CFG.fo=[n,CFG.qual];salvaCfg();if(FOL_.log++<24)DIARIO.etapa('fôlego '+v+' para '+n+' com '+f.toFixed(0)+' fps')}}
/* começa de onde parou da última vez, mas nunca do fundo do poço */
if(QI.on)poeFO(CFG.fo&&CFG.fo[1]===CFG.qual?min(CFG.fo[0],baseFO()+2):baseFO());
function folego(dt){const F=FOL_;if(!QI.on||!(dt>0)||dt>.6)return;F.t+=dt;F.q++;F.trava=max(0,F.trava-dt);F.prova=max(0,F.prova-dt);if(F.t<1.4)return;const f=F.f=F.q/F.t,seg=F.t;F.t=F.q=0;if(F.pula>0){F.pula--;return}
 F.ruim=f<18?F.ruim+2:f<27.5?F.ruim+1:max(0,F.ruim-1);
 /* bairro sendo montado: um engasgo curto não conta */
 if(F.ruim>=(GER||GERC?4:2)&&F.n<DEGRAUS.length-1){if(F.prova>0)F.espera=min(480,F.espera*2);F.trava=F.espera;F.prova=0;poeFO(F.n+(f<17?2:1),f);tam();return}
 if(f>=29.2&&F.n>(f>52?0:baseFO())){F.bom+=seg;if(F.trava<=0&&F.bom>(f>50?6:22)){F.prova=9;poeFO(F.n-1,f);tam()}}else F.bom=0}
