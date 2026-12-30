/* ================= PASSEIO: escola, campo e trilha ================= */
const PASSEIO={n:'A bola da escola',d:'Busque a bola, leve ao campo e suba a trilha',em:[445,524],premio:400,bico:1,p:()=>{const E=ESCO,L=loc(E.x,E.z,E.a),s=L(-6.1,0,-.2),t=TRP_[TRP_.length-3];return[
 {t:'fala',q:[['Dona Célia','A turma quer jogar bola e a escola está fechada para as férias.'],['Dona Célia','A bola ficou na Sala 3. Pega para mim? O portão está aberto.']]},
 {t:'ir',em:[s[0],s[2]],tx:'Entre na escola e pegue a bola na Sala 3'},{t:'fala',q:[['Dona Célia','Essa mesma! Leva para o pessoal no campo da Menini.']]},
 {t:'ir',em:[wx(400),wz(643)],tx:'Leve a bola ao campo da Humberto Menini'},{t:'fala',q:[['Seu Nilton','Agora dá jogo! Só falta o goleiro, que desceu para o lado errado.'],['Seu Nilton','Vai pela trilha da mata e chama ele lá em cima, na Debussy. Só dá a pé.']]},
 {t:'ir',em:t,tx:'Suba a trilha a pé até a Guilherme Debussy'},{t:'fala',q:[['Goleiro','Já estou descendo. Cortou caminho pela mata, hein?']]}]}};
/* moradores que têm lugar certo */
let FIXOS=null;
function fixosTick(){if(!FIXOS){const E=ESCO,L=loc(E.x,E.z,E.a),c=E.cam.D[2],p=E.port,z=L(17,0,10.2);FIXOS=[{x:c[0]+.9,z:c[1]+.2,yaw:atan2(p[0]-c[0],p[1]-c[1])},{x:z[0],z:z[2],yaw:E.a+PI},{x:wx(387.4),z:wz(646.6),yaw:.9},{x:wx(388.3),z:wz(647.1),yaw:.9+PI},{x:wx(393.6),z:wz(650.6),yaw:PI-.3}]}
 for(const f of FIXOS_B.length?FIXOS.concat(FIXOS_B):FIXOS){if(f.p&&(f.p.livre||f.p.pose==='morto'||!f.p.fixo))f.p=null;if(!f.p&&!jog.morto){const d=hypot(f.x-J.x,f.z-J.z);if(d<66&&(!fixosTick.ini||d>54||oculto(f.x,f.z))){f.p=nasce('civ',f.x,f.z,{fixo:{t:1e9,yaw:f.yaw}});if(f.p){f.p.yaw=f.yaw;break}}}}fixosTick.ini=1}
/* dentro da escola a arma fica guardada e ninguém atira */
function escolaTick(){const na=!jog.carro&&!jog.morto&&noLote(J.x,J.z);if(na!==!!jog.esc){jog.esc=na;if(na){mirando=fogo=false;$('#bMira').classList.remove('on');aviso('Escola','Aqui dentro a arma fica guardada',2.4)}document.body.classList.toggle('semarma',na)}if(na)fogo=mirando=false}
/* bola de futebol do campo */
const BOLA={x:0,y:0,z:0,vx:0,vy:0,vz:0,r:.115,m:null,g:[0,0]};
function bolaZera(){BOLA.x=wx(400);BOLA.z=wz(643);BOLA.y=alt(BOLA.x,BOLA.z)+BOLA.r;BOLA.vx=BOLA.vy=BOLA.vz=0}
function bolaTick(dt){const b=BOLA,d=hypot(b.x-J.x,b.z-J.z);if(!b.m){const g=new THREE.IcosahedronGeometry(b.r,2).toNonIndexed(),p=g.attributes.position,c=new Float32Array(p.count*3),P=new THREE.IcosahedronGeometry(1,0).attributes.position,V=[];for(let i=0;i<P.count;i++){const v=V3(P.getX(i),P.getY(i),P.getZ(i)).normalize();if(!V.some(q=>q.distanceTo(v)<.1))V.push(v)}for(let i=0;i<p.count;i+=3){const v=V3((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3).normalize(),e=V.some(q=>q.dot(v)>.93)?.03:.88;for(let k=0;k<9;k++)c[i*3+k]=e}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();b.m=new THREE.Mesh(g,matVC);b.m.castShadow=true;cena.add(b.m);bolaZera()}
 b.m.visible=d<90;if(d>70)return;
 // chute: encosta para tocar, corre para bater forte
 if(!jog.carro&&!jog.morto&&d<.55&&b.y-J.y<.9&&b.t<=0){const v=max(1.2,abs(J.vv||0)),a=atan2(b.x-J.x,b.z-J.z),q=J.vv>.5?J.va||0:a,h=q+angd(q,a)*.35,f=v>5?13.5:v>2.5?7.5:3.2;b.vx=sin(h)*f;b.vz=cos(h)*f;b.vy=v>5?4.6:v>2.5?1.8:.4;b.t=.28;somEm(sorteia('s',3),b.x,b.z,min(.9,.32+v*.07),{k:.06,r:1.25+random()*.1})}b.t=(b.t||0)-dt;
 const n=ceil(dt/.012);for(let i=0;i<n;i++){const h=dt/n;b.vy-=9.8*h;const ox=b.x,oz=b.z;b.x+=b.vx*h;b.z+=b.vz*h;b.y+=b.vy*h;const o=noSolido(b.x,b.y,b.z);if(o){const c=o.c,s=o.s,X=(ox-o.x)*c-(oz-o.z)*s,Z=(ox-o.x)*s+(oz-o.z)*c,lado=abs(X)-o.hw>abs(Z)-o.hd;let vx=b.vx*c-b.vz*s,vz=b.vx*s+b.vz*c;if(lado)vx*=-.55;else vz*=-.55;b.vx=vx*c+vz*s;b.vz=-vx*s+vz*c;b.x=ox;b.z=oz;if(hypot(vx,vz)>2)somEm('w1',b.x,b.z,.32,{k:.07})}
  const y=alt(b.x,b.z)+b.r;if(b.y<y){if(y-b.y>.5){b.x=ox;b.z=oz;b.vx*=-.4;b.vz*=-.4;b.y=max(b.y,alt(ox,oz)+b.r)}else{b.y=y;if(b.vy<-1.2){b.vy*=-.56}else b.vy=0;const e=.6,sx=(alt(b.x+e,b.z)-alt(b.x-e,b.z))/(2*e),sz=(alt(b.x,b.z+e)-alt(b.x,b.z-e))/(2*e);b.vx-=sx*4.2*h;b.vz-=sz*4.2*h;const k=exp(-h*1.15);b.vx*=k;b.vz*=k}}}
 const v=hypot(b.vx,b.vz);if(v>.05){b.m.rotateOnWorldAxis(V3(b.vz/v,0,-b.vx/v),v*dt/b.r)}else{b.vx=b.vz=0}b.m.position.set(b.x,b.y,b.z);
 // gol
 for(const[i,x,z,A]of[[0,wx(388.6),wz(638.5),1.25],[1,wx(411.6),wz(647.6),1.25+PI]]){const c=cos(A),s=sin(A),X=(b.x-x)*c-(b.z-z)*s,Z=(b.x-x)*s+(b.z-z)*c;if(abs(X)<1.7&&Z<-.12&&Z>-1.4&&b.y-alt(x,z)<2.1&&!b.gol){b.gol=2.2;b.g[i]++;aviso('Gol!',b.g[0]+' a '+b.g[1],2);ui('gol')}}
 if(b.gol){b.gol-=dt;b.vx*=.94;b.vz*=.94;if(b.gol<=0){b.gol=0;bolaZera()}}
 if(!dentro(CMP.p,b.x,b.z)&&hypot(b.x-wx(400),b.z-wz(643))>45&&d>14)bolaZera()}

/* ---------- gente na porta dos comércios de verdade: conversa de dia; de noite, dança nos bares e samba na quadra ---------- */
/* nome, quantos de dia, quantos à noite, música à noite: 1 batidão, 2 samba */
const LUGARES=[['Padaria Pão',2,0],['Karioka',1,2],['Apice',1,2],['Boteco O Canto',2,3,1],['Bar do Botina',2,3,1],['Bar do Caju',1,3,1],['Zaka',2,3,1],['Cozinha da Paty',1,2],['Encanto',1,0],['MOVTEC',1,2],['IRB Fitness',2,2],['LICCA',2,0],['Supermercado',2,1],['Drogaria Borboleta',1,0],['Radici',1,3],['Quadra do GRES',2,4,2],['Bife',1,0],['Casa de Frango',1,0],['Loja 10',2,0],['Brechó',1,0]];
/* quanta gente e quanto carro tem na rua a cada hora: cheio de dia, quase vazio de madrugada */
const MOVI=[[0,.3],[4.5,.2],[6,.5],[7.5,1],[20.5,1],[22.5,.6],[24,.3]],movimento=()=>{const h=RELO.h;let i=0;while(i<MOVI.length-2&&h>MOVI[i+1][0])i++;return lerp(MOVI[i][1],MOVI[i+1][1],clamp((h-MOVI[i][0])/(MOVI[i+1][0]-MOVI[i][0]),0,1))};
let RODINHAS=null;
function montaRodinhas(){RODINHAS=[];for(const[n,a,b_,som=0]of LUGARES){const h=CASAS.find(c=>c.biz&&c.biz.nome&&c.biz.nome.includes(n));if(!h)continue;const q=h.biz.pos,c=cos(h.A),s=sin(h.A);let m=null;
  const rr=max(a,b_)<4?1.35:1.75;for(const o of[2.1,-2.1,3,-3,1.3,-1.3,0,4.2,-4.2,5.6,-5.6]){for(const f of[.35,.8,0,1.3,-.35,-.6]){const x=q[0]+c*o+s*f,z=q[2]-s*o+c*f,e=sdf(x,z);if(e>.62&&e<6&&!noLote(x,z)&&!noSolido(x,alt(x,z)+.9,z)&&!ASSENTOS.some(k=>hypot(k.x-x,k.z-z)<rr)){m=[x,z];break}}if(m)break}
  if(m)RODINHAS.push({n,x:m[0],z:m[1],q:[a,b_],som,p:[],foi:0,s0:random()*6})}}
function rodinhasTick(dt){rodinhasTick.t=(rodinhasTick.t||0)-dt;if(rodinhasTick.t<=0&&!jog.morto){rodinhasTick.t=.45;if(!RODINHAS)montaRodinhas();const hr=RELO.h,no=hr>=18.2||hr<1.5?1:0,vz=hr>=1.5&&hr<7;let at=0,per=null;
  for(const r of RODINHAS){r.d=hypot(r.x-J.x,r.z-J.z);const v=r.p.filter(p=>!p.livre&&p.pose!=='morto'&&p.fixo);if(v.length<r.p.length&&r.d<90)r.foi=tempo+40;r.p=v;if(v.length)at++;if(r.som&&no&&r.d<85&&(!per||r.d<per.d))per=r;
   /* a palavra passa de um para o outro */
   if(v.length>1&&random()<.10){const f=v.find(p=>p.pose==='fala'),o=pick(v,random);if(f&&o.pose==='pe'){f.pose='pe';o.pose='fala'}}}
  festa(per);
  if(!vz&&at<(LEVE?[1,2,2][CFG.qual]:3))for(const r of RODINHAS){const n=r.q[no];if(r.p.length||!n||r.d>80||r.d<9||r.foi>tempo||rodinhasTick.ini&&!(r.d>66||r.d>22&&oculto(r.x,r.z,70)))continue;const R_=n<3?.55:n<4?.85:1.5;
   for(let i=0;i<n;i++){const a=r.s0+i/n*2*PI,x=r.x+sin(a)*R_,z=r.z+cos(a)*R_;if(sdf(x,z)<.25||noSolido(x,alt(x,z)+.9,z))continue;const yw=atan2(r.x-x,r.z-z),p=nasce('civ',x,z,{fixo:{t:1e9,yaw:yw},fem:random()<.68});if(!p)break;p.yaw=yw;const da=no&&r.som&&i%4!==3&&CLIPES.f_dancing_cool;if(da){p.clipe=CLIPES[p.A.fem?(random()<.5?'f_dancing_cool':'f_dancing_neutral'):(random()<.6?'m_dancing_cool':'m_dancing_silly')];p.pose='danca'}else p.pose=i===0?'fala':'pe';r.p.push(p)}
   break}
  rodinhasTick.ini=1}}
/* música de rua: samba ou batidão na porta do bar, mais abafada quanto mais longe */
function festa(r){if(EST==='menu')return;const on=r&&r.p.length>1&&!jog.morto;musica('festa',on?r.som===2?'bat':'pis':null,on?.78/(1+r.d*.09)*sst(85,45,r.d):0,on?lerp(9000,650,sst(6,60,r.d)):600,on?ouve(r.x,r.z,1,0)?.p||0:0)}
