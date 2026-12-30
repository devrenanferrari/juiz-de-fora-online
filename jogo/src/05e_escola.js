/* ================= ESCOLA ESTADUAL SÃO VICENTE DE PAULO =================
   Por fora segue as fotos da rua: muro azul com telhinhas, letreiro pintado, portãozinho com plaquinhas de madeira e o
   prédio térreo comprido em cima do barranco. Por dentro é inventado: não há foto do interior. */
const ESCO={x:wx(473.25),z:wz(485.5),a:-1.839,hw:29.2,hd:4.6,y:0,
 lote:px2([[448.2,545.8],[448.9,521],[454.6,487],[458.2,478],[466,466],[474,459.5],[486,456.5],[488,466],[485,482],[490.4,500],[490.2,518.8],[470,533.2],[456,542]])};
const noLote=(x,z)=>x>wx(447)&&x<wx(492)&&z>wz(455)&&z<wz(547)&&dentro(ESCO.lote,x,z);
const escL=(x,z)=>{const E=ESCO,c=cos(E.a),s=sin(E.a),dx=x-E.x,dz=z-E.z;return[dx*c-dz*s,dx*s+dz*c]};
/* terra à vista no barranco e na faixa entre o muro e o pátio */
const terraEsc=(x,z)=>{if(!noLote(x,z))return 0;const[a,b]=escL(x,z);return a>11&&b>11?1:a>29||b<-5?.75:0};
/* o terreno vira um platô na altura da rua; dali cai para a Menini e para a travessa */
function terraplena(){const E=ESCO,W=GX+1;E.y=altB(wx(450.5),wz(505))-.6;
 for(let j=ceil((E.z-62-Z0)/PASSO);j<=(E.z+62-Z0)/PASSO;j++)for(let i=ceil((E.x-62-X0)/PASSO);i<=(E.x+62-X0)/PASSO;i++){const x=X0+i*PASSO,z=Z0+j*PASSO;const[a,b]=escL(x,z),ex=a<-31?-31-a:max(0,a-33),ez=b<-6.4?-6.4-b:max(0,b-12.4),d=hypot(ex,ez),B_=b>12.4?7.5:a<-31?6.5:11.5;if(d>=B_)continue;const k=j*W+i,h=ALTURA[k];ALTURA[k]=lerp(h,lerp(E.y-.22,h,sst(0,B_,d)),sst(2.3,6,sdf(x,z)))}}
const escR=(x0,x1,z0,z1)=>{const L=loc(ESCO.x,ESCO.z,ESCO.a);return[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([a,b])=>{const p=L(a,0,b);return[p[0],p[2]]})};
const PATIO_E=[[-12.5,4.6],[32.4,4.6],[32.4,11],[12.5,11],[10,9.4],[-12.5,9.4]];
/* linha do muro na beira da calçada: anda até a borda da rua */
function beiraRua(l,e=2.36){return l.map(([a,b])=>{let x=wx(a),z=wz(b);for(let k=0;k<60;k++){const d=sdf(x,z)-e;if(abs(d)<.03)break;const gx=sdf(x+.6,z)-sdf(x-.6,z),gz=sdf(x,z+.6)-sdf(x,z-.6),l=hypot(gx,gz)||1;x-=gx/l*clamp(d*.6,-.5,.5);z-=gz/l*clamp(d*.6,-.5,.5)}return[x,z]})}
function pisosEscola(){const E=ESCO,L=loc(E.x,E.z,E.a);
 E.muro1=beiraRua([[447.9,543.5],[448.2,538],[448.5,532],[448.8,527],[449.1,524.9]]);E.muro2=beiraRua([[449.4,522.1],[450.2,516],[451.3,509],[452.5,502],[453.7,494.5],[454.9,487],[457,480.5],[459.6,475]]);
 E.muro3=beiraRua([[449.6,544.6],[453,543],[458,540.4],[463.5,537.2],[469,533.8],[474.5,530],[480,526.2],[485,522.6],[488.8,519.8]]);
 piso(escR(-29.2,29.2,-4.6,4.6),E.y+.16);piso(PATIO_E.map(([a,b])=>{const p=L(a,0,b);return[p[0],p[2]]}),E.y);piso(escR(29.2,32.4,-3.2,4.6),E.y);
 // caminho de cimento do portão ao pátio
 const g=[(E.muro1.at(-1)[0]+E.muro2[0][0])/2,(E.muro1.at(-1)[1]+E.muro2[0][1])/2];E.port=g;const p1=L(32.4,0,8.2),p2=L(34.6,0,8.6),C=[g,[lerp(g[0],p2[0],.30)+.4,lerp(g[1],p2[2],.30)-.6],[lerp(g[0],p2[0],.66)+1.2,lerp(g[1],p2[2],.66)-.2],[p2[0],p2[2]],[p1[0],p1[2]]],D=[];
 for(let i=0;i<C.length-1;i++)for(let k=0;k<4;k++){const t=k/4,m=j=>crv(C[max(0,i-1)][j],C[i][j],C[i+1][j],C[min(C.length-1,i+2)][j],t);D.push([m(0),m(1)])}D.push(C.at(-1));
 let s=0;const S_=D.map((p,i)=>i?s+=hypot(p[0]-D[i-1][0],p[1]-D[i-1][1]):0),yg=altB(...g)+GUIA+.01,e=[],d=[];D.forEach((p,i)=>{const a=D[max(0,i-1)],b=D[min(D.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;e.push([p[0]+nx*.85,p[1]+nz*.85]);d.push([p[0]-nx*.85,p[1]-nz*.85])});
 const Y=S_.map(v=>lerp(yg,E.y,sst(0,1,v/s)*.5+v/s*.5));E.cam={e,d,y:Y,D};rampaPiso(e,d,Y,Y)}
const AZE=lin('#3565a8'),AZC=lin('#5688c0'),CRE=lin('#efe9d8'),VERM=lin('#94463a');
/* parede com vãos: ex=1 corre no comprimento do prédio, ex=0 atravessa; vãos [início, fim, peitoril, topo] */
function paredeE(G,L,A,ex,c,a,b,y,H,vaos=[],o={}){const{esp=.15,barra=1.25,cb=AZE,cp=CRE}=o,bx=(u0,u1,h0,h1,cor)=>{if(u1-u0<.02||h1-h0<.02)return;ex?caixa(G,L,u0,u1,c-esp/2,c+esp/2,y+h0,y+h1,CEL.reboco,cor,.95):caixa(G,L,c-esp/2,c+esp/2,u0,u1,y+h0,y+h1,CEL.reboco,cor,.95)},
 fx=(u0,u1,h0,h1)=>{if(h1<=h0||u1<=u0)return;if(h0<barra)bx(u0,u1,h0,min(h1,barra),cb);if(h1>barra)bx(u0,u1,max(h0,barra),h1,cp)},cl=(u0,u1)=>{if(u1-u0<.05)return;const p=ex?L((u0+u1)/2,0,c):L(c,0,(u0+u1)/2);colisor(p[0],p[2],A,ex?(u1-u0)/2:esp/2+.02,ex?esp/2+.02:(u1-u0)/2,y-1,y+H,'escola')};
 let u=a;for(const[v0,v1,h0,h1]of vaos){fx(u,v0,0,H);fx(v0,v1,0,h0);fx(v0,v1,h1,H);cl(u,v0);if(h0>.4)cl(v0,v1);u=v1}fx(u,b,0,H);cl(u,b)}
/* grade e caixilho de ferro numa janela */
function caixilho(G,L,A,c,u0,u1,y0,y1,cor){const w=u1-u0,h=y1-y0,m=(u0+u1)/2;for(const s of[0,.5,1])sb(G,L,A,m,lerp(y0,y1,s),c,w,.045,.05,cor);const n=max(2,round(w/.62));for(let i=0;i<=n;i++)sb(G,L,A,lerp(u0,u1,i/n),y0+h/2,c,.04,h,.05,cor);
 for(let i=0;i<n;i++)for(const s of[.25,.75]){const p=L(lerp(u0,u1,(i+.5)/n),lerp(y0,y1,s),c+.07);G.sol.add(PR.box,mtx(p[0],p[1],p[2],.5,A,0,w/n-.06,h*.42,.012),[.50,.60,.64])}}
function portaE(G,L,A,c,u,y,lado,cor){const w=.92,D=loc(...(()=>{const p=L(u-w/2,0,c);return[p[0],p[2]]})(),A+lado*1.75),p=D(w/2,y+1.05,0);G.sol.add(PR.box,mtx(p[0],p[1],p[2],0,A+lado*1.75,0,w,2.08,.045),cor);const q=D(w-.09,y+1.0,.05);G.sol.add(PR.box,mtx(q[0],q[1],q[2],0,A+lado*1.75,0,.12,.03,.06),[.6,.6,.6]);for(const s of[-1,1])sb(G,L,A,u+s*(w/2+.05),y+1.07,c,.08,2.15,.19,AZE);sb(G,L,A,u,y+2.16,c,w+.18,.09,.19,AZE)}
function carteira(G,x,y,z,a){const L=loc(x,z,a),m=[.50,.32,.155],f=[.13,.16,.21],b=(u,h,v,sx,sy,sz,c)=>sb(G,L,a,u,y+h,v,sx,sy,sz,c);b(0,.74,0,.62,.03,.44,m);b(0,.58,.02,.54,.02,.36,f);for(const s of[-.27,.27]){b(s,.37,-.16,.03,.74,.03,f);b(s,.37,.16,.03,.74,.03,f)}b(0,.44,-.52,.38,.03,.38,m);b(0,.76,-.70,.38,.24,.025,m);for(const s of[-.17,.17]){b(s,.22,-.38,.028,.44,.028,f);b(s,.40,-.69,.028,.80,.028,f)}}
const SALAS=[[-29.2,-22.6,'Biblioteca'],[-22.6,-16,'Sala 5'],[-16,-9.4,'Sala 4'],[-9.4,-2.8,'Sala 3'],[-2.8,3.8,'Sala 2'],[3.8,10.4,'Sala 1'],[10.4,14.2,'Banheiros'],[14.2,18.2,'Secretaria'],[18.2,29.2,'Refeitório']];
function escola(){const E=ESCO,G=bloco(),A=E.a,L=loc(E.x,E.z,A),y=E.y+.16,H=3.1,z0=-4.6,zc=2.15,z1=4.6,hw=E.hw,P=l=>l.map(([a,b])=>{const p=L(a,0,b);return[p[0],p[2]]});
 // pisos
 lajePiso(G,escR(-hw,hw,zc,z1),y,VERM,231);for(const[a,b]of SALAS)lajePiso(G,escR(a,b,z0,zc),y,lin('#aaa496'),231);
 // baldrame alto para o lado do barranco
 for(const[a,b,c,d]of[[-hw,hw,z0-.02,0],[hw,-hw,z1,1]]){const n=30;for(let i=0;i<n;i++){const u=lerp(a,b,i/n),v=lerp(a,b,(i+1)/n),p=L(u,0,c),q=L(v,0,c),h=min(altB(p[0],p[2]),altB(q[0],q[2]))-.4;if(h<y-.17)G.par.quad(L(d?u:v,h,c),L(d?v:u,h,c),L(d?v:u,y,c),L(d?u:v,y,c),UVC(31),[.62,.60,.55],[.62,.60,.55],.9,1,[u,h-y,v,0,0,0,.8])}}
 for(const s of[-1,1]){const a=s*hw,p=L(a,0,z0),q=L(a,0,z1),h=min(altB(p[0],p[2]),altB(q[0],q[2]))-.4;caixa(G,L,min(a,a-s*.1),max(a,a-s*.1),z0,z1,h,y,CEL.reboco,[.62,.60,.55],.9,0,.8)}
 // fachada do barranco: janelões altos com pilaretes azuis
 const jan=[];for(const[a,b,n]of SALAS){const w=b-a;if(n==='Banheiros'){jan.push([a+.6,b-.6,2.05,2.65]);continue}const k=max(1,round(w/3.3));for(let i=0;i<k;i++)jan.push([a+(i+.07)*w/k+.12,a+(i+.93)*w/k-.12,1.05,2.72])}
 paredeE(G,L,A,1,z0+.09,-hw,hw,y,H,jan,{barra:0,esp:.18});for(const[a,b,c,d]of jan)caixilho(G,L,A,z0+.09,a,b,y+c,y+d,AZE);
 for(let i=0;i<=18;i++)sb(G,L,A,lerp(-hw+.1,hw-.1,i/18),y+H/2,z0-.02,.18,H,.10,AZE);sb(G,L,A,0,y+.32,z0-.01,hw*2,.10,.05,AZE);
 // paredes do corredor, com porta e janelinha alta em cada sala
 const vc=[];for(const[a,b,n]of SALAS){const p=a+1.0;if(n==='Refeitório'){vc.push([a+1.2,a+3.2,0,2.5],[a+4.4,b-4.4,1.05,2.6],[b-3.4,b-1.4,0,2.5]);continue}if(n==='Banheiros'){vc.push([a+.35,a+1.15,0,2.1],[b-1.15,b-.35,0,2.1]);continue}vc.push([p-.46,p+.46,0,2.1],[a+2.0,b-.5,1.75,2.7])}
 paredeE(G,L,A,1,zc,-hw,hw,y,H,vc,{});for(const[a,b,c,d]of vc)if(c>.5)caixilho(G,L,A,zc,a,b,y+c,y+d,AZE);
 for(const[a,b,n]of SALAS){if(n==='Refeitório')continue;if(n==='Banheiros'){for(const u of[a+.75,b-.75]){sb(G,L,A,u,y+1.05,zc,.80,2.1,.06,AZC);const p=L(u,0,zc);colisor(p[0],p[2],A,.42,.08,y-1,y+2.2,'escola')}continue}portaE(G,L,A,zc-.04,a+1.0,y,1,AZC)}
 // divisórias e empenas
 for(let i=1;i<SALAS.length;i++)paredeE(G,L,A,0,SALAS[i][0],z0+.18,zc-.07,y,H,[],{});paredeE(G,L,A,0,12.3,z0+.18,zc-.07,y,H,[],{});paredeE(G,L,A,0,-hw+.08,z0+.18,z1,y,H,[],{esp:.16});paredeE(G,L,A,0,hw-.08,z0+.18,zc,y,H,[[-2.6,-.2,1.05,2.6]],{esp:.16});caixilhoZ(G,L,A,hw-.08,-2.6,-.2,y+1.05,y+2.6,AZE);
 // pilares do corredor e viga
 for(let i=0;i<=12;i++){const u=lerp(-hw+.25,hw-.15,i/12);sb(G,L,A,u,y+H/2-.08,z1-.14,.20,H+.16,.20,CRE);sb(G,L,A,u,y+.55,z1-.14,.23,1.1,.23,AZE);const p=L(u,0,z1-.14);colisor(p[0],p[2],A,.12,.12,y-1,y+H,'escola')}sb(G,L,A,0,y+H-.10,z1-.14,hw*2,.24,.18,AZE);
 // forro, telhado e testeira azul
 {const f=(a,b,c,d)=>G.par.quad(L(a,y+H,c),L(b,y+H,c),L(b,y+H,d),L(a,y+H,d),UVC(31),[1,1,1],[1,1,1],1,1,[a,c,b,d,0,0,.1]);f(-hw,hw,z0+.05,z1-.05)}
 telhado(G,L,-hw,hw,z0,z1,y+H+.36,1.85,false,[1.05,.62,.50],CRE,0);{const f=(a,b,c,d)=>G.par.quad(L(a,y+H+.07,c),L(b,y+H+.07,c),L(b,y+H+.07,d),L(a,y+H+.07,d),UVC(31),[.80,.80,.77],[.80,.80,.77],1,1,[a,c,b,d,0,0,.3]);f(-hw-.55,hw+.55,z0-.58,z0);f(-hw-.55,hw+.55,z1-.05,z1+.58);f(-hw-.55,-hw,z0,z1);f(hw,hw+.55,z0,z1)}
 for(const s of[-1,1]){sb(G,L,A,0,y+H+.17,s*5.22,(hw+.65)*2,.24,.05,AZE);const v=L(0,0,0);for(const t of[-1,1]){const l=hypot(5.22,1.85),p=L(t*(hw+.62),y+H+1.12,s*2.61);G.sol.add(PR.box,mtx(p[0],p[1],p[2],s*Math.atan2(1.85,5.22),A,0,.05,.20,l),AZE)}}
 // lâmpadas
 for(let u=-27;u<28;u+=3.3)for(const v of[-1.2,3.3]){const p=L(u,y+H-.05,v);G.sol.add(PR.box,mtx(p[0],p[1],p[2],0,A,0,1.25,.07,.14),[1.15,1.15,1.12])}
 // plaquinhas das portas
 if(COLIDE)SALAS.forEach(([a,b,n],i)=>{const k='ples'+i;PLACAS_R.push([k,n,'#f3efe2','#1f4c96']);const u=n==='Refeitório'?a+2.2:n==='Banheiros'?(a+b)/2:a+1.0,h=n==='Refeitório'?2.62:2.28;LETREIROS.push([L(u-.62,y+h,zc+.10),L(u+.62,y+h,zc+.10),L(u+.62,y+h+.21,zc+.10),L(u-.62,y+h+.21,zc+.10),k])});
 delonge(E.x,E.z,G=>{caixaL(G,L,-hw,hw,z0,z1,E.y-4.5,y+H,CRE,CRE,0,0,80);telhadoL(G,L,-hw-.6,hw+.6,z0-.6,z1+.6,y+H,1.9,false,[1.0,.45,.30],CRE);const q=(a,b,c,d,k)=>G.sol.quad(L(a,E.y+.03,c),L(b,E.y+.03,c),L(b,E.y+.03,d),L(a,E.y+.03,d),[0,0,0,0],k);q(-12.5,32.4,9.4,4.6,[.05,.11,.30])})}
function caixilhoZ(G,L,A,c,u0,u1,y0,y1,cor){const m=(u0+u1)/2;for(const s of[0,.5,1])sb(G,L,A,c,lerp(y0,y1,s),m,.05,.045,u1-u0,cor);for(let i=0;i<=4;i++)sb(G,L,A,c,(y0+y1)/2,lerp(u0,u1,i/4),.05,y1-y0,.04,cor)}
/* móveis de cada sala, uma por vez para não travar */
function moveisEscola(i){const E=ESCO,G=bloco(),A=E.a,L=loc(E.x,E.z,A),y=E.y+.16,[a,b,n]=SALAS[i],m=(a+b)/2,mad=[.42,.26,.13],fe=[.24,.27,.31],q=(u,h,v,sx,sy,sz,c)=>sb(G,L,A,u,y+h,v,sx,sy,sz,c),co=(u,v,hx,hz,h)=>{const p=L(u,0,v);colisor(p[0],p[2],A,hx,hz,y-1,y+h,'movel')},caras=[[.70,.10,.08],[.08,.25,.60],[.75,.55,.06],[.10,.42,.18],[.62,.60,.55],[.40,.14,.40]];
 const lousa=(u,s,txt)=>{q(u,1.55,-1.2,.05,1.25,3.9,[.018,.075,.05]);q(u,2.2,-1.2,.07,.07,4.05,mad);q(u,.90,-1.2,.07,.07,4.05,mad);q(u+s*.05,.94,-1.2,.10,.03,3.8,mad);if(COLIDE&&txt){const k='pllo'+i;PLACAS_R.push([k,txt,null,'#e4ece4']);const X=u+s*.045,z=[-2.7,.3],p=s>0?[z[1],z[0]]:z;LETREIROS.push([L(X,y+1.45,p[0]),L(X,y+1.45,p[1]),L(X,y+1.95,p[1]),L(X,y+1.95,p[0]),k])}};
 if(n.startsWith('Sala')){lousa(b-.11,-1,'Boas férias! Até fevereiro');
  q(b-1.25,.74,-3.0,.62,.04,1.25,mad);for(const s of[-1,1])q(b-1.25,.37,-3.0+s*.55,.55,.72,.04,mad);co(b-1.25,-3.0,.32,.64,.8);q(b-.62,.45,-3.0,.40,.04,.40,fe);q(b-.44,.75,-3.0,.03,.3,.38,fe);
  for(let k=0;k<4;k++)for(let j=0;j<4;j++){if(hsh(i*7+k,j)<.07)continue;const u=a+.85+k*1.12+(hsh(k,j+i)-.5)*.10,v=-3.75+j*1.32+(hsh(j,k+i*3)-.5)*.12;if(v>.9&&u<a+1.7)continue;const p=L(u,0,v);carteira(G,p[0],y,p[2],A+PI/2+(hsh(k*3,j+i)-.5)*.12);co(u,v,.24,.33,.76)}
  for(let k=0;k<5;k++)q(a+.105,2.35,-3.9+k*.82,.012,.40,.58,caras[(k+i)%6]);q(a+.14,1.9,-1.6,.03,.9,1.3,[.75,.72,.66]);for(let k=0;k<4;k++)q(a+.165,1.9+(k%2?.2:-.2),-1.95+floor(k/2)*.6,.01,.32,.42,caras[(k*2+i)%6]);
  q(m,2.88,-1.2,.10,.12,.10,fe);for(let k=0;k<3;k++){const p=L(m,y+2.82,-1.2);G.sol.add(PR.box,mtx(p[0],p[1],p[2],0,A+k*2.094,0,1.5,.015,.14),fe)}}
 else if(n==='Biblioteca'){for(const[u,v,l]of[[a+.45,-1.4,4.6],[m-.2,-4.2,3.4]]){const vt=u<a+1,sx=vt?.34:l,sz=vt?l:.34;for(let h=0;h<5;h++)q(u,.12+h*.44,v,sx,.035,sz,mad);for(const s of[-1,1])q(u+(vt?0:s*l/2),1.0,v+(vt?s*l/2:0),vt?.34:.04,2.0,vt?.04:.34,mad);co(u,v,sx/2,sz/2,2);for(let h=0;h<4;h++){let t=-l/2+.12,k=0;while(t<l/2-.35){const w=.16+.30*hsh(h*9+k,i+u),al=.24+.10*hsh(k,h+3);if(hsh(k*5,h)>.14)q(u+(vt?0:t+w/2),.14+h*.44+al/2,v+(vt?t+w/2:0),vt?.22:w,al,vt?w:.22,caras[floor(hsh(k,h*3+1)*6)].map(c=>c*(.6+.6*hsh(k,h))));t+=w+.03;k++}}}
  for(const u of[m-.4,m+1.7]){q(u,.74,-.9,1.1,.04,1.6,mad);for(const s of[-1,1])for(const t of[-1,1])q(u+s*.46,.37,-.9+t*.7,.06,.74,.06,mad);co(u,-.9,.56,.8,.76);for(const s of[-1,1])for(const t of[-.45,.45]){q(u+s*.85,.44,-.9+t,.38,.03,.38,mad);q(u+s*1.03,.74,-.9+t,.03,.42,.36,mad);for(const f of[-.16,.16]){q(u+s*.70,.22,-.9+t+f,.03,.44,.03,mad);q(u+s*1.02,.36,-.9+t+f,.03,.72,.03,mad)}}q(u+.1,.78,-1.1,.24,.03,.32,caras[2])}}
 else if(n==='Refeitório'){for(let k=0;k<3;k++){const v=-3.3+k*1.75;q(m-1.2,.74,v,6.2,.045,.68,[.80,.79,.74]);for(const s of[-2.6,0,2.6])q(m-1.2+s,.37,v,.07,.74,.5,fe);for(const t of[-.62,.62]){q(m-1.2,.44,v+t,6.0,.04,.28,mad);for(const s of[-2.4,2.4])q(m-1.2+s,.22,v+t,.05,.44,.22,fe)}co(m-1.2,v,3.1,.78,.76);for(let j=0;j<5;j++)for(const t of[-.18,.18]){const p=L(m-3.6+j*1.2,y+.775,v+t);G.sol.add(PR.cil,mtx(p[0],p[1],p[2],0,0,0,.11,.018,.11),[.82,.82,.80]);const r=L(m-3.35+j*1.2,y+.81,v+t*.8);G.sol.add(PR.cil6,mtx(r[0],r[1],r[2],0,0,0,.035,.09,.035),[.10,.28,.62])}}
  // cozinha com balcão de servir
  q(b-3.0,.52,-1.3,.5,1.04,4.6,[.72,.70,.64]);q(b-3.0,1.06,-1.3,.62,.05,4.7,[.55,.56,.57]);co(b-3.0,-1.3,.3,2.35,1.1);q(b-.55,.45,-3.7,.7,.9,1.0,[.75,.75,.76]);for(const s of[-.2,.2])for(const t of[-.22,.22]){const p=L(b-.55+s,y+.92,-3.7+t);G.sol.add(PR.cil,mtx(p[0],p[1],p[2],0,0,0,.12,.03,.12),[.05,.05,.05])}q(b-.52,.95,-2.2,.72,1.9,.75,[.82,.83,.84]);co(b-.55,-3.0,.4,1.3,1.9);for(const t of[-2.4,-1.2,0]){const p=L(b-3.0,y+1.2,t);G.sol.add(PR.cil,mtx(p[0],p[1],p[2],0,0,0,.2,.24,.2),[.62,.63,.65])}}
 else if(n==='Secretaria'){q(m,.55,.1,2.6,1.1,.42,mad);q(m,1.12,.1,2.8,.05,.55,[.70,.66,.58]);co(m,.1,1.35,.25,1.1);q(m+.4,.74,-2.4,1.4,.05,.7,mad);for(const s of[-1,1])q(m+.4+s*.62,.37,-2.4,.05,.74,.6,mad);co(m+.4,-2.4,.72,.38,.8);q(m+.4,1.05,-2.55,.52,.34,.04,[.03,.03,.035]);q(m+.4,.84,-2.55,.06,.12,.06,fe);q(m+.4,.78,-2.2,.44,.02,.15,[.07,.07,.08]);for(let k=0;k<3;k++){q(a+.45+k*.52,.68,-4.1,.48,1.36,.55,[.45,.48,.46]);for(let h=0;h<4;h++)q(a+.45+k*.52,.26+h*.32,-3.81,.16,.03,.03,[.7,.7,.7])}co(a+.97,-4.1,.8,.3,1.4);q(m,1.9,-4.36,1.3,.8,.02,[.55,.40,.22]);for(let k=0;k<5;k++)q(m-.45+k*.22,1.85+(k%2)*.12,-4.34,.17,.24,.01,caras[(k+2)%6].map(c=>.4+c*.6))}
}
/* pátio azul, muretas, quiosques, caixa d'água */
function patioEscola(){const E=ESCO,G=bloco(),A=E.a,L=loc(E.x,E.z,A),y=E.y,W_=l=>l.map(([a,b])=>{const p=L(a,0,b);return[p[0],p[2]]}),br=[.80,.79,.74],azp=lin('#3560a8').map(v=>v*1.05),cz=lin('#a9a59a');
 const lj=(l,c)=>lajePiso(G,W_(l),y,c,231);lj([[-12.5,4.6],[5.5,4.6],[5.5,9.4],[-12.5,9.4]],azp);lj([[5.5,4.6],[10.5,4.6],[10.5,9.63],[10,9.4],[5.5,9.4]],cz);lj([[10.5,4.6],[32.4,4.6],[32.4,11],[12.5,11],[10.5,9.63]],azp);lj([[29.2,-3.2],[32.4,-3.2],[32.4,4.6],[29.2,4.6]],cz);
 sb(G,L,A,8.6,y+.06,4.75,42,.14,.30,[.62,.60,.55]);
 // beira de terra virada para o morro e muretas brancas
 const mu=(a,b,c,d,h)=>{const l=hypot(c-a,d-b),n=max(1,round(l/2));for(let i=0;i<n;i++){const x0=lerp(a,c,i/n),z0=lerp(b,d,i/n),x1=lerp(a,c,(i+1)/n),z1=lerp(b,d,(i+1)/n),p=L((x0+x1)/2,0,(z0+z1)/2),B=A-atan2(z1-z0,x1-x0),M=loc(p[0],p[2],B),w=l/n/2+.01,g=altB(p[0],p[2]);caixa(G,M,-w,w,-.09,.09,min(g-.5,y-.3),max(y+h,g+.35),CEL.reboco,br,.9,0,.6);sb(G,M,B,0,max(y+h,g+.35)+.03,0,w*2,.06,.26,[.60,.58,.52]);colisor(p[0],p[2],B,w,.12,y-3,max(y+h,g+.35),'mureta')}};
 mu(12.5,11.05,32.5,11.05,.95);mu(-12.55,9.45,10,9.45,.55);mu(10,9.45,12.5,11.05,.75);mu(-12.55,4.7,-12.55,9.45,.55);mu(32.45,-3.2,32.45,6.7,.55);mu(32.45,9.8,32.45,11.05,.95);mu(29.2,-3.25,32.45,-3.25,.55);
 // corredor de trás do prédio não tem acesso: o barranco começa ali
 // linhas pintadas: quadrinha e amarelinha
 const li=(a,b,c,d,w=.07,k=[.85,.86,.86])=>{const l=hypot(c-a,d-b),nx=-(d-b)/l*w/2,nz=(c-a)/l*w/2;G.sol.quad(L(a+nx,y+.012,b+nz),L(c+nx,y+.012,d+nz),L(c-nx,y+.012,d-nz),L(a-nx,y+.012,b-nz),[0,0,0,0],k)};for(const[a,b,c,d]of[[14,5.3,28.5,5.3],[28.5,5.3,28.5,10.3],[28.5,10.3,14,10.3],[14,10.3,14,5.3],[21.25,5.3,21.25,10.3]])li(a,b,c,d);for(let i=0;i<20;i++){const t=i/20*2*PI,s=(i+1)/20*2*PI;li(21.25+cos(t)*1.2,7.8+sin(t)*1.2,21.25+cos(s)*1.2,7.8+sin(s)*1.2)}
 for(let k=0;k<7;k++){const d=k%3===1,u=-9+k*.72;for(const v of d?[6.25,6.95]:[6.6]){li(u,v-.35,u+.7,v-.35,.05);li(u,v+.35,u+.7,v+.35,.05);li(u,v-.35,u,v+.35,.05);li(u+.7,v-.35,u+.7,v+.35,.05)}}
 // telhadinhos de telha: bebedouro e entrada do pátio
 for(const[u,v,w,d]of[[7.4,7.0,4,3],[30.6,7.9,3.2,3]]){for(const s of[-1,1])for(const t of[-1,1]){sb(G,L,A,u+s*(w/2-.15),y+1.25,v+t*(d/2-.15),.14,2.5,.14,AZE);const p=L(u+s*(w/2-.15),0,v+t*(d/2-.15));colisor(p[0],p[2],A,.09,.09,y-1,y+2.5,'escola')}telhado(G,L,u-w/2+.35,u+w/2-.35,v-d/2+.35,v+d/2-.35,y+2.6,.75,true,[1.2,.78,.62],CRE)}
 sb(G,L,A,7.4,y+.48,8.0,1.8,.96,.42,[.62,.64,.66]);{const p=L(7.4,0,8.0);colisor(p[0],p[2],A,.9,.22,y-1,y+1,'escola')}for(let i=0;i<4;i++)sb(G,L,A,6.8+i*.4,y+1.05,7.9,.03,.12,.12,[.75,.76,.78]);
 {const p=L(11.4,0,7.2);G.sol.add(PR.cil,mtx(p[0],y+.5,p[2],0,0,0,1.0,1.0,1.0),[.60,.58,.53]);G.sol.add(PR.cil,mtx(p[0],y+1.75,p[2],0,0,0,.92,1.5,.92),lin('#8f959b'));G.sol.add(PR.cil,mtx(p[0],y+2.55,p[2],0,0,0,.97,.12,.97),lin('#a9afb4'));colisor(p[0],p[2],A,.9,.9,y-1,y+2.6,'escola')}
 for(const u of[-10.5,-6,-1.5]){sb(G,L,A,u,y+.44,8.95,2.4,.08,.42,[.66,.64,.58]);for(const s of[-.9,.9])sb(G,L,A,u+s,y+.2,8.95,.14,.4,.38,[.58,.56,.5]);const p=L(u,0,8.95);colisor(p[0],p[2],A,1.2,.22,y-1,y+.5,'banco');}
 // mastro
 {const p=L(3.4,0,8.6);G.sol.add(PR.cil6,mtx(p[0],y+3,p[2],0,0,0,.035,6,.035),[.75,.76,.78]);sb(G,L,A,3.4+.55,y+5.6,8.6,1.05,.7,.02,[.02,.30,.10]);const q=(s,c)=>{const g=L(3.95,y+5.6,8.6);G.sol.add(PR.box,mtx(g[0],g[1],g[2],0,A,PI/4,s,s,.03),c)};q(.42,[.85,.62,.02]);q(.20,[.02,.09,.42]);colisor(p[0],p[2],A,.06,.06,y-1,y+6,'poste')}
 // caminho de cimento
 {const C=E.cam;for(let i=0;i<C.e.length-1;i++){const Q=[C.e[i],C.e[i+1],C.d[i+1],C.d[i]],Y=[C.y[i],C.y[i+1],C.y[i+1],C.y[i]],V=Q.map((p,k)=>[p[0],Y[k]+.005,p[1]]),K=.92+.12*hsh(i,3);G.par.livre(V,[0,i*1.4],[0,i*1.4+1.4],[1.7,i*1.4+1.4],[1.7,i*1.4],2,0,[0,1,0],[.56*K,.54*K,.49*K]);for(const[a,b]of[[0,1],[2,3]]){const p=V[a],q=V[b],g=min(altB(p[0],p[2]),altB(q[0],q[2]))-.3;if(g<min(p[1],q[1]))for(const s of[1,-1]){const f=s>0?[p,q]:[q,p];G.par.quad([f[0][0],g,f[0][2]],[f[1][0],g,f[1][2]],f[1],f[0],UVC(31),[.45,.43,.39],[.45,.43,.39],1,1,[0,0,1.4,.5,2,0])}}}}}
/* muro azul da rua: telhinha em cima, reboco descascado, letreiro */
function muroEscola(){const E=ESCO,st={est:2,ha:2.25,cor:lin('#3a69ab'),telha:1,liso:1},corre=(l,lado,des)=>{for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],t=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(t/2.9));for(let k=0;k<n;k++){const P={x:lerp(a[0],b[0],k/n),z:lerp(a[1],b[1],k/n)},Q={x:lerp(a[0],b[0],(k+1)/n),z:lerp(a[1],b[1],(k+1)/n)};P.y=alt(P.x,P.z);Q.y=alt(Q.x,Q.z);P.s=k*2.9;MREAL.push([(P.x+Q.x)/2,(P.z+Q.z)/2]);const len=hypot(Q.x-P.x,Q.z-P.z);murete(P,Q,len,lado,st,0);
   // descascados
   registra((P.x+Q.x)/2,(P.z+Q.z)/2,()=>{const G=ALVO,dx=(Q.x-P.x)/len,dz=(Q.z-P.z)/len,nx=-dz*lado,nz=dx*lado;for(let m=0;m<4;m++){const h=hsh(round(P.x*3)+m,round(P.z*3));if(h>des)continue;const u=.3+hsh(m,round(P.x*7))*(len-.6),v=m<3?.55+.55*hsh(m+3,round(P.z*5)):1.5+.4*h,w=(.14+.45*hsh(m+7,round(P.x*5)))*(m<3?1:.4),hh=.05+.12*hsh(m+9,round(P.z*9)),yb=lerp(P.y,Q.y,u/len)+v,c=hsh(m,round(P.z*3))<.6?[.34,.23,.125]:[.25,.24,.215],N=7,p=k=>{const t=k/N*2*PI,r=.65+.5*hsh(k+m*3,round(P.x*11)),a=u+cos(t)*w*r,b=yb+sin(t)*hh*r;return[P.x+dx*a-nx*.098,b,P.z+dz*a-nz*.098]},o=[P.x+dx*u-nx*.098,yb,P.z+dz*u-nz*.098];for(let k=0;k<N;k++){const f=p(k),g=p((k+1)%N);G.sol.quad(o,f,g,g,[0,0,0,0],c);G.sol.quad(o,g,f,f,[0,0,0,0],c)}}})}}};
 corre(E.muro1,1,.42);corre(E.muro2,1,.42);corre(E.muro3,-1,.62);
 // canto arredondado
 {const a=E.muro1[0],b=E.muro3[0];corre([a,[(a[0]+b[0])/2-.15,(a[1]+b[1])/2+.35],b],-1,.4)}
 // letreiro pintado na Menini
 {const l=E.muro3,a=l[3],b=l[5],t=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/t,(b[1]-a[1])/t];PLACAS_R.push(['plee1','E. E. SÃO VICENTE',null,'#e9edf0'],['plee2','DE PAULO',null,'#e9edf0']);let n=[-d[1],d[0]];if(sdf(a[0]+n[0],a[1]+n[1])>sdf(a[0],a[1]))n=[-n[0],-n[1]];const W=4.4,le=(s,w,k)=>{for(let i=0;i<4;i++){const u0=s+w*i/4,u1=s+w*(i+1)/4,p=u=>{const x=a[0]+d[0]*u,z=a[1]+d[1]*u,q=l.map((v,j)=>j?[v,l[j-1]]:null).filter(Boolean).map(([v,w_])=>segd(x,z,...w_,...v)),B_=q.reduce((m,v,j)=>v[0]<m[0]?[v[0],j,v[1]]:m,[9,0,0]),e=l[B_[1]],f=l[B_[1]+1],X=lerp(e[0],f[0],B_[2]),Z=lerp(e[1],f[1],B_[2]);return[X+n[0]*.115,alt(X,Z),Z+n[1]*.115]},P=p(u0),Q=p(u1),g=(v,h)=>[v[0],v[1]+h,v[2]];LETREIROS.push([g(P,.62),g(Q,.62),g(Q,1.92),g(P,1.92),k,[i/4,0,(i+1)/4,1]])}};le(.4,8.0,'plee1');le(8.9,4.4,'plee2')}
 // portãozinho: pilares, folha de grade marrom aberta, telhadinho e plaquinhas de madeira
 {const p=E.muro1.at(-1),q=E.muro2[0],l=hypot(q[0]-p[0],q[1]-p[1]),g=E.port,B_=(()=>{const c=atan2(q[0]-p[0],q[1]-p[1])+PI/2,t=[sin(c),cos(c)];return sdf(g[0]+t[0],g[1]+t[1])<sdf(...g)?c:c+PI})();obra(...g,()=>{const G=ALVO,L=loc(g[0],g[1],B_),y=alt(...g),az=st.cor,hv=l/2,nl=(()=>{const a=L(1,0,0);return hypot(a[0]-q[0],a[2]-q[1])<hypot(a[0]-p[0],a[2]-p[1])?1:-1})(); // nl: lado norte
   caixa(G,L,...(nl>0?[.78,hv+.05]:[-hv-.05,-.78]),-.10,.10,y-1,y+2.0,CEL.reboco,az,.95,0,.4);colisor(L(nl*(hv+.78)/2,0,0)[0],L(nl*(hv+.78)/2,0,0)[2],B_,(hv-.78)/2+.05,.12,y-1,y+2,'muro');caixa(G,L,...(nl>0?[-hv-.05,-.74]:[.74,hv+.05]),-.10,.10,y-1,y+2.2,CEL.reboco,az,.95,0,.4);colisor(L(-nl*(hv+.74)/2,0,0)[0],L(-nl*(hv+.74)/2,0,0)[2],B_,(hv-.74)/2+.05,.12,y-1,y+2.2,'muro');
   const Bf=B_-nl*1.75,D=loc(...(()=>{const k=L(nl*.76,0,-.05);return[k[0],k[2]]})(),Bf),mr=[.16,.055,.04];for(let i=0;i<=11;i++)sb(G,D,Bf,-nl*(.05+i*.125),y+1.02,0,.03,1.95,.03,mr);for(const h of[.08,1.0,1.98])sb(G,D,Bf,-nl*.74,y+h,0,1.45,.05,.04,mr);
   for(const s of[-1,1])for(const v of[-.62,.55]){sb(G,L,B_,s*(hv+.25),y+1.28,v,.10,2.56,.10,[.16,.24,.15])}for(const v of[-.62,.55])sb(G,L,B_,0,y+2.50,v,l+.9,.12,.08,[.16,.24,.15]);telhado(G,L,-hv-.05,hv+.05,-.45,.38,y+2.62,.34,false,[.72,.62,.52],[.3,.3,.3],0);
   const mm=[.13,.075,.04],s0=-nl*(hv+1.55);for(const[h,w,k]of[[1.78,1.7,0],[1.42,2.2,1]]){const c=L(s0,y+h,.14);G.sol.add(PR.box,mtx(c[0],c[1],c[2],0,B_,0,w,.28,.05),mm);if(COLIDE){const nm='plma'+k;PLACAS_R.push([nm,k?'SÃO VICENTE DE PAULO':'ESCOLA ESTADUAL','#3a2415','#ecdcbc']);LETREIROS.push([L(s0-w/2,y+h-.13,.175),L(s0+w/2,y+h-.13,.175),L(s0+w/2,y+h+.13,.175),L(s0-w/2,y+h+.13,.175),nm])}}})}
}
function montaEscola(){const E=ESCO,L=loc(E.x,E.z,E.a);muroEscola();obra(E.x,E.z,escola);{const p=L(10,0,7.5);obra(p[0],p[2],patioEscola)}SALAS.forEach(([a,b,n],i)=>{if(n!=='Banheiros'){const p=L((a+b)/2,0,-1.2);obra(p[0],p[2],()=>moveisEscola(i))}});
 // arrimo onde o morro é mais alto que o pátio
 const p=L(-31.2,0,0);obra(p[0],p[2],()=>{const G=ALVO,A=E.a;for(let i=0;i<6;i++){const v=-7.2+i*2.6,c=L(-31.4,0,v),g=altB(L(-32.8,0,v)[0],L(-32.8,0,v)[2]);if(g>E.y+.3)caixa(G,L,-31.5,-31.25,v-1.3,v+1.3,E.y-.6,g+.25,CEL.reboco,[.55,.53,.48],.9,0,.9)}});
 // o entulho de plantas e árvores do barranco
 for(let i=0;i<34;i++){const u=-28+hsh(i,71)*62,v=i%2?-7.5-hsh(i,73)*9:13.5+hsh(i,75)*4,q=L(u,0,v);if(v>0&&u>8)continue;if(!noLote(q[0],q[2])||sdf(q[0],q[2])<4||pertoPiso(q[0],q[2],1.6))continue;PLANTAS.push([q[0],q[2],hsh(i,77)<.35?0:hsh(i,77)<.55?1:2,hsh(i,77)<.55?.85+hsh(i,79)*.5:.7+hsh(i,79)*.7,0])}}
