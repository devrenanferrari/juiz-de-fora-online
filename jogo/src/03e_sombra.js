/* ================= SOMBRA FIXA NO MUNDO =================
   Três mapas de sombra, em vez de um que andava junto com o jogador:
   bairro - 760 m para cada lado, refeito quando o sol anda ou quando você se afasta bastante
   rua    - a redondeza com detalhe, refeita quando você anda alguns metros
   gente  - quem se mexe (carro andando, pessoa), todo quadro
   Toda casa tem sombra, perto ou longe, e ela só muda com a hora do dia. Também custa bem menos que antes. */
const SB={},SOMARV=[],FILA_S=[];let sujaRua=1;
/* só a profundidade: sem a imagem de cor que o motor criava junto e ninguém usava */
B.ShadowGenerator.prototype._createTargetRenderTexture=function(){this._shadowMap?.dispose();const t=this._shadowMap=new B.RenderTargetTexture(this._light.name+'_m',this._mapSize,S,false,true,0,false,undefined,false,false,undefined,5,false,undefined,undefined,true);t.createDepthStencilTexture(B.Constants.LESS,true,false,1,B.Constants.TEXTUREFORMAT_DEPTH16);t.noPrePassRenderer=true};
const TAMS=()=>(LEVE?[[2048,1024,768],[2560,1536,1024],[3072,2048,1024]]:[[2048,1024,1024],[4096,2048,1024],[4096,2048,2048]])[CFG.qual],RAIOS=()=>[[0,32,20],[0,40,23],[0,46,26]][CFG.qual];
function novaSomb(nome,tam,vies){const l=new B.DirectionalLight(nome,new B.Vector3(0,-1,0),S),G=new B.ShadowGenerator(tam,l);G.filter=B.ShadowGenerator.FILTER_PCF;G.bias=vies;G.normalBias=0;G.transparencyShadow=false;G.enableSoftTransparentShadow=false;G.forceBackFacesOnly=false;G._cachedDirection=new B.Vector3(0,-1,0);G._cachedPosition=new B.Vector3();G.getTransformMatrix=()=>G._transformMatrix;
 const t=G.getShadowMap(),o=[];t.refreshRate=0;/* o motor revisava todas as malhas da cidade cada vez que esta lista mudava */if(t._objectRenderer)t._objectRenderer._renderListHasChanged=()=>{};t.renderList=[];
 /* só pinta o que cabe no mapa */
 t.getCustomRenderList=(k,l,n)=>{if(nome==='bairro')return l;const m=G._transformMatrix.m;o.length=0;const ex=hypot(m[0],m[4],m[8]),ey=hypot(m[1],m[5],m[9]);for(let i=0;i<n;i++){const q=l[i];if(!q.hasThinInstances&&nome!=='bairro'){const b=q.getBoundingInfo().boundingSphere,c=b.centerWorld,r=b.radiusWorld;if(abs(c.x*m[0]+c.y*m[4]+c.z*m[8]+m[12])>1.02+r*ex||abs(c.x*m[1]+c.y*m[5]+c.z*m[9]+m[13])>1.02+r*ey)continue}o.push(q)}return o};
 /* a sombra usa a versão simples da malha */
 G.onBeforeShadowMapRenderMeshObservable.add(m=>{if(m._lod&&m._ks>m._k){m._kv=m._k;faixaLod(m,m._ks)}else m._kv=-1});G.onAfterShadowMapRenderMeshObservable.add(m=>{if(m._lod&&m._kv>=0)faixaLod(m,m._kv)});
 G.tam=tam;return G}
function montaSombra(){for(const k in SB){const l=SB[k].getLight();SB[k].dispose();l.dispose()}const t=TAMS();SB.bairro=novaSomb('bairro',t[0],.0016);SB.rua=novaSomb('rua',t[1],.00075);SB.gente=novaSomb('gente',t[2],.0011);sbD=[0,0,0];sujaRua=1;SB.bairro.suja=1}
/* olho do sol: a mesma vista para os três, presa ao mundo, para a borda da sombra não tremer quando a janela anda */
const SV_=new B.Matrix();let sbD=[0,0,0],sbN=0,sbA=0;
const noSol=(x,y,z)=>{const m=SV_.m;return[x*m[0]+y*m[4]+z*m[8]+m[12],x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14]]};
function miraSomb(G,l,r,b,t,zn,zf){G._viewMatrix.copyFrom(SV_);B.Matrix.OrthoOffCenterLHToRef(l,r,b,t,zn,zf,G._projectionMatrix,eng.isNDCHalfZRange);G._viewMatrix.multiplyToRef(G._projectionMatrix,G._transformMatrix);G._cachedDirection.set(-sbD[0],-sbD[1],-sbD[2]);G.dz=1/(zf-zn)}
function janelaSomb(G,x,y,z,h,atras,frente){const p=noSol(x,y,z),q=2*h/G.tam,a=round(p[0]/q)*q,b=round(p[1]/q)*q;miraSomb(G,a-h,a+h,b-h,b+h,p[2]-atras,p[2]+frente)}
/* distância de um ponto até o bairro */
const loteA=(L,x,z)=>{const b=L.bb;return hypot(max(b[0]-x,0,x-b[2]),max(b[1]-z,0,z-b[3]))};
function sombraTick(){if(SALA.on){sombraSala();return}if(!SB.rua)return;const me=me_(),d=SOLD,an=1-(d.x*sbD[0]+d.y*sbD[1]+d.z*sbD[2]);
 /* o sol andou um tantinho: refaz a vista e o mapa da rua. O do bairro, que é mais grosso, vai a cada grau e meio: as árvores se viram um pouco por quadro e só no fim ele é pintado */
 if(an>3e-5&&QUADRO>sbN){sbN=QUADRO+8;sbD=[d.x,d.y,d.z];const e=new B.Vector3(d.x*700,d.y*700,d.z*700),up=abs(d.y)>.985?new B.Vector3(0,0,1):new B.Vector3(0,1,0);B.Matrix.LookAtLHToRef(e,B.Vector3.Zero(),up,SV_);sujaRua=1;const u=SB.bairro.sol,pr=u?1-(d.x*u[0]+d.y*u[1]+d.z*u[2]):1;if(pr>2.6e-3||!u){SB.bairro.suja=1;SB.bairro.sol=sbD;sombrasArvSol()}else if(pr>3.2e-4&&!FILA_S.length){SB.bairro.sol=sbD;FILA_S.push(...SOMARV.filter(m=>loteA(m._L,SB.bairro.cx??0,SB.bairro.cz??0)<=820),0)}}
 if(FILA_S.length){const m=FILA_S.shift();if(m)solArv(m);else SB.bairro.suja=1}
 const R=RAIOS();let pintou=0;
 {const G=SB.bairro,h=760;if(LG.length&&(G.suja||hypot(me.x-(G.cx??1e9),me.z-(G.cz??1e9))>190)){if(G.cx==null||hypot(me.x-G.cx,me.z-G.cz)>190){G.cx=me.x;G.cz=me.z;if(SOMARV.some(m=>m._velho&&loteA(m._L,G.cx,G.cz)<h))sombrasArvSol(1)}G.suja=0;pintou=1;janelaSomb(G,G.cx,alt(G.cx,G.cz),G.cz,h,900,900);const t=G.getShadowMap(),l=[];for(const m of LG){const c=m._cx;if(hypot(max(c[0]-G.cx,0,G.cx-c[2]),max(c[1]-G.cz,0,G.cz-c[3]))<h*1.35)l.push(m)}for(const m of SOMARV)if(!m._velho&&m.thinInstanceCount)l.push(m);t.renderList=l;t.resetRefreshCounter()}}
 const fr=fwd(camY),h=R[1],cx=me.x-fr[0]*0+(EST==='menu'?0:-fr[0]*6),cz=me.z+(EST==='menu'?0:-fr[1]*6),G=SB.rua;
 /* mudou alguma quadra montada por perto? */
 if(QUADRO%12===0){let s=0;for(const q of QUADRAS.values())if(q.m&&!q.m.vazia&&distQ(q,G.cx??cx,G.cz??cz)<h+6)s=(s*31+q.i*97+q.j*7+3)%1000003;if(s!==sbA){sbA=s;sujaRua=1}}
 if(!pintou&&(sujaRua||hypot(cx-G.cx,cz-G.cz)>h*.24)){sujaRua=0;G.cx=cx;G.cz=cz;janelaSomb(G,cx,alt(cx,cz)+1,cz,h,170,60);const l=[];for(const[o,p]of PARES){if(!o.castShadow||!p.m||p.sprite||!(o.userData.parado||o.userData.somFixa))continue;if(p.inst){if(o.count)l.push(p.m);continue}const e=o.matrixWorld.elements;if(hypot(e[12]-cx,e[14]-cz)<h+14)l.push(p.m)}for(const q of QUADRAS.values())if(q.m&&!q.m.vazia&&distQ(q,cx,cz)<h+16)l.push(q.m);for(const m of SOMARV)l.push(m);const t=G.getShadowMap();t.renderList=l;t.resetRefreshCounter()}
 /* quem se mexe */
 if(!SB.gente.para){const h2=R[2],G2=SB.gente;G2.getShadowMap().resetRefreshCounter();const l=G2.getShadowMap().renderList;l.length=0;janelaSomb(G2,me.x-fr[0]*0+(EST==='menu'?0:-fr[0]*5),(me.y??alt(me.x,me.z))+1,me.z+(EST==='menu'?0:-fr[1]*5),h2,60,40);PARES.forEach((p,o)=>{if(!o.castShadow||!p.m||p.sprite||o.userData.parado||o.userData.somFixa)return;if(p.inst){if(o.count)l.push(p.m);return}const e=o.matrixWorld.elements;if(hypot(e[12]-me.x,e[14]-me.z)<h2)l.push(p.m)})}}
/* todas as árvores, viradas para o sol, de uma vez */
const solArv=m=>{const l=hypot(SOLD.x,SOLD.z)||1,fx=SOLD.x/l,fz=SOLD.z/l,M=m._M;let n=0;m._velho=0;for(const p of m._a){const o=n++*16,g=(BARV[ESPS[p[2]]].r||3)*p[3];M[o]=fz*g;M[o+1]=0;M[o+2]=-fx*g;M[o+3]=0;M[o+4]=0;M[o+5]=g;M[o+6]=0;M[o+7]=0;M[o+8]=fx;M[o+9]=0;M[o+10]=fz;M[o+11]=0;M[o+12]=p[0];M[o+13]=p.y;M[o+14]=p[1];M[o+15]=1}m.thinInstanceCount=n;m.thinInstanceBufferUpdated('matrix')};
/* só as árvores dos bairros que cabem no mapa de sombra; as outras se viram quando você chegar perto */
function sombrasArvSol(){const G=SB.bairro,cx=G?.cx??cam.position.x,cz=G?.cz??cam.position.z;for(const m of SOMARV)if(loteA(m._L,cx,cz)>820)m._velho=1;else solArv(m)}
