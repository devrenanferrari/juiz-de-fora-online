/* ================= ESCADÕES DO MORRO =================
   Conferidos na rua e no satélite: um sobe da Desembargador Eurico Cunha até a Pedro Van der Pol, dois sobem da
   Tenente Paulo Maria Delage no meio das casas e se encontram num beco. Degrau de concreto velho, mato no canto,
   casa colada dos dois lados, cano de corrimão e fio para todo lado. */
/* casas dos dois lados: X = porta para o escadão, J = frente só com janela, Y = altura do piso acima da rua */
const REAIS_MORRO=`
8101|536.3|160.0|6.0|7.8|-20|2 c3b797 P w2 b2 U0:c29dba S4 L2 Y.2
8102|543.3|162.0|7.8|11|-18|2 b5603c cr Z w30 l2 g39 t9 L3 Y.2
8103|551.4|163.5|9.8|12.4|-13|2 cdb793 T S5 l2 g37 t2 w2 L2 Y.2
8104|565.4|166.2|12.2|11.8|-15|3 9aae7c P w28 F16:b5a58c g37 t3 l2 Y.2
8110|526.8|151.6|5.6|5.8|-14|3 e3dfd6 P w2 L3 J
8111|524.6|157.7|4.6|4.8|-27|1 a8937a P g39 t13 l1 n Y.2
8112|530.9|138.6|9.2|7.4|90|2 efece4 Z w2 L2 X
8113|539.2|150.7|6.8|9.4|-90|2 b5603c cr Z w30 X
8114|547.4|146.2|8.6|5.6|0|1 f0eee8 Z w2 L2 J
8115|541.4|141.6|6.4|3.6|0|1 9a948a cr B w1 J
8116|549.0|141.6|6.0|4.0|0|1 b9b2a4 B w1 L1 J
8117|558.3|142.4|8.4|8.4|90|2 9fb6c4 Z w28 L2 X
8118|567.6|142.8|5.8|5.2|-90|1 b5603c cr Z w2 X
8119|541.0|130.2|7.6|7.2|-90|3 b5603c cr Z w2 X
8120|548.2|130.4|6.8|7.2|0|2 d8cfba Z w30 L1 J
8121|554.2|132.4|5.6|5.2|0|1 e6c9a0 P w2 L2 J
8122|550.0|123.6|9.4|6.6|0|2 c9c2b4 Z w2 L3 J
8123|532.2|124.4|7.0|7.8|90|2 b5603c cr P w28 X
8124|523.0|129.2|6.6|7.6|0|2 a9c6cc Z w28 L2 J
8125|528.0|113.6|8.6|9.4|0|2 d9d2c4 Z w2 L2 J
8126|535.6|108.8|10.4|7.8|90|2 b5603c cr Z w28 X
8127|546.6|114.4|8.4|9.6|-90|2 e7e2d6 Z w30 L2 X
8128|555.0|113.6|8.0|6.6|0|1 c98f6a T w2 L2 J
8129|552.4|105.2|10|6.8|0|2 e6ddcc Z w28 L1 J
8130|561.0|115.2|5.6|7.0|0|1 cfc6ae Z w2 L2 J
8131|566.6|119.2|7.6|4.6|0|1 b5714e T w2 J
8132|559.8|100.2|8.0|6.6|-27|2 e9e6de Z w28 L2 J
8133|567.6|101.6|9.0|7.0|27|2 f1efe9 Z w28 L2 J
8134|540.0|100.4|6.4|5.6|90|1 b5603c cr P w1 X
8135|541.0|90.8|8.0|7.0|0|2 d9d4c6 Z w2 L1 J
8201|452.0|220.6|11.2|9.6|174|1 b9ac98 Z w46 j10 L2 J Y3.35
8202|475.0|214.2|8.0|8.4|161|1 d98c88 Z w2 J Y2.2
8203|471.6|223.7|5.0|10.6|-90|1 dcc9a8 B w2 L2 X
8204|470.7|230.0|8.4|9.2|-90|2 f1efe9 Z w28 L2 X
8205|469.6|238.3|6.6|13.2|-90|1 b5603c cr B w2 X
8206|471.2|248.2|9.4|12.0|-90|2 e4e2da Z w30 L1 X
8207|454.4|242.8|6.4|7.4|90|1 b5603c cr P w1 X
8209|457.6|254.6|8.4|10.2|90|2 e6dfcf Z w2 L1 X
8210|459.2|263.0|9.2|9.8|90|2 b5603c cr Z w28 X
8211|450.2|262.6|8.4|8.4|180|2 d9cdb8 Z w2 L2 J
8212|459.0|272.0|12.4|6.8|-11|1 dcc7a6 B w51 b11 g8 t6
`;
const TIRA_MORRO=new Set([2430,363,3027,1968,437,2493,12493,1861]);
const ZONAS_MORRO=[[[518,86],[576,86],[576,176],[556,174],[540,170],[524,163],[519,150],[517,120]],[[446.2,213],[468,211],[479,208],[481,222],[477,235.5],[477,253],[466.5,254],[470,276],[452,274.5],[446.5,268],[446.6,258],[451,250],[451,239],[459,228],[446.2,227]]].map(l=>l.map(p=>[wx(p[0]),wz(p[1])]));
const semCasaMorro=o=>ZONAS_MORRO.some(l=>dentro(l,o.x,o.z));
const CX_M=ZONAS_MORRO.map(l=>[min(...l.map(p=>p[0])),max(...l.map(p=>p[0])),min(...l.map(p=>p[1])),max(...l.map(p=>p[1]))]);
const terraMorro=(x,z)=>{for(let i=0;i<ZONAS_MORRO.length;i++){const c=CX_M[i];if(x<c[0]||x>c[1]||z<c[2]||z>c[3]||!dentro(ZONAS_MORRO[i],x,z))continue;const n=fbm(x*.17+3,z*.17+8,0,3),m=fbm(x*.31+40,z*.31+2,0,2),v=sst(.42,.56,n),c_=sst(.60,.70,m)*.7;return[v*(1-c_),0,(1-v)*(1-c_),c_]}return null};
const doMorro=o=>o.id>=8100&&o.id<8300;

/* ---------- traçado e perfil ---------- */
const ESCAD=[],FIOS_M=[];
const noTraco=(E,s)=>{let k=0;while(k<E.P.length-2&&E.S[k+1]<s)k++;const t=clamp((s-E.S[k])/(E.S[k+1]-E.S[k]||1),0,1);return[lerp(E.P[k][0],E.P[k+1][0],t),lerp(E.P[k][1],E.P[k+1][1],t)]};
const pertoTraco=(E,x,z)=>{let b=[1e9,0];for(let i=0;i<E.P.length-1;i++){const[d,t]=segd(x,z,...E.P[i],...E.P[i+1]);if(d<b[0])b=[d,lerp(E.S[i],E.S[i+1],t)]}return b};
function escadao(nome,pts,w,o={}){const E={nome,w,P:pts.map(p=>[wx(p[0]),wz(p[1])]),S:[0],k:ESCAD.length+3,cor:[.60,.555,.48],passo:.174,...o},{P,S}=E;
 for(let i=1;i<P.length;i++)S.push(S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
 const T=E.T=S[S.length-1],N=ceil(T),ds=T/N,am=[],m=E.m||.62,nivel=p=>altB(...p)+(sdf(...p)<2.45?GUIA:.04);
 for(let k=0;k<=N;k++)am.push(altB(...noTraco(E,k*ds)));am[0]=o.y0??nivel(P[0]);am[N]=o.y1??nivel(P[P.length-1]);
 // alturas medidas na foto da rua: o pé sobe logo, sem a rampa que o relevo da rua deixa
 if(E.sub)for(let k=1;k<N;k++){const s=k*ds,i=S.findIndex(v=>v>=s);if(i>=0&&i<=E.sub.length)am[k]=lerp(i>1?am[0]+E.sub[i-2]:am[0],am[0]+E.sub[i-1],(s-S[i-1])/(S[i]-S[i-1]))}
 // sobe sempre, nunca mais íngreme que o limite, e chega certo nas duas pontas
 for(let k=1;k<N;k++)am[k]=clamp(am[k],am[k-1],am[k-1]+m*ds);for(let k=N-1;k>0;k--)am[k]=clamp(am[k],am[k+1]-m*ds,am[k+1]);
 for(let r=0;r<3;r++){const b=am.slice();for(let k=1;k<N;k++)am[k]=(b[k-1]+b[k]*2+b[k+1])/4}
 const Y=s=>{const u=clamp(s/ds,0,N),i=min(N-1,floor(u));return lerp(am[i],am[i+1],u-i)};
 // patamares nos cantos e a cada catorze degraus, mais ou menos
 const pat=E.pat=[];for(let i=0;i<P.length;i++){pat.push({s:S[i],h:i===0||i===P.length-1?(E.ponta??.3):w*.5+.1,c:i});if(i<P.length-1){const c=Y(S[i+1])-Y(S[i]),l=S[i+1]-S[i],n=max(0,min(floor(l/3.6)-1,ceil(c/2.5)-1));for(let k=1;k<=n;k++)pat.push({s:S[i]+l*k/(n+1),h:.5})}}
 for(const p of pat){p.y=Y(p.s);[p.x,p.z]=noTraco(E,p.s)}pat[0].y=am[0];pat[pat.length-1].y=am[N];
 E.L=[];for(let i=0;i<pat.length-1;i++){const a=pat[i],b=pat[i+1],d=hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/d,uz=(b.z-a.z)/d;let ha=a.h,hb=b.h;const c=b.y-a.y,n=max(1,round(c/E.passo));
  // lance muito curto para os degraus: come um pouco dos patamares
  const falta=n*.235-(d-ha-hb);if(falta>0&&c>.4){const q=min(1,falta/(ha+hb));ha*=1-q*.8;hb*=1-q*.8}
  const l=d-ha-hb;a.fim=ha;b.ini=hb;E.L.push({x:a.x+ux*ha,z:a.z+uz*ha,ux,uz,A:atan2(ux,uz),l,n,ya:a.y,yb:b.y,s0:a.s+ha,s1:b.s-hb,k:i})}
 E.y=s=>{for(const f of E.L){if(s<=f.s0)return f.ya;if(s<f.s1)return lerp(f.ya,f.yb,clamp((s-f.s0)/(f.s1-f.s0)+.5/f.n,0,1))}return pat[pat.length-1].y};
 ESCAD.push(E);return E}
/* fecho convexo de poucos pontos */
function fecho(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),f=l=>{const r=[];for(const q of l){while(r.length>1&&cr(r[r.length-2],r[r.length-1],q)<=1e-6)r.pop();r.push(q)}r.pop();return r};return[...f(p),...f(p.reverse())]}
/* contorno do patamar i: pontas dos dois lances e o canto de fora da curva */
function contornoPat(E,i){const p=E.pat[i],a=E.L[i-1],b=E.L[i],h=E.w/2,Q=[],lado=(f,s,k)=>[p.x+f.ux*k-f.uz*s*h,p.z+f.uz*k+f.ux*s*h];for(const s of[-1,1]){if(a)Q.push(lado(a,s,-p.ini));if(b)Q.push(lado(b,s,p.fim));if(a&&!b)Q.push(lado(a,s,E.sobra||.25));if(b&&!a)Q.push(lado(b,s,-(E.sobra0||.35)))}
 if(a&&b){const cz=a.ux*b.uz-a.uz*b.ux;if(abs(cz)>.02)for(const s of[-1,1]){const A=lado(a,s,0),B_=lado(b,s,0),t=((B_[0]-A[0])*b.uz-(B_[1]-A[1])*b.ux)/cz;Q.push([A[0]+a.ux*t,A[1]+a.uz*t])}}
 return fecho(Q)}
/* o terreno acompanha os degraus, para o morro encostar nas bordas */
function assentaMorro(){const W=GX+1,R_=11,B_=ESCAD.reduce((b,E)=>[min(b[0],E.cx[0]),max(b[1],E.cx[1]),min(b[2],E.cx[2]),max(b[3],E.cx[3])],[1e9,-1e9,1e9,-1e9]);for(let j=ceil((B_[2]-R_-Z0)/PASSO);j<=(B_[3]+R_-Z0)/PASSO;j++)for(let i=ceil((B_[0]-R_-X0)/PASSO);i<=(B_[1]+R_-X0)/PASSO;i++){const x=X0+i*PASSO,z=Z0+j*PASSO;let sw=0,sh=0,mw=0;for(const E of ESCAD){if(x<E.cx[0]-R_||x>E.cx[1]+R_||z<E.cx[2]-R_||z>E.cx[3]+R_)continue;const[d,s]=pertoTraco(E,x,z);if(d>R_)continue;const w=1-sst(E.w/2+1.4,R_,d);sw+=w;sh+=w*(E.y(s)-.32);mw=max(mw,w)}
  if(sw<=0)continue;const k=j*W+i,g=sst(2.7,6.5,sdf(x,z));ALTURA[k]=lerp(ALTURA[k],sh/sw,mw*g)}}
let EA,EB,EC,ED;
function pisosEscadao(){
 EA=escadao('Escadão da Tenente Paulo',[[530.5,161.7],[531.4,157.6],[533.2,150.4],[535.6,144.2],[536.1,137.6],[536.3,128.2],[538.4,121.0],[540.9,113.4],[542.2,107.0],[545.6,102.0],[546.6,95.6]],1.7,{la:'A',sub:[2.3,5.7,8.8,11.7]});
 EB=escadao('Escadão da Tenente Paulo',[[557.6,171.0],[558.1,169.2],[560.5,160.2],[561.1,154],[561.5,148.8],[563.5,144.3],[563.7,137.2]],1.5,{la:'B',sub:[.55,5.3,8.5,10.2,11.6],cor:[.55,.51,.43]});
 EC=escadao('Escadão da Pedro Van der Pol',[[461.0,212.4],[460.8,222],[460.7,232],[461.5,239],[462.8,245.4],[463.9,250.6],[465.2,257],[465.7,264],[466.3,270],[467.0,274.4]],1.4,{la:'C',sub:[5,8.4,10.7,12.8,15.1,17.8,21.5],cor:[.63,.58,.50]});
 // beco que liga os dois da Tenente Paulo
 {const a=EB.pat[EB.pat.length-1],b=EA.pat.find(p=>p.c===4),l=[[563.7,137.2],[555,136.6],[546,137.3],[536.1,137.6]];ED=a.y<=b.y?escadao('Beco do Escadão',l,1.35,{la:'D',y0:a.y,y1:b.y,ponta:.75}):escadao('Beco do Escadão',l.reverse(),1.35,{la:'D',y0:b.y,y1:a.y,ponta:.85})}
 for(const E of ESCAD){const X=E.P.map(p=>p[0]),Z=E.P.map(p=>p[1]);E.cx=[min(...X),max(...X),min(...Z),max(...Z)]}
 assentaMorro();for(const[x,y,r]of[[531,162,9],[536,165,6],[557.6,171,8],[461,212,9],[455,211,9],[467,274.4,8]])MEN_EV.push([wx(x),wz(y),r]);
 for(const E of ESCAD){E.pat.forEach((p,i)=>{p.f=contornoPat(E,i);piso(p.f,p.y,{nome:'escadao',E})});for(const f of E.L){const h=E.w/2,q=(v,u)=>[f.x+f.ux*v-f.uz*u,f.z+f.uz*v+f.ux*u];piso([q(-.03,-h),q(-.03,h),q(f.l+.03,h),q(f.l+.03,-h)],(x,z)=>{const v=(x-f.x)*f.ux+(z-f.z)*f.uz;return lerp(f.ya,f.yb,clamp(v/f.l+.5/f.n,0,1))},{nome:'escadao',E})}}}
/* nível da porta de uma casa virada para o escadão */
function nivelPorta(o){const n=max(1,round(o.w/3.1)),u=-o.w/2+(floor(n/2)+.5)*o.w/n,p=loc(o.x,o.z,o.A)(u,0,o.d/2+.2);let b=[1e9,0,null];for(const E of ESCAD){const[d,s]=pertoTraco(E,p[0],p[2]);if(d<b[0])b=[d,s,E]}return b[2]&&b[0]<8?{y:b[2].y(b[1])+.16,E:b[2],d:b[0],s:b[1],u,p}:null}

/* ---------- peças ---------- */
function tubo(G,p,q,r,c){const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],lh=hypot(dx,dz),l=hypot(lh,dy);if(l<.02)return;G.sol.add(PR.cil6,mtx((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,PI/2-atan2(dy,lh),atan2(dx,dz),0,r,l,r),c)}
const VERDES=[[.10,.17,.035],[.15,.21,.05],[.20,.23,.07],[.07,.13,.03]];
/* tufo de mato que nasce no canto do degrau */
function matinho(G,x,y,z,r,k){for(let i=0;i<5;i++){const a=i*1.9+k,t=.25+.45*hsh(i,k),c=VERDES[(i+k)%4];G.sol.add(PR.pir,mtx(x+sin(a)*r*.22,y+r*.42,z+cos(a)*r*.22,t*cos(a),0,-t*sin(a),.055*r+.012,r*(.8+.5*hsh(k,i)),.03*r+.01),c)}}
/* primavera: trepadeira grande caída por cima do muro */
function primavera(G,x,y,z,ax,az,comp,alt_,k){const n=round(comp*20);for(let i=0;i<n;i++){const u=(hsh(i,k)-.5)*comp,v=(hsh(i,k+1)-.5)*1.7,h=alt_*(.12+.80*hsh(i,k+2))*(1-.45*(2*u/comp)**2),f=hsh(i,k+3),c=f<.55?[.66,.05,.13]:f<.80?[.58,.25,.11]:[.74,.10,.28];for(let q=0;q<3;q++){const a=hsh(i*3+q,k+5)*6.28,t=.4+1.2*hsh(i*3+q,k+6),r=.045+.05*hsh(i*3+q,k+4);G.sol.add(PR.pir,mtx(x+ax*u-az*v+cos(a)*.09,y+h+.07*q,z+az*u+ax*v+sin(a)*.09,t*cos(a),a,t*sin(a),r,r*1.1,r*.4),c)}}}
/* poste fino de concreto com luminária, no patamar */
function posteMorro(E,i,s,alto=6.2){const p=E.pat[i],f=E.L[min(i,E.L.length-1)],h=E.w/2+.24,x=p.x+f.uz*s*h,z=p.z-f.ux*s*h,y=p.y;obra(x,z,()=>{const G=ALVO;if(COLIDE)LAMPS.push([x-f.uz*s*.8,y+alto-.28,z+f.ux*s*.8,.7]);G.sol.add(PR.cil6,mtx(x,y+alto/2-.6,z,0,0,0,.085,alto+1.2,.085),[.52,.50,.47]);const X=x-f.uz*s*.8,Z=z+f.ux*s*.8;tubo(G,[x,y+alto-.5,z],[X,y+alto-.2,Z],.03,[.5,.5,.5]);G.sol.add(PR.box,mtx(X,y+alto-.22,Z,0,atan2(f.uz*s,-f.ux*s),0,.18,.09,.42),[.82,.82,.78]);G.sol.add(PR.box,mtx(x,y+alto-1.3,z,0,f.A,0,.26,.34,.2),[.30,.31,.32]);colisor(x,z,0,.12,.12,y-1,y+alto,'poste')});return[x,y+alto-.35,z]}
const fioM=(a,b,queda=.35,e=[0,0,0])=>{let p=a;for(let k=1;k<=5;k++){const t=k/5,q=[lerp(a[0],b[0],t)+e[0]*sin(t*PI),lerp(a[1],b[1],t)-sin(t*PI)*queda,lerp(a[2],b[2],t)+e[2]*sin(t*PI)];FIOS_M.push(...p,...q);p=q}};
/* borda de um lado do escadão: do ponto p ao ponto q, alturas acima do piso ha -> hb */
function bordaM(G,p,q,yp,yq,s,ha,hb,e,cor,pat,suj=.8){const dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz);if(l<.05)return;const nx=-dz/l*s*e,nz=dx/l*s*e,f=1.3,I=[p[0],yp-.3,p[1]],J_=[q[0],yq-.3,q[1]],A=[p[0]+nx,yp-f,p[1]+nz],B_=[q[0]+nx,yq-f,q[1]+nz],up=(v,y)=>[v[0],y,v[2]],E4=(h,y)=>[0,y,l,h+y,pat,0,suj];
 const face=(a,b,ta,tb)=>G.par.quad(a,b,up(b,tb),up(a,ta),UVC(31),cor,cor,.62,1,E4(max(ha,hb)+.3,-.2)),ta=yp+ha,tb=yq+hb;
 if(s<0){face(J_,I,tb,ta);face(A,B_,ta,tb)}else{face(I,J_,ta,tb);face(B_,A,tb,ta)}
 const t=[up(I,ta),up(J_,tb),up(B_,tb),up(A,ta)],ct=cor.map(v=>v*1.04);s<0?G.par.quad(t[0],t[1],t[2],t[3],UVC(31),ct,ct,1,1,[0,2,l,2+e,pat===7?2:pat,0]):G.par.quad(t[1],t[0],t[3],t[2],UVC(31),ct,ct,1,1,[0,2,l,2+e,pat===7?2:pat,0]);
 for(const[a,b,k]of[[I,A,ta],[B_,J_,tb]]){const o=[a,b,up(b,k),up(a,k)];s<0?G.par.quad(o[0],o[1],o[2],o[3],UVC(31),cor,cor,.7,1,[0,0,e,1,pat,0,suj]):G.par.quad(o[1],o[0],o[3],o[2],UVC(31),cor,cor,.7,1,[0,0,e,1,pat,0,suj])}
 if(max(ha,hb)>.32)colisor((p[0]+q[0])/2+nx/2,(p[1]+q[1])/2+nz/2,atan2(dx,dz),e/2+.03,l/2,min(yp,yq)-1,max(yp+ha,yq+hb),'mureta')}
const CIM=[.62,.59,.53],LADO0={h:.15,e:.17,c:CIM,p:2};
/* o que tem em cada lado, por distância desde o pé: [de, até, {h altura no começo, h1 no fim, e espessura, c cor, p material, r corrimão}] */
const LADO_M={
 A:{e:[[0,9,{h:1.5,h1:1.15,e:.16,c:[.92,.90,.85],p:0}],[9,17,{h:.5,e:.16,c:CIM,p:5}],[34,48,{h:.15,r:[.50,.52,.53]}],[56,66,{h:.95,e:.15,c:[1,.95,.88],p:1}]],d:[[2,9,{h:.15}],[17,26,{h:.15,r:[.40,.47,.52]}],[26,32.5,{nada:1}],[42,56,{h:.6,e:.15,c:[1,.95,.88],p:1}]]},
 B:{e:[[0,30,{h:.12,e:.2}],[30,60,{h:.8,e:.15,c:CIM,p:5}]],d:[[0,14,{h:.10,e:.12}],[14,40,{h:.15,r:[.33,.36,.34]}]]},
 C:{d:[[0,6,{h:4.1,h1:3.6,e:.24,c:[.74,.71,.64],p:7}],[6,13,{h:3.6,h1:1.5,e:.22,c:[.76,.72,.65],p:7}],[13,25,{h:.9,e:.16,c:CIM,p:5}],[25,34,{h:.15,r:[.45,.47,.46]}],[60,70,{h:.5,e:.16,c:[.66,.62,.55],p:2}]],e:[[0,9,{h:1.5,h1:1.3,e:.2,c:[.72,.37,.35],p:0,r2:1}],[9,24,{h:.15,r:[.42,.45,.45]}],[40,58,{h:.15,r:[.42,.45,.45]}],[66,76,{h:.7,e:.4,c:[.50,.46,.40],p:16}]]},
 D:{e:[],d:[[0,40,{h:.15}]]}};
const estLado=(E,s,m)=>{for(const[a,b,q]of LADO_M[E.la][s<0?'d':'e']||[])if(m>=a&&m<b)return[a,b,{...LADO0,...q}];return[0,1e4,LADO0]};
/* sobe a escada com o rosto para cima: s=+1 é a mão esquerda, s=-1 a direita */
function lanceM(E,f){const G=ALVO,L=loc(f.x,f.z,f.A),h=E.w/2,n=f.n,r=(f.yb-f.ya)/n,p=f.l/n;
 for(let i=0;i<n;i++){const v0=i*p,v1=(i+1)*p,y=f.ya+(i+1)*r,q=hsh(i+f.k*31,E.k),b=E.cor.map(v=>v*(.84+.30*q)),q2=hsh(i+f.k*17,E.k+9),lim=b.map((v,j)=>v*[.72,.80,.60][j]);
  G.par.quad(L(h,y-r-.03,v0),L(-h,y-r-.03,v0),L(-h,y,v0),L(h,y,v0),UVC(31),b.map(v=>v*.70),b.map(v=>v*.92),.55,1,[i*.7,.1,i*.7+E.w,.1+r,2,0,.5]);
  for(const[a,c,t]of[[-h,-h*.62,q2<.75?lim:b],[-h*.62,h*.62,b],[h*.62,h,q2>.3?lim:b]])G.par.quad(L(a,y,v1),L(c,y,v1),L(c,y,v0-.02),L(a,y,v0-.02),UVC(31),t.map(v=>v*.86),t,.62,1,[a+i,2+v1,c+i,2+v0,2,0]);
  if(q<.30){const s=q2<.5?1:-1,m=L(s*(h-.07),y,v1-.06);matinho(G,m[0],m[1],m[2],.12+.16*q2,i+f.k*7)}}
 for(const s of[1,-1]){const sm=(f.s0+f.s1)/2,[a,b,t]=estLado(E,s,sm),H=u=>t.h1==null?t.h:lerp(t.h,t.h1,clamp((u-a)/(b-a),0,1));if(t.nada)continue;const P=L(s*h,0,0),Q=L(s*h,0,f.l),ha=H(f.s0),hb=H(f.s1);bordaM(G,[P[0],P[2]],[Q[0],Q[2]],f.ya+.05,f.yb+.05,-s,ha,hb,t.e,t.c,t.p);
  const g=s*(h+t.e/2),alturas=t.r?[.52,.92]:t.r2?[.18,.62]:[];if(alturas.length){const c=t.r||[.86,.85,.82],y0=f.ya+(t.r2?ha:.05),y1=f.yb+(t.r2?hb:.05);for(const k of alturas)tubo(G,L(g,y0+k,0),L(g,y1+k,f.l),t.r2?.018:.024,c);const m=max(1,round(f.l/(t.r2?.16:1.5)));for(let i=0;i<=m;i++){const v=f.l*i/m,y=lerp(y0,y1,i/m),q=L(g,y,v);G.sol.add(PR.box,mtx(q[0],y+(t.r2?.36:.46),q[2],0,f.A,0,t.r2?.018:.035,t.r2?.74:.94,t.r2?.018:.035),c)}if(t.r)colisor(...(m=>[m[0],m[2]])(L(g,0,f.l/2)),f.A,.05,f.l/2,min(y0,y1)-.5,max(y0,y1)+.95,'cerca')}}}
function patamarM(E,i){const G=ALVO,p=E.pat[i],c=E.cor,a=E.L[i-1],b=E.L[i],f=b||a;malhaPiso(G,p.f,()=>p.y,.9,(x,z)=>{const k=.82+.34*hsh(round(x*3),round(z*3));return c.map(v=>v*k)},2);
 // borda: segue o contorno, menos onde começam os lances
 const h=E.w/2,porta=(m,g,k)=>{if(!g)return false;const X=p.x+g.ux*k,Z=p.z+g.uz*k;return abs((m[0]-X)*g.ux+(m[1]-Z)*g.uz)<.06&&abs(-(m[0]-X)*g.uz+(m[1]-Z)*g.ux)<h*.7};
 p.f.forEach((P,k)=>{const Q=p.f[(k+1)%p.f.length],m=[(P[0]+Q[0])/2,(P[1]+Q[1])/2];if(porta(m,a,-p.ini)||porta(m,b,p.fim)||!a||!b||p.livre)return;const lat=(m[0]-p.x)*f.uz-(m[1]-p.z)*f.ux,s=lat>0?1:-1,[q0,q1,t]=estLado(E,s,p.s);if(t.nada)return;const H=t.h1==null?t.h:lerp(t.h,t.h1,clamp((p.s-q0)/(q1-q0),0,1)),fr=(Q[0]-P[0])*f.ux+(Q[1]-P[1])*f.uz>0;const[I,J_]=fr?[P,Q]:[Q,P];bordaM(G,I,J_,p.y+.05,p.y+.05,-s,H,H,t.e,t.c,t.p);
  if(t.r){const n=.5/hypot(m[0]-p.x,m[1]-p.z)*t.e,o=v=>[v[0]+(v[0]-p.x)*n*.5,0,v[1]+(v[1]-p.z)*n*.5],A=o(I),B_=o(J_);for(const k of[.52,.92])tubo(G,[A[0],p.y+.05+k,A[2]],[B_[0],p.y+.05+k,B_[2]],.024,t.r)}})}
function longeM(E,f){return G=>{const L=loc(f.x,f.z,f.A),h=E.w/2,c=E.cor.map(v=>v*.86);G.par.br=0;G.par.quad(L(-h,f.yb+.06,f.l+.6),L(h,f.yb+.06,f.l+.6),L(h,f.ya+.06,-.5),L(-h,f.ya+.06,-.5),[0,0,0,0],c,c,1,1,[0,2,E.w,2+f.l,2,0]);for(const s of[1,-1]){const[a,b,t]=estLado(E,s,(f.s0+f.s1)/2),H=u=>t.h1==null?t.h:lerp(t.h,t.h1,clamp((u-a)/(b-a),0,1)),A=L(s*(h+.08),f.ya-.8,-.4),B_=L(s*(h+.08),f.yb-.8,f.l+.4);G.par.quad(A,B_,[B_[0],f.yb+H(f.s1),B_[2]],[A[0],f.ya+H(f.s0),A[2]],[0,0,0,0],t.c,t.c,.8,1,[0,0,f.l,1,t.p===7||t.p===16?2:t.p,0,.6])}}}
/* saquinhos, tambor e caixa de papelão no pé da escada */
function lixoM(x,z,k){obra(x,z,()=>{const G=ALVO,y=alt(x,z),b=(dx,dz,r,c)=>{const X=x+dx,Z=z+dz;G.sol.add(PR.esf,mtx(X,alt(X,Z)+r*.62,Z,0,k,0,r,r*.8,r*.9),c);G.sol.add(PR.pir,mtx(X,alt(X,Z)+r*1.5,Z,0,k,0,r*.22,r*.4,r*.22),c)};b(0,0,.26,[.03,.03,.035]);b(.42,.12,.22,[.62,.63,.66]);b(.12,.40,.20,[.04,.10,.28]);if(k%2){G.sol.add(PR.cil,mtx(x-.55,y+.42,z+.1,0,0,0,.27,.84,.27),[.03,.10,.32]);colisor(x-.55,z+.1,0,.25,.25,y-1,y+.8,'tambor')}G.sol.add(PR.box,mtx(x+.55,y+.2,z-.38,0,k*1.3,0,.5,.4,.36),[.36,.21,.11])})}

/* ---------- acabamento das casas do morro ---------- */
function detalhesMorro(o,G,M){const{L,A,hw,hd,y,yt,HA,andares,cru,r,fund}=M,h=i=>hsh(o.id,80+i),C2=[.52,.50,.46],V=[.16,.07,.035];
 if(cru){// esqueleto de concreto por cima do tijolo
  for(const u of[-1,1])for(const v of[-1,1])caixa(G,L,u*hw-.12+u*.02,u*hw+.12+u*.02,v*hd-.12+v*.02,v*hd+.12+v*.02,max(fund,y-3),yt+.05,231,C2,.8,0,.6);
  for(let k=0;k<=andares;k++){const yy=y+k*HA-(k?0:.02);for(const s of[1,-1]){caixa(G,L,-hw,hw,s*hd-(s<0?.03:0),s*hd+(s>0?.03:0),yy-.14,yy+.10,231,C2,.9,0,.5);caixa(G,L,s*hw-(s<0?.03:0),s*hw+(s>0?.03:0),-hd,hd,yy-.14,yy+.10,231,C2,.9,0,.5)}}
  // pilares do meio nas paredes compridas
  for(const s of[1,-1]){if(hd>3.2)caixa(G,L,s*hw-(s<0?.03:.08),s*hw+(s>0?.03:.08),-.11,.11,y-.2,yt,231,C2,.9,0,.5)}}
 // espera de ferro em cima dos pilares
 if(!M.cobre&&!r.telha&&r.teto!=='B')for(const u of[-1,1])for(const v of[-1,1]){const p=L(u*(hw-.14),0,v*(hd-.14));for(const[a,b]of[[-.06,-.06],[.06,-.06],[.06,.06],[-.06,.06]])G.sol.add(PR.box,mtx(p[0]+a,yt+.55,p[2]+b,.05*sin(a*90),0,.05*cos(b*70),.016,1.15+.3*h(2),.016),V)}
 // caixa d'água azul, antena e canos
 if(!r.telha&&r.teto!=='B'&&h(0)<.8)caixaDagua(G,L,(h(1)-.5)*(hw*2-1.9),yt+(M.cobre?.05:.5),-hd*.5);
 if(h(3)<.55){const s=h(4)<.5?1:-1,p=L(s*hw*.6,yt+(M.cobre?-.9:.6),hd+(M.cobre?.35:-.4));G.sol.add(PR.esf,mtx(p[0],p[1]+.1,p[2],.9,A+.6,0,.36,.05,.36),[.52,.53,.54]);G.sol.add(PR.box,mtx(p[0],p[1]-.1,p[2],0,A,0,.035,.4,.035),[.3,.3,.3])}
 {const s=h(5)<.5?1:-1,c=h(6)<.6?[.80,.80,.77]:[.42,.41,.38];sb(G,L,A,s*(hw+.05),(y+yt)/2,hd*.55,.075,yt-y,.075,c);if(andares>1)sb(G,L,A,(s*-.5)*hw,y+HA*1.35,hd+.05,.05,HA*1.1,.05,c)}
 // varal na janela de cima ou na lateral
 if(andares>1&&h(7)<.6){const s=h(8)<.5?1:-1,yy=y+HA*1.62;for(let i=0;i<4;i++){const c=[[.55,.06,.07],[.10,.16,.38],[.80,.78,.72],[.70,.42,.10],[.12,.30,.20],[.45,.45,.47]][floor(hsh(i,o.id)*6)],q=.42+.35*hsh(i+4,o.id);sb(G,L,A,s*(hw+.32),yy-q/2,-hd*.5+i*.62,.02,q,.46,c)}sb(G,L,A,s*(hw+.32),yy,-hd*.5+.95,.012,.012,2.6,[.75,.75,.75]);for(const v of[-hd*.5-.35,-hd*.5+2.25])sb(G,L,A,s*(hw+.16),yy,v,.34,.03,.03,[.3,.3,.3])}
 // degraus da porta até o escadão
 if(r.X){const q=nivelPorta(o);if(q){const g=max(.35,q.d-q.E.w/2+.25),pe=[-.6,.6].flatMap(u=>[.1,g-.1].map(v=>{const k=L(q.u+u,0,hd+v);return altB(k[0],k[2])}));caixa(G,L,q.u-.62,q.u+.62,hd,hd+g,min(y-1.2,...pe)-.4,y-.03,231,[.50,.48,.44],.8,0,.6);sb(G,L,A,q.u+.92,y+1.35,hd+.05,.36,.42,.1,[.60,.61,.60])}}}
/* contrução parada: paredes de bloco sem telhado */
function escadoes(){
 for(const E of ESCAD){E.pat.forEach((p,i)=>obra(p.x,p.z,()=>patamarM(E,i)));for(const f of E.L){const m=[f.x+f.ux*f.l/2,f.z+f.uz*f.l/2];obra(m[0],m[1],()=>lanceM(E,f));delonge(m[0],m[1],longeM(E,f),1)}}
 // postes finos com a fiação embolada
 for(const[E,l]of[[EA,[[1,-1,6.4],[4,1,6.4],[8,1,6.2],[11,1,6.2],[15,-1,6]]],[EB,[[2,1,6.4],[5,1,6.2],[8,-1,6.2]]],[EC,[[3,1,6.6],[6,1,6.4],[9,1,6.4],[12,1,6.2]]]]){const T=[];for(const[i,s,a]of l)if(E.pat[i])T.push(posteMorro(E,i,s,a));for(let i=1;i<T.length;i++)for(const[k,e]of[[0,.35],[.12,.55],[-.12,.75],[.05,.95]])fioM([T[i-1][0]+k,T[i-1][1]-abs(k)*2,T[i-1][2]],[T[i][0]+k,T[i][1]-abs(k)*2,T[i][2]],e);
  // ligação de cada casa no poste mais perto
  for(const o of CASAS)if(doMorro(o)){let b=[15,null];for(const t of T){const d=hypot(t[0]-o.x,t[2]-o.z);if(d<b[0])b=[d,t]}if(b[1]){const M=medeCasa(o),q=M.L((hsh(o.id,5)<.5?-1:1)*M.hw*.8,M.y+min(M.h,5.4)-.3,M.hd+.06);fioM([b[1][0],b[1][1]-.2,b[1][2]],q,.4);fioM([b[1][0],b[1][1]-.35,b[1][2]],[q[0]+.1,q[1]-.12,q[2]+.1],.6)}}}
 peC();peAB();
 // gente sentada nos degraus
 for(const[E,s,u]of[[EA,6.5,-.35],[EA,30.5,.35],[EA,31.4,-.3],[EB,8.5,.3],[EB,31,-.3],[EC,12,.3],[EC,37.5,-.3],[EC,38.2,.25]]){const f=E.L.find(f=>s>f.s0+.6&&s<f.s1-.3)||E.L.find(f=>f.s1>s);if(!f||f.l<1.2)continue;const v=clamp(s-f.s0,.8,f.l-.3),i=floor(v/f.l*f.n),y=lerp(f.ya,f.yb,(i+1)/f.n);ASSENTOS.push({x:f.x+f.ux*v-f.uz*u,y:y-.40,z:f.z+f.uz*v+f.ux*u,a:f.A+PI})}}
/* pé do escadão da Pedro Van der Pol, na Des. Eurico Cunha: muro rosa com a primavera, arrimo velho de concreto e a casa em cima */
function peC(){
 const na=(x0,x1,n)=>{const l=[];for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);let y=208.2;while(sdf(wx(x),wz(y))<2.42&&y<225)y+=.05;l.push([wx(x),wz(y)])}return l},canto=[wx(460.36),wz(212.45)];
 // arrimo: do pé da escada para oeste, na frente da casa
 {const l=[canto,...na(458.4,446.6,6)],H=3.35,c=[.70,.66,.57];const m=l[3];obra(m[0],m[1],()=>{const G=ALVO;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],ya=altB(...a),yb=altB(...b),d=hypot(b[0]-a[0],b[1]-a[1]),tp=ya+H,tq=yb+H;G.par.quad([a[0],ya-.8,a[1]],[b[0],yb-.8,b[1]],[b[0],tq,b[1]],[a[0],tp,a[1]],UVC(31),c.map(v=>v*.92),[.55,.45,.32],.7,1,[i*2,0,i*2+d,H+.8,2,0,1]);colisor((a[0]+b[0])/2,(a[1]+b[1])/2+.5,atan2(b[0]-a[0],b[1]-a[1]),.45,d/2+.05,ya-2,tp+.2,'muro');
    for(const h of[.9,1.9,2.8])G.par.quad([a[0],ya+h,a[1]-.012],[b[0],yb+h,b[1]-.012],[b[0],yb+h+.035,b[1]-.012],[a[0],ya+h+.035,a[1]-.012],UVC(31),c.map(v=>v*.62),c.map(v=>v*.62),1,1,[0,0,d,.04,2,0,0]);
    for(let k=0;k<4;k++){const t=(k+.5)/4,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t)+.12;matinho(G,x,lerp(tp,tq,t)-.12,z,.4+.5*hsh(i,k),i*4+k);if(hsh(k,i+4)<.4)for(let j=0;j<4;j++)G.sol.add(PR.pir,mtx(x+(hsh(j+k*5,i)-.5)*.7,lerp(tp,tq,t)-.16-.2*hsh(j,k+i),z-.17,PI-.12,0,.35*(hsh(j,i*3+k)-.5),.05,.28+.3*hsh(k,j),.03),VERDES[(j+k)%4])}}
   // laje de terra em cima do arrimo, até a parede da casa
   const B_=l.map(p=>[p[0]-.4,p[1]+5]),P=[...l,...B_.reverse()];malhaPiso(G,P,(x,z)=>altB(clamp(x,l[l.length-1][0],l[0][0]),min(z,l[3][1]))+H-.03,1.4,()=>[.5,.8,0],17)});
  delonge(m[0],m[1],G=>{const a=l[0],b=l[l.length-1],ya=altB(...a),yb=altB(...b);G.par.br=0;G.par.quad([a[0],ya-.8,a[1]],[b[0],yb-.8,b[1]],[b[0],yb+H,b[1]],[a[0],ya+H,a[1]],[0,0,0,0],c,[.55,.45,.32],.8,1,[0,0,15,H,2,0,1])},1)}
 // primavera e portãozinho branco
 {const x=wx(464.2),z=wz(213.4),y=altB(wx(464),wz(211)),dy=(X,Z,h)=>y+h-alt(X,Z);for(const[px,py,h,s]of[[463.1,212.9,1.5,1.35],[464.9,212.6,1.6,1.5],[466.6,212.3,1.4,1.25],[462.8,214.9,1.9,1.4],[462.9,217.2,2.6,1.3],[464.3,214.8,2.0,1.6]])PLANTAS.push([wx(px),wz(py),2,s,0,dy(wx(px),wz(py),h)]);obra(x,z,()=>{const G=ALVO;primavera(G,x,y+1.7,z,.98,.1,5.4,3.0,7);primavera(G,wx(462.9),y+2.2,wz(216.2),.1,.99,4.6,2.6,31)});delonge(x,z,G=>{const y=altB(x,z)+1.6;G.par.br=0;for(const[a,b]of[[2.4,.3],[.3,2]])G.par.quad([x-a,y,z-b],[x+a,y,z+b],[x+a*.8,y+2.2,z+b*.8],[x-a*.8,y+2.2,z-b*.8],[0,0,0,0],[.13,.15,.04],[.24,.13,.07],1,1,[0,0,3,3,0,0,0])},1)}
 {const M=[[473.8,209.5],[471.3,210.2],[468.7,210.8],[466.0,211.4],[463.2,211.9],[462.35,212.05]].map(p=>[wx(p[0]),wz(p[1])]);obra(M[3][0],M[3][1],()=>{const G=ALVO,ch=[.78,.77,.74];for(let i=0;i<M.length-1;i++){const a=M[i],b=M[i+1],ya=alt(...a),yb=alt(...b),d=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/d*.13,-(b[0]-a[0])/d*.13],o=n[1]>0?-1:1,A=[a[0]+n[0]*o,0,a[1]+n[1]*o],B_=[b[0]+n[0]*o,0,b[1]+n[1]*o],q=(p,y)=>[p[0],y,p[2]];
    if(i<4)G.par.quad(q(A,ya-.6),q(B_,yb-.6),q(B_,yb+1.62),q(A,ya+1.62),UVC(31),ch,ch,.75,1,[i*3,0,i*3+d,2.2,7,0,.9]);
    else{const c=[.72,.37,.35],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];for(const s of[1,-1]){const[p,r,yp,yr]=s>0?[A,B_,ya,yb]:[[b[0]-n[0]*o,0,b[1]-n[1]*o],[a[0]-n[0]*o,0,a[1]-n[1]*o],yb,ya];G.par.quad(q(p,yp-.4),q(r,yr-.4),q(r,yr+2.3),q(p,yp+2.3),UVC(14),c,c,1,1,[0,0,d,2.7,0,16,0])}for(const p of[a,b])G.sol.add(PR.box,mtx(p[0],ya+1.25,p[1],0,0,0,.24,2.7,.28),c);colisor(m[0],m[1],atan2(b[0]-a[0],b[1]-a[1]),.12,d/2,ya-1,ya+2.4,'muro')}}
   // caixa de luz ao lado do primeiro degrau
   const p=[wx(462.0),wz(212.35)],y=alt(...p);G.sol.add(PR.box,mtx(p[0],y+.75,p[1],0,0,0,.52,1.7,.24),ch);G.sol.add(PR.box,mtx(p[0],y+1.15,p[1]-.13,0,0,0,.34,.34,.03),[.45,.46,.46]);colisor(p[0],p[1],0,.28,.14,y-1,y+1.6,'muro')})}
 lixoM(wx(456.5),wz(211.4),3);
 // no alto, na Pedro Van der Pol: mureta de pedra tosca, tapume de zinco e bananeiras
 for(const[x,y,e,s]of[[470.5,266.5,4,.9],[473.4,268,4,.75],[469.6,261,2,.9],[472,256.5,4,.8],[457.5,232.5,2,1],[454.5,229.5,2,1.1],[463.9,219,2,.7],[448.5,250.5,4,.7]])PLANTAS.push([wx(x),wz(y),e,s,0]);
 {const l=[[468.4,272.4],[471.5,273.1],[474.6,274.1],[477.5,275.2]].map(p=>[wx(p[0]),wz(p[1])]);obra(l[1][0],l[1][1],()=>{const G=ALVO;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],ya=alt(...a),yb=alt(...b),d=hypot(b[0]-a[0],b[1]-a[1]);for(const s of[1,-1]){const[p,q,yp,yq]=s>0?[a,b,ya,yb]:[b,a,yb,ya];G.met.quad([p[0],yp-.4,p[1]],[q[0],yq-.4,q[1]],[q[0],yq+1.45,q[1]],[p[0],yp+1.45,p[1]],[0,0,d/2.1,.9],[.62,.60,.57])}colisor((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(b[0]-a[0],b[1]-a[1]),.06,d/2,min(ya,yb)-1,max(ya,yb)+1.4,'cerca')}})}}
/* pés dos dois escadões da Tenente Paulo */
function peAB(){lixoM(wx(532.9),wz(163.0),5);lixoM(wx(555.8),wz(171.4),2);
 for(const[x,y,e,s]of[[556.0,166.0,2,.55],[556.8,161.5,2,.6],[557.6,157.2,2,.8],[533.9,155.4,2,.45],[537.8,134.9,2,.5],[552.6,150.4,2,1],[556,152.8,4,.8],[553.6,155,4,.7],[559.5,132,2,1.1],[561.5,129,4,.9],[548.6,98,4,.8],[549.8,95.5,2,1]])PLANTAS.push([wx(x),wz(y),e,s,0]);
 // barranco de capim entre o escadão e a casa dos balaústres
 {const l=[[555.4,170.6],[556.9,170.9],[559.5,160.6],[557.3,158.8]].map(p=>[wx(p[0]),wz(p[1])]);const c=[(l[0][0]+l[2][0])/2,(l[0][1]+l[2][1])/2];obra(c[0],c[1],()=>{const G=ALVO;for(let k=0;k<34;k++){const u=hsh(k,3),v=hsh(k,8),a=[lerp(l[0][0],l[3][0],v),lerp(l[0][1],l[3][1],v)],b=[lerp(l[1][0],l[2][0],v),lerp(l[1][1],l[2][1],v)],x=lerp(a[0],b[0],u),z=lerp(a[1],b[1],u);if(!noPiso(x,z))matinho(G,x,alt(x,z)-.05,z,.35+.5*hsh(k,5),k)}})}}
