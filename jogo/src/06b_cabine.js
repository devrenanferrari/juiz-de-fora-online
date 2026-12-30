/* ================= CABINE (visão de dentro do carro) =================
   Montada na medida de cada modelo: [base do para-brisa z,y · topo do para-brisa z,y · fim do teto z] */
const PARAB=Object.fromEntries(Object.keys(MEDCAR).filter(k=>MEDCAR[k].par).map(k=>[k,MEDCAR[k].par]));
const ANTIGO=/popular|quadrado|setenta|oitenta|perua|picapinha/;
const medCab=(()=>{const M={};return k=>M[k]||(M[k]=(()=>{const T=TIPOS[k],[zb,yb,zt,yt,zf]=PARAB[k]||PARAB.hatch,w=(T.wb||T.w)-.05,ez=zt-(k==='van'?.40:.42),vz=ez+.45,tv=k==='van'?.72:.46;return{T,zb,yb,zt,yt,zf,w,wt:T.wt||T.w*.75,H:T.h-.045,ex:T.w*.43,ey:yt-.175,ez,vz,vy:clamp(yb-.075,yt-.595,yt-.455),R:ANTIGO.test(k)?.195:.182,tv,zd:vz+.10,velho:ANTIGO.test(k)}})())})();
class Forma{constructor(){this.p=[];this.n=[];this.c=[];this.k=[];this.i=[]}
 v(x,y,z,nx,ny,nz,c,k){this.p.push(x,y,z);this.n.push(nb(nx),nb(ny),nb(nz));this.c.push(c[0],c[1],c[2]);this.k.push(k[0],k[1]);return this.p.length/3-1}
 /* caixa com quinas suaves */
 cx(m,w,h,d,b,c,k){const W=w/2,H=h/2,D=d/2,o=this.p.length/3,P=[W,H,D],q=[],N=NMAT.getNormalMatrix(m),a=V3();b=min(b,W*.98,H*.98,D*.98);
  for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1];for(let e=0;e<3;e++){const p=[0,1,2].map(j=>s[j]*(j===e?P[j]:P[j]-b)),n=[0,0,0];n[e]=s[e];a.set(...p).applyMatrix4(m);const x=a.x,y=a.y,z=a.z;a.set(...n).applyMatrix3(N).normalize();this.v(x,y,z,a.x,a.y,a.z,c,k)}}
  const id=(i,e)=>o+i*3+e,t=(A,B_,C)=>{const p=this.p,X=j=>[p[j*3],p[j*3+1],p[j*3+2]],u=sub(X(B_),X(A)),v=sub(X(C),X(A)),n=cx3(u,v),s=[0,1,2].map(j=>this.n[A*3+j]+this.n[B_*3+j]+this.n[C*3+j]);pd(n,s)>=0?this.i.push(A,B_,C):this.i.push(A,C,B_)},qd=(A,B_,C,D_)=>{t(A,B_,C);t(A,C,D_)};
  for(let e=0;e<3;e++){const u=1<<((e+1)%3),v=1<<((e+2)%3);for(const s of[0,1<<e])qd(id(s,e),id(s|u,e),id(s|u|v,e),id(s|v,e))}
  for(let e=0;e<3;e++){const f=(e+1)%3,g=(e+2)%3,u=1<<f,v=1<<g,w_=1<<e;for(const A of[0,u])for(const C of[0,v]){const i=A|C;qd(id(i,f),id(i|w_,f),id(i|w_,g),id(i,g))}}
  for(let i=0;i<8;i++)t(id(i,0),id(i,1),id(i,2));return this}
 bx(x,y,z,w,h,d,c,k=[0,.8],b=.012,rx=0,ry=0,rz=0){return this.cx(mtx(x,y,z,rx,ry,rz),w,h,d,b,c,k)}
 /* barra de um ponto a outro */
 ba(a,b,l,e,c,k=[0,.8],q=.012){const d=sub(b,a),L=hypot(...d),m=M4(),z=nv(d),x=nv(cx3([0,1,0],z)),y=cx3(z,x);m.set(x[0],y[0],z[0],(a[0]+b[0])/2,x[1],y[1],z[1],(a[1]+b[1])/2,x[2],y[2],z[2],(a[2]+b[2])/2,0,0,0,1);return this.cx(m,l,e,L,q,c,k)}
 /* perfil (z,y) arrastado de um lado ao outro */
 perfil(P,xs,c,k,f=(x,z,y)=>[z,y]){const n=P.length,N=P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(n-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=hypot(dz,dy)||1;return[dy/l,-dz/l]}),o=this.p.length/3;for(const x of xs)for(let i=0;i<n;i++){const[z,y]=f(x,P[i][0],P[i][1],i),q=P[i][2]??1;this.v(x,y,z,0,N[i][1],N[i][0],c.map(v=>v*q),k)}
  const i0=this.i.length;for(let j=0;j<xs.length-1;j++)for(let i=0;i<n-1;i++){const a=o+j*n+i,b=a+1,d=a+n,e=d+1;xs[1]>xs[0]?this.i.push(a,b,e,a,e,d):this.i.push(a,e,b,a,d,e)}
  /* a luz acompanha o lado que aparece */{const X=q=>[this.p[q*3],this.p[q*3+1],this.p[q*3+2]];let t=0;for(let q=i0;q<i0+(n-1)*6;q+=3){const[A,B_,C]=[this.i[q],this.i[q+1],this.i[q+2]],m=cx3(sub(X(B_),X(A)),sub(X(C),X(A)));t+=m[0]*this.n[A*3]+m[1]*this.n[A*3+1]+m[2]*this.n[A*3+2]}if(t<0)for(let q=o*3;q<this.n.length;q++)this.n[q]*=-1}return this}
 geo(g,m,c,k){const A=g.attributes.position,E=g.attributes.normal,N=NMAT.getNormalMatrix(m),a=V3(),o=this.p.length/3;for(let i=0;i<A.count;i++){a.fromBufferAttribute(A,i).applyMatrix4(m);const x=a.x,y=a.y,z=a.z;a.fromBufferAttribute(E,i).applyMatrix3(N).normalize();this.v(x,y,z,a.x,a.y,a.z,c,k)}if(g.index)for(const q of g.index.array)this.i.push(o+q);else for(let q=0;q<A.count;q++)this.i.push(o+q);return this}
 /* quadrilátero sempre virado para o lado pedido (padrão: para o motorista) */
 face(P,cs,k,l=[0,0,-1]){const u=sub(P[1],P[0]),v=sub(P[3],P[0]);let n=nv(cx3(u,v));const f=pd(n,l)<0;if(f)n=n.map(v=>-v);const o=this.p.length/3;P.forEach((p,i)=>this.v(...p,...n,cs[i%cs.length],k));f?this.i.push(o,o+2,o+1,o,o+3,o+2):this.i.push(o,o+1,o+2,o,o+2,o+3);return this}
 fim(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(Int8Array.from(this.n),3,true));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(this.c),3));g.setAttribute('k',new THREE.BufferAttribute(new Float32Array(this.k),2));g.setIndex(new THREE.BufferAttribute(Uint16Array.from(this.i),1));return g}}
function montaCabine(tipo){const m=medCab(tipo),{zb,yb,zt,yt,zf,w,wt,H,ex,ey,ez,vz,vy,zd,velho}=m,F=new Forma,Fp=new Forma,
 PL=velho?[.062,.057,.052]:[.055,.057,.062],P2=velho?[.095,.082,.070]:[.085,.088,.094],TE=velho?[.34,.31,.26]:[.36,.36,.36],BA=velho?[.085,.055,.036]:[.045,.047,.052],FO=[0,.82],AL=[0,.6],PT=[.008,.008,.009],LU=v=>[v,v,v];
 // painel: tampo, borda redonda e face
 const xs=[];for(let i=0;i<=10;i++)xs.push(lerp(w-.03,-w+.03,i/10));
 const curva=(x,z,y,i)=>[z,y-(i>1&&i<4?.012:0)*(x/w)**4];
 F.perfil([[zb+.012,yb+.004],[zb-.10,yb-.004],[zd+.16,yb-.010],[zd+.05,yb-.016],[zd+.012,yb-.032],[zd,yb-.056],[zd+.010,yb-.080,.8],[zd+.035,yb-.094,.5]].reverse(),xs,PL,FO,(x,z,y,i)=>curva(x,z,y,7-i));
 F.perfil([[zd+.035,yb-.094,.45],[zd+.050,yb-.26,.8],[zd+.09,yb-.35,.7],[zd+.20,yb-.45,.3]].reverse(),xs,P2,FO);
 if(!velho)F.bx(-ex*.95,yb-.115,zd+.030,w*.98,.016,.02,[.42,.42,.44],[.8,.35],.006);
 // capô dos relógios
 const cl=.185;for(let j=0,n=9;j<n;j++){const a=PI*j/(n-1),b=PI*(j+1)/(n-1);if(j===n-1)break;const p=(t,z,r)=>[ex+cos(t)*cl*r,yb-.028+sin(t)*.062*r,z],q=[p(a,zd-.035,1),p(b,zd-.035,1),p(b,zd+.17,.86),p(a,zd+.17,.86)];F.face([q[0],q[3],q[2],q[1]],[PL,PL],FO,[cos((a+b)/2),sin((a+b)/2),0]);const r=[p(a,zd-.035,1),p(b,zd-.035,1),p(b,zd-.035,.88),p(a,zd-.035,.88)];F.face(r,[PL.map(v=>v*1.5)],FO);const t=[p(a,zd-.035,.88),p(b,zd-.035,.88),p(b,zd+.06,.80),p(a,zd+.06,.80)];F.face(t,[PL.map(v=>v*.35)],FO,[-cos((a+b)/2),-sin((a+b)/2),0])}
 F.bx(ex,yb-.075,zd+.02,cl*1.86,.11,.05,PT,AL,.01);
 // relógios: velocidade e giro
 const in_=.32,zc=zd-.012,yc=yb-.040,D=(x,y,z=0)=>[ex+x,yc+y*cos(in_)+z*sin(in_),zc+y*sin(in_)-z*cos(in_)];m.rel=[];
 for(const s of[1,-1]){const cx=s*.082,R=.066,o=D(cx,0,.004);F.geo(new THREE.CircleGeometry(R+.006,24),mtx(...o,-in_,PI,0),[.10,.10,.104],[.3,.4]);F.geo(new THREE.CircleGeometry(R,24),mtx(...D(cx,0,.006),-in_,PI,0),PT,AL);
  for(let i=0;i<=12;i++){const a=(-.72+1.44*i/12)*PI+PI/2,g=i%2===0,l=g?.013:.008,q=D(cx+cos(a)*(R-.006-l/2),sin(a)*(R-.006-l/2),.0075),mm=mtx(...q,-in_,PI,PI-a);F.geo(new THREE.PlaneGeometry(l,g?.0032:.002),mm,i<=(s>0?1:2)&&s<0?[.9,.06,.04]:LU(.85),[-1,.6])}
  m.rel.push(D(cx,0,.009))}
 m.inR=in_;
 // saídas de ar, rádio e console
 const saida=(x,y,l,h)=>{F.bx(x,y,zd+.036,l,h,.02,PT,AL,.006);for(let i=0;i<4;i++)F.bx(x,y-h/2+(i+.5)*h/4,zd+.024,l-.02,.006,.02,P2.map(v=>v*1.3),AL,.002,.35)};
 saida(w-.10,yb-.145,.11,.06);saida(-w+.10,yb-.145,.11,.06);saida(.075,yb-.145,.13,.055);saida(-.075,yb-.145,.13,.055);
 if(velho){F.bx(0,yb-.225,zd+.040,.19,.055,.03,PT,[.1,.5],.006);F.face([[.05,yb-.215,zd+.0235],[-.02,yb-.215,zd+.0235],[-.02,yb-.235,zd+.0235],[.05,yb-.235,zd+.0235]],[[1.1,.38,.05]],[-1,.6]);for(const s of[1,-1])F.geo(PR.cil,mtx(s*.078,yb-.225,zd+.018,PI/2,0,0,.011,.02,.011),[.35,.35,.36],[.8,.3]);F.bx(0,yb-.33,zd+.07,.24,.10,.05,P2,FO,.01)}
 else{F.bx(0,yb-.045,zd-.004,.235,.135,.022,PT,[.1,.25],.008);const Y=yb-.045,Z=zd-.0165;F.face([[.108,Y-.056,Z],[-.108,Y-.056,Z],[-.108,Y+.056,Z],[.108,Y+.056,Z]],[[.02,.10,.22],[.02,.10,.22],[.015,.05,.12],[.015,.05,.12]],[-1,.5]);for(let i=0;i<4;i++)F.face([[.095-i*.05,Y-.012,Z-.001],[.062-i*.05,Y-.012,Z-.001],[.062-i*.05,Y+.022,Z-.001],[.095-i*.05,Y+.022,Z-.001]],[[[.75,.25,.08],[.1,.5,.25],[.65,.65,.7],[.12,.35,.8]][i]],[-1,.5]);
  F.bx(0,yb-.255,zd+.045,.25,.10,.04,PT,AL,.01);for(const x of[.075,0,-.075])F.geo(PR.cil,mtx(x,yb-.255,zd+.022,PI/2,0,0,.022,.02,.022),[.16,.16,.17],[.7,.35])}
 F.bx(-ex,yb-.215,zd+.048,.40,.13,.02,P2.map(v=>v*.92),FO,.012);F.bx(-ex,yb-.163,zd+.036,.07,.012,.012,PT,AL,.003);
 F.bx(0,.47,ez+.22,.19,.20,.75,P2,FO,.03);F.ba([0,.56,ez+.30],[.012,.72,ez+.26],.014,.014,[.3,.3,.3],[.8,.3],.004);F.geo(PR.esf,mtx(.012,.735,ez+.257,0,0,0,.026,.032,.026),PT,[0,.4]);F.ba([-.03,.57,ez+.02],[-.03,.63,ez-.13],.03,.03,PT,AL,.01);
 // colunas, moldura do teto e forro
 for(const s of[1,-1]){const a=[s*(w-.015),yb-.03,zb-.115],b=[s*wt,yt+.012,zt-.01];F.ba(a,b,.036,.062,TE.map(v=>v*.62),FO,.014);F.ba(b,[s*wt,H-.055,min(zt-.25,ez+.05)],.06,.05,TE.map(v=>v*.7),FO,.016);F.ba([s*wt,H-.055,min(zt-.25,ez+.05)],[s*(wt-.05),H-.08,zf+.26],.06,.05,TE.map(v=>v*.7),FO,.016);
  F.ba([s*(w-.005),yb-.045,ez-.30],[s*wt,H-.06,ez-.33],.05,.13,TE.map(v=>v*.5),FO,.016);if(zf<-.9)F.ba([s*(w-.10),yb-.045,zf+.10],[s*(wt-.06),H-.07,zf+.26],.06,.16,TE.map(v=>v*.5),FO,.016);
  // porta: peitoril, forro, apoio de braço e maçaneta; a do motorista vai numa peça que gira
  {const po=portaMed(tipo),X=s*(w-.015),pn=(G,z1,z0)=>{const q=[[X,.34,z1],[X,.34,z0],[X,yb-.06,z0],[X,yb-.06,z1]];G.face(q,[P2.map(v=>v*.55),P2.map(v=>v*.55),P2,P2],FO,[-s,0,0]);G.ba([s*(w-.005),yb-.045,z1],[s*(w-.005),yb-.045,z0],.055,.045,PL,FO,.016)},pe=G=>{G.bx(s*(w-.05),yb-.29,ez+.10,.075,.05,.46,PL,FO,.018);G.bx(s*(w-.03),yb-.17,ez+.30,.02,.022,.10,[.5,.5,.52],[.9,.25],.006)};
   if(s>0){pn(F,zb-.05,po.zf);pn(Fp,po.zf,po.zr);pn(F,po.zr,zf-.1);pe(Fp);Fp.bx(X-.005,.40,(po.zf+po.zr)/2-.05,.07,.10,.62,PL,FO,.02)}else{pn(F,zb-.05,zf-.1);pe(F)}}
  // quebra-sol
  F.bx(s*ex,yt+.004,zt-.105,.36,.016,.15,TE,FO,.007,-.16);
}
 const L_=(x,z,y)=>[z,y-.05*(x/wt)**2-.012*(x/wt)**6],tx=[-wt,-wt*.8,-wt*.4,0,wt*.4,wt*.8,wt];F.perfil([[zt+.005,yt+.004],[zt-.06,yt+.045],[(zt+ez)/2-.05,H-.012],[ez-.2,H],[(ez+zf)/2,H],[zf+.05,H-.03]],tx,TE,FO,(x,z,y,i)=>i<2?[z,y-.01*(x/wt)**2]:L_(x,z,y));
 F.bx(0,yt+.004,zt+.0,wt*2-.02,.036,.05,TE.map(v=>v*.8),FO,.014);
 // retrovisor
 F.ba([0,yt+.0,zt+.015],[0,yt-.045,zt+.035],.016,.016,PT,AL,.005);F.bx(0,yt-.062,zt+.028,.235,.062,.024,PT,[0,.4],.012,.12,0,0);{const z=zt+.0135,y=yt-.062;F.face([[.108,y-.024,z+.003],[-.108,y-.024,z+.003],[-.108,y+.024,z-.003],[.108,y+.024,z-.003]],[[.34,.48,.66],[.34,.48,.66],[.17,.17,.16],[.17,.17,.16]],[-1,.3])}
 // limpadores na base do vidro
 F.ba([ex+.18,yb+.004,zb-.005],[-.02,yb+.028,zb-.03],.012,.012,PT,AL,.004);F.ba([-.06,yb+.006,zb-.0],[-w*.72,yb+.024,zb-.07],.012,.012,PT,AL,.004);
 // bancos e assoalho
 const banco=(x,z,l,enc=1)=>{F.bx(x,.50,z+.24,l,.15,.50,BA,[0,.9],.05,-.10);F.bx(x,.83,z-.06,l*.94,.62,.12,BA,[0,.9],.05,-.20);if(enc)F.bx(x,1.23,z-.135,.25,.17,.085,BA.map(v=>v*1.2),[0,.9],.035,-.16)};
 banco(-ex,ez-.10,.47);banco(ex,ez-.10,.47);if(zf<-.9)banco(0,max(zf+.35,ez-.98),w*2-.16,0);
 {const q=[[w,.33,zb],[-w,.33,zb],[-w,.33,zf-.1],[w,.33,zf-.1]];F.face(q,[LU(.012)],FO,[0,1,0])}
 const fz=max(zf-.02,-1.6);if(zf>-.9){const q=[[w,.34,fz],[-w,.34,fz],[-w,yb-.02,fz],[w,yb-.02,fz]];F.face(q,[P2],FO,[0,0,1])}
 m.g=F.fim();m.gp=Fp.fim();
 // volante, separado porque gira
 const V=new Forma,Rv=m.R;V.geo(new THREE.TorusGeometry(Rv,velho?.0115:.0155,8,36),mtx(0,0,0),PL.map(v=>v*1.1),[0,.55]);
 if(velho){V.bx(0,-.012,.012,.13,.075,.028,P2,[0,.6],.02);for(const s of[1,-1]){V.ba([s*.05,-.018,.012],[s*(Rv-.004),-.045,.002],.012,.030,PL,[0,.55],.005)}}
 else{V.bx(0,-.004,.014,.135,.105,.036,PL,[0,.6],.03);for(const s of[1,-1])V.ba([s*.05,.004,.010],[s*(Rv-.006),.012,.002],.014,.036,PL.map(v=>v*1.2),[0,.5],.006);V.ba([0,-.04,.010],[0,-Rv+.006,.002],.036,.014,[.30,.30,.31],[.7,.35],.006)}
 V.bx(0,-.004,-.007,.035,.022,.006,[.5,.5,.52],[.9,.25],.003);m.gv=V.fim();
 const A=new Forma;A.ba([0,-.012,0],[0,.050,0],.0035,.0015,[1.2,.16,.05],[-1,.6],.0005);A.geo(PR.cil,mtx(0,0,.001,PI/2,0,0,.008,.004,.008),PT,AL);m.ga=A.fim();return m}
/* mostra a cabine do carro do jogador e gira volante e ponteiros */
const CAB={g:null,k:''};
function cabineTick(c){if(!c){c=jog.ent&&!jog.ent.c.mm?jog.ent.c:CAB.c&&CAB.c.pa>.02?CAB.c:null}CAB.c=c;const on=c&&!c.mm&&PARAB[c.tipo]&&(jog.carro===c&&jogFP()&&!jog.morto||c.pa>.02);if(!on){if(CAB.g)CAB.g.visible=false;return}
 if(!CAB.g){CAB.g=new THREE.Group;CAB.g.matrixAutoUpdate=false;cena.add(CAB.g)}
 if(CAB.k!==c.tipo){CAB.k=c.tipo;for(const q of[...CAB.g.children])CAB.g.remove(q);const m=montaCabine.f||(montaCabine.f={}),M=m[c.tipo]||(m[c.tipo]=montaCabine(c.tipo)),N=g=>{const o=new THREE.Mesh(g,matVC);o.castShadow=false;o.receiveShadow=false;CAB.g.add(o);return o};CAB.m=M;N(M.g);CAB.d=N(M.gp);{const d=portaMed(c.tipo),g=M.gp;if(!g.userData.ok){g.userData.ok=1;g.translate(-d.x,0,-d.zf)}CAB.d.position.set(d.x,0,d.zf)}CAB.v=N(M.gv);CAB.v.position.set(M.ex,M.vy,M.vz);CAB.p=M.rel.map(q=>{const o=N(M.ga);o.position.set(...q);return o})}
 const M=CAB.m;CAB.g.visible=true;CAB.g.matrix.copy(c.m);CAB.g.matrixWorldNeedsUpdate=true;CAB.d.rotation.y=-(c.pa||0);const gi=clamp((c.st||0)*2.3,-1.15,1.15);CAB.gi=gi;
 QT.setFromEuler(EU.set(M.tv,0,0,'YXZ'));CAB.v.quaternion.copy(QT).multiply(MQ.setFromAxisAngle(T1.set(0,0,1),-gi));
 const v=clamp(hypot(c.vx,c.vz)*3.6/180,0,1),r=clamp(.12+(abs(c.f||0)%11)/13+(c.acel?.18:0),0,1);CAB.p.forEach((o,i)=>{const a=(-.72+1.44*(i?(CAB.r=lerp(CAB.r||0,r,.15)):v))*PI;o.quaternion.setFromEuler(EU.set(-M.inR,PI,0,'YXZ')).multiply(MQ.setFromAxisAngle(T1.set(0,0,1),-a))})}
