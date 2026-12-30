/* ================= MATERIAIS PRÓPRIOS =================
   Tudo é pintado numa passada só, direto na tela: a imagem do padrão (27 paredes e chãos já prontos), uma imagem de manchas,
   luz do céu calculada nos pontos, sol com sombra e a cor final. Sem efeitos por cima: sobra placa de vídeo para mais nitidez. */
const QUA=`layout(std140) uniform Quadro{mat4 uVP;mat4 uS0;mat4 uS1;mat4 uS2;vec4 uCam;vec4 uSol;vec4 uSolC;vec4 uNev;vec4 uLuz;vec4 uPar;vec4 uSH[9];vec4 uNoi;vec4 uF0;vec4 uF1;vec4 uTel;vec4 uPla;};
`;
/* luz do céu num ponto: parte par e parte ímpar, para o avesso da superfície sair de graça */
const CEUL=`vec3 cPar(vec3 n){return uSH[3].rgb*n.x*n.x+uSH[4].rgb*n.y*n.y+uSH[5].rgb*n.z*n.z+uSH[6].rgb*n.x*n.y+uSH[7].rgb*n.y*n.z+uSH[8].rgb*n.z*n.x;}
vec3 cImp(vec3 n){return uSH[0].rgb*n.x+uSH[1].rgb*n.y+uSH[2].rgb*n.z;}vec3 ceuL(vec3 n){return cPar(n)+cImp(n);}
`;
const CABV='precision highp float;precision highp int;\n'+QUA+CEUL;
/* com o quadro interno, a cor sai em luz guardada (0 a 1 cabe qualquer brilho) e a curva de filme é aplicada uma vez só, no fim */
const TOM=POS?`vec3 tom(vec3 c){c=max(c,vec3(0.))*uSol.w;return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}
vec3 lz(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
`:`vec3 tom(vec3 c){vec3 s=sqrt(max(c,vec3(0.))*uSol.w);s=(s*(s*(38.1698*s+63.6123)+7.4964))/(s*(s*(38.1698*s+65.8422)-2.1173)+34.4004);float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,uPar.w);return s*mix(vec3(.965,.99,1.035),vec3(1.022,1.,.962),smoothstep(.25,.9,l));}
vec3 lz(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
`;
/* luz dos postes (somada no mapa do bairro) e do farol do carro do jogador */
const NOT=`uniform sampler2D uPo;const vec4 MAPA_=vec4(${X0.toFixed(4)},${Z0.toFixed(4)},${(1/LX).toFixed(9)},${(1/LZ).toFixed(9)});
vec3 postes(vec3 p,vec3 n){vec4 t=texture(uPo,(p.xz+n.xz*1.3-MAPA_.xy)*MAPA_.zw);float dy=p.y-(t.g*uNoi.w+uNoi.z);return vec3(1.,.78,.50)*(t.r*t.r*uTel.z*1.9*(.28+.72*clamp(n.y*.7+.5,0.,1.))*(1.-smoothstep(4.4,9.,dy)));}
vec3 farol(vec3 p,vec3 n){vec3 l=p-uF0.xyz;float q=dot(l,l),d=sqrt(q);l/=max(d,.01);float c=dot(l,uF1.xyz);return vec3(1.,.94,.82)*(uF0.w*smoothstep(uF1.w,uF1.w+.13,c)*(1.+2.2*smoothstep(.95,.995,c))*max(.20,dot(n,-l))/(1.+q*.010));}
/* luz de casa: vale para a casa e o andar, no lugar onde ela está. É a mesma conta de perto e de longe, e só muda com a hora */
vec3 acesa(vec3 p,float j){vec3 c=floor(vec3(p.x*.11+.3,p.y*.34,p.z*.11+.7));float h=fract(sin(dot(c,vec3(12.9898,37.719,78.233)))*43758.5453);return mix(vec3(1.,.60,.26),vec3(.52,.62,.72),step(.82,fract(h*17.7)))*(step(1.-uPla.w,h)*step(.30,j)*uTel.z*(.55+1.4*fract(h*31.1)));}
vec3 luzes(vec3 p,vec3 n){return uTel.z>.01?postes(p,n)+(uF0.w>.01?farol(p,n):vec3(0.)):vec3(0.);}
`;
const CABF='precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DArrayShadow;\n'+QUA+TOM+NOT;
const SOMB=`uniform highp sampler2DShadow uSa,uSb,uSc;
/* sombra presa ao mundo: bairro inteiro (uSa), redondeza com detalhe (uSb) e quem se mexe (uSc) */
float sombra(vec3 p,vec3 n){vec3 b=(uS1*vec4(p+n*.03,1.)).xyz*.5+.5,a=(uS0*vec4(p+n*.30,1.)).xyz*.5+.5;vec2 d=abs(b.xy-.5);float m=max(d.x,d.y),s=1.,k=uPar.x,na=step(max(abs(a.x-.5),abs(a.y-.5)),.499);
 /* perto, o mapa detalhado; do que está longe na direção do sol (prédio alto com sol baixo), quem conta é o mapa do bairro */
 if(m<.494){s=.25*(texture(uSb,vec3(b.xy+vec2(-.45,-1.25)*k,b.z))+texture(uSb,vec3(b.xy+vec2(1.25,-.45)*k,b.z))+texture(uSb,vec3(b.xy+vec2(.45,1.25)*k,b.z))+texture(uSb,vec3(b.xy+vec2(-1.25,.45)*k,b.z)));if(s>.01&&na>.5)s*=texture(uSa,vec3(a.xy,a.z-uTel.w));}
 if(m>.42){float f=1.;k=uPar.y;if(na>.5)f=.5*(texture(uSa,vec3(a.xy+vec2(-.4,-.3)*k,a.z))+texture(uSa,vec3(a.xy+vec2(.4,.3)*k,a.z)));s=mix(s,f,smoothstep(.42,.49,m));}
 if(s<.01)return s;b=(uS2*vec4(p+n*.02,1.)).xyz*.5+.5;d=abs(b.xy-.5);m=max(d.x,d.y);if(m<.49){k=uPar.w;s*=mix(.5*(texture(uSc,vec3(b.xy+vec2(-.45,-.65)*k,b.z))+texture(uSc,vec3(b.xy+vec2(.45,.65)*k,b.z))),1.,smoothstep(.40,.49,m));}
 return s;}
`;
/* sombra leve, para folha: uma ou duas leituras em vez de sete */
const SOMBF=`uniform highp sampler2DShadow uSa,uSb;
float sombraF(vec3 p){vec3 a=(uS0*vec4(p,1.)).xyz*.5+.5,b=(uS1*vec4(p,1.)).xyz*.5+.5;float s=1.;bool na=max(abs(a.x-.5),abs(a.y-.5))<.499;if(max(abs(b.x-.5),abs(b.y-.5))<.49){s=texture(uSb,b);return s>.01&&na?s*texture(uSa,vec3(a.xy,a.z-uTel.w)):s;}return na?texture(uSa,a):s;}
`;
/* neblina com a distância e clarão do tiro */
const AR=`vec3 fim(vec3 c,vec3 p){/* contra o sol, a névoa acende: é o que dá profundidade na serra no fim da tarde */vec3 v=p-uCam.xyz;float q=dot(v,v),s=max(0.,dot(v,uSol.xyz))*inversesqrt(q+1.);s*=s;return tom(mix(uNev.rgb+uSolC.rgb*(s*s*.085),c,exp2(-q*uNev.w)));}
vec3 tiro(vec3 p,vec3 n){vec3 l=uLuz.xyz-p;float q=dot(l,l);return vec3(1.,.55,.25)*uLuz.w*max(0.,.3+.7*dot(n,l)*inversesqrt(q+.01))/(1.+q*1.6);}
/* pontilhado para trocar uma versão pela outra sem estalo */
float grao(){return fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}
`;
/* brilho do sol e reflexo do céu numa superfície lisa */
const BRI=`uniform samplerCube uE;
vec3 ceuF(vec3 n){return max(vec3(0.),uSH[0].rgb*n.x+uSH[1].rgb*n.y+uSH[2].rgb*n.z+uSH[3].rgb*n.x*n.x+uSH[4].rgb*n.y*n.y+uSH[5].rgb*n.z*n.z+uSH[6].rgb*n.x*n.y+uSH[7].rgb*n.y*n.z+uSH[8].rgb*n.x*n.z);}
/* o que tem em volta: chão, casario da rua com alturas diferentes e o céu por cima */
vec3 meio(vec3 R,float ru){vec3 c=textureLod(uE,vec3(R.x,max(R.y,.04),R.z),ru*5.).rgb;float l=abs(R.x)+abs(R.z)+1e-4,a=R.x/l*7.+step(0.,R.z)*19.,r=fract(sin(floor(a)*91.7)*437.5),b=.018+ru*.45,s=1.-smoothstep(-b,b,R.y-(.10+.21*r));if(s<.001)return c;
 vec3 h=normalize(vec3(-R.x,0.,-R.z)+1e-4),p=mix(vec3(.40,.33,.26),vec3(.24,.245,.25),fract(r*7.3))*(ceuF(h)+uSolC.rgb*max(0.,dot(h,uSol.xyz))*.7),g=vec3(.10,.10,.098)*(ceuF(vec3(0.,1.,0.))+uSolC.rgb*uSol.y*.6);return mix(c,mix(g,p,smoothstep(-b-.02,b,R.y)),s);}
vec3 reflexo(vec3 n,vec3 V,float ru,vec3 f0,float sh){vec3 R=reflect(-V,n);/* na quina que já virou para o outro lado o brilho some: antes ficava um risco branco em volta do carro */float dv=dot(n,V),nv=clamp(dv,0.,1.),qv=smoothstep(-.12,.26,dv);vec3 f=f0+(max(vec3(1.-ru),f0)-f0)*pow(1.-nv,5.)*qv;float a=max(ru*ru,.02),h=max(0.,dot(normalize(V+uSol.xyz),n)),k=h*h*(a*a-1.)+1.;return f*(meio(R,ru)*(.6+.4*sh)*(.35+.65*qv)+uSolC.rgb*sh*qv*max(0.,dot(n,uSol.xyz))*min(a*a/(k*k)*.25/max(.1,nv+a),12.));}
`;
const vec3s=a=>a.map(h=>{const c=new THREE.Color(h);return`vec3(${[c.r,c.g,c.b].map(v=>v.toFixed(4))})`});
/* cores da faixa pintada no pé da parede: marrom, azul acinzentado, vinho, verde, cáqui, preto, branco, areia, azul, verde claro, cinza, amarelo, laranja, terracota */
const BARR=vec3s(['#8a4a32','#5b6a72','#7a3a34','#4f6b57','#6b6256','#26262a','#e8e6e0','#cbb48a','#2f5f9a','#8fb59a','#8a8a86','#d9a83a','#c9682a','#b5603c']);
/* cor de portões e caixilhos: branco, preto, marrom, madeira, bege, vermelho, vinho, verde-escuro, verde-claro, azul, azul-claro, cinza, prata, amarelo, laranja */
const TINT=vec3s(['#f4f3ef','#4a4e54','#5d3b2a','#8a5a34','#cbb592','#b3332c','#6b1f26','#27503a','#8fc79a','#2b5a9e','#8fc0dc','#7e8488','#b9bdc0','#e0ae2c','#cc6a24']);
/* tamanho em metros de cada padrão da pilha de imagens (mat/gera_mat.py) */
const PADM=[[3.2,3.2],[3,3.2],[3.45,3.45],[2.2,2.2],[1.5,1.5],[3.2,3.2],[1.2,1.2],[2,2],[3.04,1.76],[2,2],[3.4,3.4],[1.9,1.9],[2.4,2.4],[4,4],[2.76,2.4],[3.8,2.72],[2.58,2.58],[3.7,3.7],[3.4,3.4],[3.3,3.3],[2.3,1.29],[3.2,3.2],[3.7,3.7],[4.2,4.2],[2.8,2.8],[12,12],[2.4,2.4]],NPAD=28;
const PADG=`const vec2 PAD[27]=vec2[27](${PADM.map(p=>`vec2(${(1/p[0]).toFixed(5)},${(1/p[1]).toFixed(5)})`).join()});
`;
/* CIDADE: um material só para tudo que é construído. em = metros na parede, eb = tipo, faixa, sujeira no alto, brilho próprio.
   tipos: 0 reboco, 1 tijolo, 2 concreto, 3 pedra, 4 azulejo, 5 bloco, 6 xadrez, 7 chapisco, 8 filete, 10 telha, 11 zinco, 12 liso, 13 guia e calçada, 14 tijolinho, 15 madeira, 16 pedra irregular, 17 barranco */
const CIDV=L=>CABV+PADG+`attribute vec3 position,normal;attribute vec2 uv;attribute vec4 color;attribute vec2 em;attribute vec4 eb;
varying vec3 vT;varying vec4 vM;varying vec4 vC;varying vec3 vAm;varying vec3 vP;${L?'uniform sampler2D uQd;':'varying vec2 vU;'}flat varying vec4 vF;${L?'flat ':''}varying vec3 vN;flat varying vec3 vPf;

void main(){vec3 n=normalize(normal);vec2 m=em*.00390625;int t=int(eb.x+.5);vP=position;vPf=position;${L?'/* de longe, só a frente é pintada */const float ld=1.;':'/* quem está sendo visto: a frente ou o avesso da parede. Vale para a face toda, então resolve aqui. Em cano e caixa d\'água (em = 0) os cantos têm direções diferentes: só vira se estiver bem de costas */vec3 lv=uCam.xyz-position;float ld=dot(n,lv)<(em==vec2(0.)?-.35*length(lv):0.)?-1.:1.;'}vN=n*ld;vec3 c=color.rgb*color.rgb*4.;float fx=eb.y;vec2 q=m;vF=vec4(0.,0.,1.,0.);float suj=eb.z*.0039215;
 if(t==13){q=vec2(m.y,m.x-1.);if(m.x<.5&&abs(n.y)<.5){t=2;q=position.xz*.7;c*=fx>3.5?.95:1.35;}else if(m.x<.5){t=2;q=position.xz;c*=fx>3.5?.98:1.3;}else{t=fx>4.5?26:fx>3.5?2:fx>2.5?18:fx>1.5?20:fx>.5?9:13;}suj=0.;vF.z=0.;fx=0.;}
 else if(t==17)vF=vec4(99.,0.,0.,0.);
 else if(t==10||t==11||t==12){vF.z=0.;if(t==12&&dot(em,em)<.5)q=vec2(position.x+position.y*.6,position.z+position.y*.7);if(t==10)c*=1.12;if(t==11)c*=.62;suj=0.;fx=0.;}
 else{if(t==4)c=mix(vec3(.62,.66,.66),c,.35);float br=mod(fx,16.);vF.x=br;vF.y=floor(fx/16.+.01);if(abs(n.y)>.5)vF.z=0.;if(!(t<4||t>8))vF.z*=.35;}
 vT=vec3(q*PAD[t],float(t));vM=vec4(m,suj,eb.w*.0039215);vC=vec4(c,dot(n,uSol.xyz)*ld);vAm=cPar(n)+cImp(n)*ld;${L?'':'vU=uv;'}
 gl_Position=uVP*vec4(position,1.);
 ${L?`float f=texelFetch(uQd,ivec2(uv*65535.+.5),0).r;if(f>.998)gl_Position=vec4(2.,2.,2.,1.);/* enquanto a detalhada aparece, a simples fica inteira, meio metro atrás dela */else if(f>.002)gl_Position=uVP*vec4(position+normalize(position-uCam.xyz)*.5,1.);`
 :`vF.w=t<9||t>13?(uv.x>.8745&&uv.y>.4281&&uv.y<.5719?0.:1.):0.;`}}`;
const CIDC=L=>`varying vec3 vT;varying vec4 vM;varying vec4 vC;varying vec3 vAm;varying vec3 vP;${L?'':'varying vec2 vU;'}flat varying vec4 vF;${L?'flat ':'/* macia: cano, poste e caixa d\'água ficam redondos; na parede reta dá no mesmo */'}varying vec3 vN;flat varying vec3 vPf;uniform sampler2DArray uW;uniform sampler2D uR;
const vec3 BARR_[${BARR.length}]=vec3[${BARR.length}](${BARR.join()});const vec3 TINT_[16]=vec3[16](vec3(.62),${TINT.join()});
float acaso(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
`;
/* relevo do material no ponto, já virado para o mundo: a base sai das próprias coordenadas do desenho. ru = aspereza */
const REL=`uniform sampler2DArray uWN;
vec3 relevo(vec3 N,vec3 P,vec3 uv,float k,out float ru){vec2 c=dFdx(uv.xy),d=dFdy(uv.xy);vec3 a=dFdx(P),b=dFdy(P),m=textureGrad(uWN,uv,c,d).rgb;ru=m.b;vec2 q=(m.rg*2.-1.)*k;vec3 e=cross(b,N),f=cross(N,a),T=e*c.x+f*d.x,B=e*c.y+f*d.y;float i=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-14));return normalize(N+(T*q.x+B*q.y)*i);}
`;
/* pintura, manchas de chuva e pé de parede encardido */
const CIDP=`vec4 T=texture(uW,vT);vec3 par=T.rgb*1.6,pint=vC.rgb;
 if(vF.x>90.){/* barranco: terra e mato misturados ponto a ponto; r = seco, g = quanto de mato */
  vec3 n1=texture(uR,vM.xy*.061).rgb,n2=texture(uR,vM.yx*.31).rgb;float cob=smoothstep(.42,.60,vC.g*.80-.05+(n1.b-.5)*.55+(n2.g-.5)*.50);par=mix(texture(uW,vec3(vM.xy*.2703,23.)).rgb*(.86+.30*n1.g),texture(uW,vec3(vM.xy*.303,19.)).rgb*mix(vec3(.95),vec3(1.75,1.28,1.0),clamp(vC.r+(n1.g-.5)*.8,0.,1.))*(.80+.4*n2.b),cob)*1.6;pint=vec3(1.);T.a=1.;}
 else if(vF.x>.5&&vM.y<1.05){if(vF.x<14.5)pint=BARR_[int(clamp(vF.x-.5,0.,${BARR.length-1}.))];else{par=texture(uW,vec3(vM.xy*.3876,16.)).rgb*.95;pint=vec3(1.,.82,.62);}}
 par*=mix(pint,vec3(1.),2.-2.*T.a);vec3 r=texture(uR,vM.xy*vec2(.111,.083)+vN.xz*.37).rgb;
 float pe=vF.z*(1.-uPla.x);par*=mix(1.,(.90+.20*r.b)*(1.-.30*smoothstep(.62,.95,r.g))*mix(.58,1.,smoothstep(-.15,.95,vM.y+(r.g-.5)*1.3)),pe);
 {float es=r.r*1.9+.05,D=smoothstep(.42,1.02,vM.z*(.62+.62*es));par=mix(par,par*vec3(.24,.22,.19)+.006,D*.84);par*=1.-smoothstep(1.2,1.8,es)*.26*pe;}
 par*=vec3(1.13,1.07,.975);float sol=max(0.,vC.w);vec3 amb=vAm;
`;
/* vão das janelas e portas: em cada célula da imagem, a que fundo (cm) fica a folha e o retângulo da abertura, em pontos de 384. Fundo negativo: tem grade na frente e vidro atrás */
const VAOS=[[0,13,100,111,284,254],[1,13,106,105,278,254],[2,-12,92,104,292,260],[3,13,140,105,243,260],[4,12,118,104,266,261],[5,14,136,104,248,384],[6,14,136,105,248,384],[7,12,25,65,359,384],[8,12,25,65,357,384],[9,12,18,59,366,384],[10,16,69,98,315,382],[11,12,149,118,235,196],[12,13,52,105,223,260],[14,12,130,98,254,384],[15,12,19,60,365,378],[16,110,19,59,365,384],[17,110,19,59,365,384],[18,110,19,59,365,384],[19,110,19,59,365,384],[20,110,19,59,365,384],[21,110,19,59,365,384],[22,110,19,59,365,384],[23,110,19,59,365,384],[27,11,12,85,372,384],[28,11,62,92,321,261],[29,12,31,98,353,384],[30,-10,66,92,318,267],[32,12,108,93,276,265],[34,-12,56,90,328,271],[35,11,50,98,334,267],[36,10,15,76,368,381],[37,10,12,78,372,384],[38,10,12,78,372,384],[39,10,18,85,366,384],[42,5,31,118,352,222],[43,13,75,98,309,265],[44,12,56,92,328,381],[45,11,12,78,373,384],[46,13,154,105,238,267],[48,9,117,98,267,261],[51,10,6,7,378,384],[52,12,19,79,365,156],[53,10,12,52,372,384],[54,13,124,91,260,384]],texVao=(()=>{const d=new Float32Array(8*7*4);for(const[k,f,x0,y0,x1,y1]of VAOS){const o=((6-(k>>3))*8+k%8)*4,C=384;d[o]=abs(f)+x0/C;d[o+1]=(f<0?1:0)+1-y1/C;d[o+2]=x1/C;d[o+3]=1-y0/C}return new B.RawTexture(d,8,7,B.Constants.TEXTUREFORMAT_RGBA,S,false,false,B.Texture.NEAREST_SAMPLINGMODE,B.Constants.TEXTURETYPE_FLOAT)})();
PECAS.cidade=()=>({vs:CIDV(0),fs:CABF+SOMB+AR+BRI+REL+CIDC(0)+`uniform sampler2D uF,uN,uVao;
void main(){${CIDP}
 vec3 bri=vec3(0.),Ng=normalize(vN),V=uCam.xyz-vP;float q2=dot(V,V),ru=.9,a=0.,vdr=0.,geo=sol;V*=inversesqrt(q2);vec3 n=Ng;
 /* perto, a luz bate no relevo de verdade: junta de tijolo, chapisco, telha */
 if(q2<6400.){n=relevo(Ng,vP,vT,1.15*(1.-smoothstep(2200.,6400.,q2)),ru);
  /* bem de perto a parede ganha um grão fino, para não virar um borrão */if(q2<56.&&vT.z<9.5){float kd=1.-smoothstep(9.,56.,q2),r3;vec3 g3=vec3(vT.xy*5.7+.31,2.);n=normalize(mix(n,relevo(n,vP,g3,1.1,r3),kd*.55));par*=1.+(texture(uW,g3).g/.169-1.)*.62*kd;}sol=max(0.,dot(n,uSol.xyz))*smoothstep(0.,.10,geo);vec3 dn=n-Ng;amb=max(amb*.35,amb+(uSH[0].rgb*dn.x+uSH[1].rgb*dn.y+uSH[2].rgb*dn.z)*1.35);}
 float vao=1.;
 if(vF.w>.5){vec2 U=vU,es=vec2(8.,7.),pc=vU*es,gx=dFdx(pc),gy=dFdy(pc);vec3 dx_=dFdx(vP),dy_=dFdy(vP),nl=vec3(0.);vec4 rv=texelFetch(uVao,ivec2(pc),0);vec2 ce=floor(pc),r0=fract(rv.xy),r1=rv.zw;pc-=ce;float D=floor(rv.x)*.01*(1.-smoothstep(1400.,3600.,q2)),dt=gx.x*gy.y-gx.y*gy.x;bool lat=false;
  /* a folha da janela fica para dentro da parede: o olhar entra pelo vão, e ou chega na folha, ou bate na lateral. O sol faz o mesmo caminho de volta */
  if(D>.004&&abs(dt)>1e-14){vec2 b0=pc-r0,b1=r1-pc;if(min(min(b0.x,b0.y),min(b1.x,b1.y))>0.&&(rv.y<1.||texture(uN,vU).b>.6||texture(uF,vU).a<.5)){vec3 Tu=(dx_*gy.y-dy_*gx.y)/dt,Tv=(dy_*gx.x-dx_*gy.x)/dt;vec2 iT=vec2(1./dot(Tu,Tu),1./dot(Tv,Tv)),k=-vec2(dot(V,Tu),dot(V,Tv))*iT/max(dot(V,Ng),.06),dl=mix(b0/max(-k,1e-5),b1/max(k,1e-5),step(0.,k));float dj=min(dl.x,dl.y),d=min(D,dj);vec2 q=clamp(pc+k*d,r0,r1);lat=dj<D;
    if(lat)nl=dl.x<dl.y?-sign(k.x)*Tu*sqrt(iT.x):-sign(k.y)*Tv*sqrt(iT.y);
    float sn=dot(uSol.xyz,Ng);if(sn>.02){vec2 e=q+vec2(dot(uSol.xyz,Tu),dot(uSol.xyz,Tv))*iT*(d/sn),e0=e-r0,e1=r1-e;float w=.0035+d*.012;vao=smoothstep(-w,w,min(min(e0.x,e0.y),min(e1.x,e1.y)));}else vao=0.;
    vec2 bo=min(q-r0,r1-q)/sqrt(iT);amb*=lat?(nl.y>.5?1.05:nl.y<-.5?.52:.78)*(1.-.35*d/D):mix(.60,1.,smoothstep(0.,min(D*1.6,.40),min(bo.x,bo.y)));
    U=(ce+(lat&&D>.5?clamp(q,r0+.03,r1-.03):clamp(q,r0+.004,r1-.004)))/es;if(lat&&D>.5){gx*=9.;gy*=9.;}}}
  vec4 F=textureGrad(uF,U,gx/es,gy/es);float halo=textureBias(uF,vU,4.5).a;a=lat?(D>.5?1.:0.):smoothstep(.35,.65,F.a);if(vF.y>.5)F.rgb*=TINT_[int(vF.y)]*1.55;par*=1.-(lat?0.:.42)*clamp(halo*1.5,0.,1.)*(1.-a);if(lat){n=nl;sol=max(0.,dot(nl,uSol.xyz));ru=.9;if(D>.5)par=F.rgb;}
  else if(a>.01){vec3 Nm=textureGrad(uN,U,gx/es,gy/es).rgb;vdr=smoothstep(.7,.95,Nm.b)*a;vec3 Tw=normalize(vec3(vN.z,0.,-vN.x)+1e-5),nf=normalize(Ng+(Tw*(Nm.r*2.-1.)+vec3(0.,Nm.g*2.-1.,0.))*a*1.1);
   sol=mix(sol,max(0.,dot(nf,uSol.xyz)),a);amb*=mix(1.,.80+.35*clamp(nf.y+.55,0.,1.),a);par=mix(par,F.rgb,a);n=normalize(mix(n,nf,a));ru=mix(ru,.46,a);
   if(vdr>.01){float id=vM.w*2.05,h1=fract(id*13.7),h2=fract(id*23.1);vec3 R=reflect(-V,normalize(Ng+(nf-Ng)*.25+Tw*(h1-.5)*.07+vec3(0.,(h2-.5)*.05,0.)));float fr=.10+.75*pow(1.-clamp(dot(Ng,V),0.,1.),4.),co=vM.w>.01&&vM.w<.5?step(.58,fract(id*5.3))*(.55+.25*h1):0.;par=mix(par,mix(vec3(.030,.036,.043),mix(vec3(.36,.34,.30),vec3(.30,.33,.38),h2)*(.72+.28*sin(vT.x*46.)),co),vdr*.94);bri=(meio(R,.02)+uSolC.rgb*pow(max(0.,dot(R,uSol.xyz)),900.)*60.)*fr*vdr;
    if(uTel.z>.01&&vM.w>.01&&vM.w<.5)bri+=acesa(vPf+vec3(0.,.3,0.),fract(vM.w*15.0))*(vdr*(.55+.45*F.g*3.));}
   }
  if(vM.w>.5)bri+=F.rgb*a*(1.-vdr)*(.2+uTel.z*.9);}
 sol*=vao;float sh=sol>.001?sombra(vP,Ng):0.,met=step(10.5,vT.z)*step(vT.z,11.5)*(1.-a);
 vec3 c=par*(1.-.5*met)*(amb+uSolC.rgb*(sol*sh)+luzes(vP,n));if(ru<.64&&vdr<.5&&q2<6400.)bri+=reflexo(n,V,ru,mix(vec3(.04),min(par*1.9,vec3(.8)),met*.7),sh)*(1.-vdr);if(uLuz.w>.001)c+=par*tiro(vP,n);
 gl_FragColor=vec4(fim(c+bri*(.55+.45*sh),vP),1.);}`.replace('textureBias(uF,vU,4.5)','texture(uF,vU,4.5)'),
 tx:{uW:TX.pad,uWN:TX.padn,uR:TX.manchas,uF:TX.fach_c,uN:TX.fach_n,uVao:texVao},cubo:1,at:['position','normal','uv','color','em','eb'],liga(m){const f=m._fd??1;PARC=f<.998?clamp(ceil(f*4),1,4)/4:1}});
/* a versão de longe some onde a quadra detalhada já está montada por inteiro: a coordenada uv guarda o número da quadra.
   as janelas são desenhadas por conta, no mesmo ritmo das de perto. brilho: .31 vidro, .47 madeira; faixa: 1 portão de casa, 2 porta de loja */
PECAS.longe=()=>({vs:CIDV(1),fs:CABF+SOMB+AR+CIDC(1)+`void main(){vec3 emi=vec3(0.);${CIDP.replace('else if(vF.x>.5&&vM.y<1.05)','else if(false)')}
 if(vM.w>.2&&abs(vN.y)<.5&&vM.y>.05){vec2 q=vec2(vM.x/3.1,vM.y/2.95),g=fract(q),w=fwidth(q);float tr=step(1.,q.y),pt=step(.5,vF.x)*(1.-tr);vec2 a0=mix(vec2(.27,.34),vec2(.08,.02),pt),a1=mix(vec2(.73,.71),vec2(.92,.82),pt),s_=smoothstep(a0-w,a0+w,g)*(1.-smoothstep(a1-w,a1+w,g));float rn=acaso(floor(q)+floor(vM.w*7.)+floor(vP.xz*.045)),jn=s_.x*s_.y*step(pt>.5?.0:.18,rn);vec3 vd=vM.w>.4?vec3(.20,.105,.05):vec3(.075,.09,.105),po=vF.x>1.5?mix(vec3(.38,.39,.40),vec3(.50,.50,.48),rn):mix(vec3(.10,.10,.105),vec3(.42,.41,.39),step(.45,rn));par=mix(par,mix(vd,po,pt),jn*.92);if(uTel.z>.01)emi=acesa(vPf+vec3(vN.z,0.,-vN.x)*(floor(q.x)+.3)*3.1+vec3(0.,(floor(q.y)+.35)*2.95,0.),fract(rn*7.31))*(jn*(1.-pt)*.9);}
 float sh=sol>.001?sombra(vP,vN):0.;gl_FragColor=vec4(fim(par*(amb+uSolC.rgb*(sol*sh)+luzes(vP,vN))+emi,vP),1.);}`,
 tx:{uW:TX.pad,uR:TX.manchas,uQd:texQd},at:['position','normal','uv','color','em','eb']});
/* CHÃO: grama, mata, terra, cimento e asfalto, escolhidos pelo campo de distância da rua; longe, a calçada também é pintada aqui.
   uG = escuro junto das construções, no lugar da oclusão calculada na tela */
PECAS.chao=()=>({vs:CABV+`attribute vec3 position,normal;uniform mat4 world;varying vec3 vP,vN;varying vec4 vA;varying vec2 vV;uniform vec4 uB;void main(){vP=position;vec3 n=normalize(normal);vN=n;vA=vec4(ceuL(n),max(0.,dot(n,uSol.xyz)));vV=(position.xz-uB.xy)/uB.zw;gl_Position=uVP*vec4(position,1.);}`,
 fs:CABF+SOMB+AR+BRI+`varying vec3 vP,vN;varying vec4 vA;varying vec2 vV;uniform sampler2DArray uW,uWN;uniform sampler2D uR,uS,uG,uAl;
/* reflexo no chão molhado: o raio anda pelo mapa de alturas do bairro até bater numa casa ou numa copa; se passar por cima, vê o céu; no caminho, a lâmpada do poste.
   Depende só do lugar e de onde se olha, então fica parado no chão e não pisca. j = tremido próprio de cada ponto do asfalto; ru = borrão */
#define AL(q) texture(uAl,((q)-MAPA_.xy)*MAPA_.zw)
vec3 molhado(vec3 p,vec3 R,float j,float ru){float l=max(length(R.xz),1e-4),s=max(R.y,.012)/l,t=2.5*j,ta=0.,tl_=0.,c=0.,to=0.,ve=0.,tb=0.,A=uNoi.w+40.;vec2 h=R.xz/l;for(int i=0;i<9;i++){vec4 m=AL(p.xz+h*t);float k=smoothstep(-.4,1.4,m.r*A+uNoi.z-p.y-s*t);if(k>c){float w=k-c;to+=w*m.g;ve+=w*m.b;if(c<.5){tb=t;tl_=ta;}c=k;}if(c>.97)break;ta=t;t=t*1.42+1.25*j;}
 if(uTel.z>.01&&c>.5)for(int i=0;i<4;i++){float m=(tl_+tb)*.5;if(AL(p.xz+h*m).r*A+uNoi.z>p.y+s*m)tb=m;else tl_=m;}
 vec3 v=textureLod(uE,vec3(R.x,max(R.y,.03),R.z),ru*5.).rgb;
 if(c>.004){to/=c;ve/=c;vec2 q=p.xz+h*tb,g=vec2(AL(q+vec2(1.7,0.)).r-AL(q-vec2(1.7,0.)).r,AL(q+vec2(0.,1.7)).r-AL(q-vec2(0.,1.7)).r)*A,e=length(g)>.5&&dot(g,h)>0.?-normalize(g):-h;float y=p.y+s*tb;vec3 n=vec3(e.x,.1,e.y),al=mix(mix(vec3(.20,.20,.20),vec3(.46,.40,.33),to),vec3(.055,.075,.03),ve),pa=al*(ceuF(n)+uSolC.rgb*max(0.,dot(n,uSol.xyz))*.6);
  if(uTel.z>.01){vec4 o=texture(uPo,(q+e*1.8-MAPA_.xy)*MAPA_.zw);pa+=al*vec3(1.,.78,.50)*(o.r*o.r*uTel.z*1.5*(1.-smoothstep(3.5,8.,y-o.g*uNoi.w-uNoi.z)));
   if(ve<.5){float u=dot(q,vec2(-e.y,e.x))/3.1,w=.05+ru*.8;vec2 f=fract(vec2(u,y/2.95));pa+=acesa(vec3(q.x,y,q.y),fract(floor(u)*.379+.13))*(smoothstep(.24-w,.24+w,f.x)*(1.-smoothstep(.76-w,.76+w,f.x))*smoothstep(.30-w,.30+w,f.y)*(1.-smoothstep(.74-w,.74+w,f.y)))*.8;}}
  v=mix(v,pa,c);}
 if(uTel.z>.01){float b=0.;for(int i=0;i<4;i++){float tl=7.3/(s*(1.+(float(i)-1.2)*(.10+ru*1.0)));if(tl<80.&&(c<.5||tl<tb+3.)){float a=texture(uPo,(p.xz+h*tl-MAPA_.xy)*MAPA_.zw).a;b+=a*a;}}v+=vec3(1.,.74,.42)*(b*uTel.z*mix(6.,1.7,min(1.,ru*2.5)));}
 return mix(vec3(dot(v,vec3(.3,.59,.11))),v,1.-ru);}
 #define P(u,c) (texture(uW,vec3(u,c)).rgb*1.6)
void main(){vec2 w=vP.xz;vec4 Sd=texture(uS,clamp(vV,.0002,.9998));/* 0 = fora da cidade ou bairro que ainda não chegou */float fora=step(Sd.r,.002);Sd=fora>.5?vec4(30.,.7,0.,0.):vec4(6.4-(Sd.r*255.-1.)/19.84,Sd.gba);
 float e=Sd.r,aa=max(fwidth(e),.015),road=1.-smoothstep(-aa,aa,e);vec3 v=vP-uCam.xyz;float d2=dot(v,v);vec3 M=texture(uR,w*.0137).rgb,N2=texture(uR,vec2(w.y,-w.x)*.071).rgb;if(d2>10000.){float lg=smoothstep(100.,420.,sqrt(d2));M=mix(M,texture(uR,w*.0023+.3).rgb,lg*.85);N2=mix(N2,vec3(.5),lg);}vec3 col=vec3(0.);float mac=M.b*.7+N2.b*.3;
 vec2 L_=vec2(21.,.3125);
 if(road<.999){float cz=max(smoothstep(.3,.7,Sd.a+(N2.g-.5)*.5)*.95,smoothstep(2.5,2.2,e)*smoothstep(1700.,4200.,d2)),tr=max(smoothstep(.66,.86,mac)*.55*(1.-Sd.g),smoothstep(.25,.7,Sd.b+(N2.g-.5)*.8));vec3 te=tr>.004||cz>.004?P(w*.238,23.)*vec3(1.14,1.23,1.24):vec3(.3);if(cz<.94)col=P(w*.3125,21.)*mix(vec3(.78,.87,.80),vec3(1.03,1.0,.82),smoothstep(.45,.80,M.g))*(.60+.70*N2.g);
  if(Sd.g>.02)col=mix(col,P(vec2(w.y,-w.x)*.2703,22.)*(.75+.5*N2.b),Sd.g*.88);
  col=mix(col,te*(.86+.28*N2.b),tr);
  if(tr>.5)L_=vec2(23.,.238);
  if(cz>.004)col=mix(col,mix(P(w*.31,2.)*vec3(.98,.97,.95)*(.84+.32*N2.b),te,smoothstep(.70,.88,N2.g)*.45),cz);if(cz>.5)L_=vec2(2.,.31);}
 if(road>.001){vec3 as_;if(Sd.g>.5&&e<-.15)as_=P(w*.4167,26.)*(.80+.4*N2.b)*(1.-.4*smoothstep(-.35,-.05,e));
  else{as_=P(w*.357,24.)*(texture(uW,vec3(w*.0833,25.)).r*1.72)*(.80+.40*M.b);{vec2 q=vec2(e+1.35,e+2.5)*vec2(2.,2.4);q=exp(-q*q);as_*=1.+.10*(q.x-q.y);}{float k=smoothstep(-.75,-.02,e)*.42*smoothstep(.35,.7,N2.b);if(k>.004)as_=mix(as_,P(w*.238,23.)*.55+.02,k);}as_*=1.-.42*smoothstep(-.25,-.01,e);}
  col=mix(col,as_,road);if(road>.5)L_=Sd.g>.5&&e<-.15?vec2(26.,.4167):vec2(24.,.357);}
 /* cimento e terra bem de perto ganham pedrinha e poro */float kp=road<.5&&d2<130.?1.-smoothstep(20.,130.,d2):0.;if(kp>.01)col*=1.+(texture(uW,vec3(w*1.83+.37,L_.x>22.5?23.:2.)).g/(L_.x>22.5?.10:.169)-1.)*.55*kp;
 float oc=fora>.5?1.:texture(uG,vV).r,sh=vA.w>.001?sombra(vP,normalize(vN)):0.,nl=vA.w,ru=.9;vec3 n=normalize(vN),V=-v*inversesqrt(d2),amb=vA.rgb,bri=vec3(0.);
 if(d2<3600.){vec3 m=textureGrad(uWN,vec3(w*L_.y,L_.x),dFdx(w)*L_.y,dFdy(w)*L_.y).rgb;ru=m.b;vec3 dn=vec3(m.r*2.-1.,0.,m.g*2.-1.)*(1.-smoothstep(900.,3600.,d2));n=normalize(n+dn);nl=max(0.,dot(n,uSol.xyz));amb=max(amb*.4,amb+uSH[0].rgb*dn.x+uSH[2].rgb*dn.z);}
 vec4 PO=texture(uPo,(w-MAPA_.xy)*MAPA_.zw);float nv=clamp(dot(normalize(vN),V),0.,1.),mo=uNoi.y*(1.-smoothstep(.3,3.2,e)*.55),lim=mix(.80,.40,uNoi.y),po=0.;if(fora<.5&&e<.25&&d2<22500.&&PO.b>lim-.17)po=smoothstep(lim,lim+.07,PO.b+(N2.g-.5)*.22+(texture(uR,w*.53).b-.5)*.10)*(1.-smoothstep(-.12,.25,e));
 col*=mix(1.,.52,max(mo*.85,po));ru=mix(ru,.34,mo*.75);
 if(road>.5&&d2<10000.)bri=reflexo(n,V,ru*.86,vec3(.04),sh)*(1.-smoothstep(2500.,10000.,d2))*oc*mix(.5,1.,mo);
 /* água: na poça a imagem é limpa e treme de leve; no asfalto molhado ela escorre para baixo */
 if((po>.004||mo>.02)&&d2<22500.){float lo=1.-smoothstep(10000.,22500.,d2),rg=texture(uR,w*.31).r;vec2 tr=(texture(uR,w*.21+uCam.w*.013).rg-.5)*.022;vec3 nc=normalize(vN),nq=normalize(mix(nc+vec3(N2.r-.5,0.,N2.g-.5)*.030,mix(nc,vec3(0.,1.,0.),.35)+vec3(tr.x,0.,tr.y),po));
  vec3 a=molhado(vP,reflect(-V,nq),mix(.80+.40*rg,.94+.12*rg,po),mix(.30,.05,po));
  float pe=.03+.97*pow(1.-nv,5.),pm=mo*(.03+.66*pow(1.-nv,3.4))*(.40+.60*N2.b)*mix(.35,1.,road);bri=mix(bri+a*(pm*lo),a*(pe*lo),po);}
 vec3 c=col*(amb*oc+uSolC.rgb*(nl*sh*(.35+.65*oc))+luzes(vP,n)*(.4+.6*oc))+bri;if(uLuz.w>.001)c+=col*tiro(vP,vec3(0.,1.,0.));
 gl_FragColor=vec4(fim(c,vP),1.);}`,
 tx:{uW:TX.pad,uWN:TX.padn,uR:TX.manchas,uS:texSdf,uG:texOcl},cubo:1,at:['position','normal'],un:['uB'],liga(m,e){e.setFloat4('uB',X0,Z0,LX,LZ)}});
/* ---------- objetos que se mexem ---------- */
const MOVV=`#ifdef INSTANCES
attribute vec4 world0,world1,world2,world3;
#else
uniform mat4 world;
#endif
#ifdef INSTANCESCOLOR
attribute vec4 instanceColor;
#endif
#if defined(NUM_BONE_INFLUENCERS) && NUM_BONE_INFLUENCERS>0
attribute vec4 matricesIndices,matricesWeights;uniform mat4 mBones[BonesPerMesh];
#endif
mat4 onde(){
#ifdef INSTANCES
 mat4 W=mat4(world0,world1,world2,world3);
#else
 mat4 W=world;
#endif
#if defined(NUM_BONE_INFLUENCERS) && NUM_BONE_INFLUENCERS>0
 W=W*(mBones[int(matricesIndices.x)]*matricesWeights.x+mBones[int(matricesIndices.y)]*matricesWeights.y+mBones[int(matricesIndices.z)]*matricesWeights.z+mBones[int(matricesIndices.w)]*matricesWeights.w);
#endif
 return W;}
`;
const MOVP='attribute vec3 position,normal;varying vec3 vP,vN,vA;';
const luzMov=(alb,extra='')=>`float ds=dot(n,uSol.xyz),sh=ds>-.35?sombra(vP,n):0.;vec3 c=${alb}*(vA+uSolC.rgb*(max(0.,ds)*sh));if(uLuz.w>.001)c+=${alb}*tiro(vP,n);c+=${alb}*luzes(vP,n);${extra}`;
/* objetos com cor em cada ponto: rodas, motos, armas, caixas. k = metal e aspereza */
PECAS.vc=m=>({vs:CABV+MOVV+MOVP+'attribute vec3 color;attribute vec2 k;varying vec3 vC;varying vec2 vK;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vP=p.xyz;vN=mat3(W)*normal;vec3 n=normalize(vN);vA=ceuL(n);vC=color;vK=k;gl_Position=uVP*p;}',
 fs:CABF+SOMB+AR+BRI+'varying vec3 vP,vN,vA,vC;varying vec2 vK;uniform vec3 uCor;void main(){vec3 n=normalize(vN),V=normalize(uCam.xyz-vP),b=vC*uCor;float me_=clamp(vK.x,0.,1.),ru=clamp(vK.y,.08,1.);vec3 al=b*(1.-me_*.85);'+luzMov('al','c+=reflexo(n,V,ru,mix(vec3(.04),b,me_),sh);if(vK.x<-.5)c=mix(c+b*1.4,meio(reflect(-V,n),.02),step(abs(vK.y-.3),.02));')+'gl_FragColor=vec4(fim(c,vP),1.);}',
 at:['position','normal','color','k'],un:['uCor'],cubo:1,liga(q,e){e.setFloat3('uCor',m.color.r,m.color.g,m.color.b)}});
/* o mesmo sem os números de metal e aspereza */
PECAS.pv=m=>({vs:CABV+MOVV+MOVP+`${m.vertexColors?'attribute vec3 color;':''}varying vec3 vC;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vP=p.xyz;vN=mat3(W)*normal;vA=ceuL(normalize(vN));vC=${m.vertexColors?'color':'vec3(1.)'};gl_Position=uVP*p;}`,
 fs:CABF+SOMB+AR+BRI+`varying vec3 vP,vN,vA,vC;uniform vec3 uCor;uniform float uT;void main(){vec3 n=normalize(vN);${m.side===2?'if(!gl_FrontFacing)n=-n;':''}vec3 al=vC*uCor;`+luzMov('al',(m.roughness<.3?'c+=reflexo(n,normalize(uCam.xyz-vP),'+(m.roughness+.01).toFixed(3)+',vec3(.05),sh);':'')+(m.userData.tipo==='sirene'?'float z_=step(1.,max(vC.r,vC.b));c+=vC*z_*(.2+(vC.r>vC.b?step(.5,fract(uT*2.6)):step(fract(uT*2.6),.5))*5.);':''))+`c+=vec3(${[m.emissive.r,m.emissive.g,m.emissive.b].map(v=>(v*m.emissiveIntensity).toFixed(4))});gl_FragColor=vec4(fim(c,vP),1.);}`,
 at:['position','normal'].concat(m.vertexColors?['color']:[]),un:['uCor','uT'],cubo:1,liga(q,e){e.setFloat3('uCor',m.color.r,m.color.g,m.color.b);e.setFloat('uT',UN.t)}});
PECAS.sirene=PECAS.pv;
const LATA=P=>CABF+SOMB+AR+BRI+`varying vec3 vP,vN,vA,vC;varying vec2 vU,vFr;uniform sampler2D uK;${P?'':'float h2_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'}
 /* a transparência da imagem diz o que é cada parte: 1 pintura, .85 plástico, .70 vidro, .55 farol e lanterna. vFr: freio e farol, e quanto do carro já apareceu */
 void main(){vec3 n=normalize(vN),V=normalize(uCam.xyz-vP);vec4 T=texture(uK,vU);${P?'if(vFr.x<.5)T=vec4(vC,.85);':'float Q=vFr.x,tor=step(7.5,Q),bra=tor*(Q-8.);if(tor>.5)Q=0.;'}vec3 t=T.rgb;float pin=smoothstep(.89,.96,T.a),vid=(1.-smoothstep(.74,.80,T.a))*smoothstep(.60,.65,T.a),luz=1.-smoothstep(.57,.63,T.a);/* a base da pintura é branca: no meio do caminho entre pintura e vidro ela aparecia como um fio branco em volta das janelas */float pc=max(smoothstep(.012,.035,abs(T.a-.85)),smoothstep(.006,.030,fwidth(T.a)))*smoothstep(.705,.725,T.a);vec3 al=mix(t,t*vC,max(pin,pc))*(1.-.55*vid);float ao=mix(.55,1.,smoothstep(-.9,.15,n.y));${P?'':'/* carro queimado: fuligem, ferrugem e brasa que vai apagando */float bz=0.;if(tor>.5){pin=vid=luz=0.;vec3 q=abs(n);vec2 g=(q.y>.62?vP.xz:q.x>q.z?vP.zy:vP.xy)*9.,f=fract(g);g=floor(g);f*=f*(3.-2.*f);float z=mix(mix(h2_(g),h2_(g+vec2(1.,0.)),f.x),mix(h2_(g+vec2(0.,1.)),h2_(g+1.),f.x),f.y),y;g=mat2(.8,.6,-.6,.8)*(q.y>.62?vP.xz:q.x>q.z?vP.zy:vP.xy)*31.;f=fract(g);g=floor(g);f*=f*(3.-2.*f);y=mix(mix(h2_(g),h2_(g+vec2(1.,0.)),f.x),mix(h2_(g+vec2(0.,1.)),h2_(g+1.),f.x),f.y);z=z*.55+y*.45;al=mix(vec3(.014,.013,.013),vec3(.085,.046,.028),smoothstep(.45,.85,z))*(.45+.7*dot(t,vec3(.5)));bz=smoothstep(.66,.86,1.-z)*bra*bra*step(n.y,.75);}'}al*=ao;`+luzMov('al','float ru=mix(mix(.60,.13,pin),.03,max(vid,luz*.6));c+=reflexo(n,V,ru,vec3(mix(.04,.07,vid)),sh)*(ao*(1.-.35*pin));'+(P?'c+=t*luz*.14;':'c+=vec3(2.2,.50,.08)*bz;float vm=step(t.g*2.5,t.r)*step(.15,t.r),lg=step(1.5,Q),fr=Q-2.*lg;c+=t*luz*mix(.16+lg*26.,mix(.12+lg*1.8,6.5,fr),vm);'))+`gl_FragColor=vec4(fim(c,vP),${P?'1.':'vFr.y>.998?1.:min(1.,.1+vFr.y*.9)'});}`;
PECAS.carro=()=>({vs:CABV+MOVV+MOVP+`attribute vec2 uv,freio;varying vec2 vFr;varying vec2 vU;varying vec3 vC;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vP=p.xyz;vN=mat3(W)*normal;vA=ceuL(normalize(vN));vFr=freio;vU=uv;
#ifdef INSTANCESCOLOR
 vC=instanceColor.rgb;
#else
 vC=vec3(1.);
#endif
 gl_Position=uVP*p;}`,fs:LATA(0),tx:{uK:TX.carro_c},cubo:1,at:['position','normal','uv','freio'],liga:()=>FADEC>0});
/* todos os estacionados do bairro num desenho só. nq = número da vaga; uVg diz quanto daquele carro já virou modelo completo; cor.a: 1 carro, 0 moto */
PECAS.parado=()=>({vs:CABV+`attribute vec3 position,normal;attribute vec2 uv,nq;attribute vec4 cor;uniform mat4 world;uniform sampler2D uVg;varying vec3 vP,vN,vA,vC;varying vec2 vU,vFr;void main(){float f=texelFetch(uVg,ivec2(int(nq.x+.5),0),0).r;vP=position;vN=normal;vA=ceuL(normalize(normal));vC=cor.rgb*cor.rgb;vFr=vec2(cor.a,f);vU=uv;gl_Position=f>.998?vec4(2.,2.,2.,1.):uVP*vec4(f>.002?position+normalize(position-uCam.xyz)*.25:position,1.);}`,fs:LATA(1),tx:{uK:TX.carros_min1,uVg:texVg},cubo:1,at:['position','normal','uv','cor','nq']});
/* gente: luz macia na borda da sombra, para a pele não parecer plástico */
PECAS.jog=m=>({vs:CABV+MOVV+MOVP+`attribute vec2 uv;varying vec2 vU;varying float vLu;varying vec2 vSa;uniform float uFp;void main(){mat4 W=onde();/* sapato: a tinta da roupa não vai nele, senão sai um pé de cada cor */{vec4 m=matricesIndices,q=step(vec4(19.5),m)*step(m,vec4(21.5))+step(vec4(23.5),m);vSa.x=dot(q,matricesWeights);/* e, em quem está de regata, nem no braço */q=step(vec4(6.5),m)*step(m,vec4(11.5))+step(vec4(12.5),m)*step(m,vec4(17.5));vSa.y=dot(q,matricesWeights);}/* luva: só o jogador, na mão (o .25 somado ao número diz que está com ela) */{vec4 m=matricesIndices,q=step(vec4(8.5),m)*step(m,vec4(11.5))+step(vec4(14.5),m)*step(m,vec4(17.5));vLu=dot(q,matricesWeights)*step(.1,fract(uFp));}vec4 p=W*vec4(position,1.);vP=p.xyz;vN=mat3(W)*normal;vA=ceuL(normalize(vN));vU=uv;gl_Position=uVP*p;
 if(uFp>1.5||uFp>.5&&((matricesIndices.x>3.5&&matricesIndices.x<5.5)||position.y>1.50))gl_Position=vec4(0.,0.,9.,1.);}`,
 fs:CABF+SOMB+AR+`varying vec3 vP,vN,vA;varying vec2 vU,vSa;varying float vLu;uniform sampler2D uK;uniform vec4 uPl,uRo;uniform float uFa;void main(){if(uFa<.99&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=uFa)discard;vec4 t=texture(uK,vU);float a=clamp((t.a-.5)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.02)discard;vec3 n=normalize(vN),V=normalize(uCam.xyz-vP);if(dot(n,V)<-.15)n=-n;
 float ds=dot(n,uSol.xyz),w=max(0.,(ds+.18)/1.18),sh=w>0.?sombra(vP,n):0.;float nv=clamp(dot(n,V),0.,1.),lu=dot(t.rgb,vec3(.3,.59,.11)),pe=smoothstep(.015,.07,t.r-t.g)*smoothstep(.004,.035,t.g-t.b)*(1.-smoothstep(3.4,5.,(t.r-t.g)/max(t.g-t.b,.001)));
 /* pele: menos laranja, luz que entra e se espalha (vermelho na virada da sombra) e um brilho fino por cima */
 vec3 tc=mix(vec3(lu),t.rgb,mix(.92,.95,pe))+.005;
 /* a imagem tem lugar certo para tudo: corpo à esquerda (tronco no meio, braços na faixa de cima), cabeça à direita, cabelo solto embaixo */
 {vec2 q=vec2(vU.x*2.,(1.-vU.y)*1.5);float ho=step(1.5,uRo.w)*.036,co=step(q.x,1.)*step(q.y,1.)*max(step(.334-ho,q.x)*step(q.x,.666+ho),step(.25+ho*4.4,q.y)*step(q.y,.55+ho*6.4)),ca=max(step(1.,q.y),step(1.,q.x)*(1.-step(q.x,1.36)*step(.58,q.y)));/* roupa pintada: as dobras do tecido aparecem mais */tc=mix(tc,uRo.rgb*(pow(lu*3.,1.45)*.333+.004),co*(1.-pe)*min(uRo.w,1.)*(1.-step(.35,vSa.x))*(1.-step(.1,fract(uRo.w))*step(.55,vSa.y)));tc*=mix(vec3(mix(1.,uPl.w,ca)),uPl.rgb,pe);}{float g=smoothstep(.45,.62,vLu);tc=mix(tc,vec3(.030,.026,.023)*(.45+lu*2.0),g);pe*=1.-g;}vec3 lz_=mix(vec3(w),vec3(max(0.,(ds+.34)/1.34),max(0.,(ds+.20)/1.20),max(0.,(ds+.14)/1.14)),pe);vec3 c=tc*(vA*mix(1.35,1.45,pe)+vec3(.12,.115,.11)*(.55+.45*nv)+uSolC.rgb*lz_*sh*.96);
 float b=pow(1.-nv,4.),h=max(0.,dot(n,normalize(V+uSol.xyz)));/* claridade de borda na medida do tecido: em cabelo e jeans escuro ela virava um contorno branco */c+=vA*(b*(.020+.30*min(lu,.45))+.030*(1.+pe))+uSolC.rgb*sh*max(0.,ds)*(pow(h,26.)*.10*(.35+pe));if(uLuz.w>.001)c+=t.rgb*tiro(vP,n);c+=tc*luzes(vP,n);gl_FragColor=vec4(fim(c,vP),a);}`,
 tx:{uK:m.map},at:['position','normal','uv'],un:['uFp','uPl','uRo','uFa'],corte:1,liga(q,e){const c=q._cor||SEMCOR,D=q._du,t=D&&D.nt?performance.now():0;e.setFloat('uFa',t?D.ft?max(0,1-(t-D.ft)/400):min(1,(t-D.nt)/420):1);e.setFloat('uFp',m.userData.fp?m.userData.fp.value+.25:0);e.setFloat4('uPl',c[0],c[1],c[2],c[3]);e.setFloat4('uRo',c[4],c[5],c[6],c[7]);return true}});
PECAS.gente=PECAS.jog;
/* imagem recortada ou transparente com luz: letreiros, adesivos */
PECAS.letra=m=>({vs:CABV+MOVV+MOVP+'attribute vec2 uv;varying vec2 vU;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vP=p.xyz;vN=mat3(W)*normal;vA=ceuL(normalize(vN));vU=uv;gl_Position=uVP*p;}',
 fs:CABF+SOMB+AR+`varying vec3 vP,vN,vA;varying vec2 vU;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);${m.transparent?'float a=t.a;':m.alphaTest?`float a=clamp((t.a-${m.alphaTest.toFixed(2)})/max(fwidth(t.a),.001)+.5,0.,1.);`:'float a=1.;'}if(a<.02)discard;vec3 n=normalize(vN);if(dot(n,uCam.xyz-vP)<0.)n=-n;vec3 al=lz(t.rgb)*.92;`+luzMov('al','c+=al*uTel.z*.85;')+'gl_FragColor=vec4(fim(c,vP),a);}',
 tx:{uK:m.map},at:['position','normal','uv'],corte:!m.transparent&&!!m.alphaTest,liga:()=>!m.transparent&&!!m.alphaTest});
/* ---------- plantas ---------- */
const VENTO='float vv=sin(uCam.w*1.7+q.x*.35+q.z*.27)+.5*sin(uCam.w*3.9+q.x+position.y);';
/* a folha acende contra o sol. Luz, sombra e postes são medidos nos pontos da malha, e não em cada pedacinho da tela: folha tem muita camada uma sobre a outra */
const FOLHAV=k=>`float cs=max(0.,dot(normalize(vP-uCam.xyz),uSol.xyz)),sh=sombraF(vP);vL=uSolC.rgb*sh;vA+=vec3(1.25,1.35,.45)*(${k}*(1.-uNoi.x*.8)+pow(cs,3.)*.75*sh)*.6+luzes(vP,vec3(0.,.6,0.))*.8;`;
PECAS.arv=()=>({vs:CABV+NOT+SOMBF+MOVV+MOVP+`attribute vec2 uv;attribute float ao;attribute float iF;varying vec2 vU;varying vec3 vC,vL;varying float vFd;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vec3 q=vec3(W[3]);${VENTO}p.xz+=vv*.012*max(0.,position.y-1.);vP=p.xyz;vN=normalize(normalize(mat3(W)*normal)+vec3(0.,.35,0.));vA=ceuL(vN);${FOLHAV('.12')}vU=uv;vFd=iF;vC=vec3(.86+.28*fract(q.x*.37),1.,.8+.4*fract(q.z*.53))*vec3(.66,.58,.62)*ao;gl_Position=uVP*p;}`,
 fs:CABF+AR+'varying vec3 vP,vN,vA,vC,vL;varying vec2 vU;varying float vFd;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=clamp((t.a-.42)/max(fwidth(t.a),.001)+.5,0.,1.);a*=min(1.,vFd*1.8);if(a<.02){discard;}else{vec3 al=mix(vec3(dot(t.rgb,vec3(.33))),t.rgb,.80)*vC;gl_FragColor=vec4(fim(al*(vA+vL*max(0.,dot(normalize(vN),uSol.xyz))),vP),a);}}',
 tx:{uK:TX.arv,uPo:POMAPA},at:['position','normal','uv','ao','iF'],corte:.42,liga:()=>true});
PECAS.capim=()=>({vs:CABV+NOT+SOMBF+MOVV+MOVP+`attribute vec2 uv;varying vec2 vU;varying vec3 vL;void main(){mat4 W=onde();vec3 q=vec3(W[3]);float d=distance(q.xz,uCam.xz),g=1.-smoothstep(uPar.z*.66,uPar.z,d);vec4 p=W*vec4(position*g,1.);${VENTO}p.xz+=vv*.05*uv.y*g;vP=p.xyz;vA=ceuL(vec3(0.,1.,0.));vN=vec3(0.,1.,0.);${FOLHAV('.05')}vU=uv;gl_Position=uVP*p;}`,
 fs:CABF+AR+'varying vec3 vP,vN,vA,vL;varying vec2 vU;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=clamp((t.a-.4)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.02){discard;}else{vec3 al=lz(t.rgb)*vec3(.40,.50,.36)*(.45+.65*vU.y);gl_FragColor=vec4(fim(al*(vA+vL*max(0.,uSol.y)),vP),a);}}',
 tx:{uK:TX.tufo,uPo:POMAPA},at:['position','normal','uv'],corte:.4,liga:()=>true});
/* placas das árvores de longe. iK = canto e espécie, iG = tamanho e número; uFv guarda quanto cada árvore já virou malha de verdade */
PECAS.imp=()=>({vs:CABV+NOT+SOMBF+`attribute vec3 position;attribute vec4 iK;attribute vec2 iG;uniform sampler2D uFv;varying vec2 vQ,vU;varying vec3 vP,vA,vL,vTx,vTz;varying float vCr;flat varying float vFd;
 void main(){vec3 q=position;vec2 k=vec2(iK.x>.5&&iK.x<2.5?1.:-1.,iK.x>1.5?1.:-1.);vec3 Fz=normalize(vec3(uCam.x-q.x,0.,uCam.z-q.z)+1e-4),Dx=vec3(Fz.z,0.,-Fz.x);float g=iG.x,fl=fract(q.x*.71)<.5?-1.:1.,id=iG.y;vFd=0.;if(id>0.){int i=int(id-.5);vFd=texelFetch(uFv,ivec2(i%128,i/128),0).r;}if(vFd>.998)g=0.;
 vP=q+Dx*k.x*g+vec3(0.,(k.y+1.)*g-.1*g,0.);vTx=Dx;vTz=Fz;vQ=k;vCr=fract(q.x*.37);
 /* luz, sombra e postes são medidos nos cantos da placa: por dentro só resta a figura e o volume da copa */
 float cs=max(0.,dot(normalize(vP-uCam.xyz),uSol.xyz)),sh=sombraF(vP+uSol.xyz*(g*1.15));
 vA=ceuL(normalize(vec3(0.,.55,0.)+Fz*.7+vec3(0.,k.y*.5,0.)+Dx*k.x*.6))+vec3(1.25,1.35,.45)*(.12*(1.-uNoi.x*.8)+pow(cs,3.)*.75*sh)*.6+luzes(vP,vec3(0.,.6,0.))*.8;vL=uSolC.rgb*sh;
 vU=vec2((mod(iK.y,3.)+(k.x*fl*.5+.5)*.98+.01)/3.,1.-(floor(iK.y/3.)+1.-(k.y*.5+.5)*.98-.01)/2.);gl_Position=uVP*vec4(vP,1.);}`,
 fs:CABF+AR+`varying vec2 vQ,vU;varying vec3 vP,vA,vL,vTx,vTz;varying float vCr;flat varying float vFd;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float a=clamp((t.a-.45)/max(fwidth(t.a),.001)+.5,0.,1.);a*=min(1.,(1.-vFd)*1.8);if(a<.02){discard;}else{
 vec3 al=mix(vec3(dot(t.rgb,vec3(.33))),t.rgb,.80)*vec3(.86+.28*vCr,1.,.92)*vec3(.72,.64,.68),n=normalize(vTx*vQ.x*1.1+vec3(0.,vQ.y*.8+.45,0.)+vTz*.7);gl_FragColor=vec4(fim(al*(vA+vL*max(0.,dot(n,uSol.xyz))),vP),a);}}`,
 tx:{uK:TX.imp,uFv:texFv,uPo:POMAPA},at:['position','iK','iG'],liga:()=>true});
/* sem luz: marcas de tiro, sinais, traços */
PECAS.basico=m=>({vs:CABV+MOVV+`attribute vec3 position;${m.map?'attribute vec2 uv;':''}varying vec2 vU;void main(){vU=${m.map?'uv':'vec2(0.)'};gl_Position=uVP*(onde()*vec4(position,1.));}`,
 fs:CABF+`varying vec2 vU;uniform vec4 uCor;${m.map?'uniform sampler2D uK;':''}void main(){vec4 t=${m.map?'texture(uK,vU)*':''}uCor;if(t.a<.01)discard;gl_FragColor=${POS?'vec4(tom(lz(t.rgb)*1.5),t.a)':'t'};}`,tx:m.map?{uK:m.map}:{},at:['position'].concat(m.map?['uv']:[]),un:['uCor'],
 liga(q,e){const c=m.color;e.setFloat4('uCor',c?c.r**.4545:1,c?c.g**.4545:1,c?c.b**.4545:1,m.opacity??1)}});
/* escuro de contato embaixo de carros e pessoas: um desenho só para todos */
PECAS.mancha=m=>({vs:CABV+MOVV+'attribute vec3 position;varying vec2 vU;varying vec3 vP;varying float vG;void main(){mat4 W=onde();vec4 p=W*vec4(position,1.);vG=step(length(W[2].xyz),.5);vU=position.xz;vP=p.xyz;/* um pouco para o lado de quem olha: em ladeira o chão cortava a mancha com um risco reto */vec3 v=p.xyz-uCam.xyz;float d=length(v);p.xyz-=v/d*min('+(m.userData.puxa||.42).toFixed(2)+',d*'+(m.userData.puxa?.02:.07).toFixed(2)+');gl_Position=uVP*p;}',
 fs:CABF+'varying vec2 vU;varying vec3 vP;varying float vG;void main(){vec2 q=abs(vU);vec2 d=max(q-vec2(.52,.62),vec2(0.))/vec2(.48,.38);float a=mix(1.-smoothstep(0.,1.,length(d)),(1.-smoothstep(.10,1.,length(vU)))*.92,vG)*(1.-.40*uNoi.x);vec3 v=vP-uCam.xyz;gl_FragColor=vec4(0.,0.,0.,a*.62*(1.-smoothstep(900.,2500.,dot(v,v))));}',at:['position']});
/* céu, partículas e feixes */
B.Effect.ShadersStore.ceuVertexShader='precision highp float;attribute vec3 position;uniform mat4 viewProjection;uniform vec3 olho;varying vec3 d;void main(){d=position;vec4 p=viewProjection*vec4(position*900.+olho,1.);gl_Position=p.xyww;}';
/* a última coluna da foto do céu é escura: virava um risco em pé no horizonte. Por isso o .9993 */
B.Effect.ShadersStore.ceuFragmentShader=CABF+`varying vec3 d;uniform sampler2D t,t2;uniform vec3 sd,lu,sc,hz;uniform vec2 k;uniform vec4 g;
vec3 trata(vec3 c,float e){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.14,1.20)+.035,.34)*mix(1.,1.40,smoothstep(.12,.75,e));}
void main(){vec3 v=normalize(d);float u=atan(v.x,v.z)/6.2831853+2.,e=asin(clamp(v.y,-1.,1.))/1.5707963,q=max(e,0.);vec3 c=vec3(0.);
if(k.y<.995)c+=trata(textureLod(t,vec2(fract(u-g.x)*.9993,clamp(pow(q,g.y),.004,.999)),0.).rgb,e)*(1.-k.y);if(k.y>.005)c+=trata(textureLod(t2,vec2(fract(u-g.z)*.9993,clamp(pow(q,g.w),.004,.999)),0.).rgb,e)*k.y;
c*=k.x*(1.+1.4*smoothstep(.72,1.,dot(c,vec3(.333))));c*=mix(vec3(1.),vec3(.83,1.06,1.07),clamp((c.b-c.r)/max(c.b,.001)*1.7,0.,1.)*(1.-uNoi.x));c=mix(hz,c,smoothstep(-.005,.09,e));if(e<0.)c=hz*mix(1.,.45,smoothstep(0.,-.35,e));
float m=max(dot(v,sd),0.),m2=m*m,m8=m2*m2;m8*=m8;c+=sc*((m>.99?pow(m,1800.)*30.:0.)+pow(m8,7.5)*.35+m8*.12)*(1.-uNoi.x);
if(uNoi.x>.01){float nv=dot(c,vec3(.333));vec3 n_=mix(vec3(.030,.036,.055),vec3(.006,.010,.022),smoothstep(0.,.7,e))+vec3(.055,.032,.014)*exp(-max(e,0.)*9.);vec2 q2=vec2(fract(u-g.z)*900.,e*230.),id=floor(q2),f=fract(q2)-.5;float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5),es=step(.985,h)*smoothstep(.20,.0,length(f-(vec2(fract(h*91.),fract(h*57.))-.5)*.5))*smoothstep(.05,.3,e),l=max(dot(v,lu),0.);vec3 lua=vec3(.90,.95,1.05)*(smoothstep(.99985,.99991,l)*7.+pow(l,900.)*.35+pow(l,40.)*.035);c=mix(c,n_*(1.+nv*14.)+es*(.4+fract(h*313.))*(1.-smoothstep(.02,.05,nv))+lua,uNoi.x);}gl_FragColor=vec4(tom(c),${POS?'0.':'1.'});}`;
B.Effect.ShadersStore.fxVertexShader='precision highp float;attribute vec3 position;attribute vec4 cor;attribute float tam;uniform mat4 viewProjection,view;uniform float h;varying vec4 v;void main(){v=cor;vec4 p=viewProjection*vec4(position,1.);gl_Position=p;gl_PointSize=tam*h/max(p.w,.1);}';
B.Effect.ShadersStore.fxFragmentShader=CABF+'varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=v.a*smoothstep(1.,.15,d);if(a<.01)discard;gl_FragColor=vec4(tom(pow(v.rgb,vec3(1.6))*(v.r>.95?3.5:1.)),a);}';
B.Effect.ShadersStore.feixeVertexShader='precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying float h;void main(){h=position.y;gl_Position=worldViewProjection*vec4(position,1.);}';
B.Effect.ShadersStore.feixeFragmentShader='precision highp float;varying float h;uniform vec3 c;void main(){float a=pow(1.-h,2.4)*.55+step(h,.02)*.4;gl_FragColor=vec4('+(POS?'sqrt(c*2.2/(1.+max(c.r,max(c.g,c.b))*2.2))':'pow(c*1.1,vec3(.4545))')+',a);}';
const matFeixe=cor=>{const m=new THREE.MeshBasicMaterial({color:cor});m.userData.cria=()=>{const b=new B.ShaderMaterial('fx',S,'feixe',{attributes:['position'],uniforms:['worldViewProjection','c'],needAlphaBlending:true});b.setVector3('c',v3(cl(cor)));b.backFaceCulling=false;b.alphaMode=POS?B.Constants.ALPHA_COMBINE:B.Constants.ALPHA_ADD;b.disableDepthWrite=true;return b};return m};
/* luz do disparo */
const clarao={position:new THREE.Vector3(),intensity:0};
