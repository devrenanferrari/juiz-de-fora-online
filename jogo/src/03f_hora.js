/* ================= RELÓGIO, SOL, LUA E CÉU =================
   O tempo passa sozinho: de dia uma hora dura dois minutos, de noite um. O sol nasce atrás da Humberto Menini e se põe para o lado
   da Tenente, pelo caminho que ele faz de verdade em Juiz de Fora no fim do outono. Tudo que é luz sai daqui: sombra, cor do céu, neblina, postes e janelas.
   Nada disso depende de onde o jogador está: a sombra só muda quando o relógio anda. */
const SOLV=new THREE.Vector3(0,1,0),LUA=new THREE.Vector3(0,1,0),RELO={h:14.2,el:50,mx:0,cor:0,f:-1};
/* cada linha é um ponto do dia, pela altura do sol em graus; entre uma e outra tudo passa aos poucos */
const CHAVES=[
 {e:34,mx:0,sol:0xffe9cc,si:8.2,hc:0xcfe0f5,hg:0x6a604c,hi:.16,fog:0xb3c0ce,neb:.0009,ex:1.34,ck:1.04,am:.60,de:.5,no:0,cor:0},
 {e:14,mx:1,sol:0xffb06a,si:8.6,hc:0xc4c8e0,hg:0x6b5442,hi:.12,fog:0xcfae95,neb:.0011,ex:1.33,ck:1.10,am:.62,de:.32,no:0,cor:1},
 {e:4.5,mx:1,sol:0xff8240,si:6.2,hc:0xb9b4d6,hg:0x5c473c,hi:.13,fog:0xcf9a7c,neb:.0012,ex:1.36,ck:.98,am:.70,de:.3,no:0,cor:1},
 {e:-1,mx:1,sol:0xff6a35,si:0,hc:0x8a88b4,hg:0x453a38,hi:.15,fog:0x9a7f88,neb:.0011,ex:1.52,ck:.56,am:.96,de:.3,no:.10,cor:1.2},
 {e:-6.5,mx:1,sol:0xff6a35,si:0,hc:0x66709c,hg:0x322d2c,hi:.15,fog:0x343c56,neb:.0011,ex:1.70,ck:.17,am:1,de:.2,no:.55,cor:1.7},
 {e:-12.5,mx:1,sol:0x8fa8d8,si:0,hc:0x5a6c96,hg:0x2a2622,hi:.16,fog:0x0d1320,neb:.0011,ex:1.75,ck:.030,am:1,de:0,no:1,cor:2}].map(k=>({...k,sol:new THREE.Color(k.sol),hc:new THREE.Color(k.hc),hg:new THREE.Color(k.hg),fog:new THREE.Color(k.fog)}));
const HOJE={sol:new THREE.Color(),hc:new THREE.Color(),hg:new THREE.Color(),fog:new THREE.Color()};
/* direção do sol numa hora do dia (norte é -z, leste é +x) */
const LATI=-21.77*PI/180,DECL=17*PI/180;function solEm(h,o){const H=(h-12)*PI/12,sl=sin(LATI),cl=cos(LATI),sd=sin(DECL),cd=cos(DECL);return o.set(-cd*sin(H),sl*sd+cl*cd*cos(H),-(cl*sd-sl*cd*cos(H))).normalize()}
/* luz que vale agora: contas leves, todo quadro */
function luzDe(h){solEm(h,SOLV);solEm(h+12,LUA);const el=RELO.el=Math.asin(SOLV.y)*180/PI;let i=0;while(i<CHAVES.length-2&&el<CHAVES[i+1].e)i++;const a=CHAVES[i],b=CHAVES[i+1],t=clamp((a.e-el)/(a.e-b.e),0,1),H=HOJE;for(const k of['mx','si','hi','neb','ex','ck','am','de','no','cor'])H[k]=lerp(a[k],b[k],t);for(const k of['sol','hc','hg','fog'])H[k].copy(a[k]).lerp(b[k],t);
 const le=Math.asin(LUA.y)*180/PI,lu=.62*sst(3,13,le)*sst(-5,-12,el);if(H.si>.0005)SOLD.copy(SOLV);else{SOLD.copy(LUA);H.sol.copy(CHAVES[5].sol)}const f=H.si>.0005?H.si:lu,q=f/PI;
 ILU.sol[0]=H.sol.r*q;ILU.sol[1]=H.sol.g*q;ILU.sol[2]=H.sol.b*q;ILU.ex=H.ex*1.12;ILU.nev[0]=H.fog.r;ILU.nev[1]=H.fog.g;ILU.nev[2]=H.fog.b;ILU.neb=H.neb;CLIMA.noite=H.no;CLIMA.luz=sst(2.5,-1.5,el);{const t=(h+6)%24;/* 0 = seis da tarde: as casas acendem aos poucos e vão apagando até de madrugada */CLIMA.jan=t<3?lerp(.45,.68,t/3):t<8?lerp(.68,.10,(t-3)/5):t<11?.10:lerp(.10,.42,min(1,(t-11)/1.2))}RELO.mx=H.mx;RELO.cor=H.cor}
/* as duas fotos do céu giram junto com o sol, e esticam para o sol da foto cair na altura certa */
const CEUF=[{n:'ceu_dia',u:.5952,e:.5176},{n:'ceu_tarde',u:.6345,e:.085}];
function giraCeu(){const u=atan2(SOLV.x,SOLV.z)/(2*PI),e=clamp(RELO.el/90,.035,.8);for(const f of CEUF){f.du=((u-f.u)%1+1)%1;f.g=clamp(Math.log(f.e)/Math.log(e),.35,2.4)}}
let ceuB,ceuM;function montaCeu(){ceuB=B.MeshBuilder.CreateSphere('ceu',{diameter:2,segments:20},S);ceuM=new B.ShaderMaterial('ceu',S,'ceu',{attributes:['position'],uniforms:['viewProjection','olho','sd','lu','sc','hz','k','g'],uniformBuffers:['Quadro'],samplers:['t','t2']});ceuM.setUniformBuffer('Quadro',QD);ceuM.onBindObservable.add(()=>cobertura(false));ceuM.backFaceCulling=false;ceuM.disableDepthWrite=true;ceuB.material=ceuM;ceuB.alwaysSelectAsActiveMesh=true;ceuB.isPickable=false;ceuB.applyFog=false;ceuM.depthFunction=B.Constants.LEQUAL;ceuB.renderingGroupId=0;ceuB.alphaIndex=-1}
const cl=h=>{const c=new THREE.Color(h);return new B.Color3(c.r,c.g,c.b)},v3=c=>new B.Vector3(c.r,c.g,c.b);
const CEU_={sd:new B.Vector3(),lu:new B.Vector3(),sc:new B.Vector3(),hz:new B.Vector3(),k:new B.Vector2(),g:new B.Vector4()};
const fotoCeu=async n=>{if(!TX[n]){TX[n]=await carregaTex(n,{rep:false,mip:false,aniso:1});aperta(TX[n],false)}return TX[n]},faltaCeu=()=>CEUF.filter((f,i)=>!TX[f.n]&&(i?RELO.mx>0:RELO.mx<1));
function pintaCeu(){const C=CEU_,H=HOJE,a=TX[CEUF[0].n],b=TX[CEUF[1].n];if(!a&&!b)return;ceuM.setTexture('t',a||b);ceuM.setTexture('t2',b||a);const mx=!a?1:!b?0:H.mx,br=sst(-5,1,RELO.el);C.sd.set(SOLV.x,SOLV.y,SOLV.z);C.lu.set(LUA.x,LUA.y,LUA.z);C.sc.set(H.sol.r*br,H.sol.g*br,H.sol.b*br);if(!br)C.sc.set(0,0,0);C.hz.set(H.fog.r,H.fog.g,H.fog.b);C.k.set(H.ck,mx);C.g.set(CEUF[0].du,CEUF[0].g,CEUF[1].du,CEUF[1].g);
 ceuM.setVector3('sd',C.sd);ceuM.setVector3('lu',C.lu);ceuM.setVector3('sc',C.sc);ceuM.setVector3('hz',C.hz);ceuM.setVector2('k',C.k);ceuM.setVector4('g',C.g)}
/* ---------- luz ambiente e cubo de reflexo: saem de uma cópia pequena das fotos, um pedacinho por quadro ---------- */
const AMB={N:32,i:-1,el:99,az:0,t:0,SH:new Float64Array(27),som:0,H:[],o:[0,0,0],alvo:new Float32Array(36),pronto:0,h:null};
async function miudaCeu(f){if(f.D)return;const w=256,hh=64,[c,g]=cv(w,hh);{const d=g.createLinearGradient(0,0,0,hh);d.addColorStop(0,'#3a6ab0');d.addColorStop(1,'#c4d4e4');g.fillStyle=d;g.fillRect(0,0,w,hh);await new Promise(r=>{const im=new Image();im.onload=()=>{tenta('céu',()=>g.drawImage(im,0,0,w,hh));im.src='';r()};im.onerror=r;setTimeout(r,12000);im.src='g/'+f.n+'_p.jpg'})}const D=g.getImageData(0,0,w,hh).data,L=f.D=new Float32Array(w*hh*3);for(let i=0,k=0;i<D.length;i+=4)for(let q=0;q<3;q++)L[k++]=(D[i+q]/255)**2.2;c.width=c.height=1}
function ambComeca(){const H=HOJE,M=AMB;M.i=0;M.som=0;M.SH.fill(0);M.H=[0,1,2,3,4,5].map(()=>new Uint16Array(M.N*M.N*4));M.el=RELO.el;M.az=atan2(SOLV.x,SOLV.z);const br=sst(-5,1,RELO.el),dia=H.si>.0005;M.h={fg:[H.fog.r,H.fog.g,H.fog.b],gr:[H.hg.r,H.hg.g,H.hg.b],hc:[H.hc.r,H.hc.g,H.hc.b],s:[H.sol.r*br,H.sol.g*br,H.sol.b*br],hi:H.hi,ck:H.ck,am:H.am,de:H.de,mx:!CEUF[0].D?1:!CEUF[1].D?0:H.mx,d:[SOLV.x,SOLV.y,SOLV.z],g:CEUF.map(f=>[f.du,f.g]),lu:dia?0:1}}
function ambCor(x,y,z,o){const h=AMB.h,el=Math.asin(y)/(PI/2);if(el>0){let r0=0,r1=0,r2=0;const u=atan2(x,z)/(2*PI)+2;for(let k=0;k<2;k++){const p=k?h.mx:1-h.mx,D=CEUF[k].D;if(p<.01||!D)continue;const[du,g]=h.g[k],q=(min(63,floor((1-el**g)*64))*256+floor((u-du)%1*256))*3;r0+=D[q]*p;r1+=D[q+1]*p;r2+=D[q+2]*p}const b=h.ck*(1+1.4*sst(.72,1,(r0+r1+r2)/3)),q=sst(-.005,.09,el),d=max(0,x*h.d[0]+y*h.d[1]+z*h.d[2]),d2=d*d,d8=d2*d2*d2*d2,gl=d8**7.5*.35+d8*.12;o[0]=lerp(h.fg[0],r0*b,q)+h.s[0]*gl;o[1]=lerp(h.fg[1],r1*b,q)+h.s[1]*gl;o[2]=lerp(h.fg[2],r2*b,q)+h.s[2]*gl}else{const q=sst(0,-.12,el);for(let i=0;i<3;i++)o[i]=lerp(h.fg[i],h.gr[i],q)}}
const YY_=new Float64Array(9);
function ambPasso(n){const M=AMB,N=M.N,o=M.o,mf=THREE.DataUtils.toHalfFloat,SH=M.SH,T=6*N*N;for(;n>0&&M.i<T;n--,M.i++){const f=floor(M.i/(N*N)),r=M.i-f*N*N,j=floor(r/N),i=r-j*N,s=(i+.5)/N*2-1,t=(j+.5)/N*2-1;let x,y,z;if(f===0){x=1;y=-t;z=-s}else if(f===1){x=-1;y=-t;z=s}else if(f===2){x=s;y=1;z=t}else if(f===3){x=s;y=-1;z=-t}else if(f===4){x=s;y=-t;z=1}else{x=-s;y=-t;z=-1}const l=hypot(x,y,z);x/=l;y/=l;z/=l;ambCor(x,y,z,o);const da=4/(N*N)/(l*l*l),Y=YY_;Y[0]=.282095;Y[1]=.488603*y;Y[2]=.488603*z;Y[3]=.488603*x;Y[4]=1.092548*x*y;Y[5]=1.092548*y*z;Y[6]=.315392*(3*z*z-1);Y[7]=1.092548*x*z;Y[8]=.546274*(x*x-y*y);M.som+=da;for(let k=0;k<9;k++)for(let q=0;q<3;q++)SH[k*3+q]+=min(o[q],6)*Y[k]*da;const q2=M.H[f],k=r*4;for(let q=0;q<3;q++)q2[k+q]=mf(min(o[q],60));q2[k+3]=mf(1)}return M.i>=T}
function ambFim(ja){const M=AMB,SH=M.SH,h=M.h,A=[1,2/3,2/3,2/3,.25,.25,.25,.25,.25],P=new Float64Array(27),po=(i,n,k)=>{for(let q=0;q<3;q++)P[i*3+q]+=SH[n*3+q]*A[n]*k};
 // de harmônicas para uma conta com x, y, z e os produtos deles; já dividido por pi, e com a parcela da luz difusa do alto
 po(1,1,.488603);po(2,2,.488603);po(0,3,.488603);for(const i of[3,4,5])po(i,0,.282095);po(6,4,1.092548);po(7,5,1.092548);po(5,6,.315392*2);po(3,6,-.315392);po(4,6,-.315392);po(8,7,1.092548);po(3,8,.546274);po(4,8,-.546274);
 for(let q=0;q<3;q++){const me=(h.hc[q]+h.gr[q])*.5*h.hi+.02,df=(h.hc[q]-h.gr[q])*.5*h.hi;for(const i of[3,4,5])P[i*3+q]+=me;P[1*3+q]+=df}
 for(let i=0;i<9;i++){const m=(P[i*3]+P[i*3+1]+P[i*3+2])/3;for(let q=0;q<3;q++)M.alvo[i*4+q]=lerp(P[i*3+q],m,h.de)*h.am}if(ja)ILU.sh.set(M.alvo);M.pronto=1;
 if(!ILU.cubo){const ct=ILU.cubo=new B.RawCubeTexture(S,M.H,M.N,5,B.Constants.TEXTURETYPE_HALF_FLOAT,true,false,3);ct.gammaSpace=false;for(const b of CUBOS)b.setTexture('uE',ct)}else ILU.cubo.update(M.H,5,B.Constants.TEXTURETYPE_HALF_FLOAT,false);M.i=-1;M.t=0}
/* troca de hora na hora: abertura do jogo e botão do menu */
async function aplicaHora(){if(!ceuM)montaCeu();luzDe(RELO.h);giraCeu();const p=faltaCeu().map(f=>fotoCeu(f.n));for(let i=0;i<2;i++)if(i?RELO.mx>0:RELO.mx<1)p.push(miudaCeu(CEUF[i]));await Promise.all(p);AMB.i=-1;ambComeca();ambPasso(1e9);ambFim(1);pintaCeu();if(!SB.rua)montaSombra();else{SB.bairro.suja=sujaRua=1;sbN=0}}
/* o relógio anda, e a luz vai atrás */
function horaTick(dt){const R=RELO;if((CFG.tempo!==0||REDE.on)&&EST==='jogo'&&!RELO.para){const noite=R.h<5.5||R.h>18.5;R.h=(R.h+dt/(noite?60:120))%24;if((R.sv=(R.sv||0)+dt)>20){R.sv=0;CFG.rel=+R.h.toFixed(3);salvaCfg()}}
 if(SALA.on||R.h===R.f&&AMB.i<0&&!AMB.pronto)return;R.f=R.h;luzDe(R.h);giraCeu();
 for(const f of faltaCeu())if(!f.vem){f.vem=1;fotoCeu(f.n)}for(let i=0;i<2;i++)if((i?R.mx>0:R.mx<1)&&!CEUF[i].D&&!CEUF[i].vd){CEUF[i].vd=1;miudaCeu(CEUF[i])}
 const M=AMB;M.t+=dt;if(M.i<0&&(abs(M.el-R.el)>.8||abs(angd(M.az,atan2(SOLV.x,SOLV.z)))>.09))ambComeca();if(M.i>=0&&ambPasso(LEVE?400:1500))ambFim(!dt);if(M.pronto){const k=dt?1-exp(-dt/1.1):1;let r=0;for(let i=0;i<36;i++){const d=M.alvo[i]-ILU.sh[i];ILU.sh[i]+=d*k;r=max(r,abs(d))}if(r<.0008)M.pronto=0}pintaCeu()}
/* pula para uma hora: menu, dormir na cama */
async function vaiPara(h){RELO.h=(h+24)%24;CFG.rel=RELO.h;await aplicaHora();salvaCfg()}
const relogio=()=>{const m=floor(RELO.h*60/5)*5;return String(floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const HORAS_M=[[6.6,'amanhecendo'],[9,'manhã'],[12,'meio-dia'],[14.2,'tarde'],[16.6,'fim de tarde'],[17.55,'pôr do sol'],[20,'noite'],[0,'madrugada']],nomeHora=h=>h<5.7||h>=23.5?'madrugada':h<7.4?'amanhecendo':h<11?'manhã':h<13?'meio-dia':h<16?'tarde':h<17.2?'fim de tarde':h<18.4?'pôr do sol':'noite';
/* correção de cor misturada entre dia, tarde e noite */
const CQ={rc:[0,0,0],bal:[0,0,0],so:[0,0,0],al:[0,0,0],c:-1};const CORQ=()=>{const c=RELO.cor;if(c===CQ.c)return CQ;CQ.c=c;const i=min(1,floor(c)),a=CORES_Q[i],b=CORES_Q[i+1],t=c-i;for(const k in a)if(Array.isArray(a[k]))for(let q=0;q<3;q++)CQ[k][q]=lerp(a[k][q],b[k][q],t);else CQ[k]=lerp(a[k],b[k],t);return CQ};
