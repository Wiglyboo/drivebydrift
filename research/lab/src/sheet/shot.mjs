import {open} from './t.mjs'; import fs from 'fs';
const [b,p]=await open({viewport:{width:1200,height:840}});
await p.addStyleTag({content:'body>*:not(canvas){display:none!important}'});
const names=['Pickup','Rig','Brute','Camper','Bus','Interceptor','Scrapper','Rally','Hotrod','Hearse','Buggy'],out={};
for(const k of names){
 out[k]=await p.evaluate(async k=>{const G=GAME;G.Net.setKind(k);for(let i=0;i<20;i++)G.advance(1/60);
  const T3=Object.getPrototypeOf(G.scene.constructor), rigs=G.scene.children.filter(o=>o.rotation.order==='YXZ'&&o.children.length>4),R=rigs[rigs.length-1];
  const S=window.S||(window.S=new G.scene.constructor());if(!S.lit){S.lit=1;const L=[];G.scene.traverse(o=>{if(o.isLight)L.push(o)});for(const l of L){const c=l.clone();if(c.isDirectionalLight){c.castShadow=false;c.position.set(6,12,9);c.target.position.set(0,0,0);S.add(c.target)}S.add(c)}}
  if(window.R0)S.remove(window.R0);window.R0=R;S.add(R);R.position.set(0,0,0);R.rotation.set(0,0,0);const body=R.children[R.children.length-1];body.rotation.set(0,0,0);body.position.set(0,0,0);const tur=body.children.find(c=>c.isGroup||c.type==='Group');tur.rotation.set(0,0,0);R.updateMatrixWorld(true);
  const V=G.camera.position.constructor,box=(root,skip,lim)=>{const lo=new V(1e9,1e9,1e9),hi=new V(-1e9,-1e9,-1e9),v=new V();let tri=0,meshes=0;const go=o=>{if(o===skip)return;if(o.isMesh&&o.name!=='ink'){const g=o.geometry,P=g.attributes.position;tri+=(g.index?g.index.count:P.count)/3;meshes++;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(lim&&v.y>lim)continue;lo.min(v);hi.max(v)}}o.children.forEach(go)};go(root);return{lo:lo.toArray(),hi:hi.toArray(),tri:Math.round(tri),meshes}};
  // height without the whip aerial: highest body vertex that is not on the aerial side strip
  return{all:box(R),nogun:box(R,tur),low:box(R,tur,tur.position.y+.02),body:box(body,tur),gun:box(tur),roof:tur.position.y,tz:tur.position.z,scale:tur.scale.x,rigs:rigs.length,wheels:R.children.length-1}},k);
 for(const [v,w] of [['hero',0],['side',0],['front',0],['top',0],['back',0]]){
  await p.evaluate(([v,k])=>{const G=GAME,r=G.renderer,C=G.camera,O=window.O||(window.O=C.clone()),B=window.R0,big=['Rig','Bus'].includes(k)?1.42:k==='Brute'||k==='Hearse'?1.12:1;
   r.setClearColor('#e9e2d3',1);window.S.background=null;r.setScissorTest(false);
   const D={hero:[6.2*big,4.4*big,7.4*big],side:[90,2.9,0],front:[0,2.9,90],top:[0,90,.001],back:[0,2.9,-90]}[v];O.fov=v==='hero'?36:2*Math.atan(3.7/90)*180/Math.PI;O.near=v==='hero'?.1:40;O.far=200;O.aspect=1200/840;O.position.set(...D);O.up.set(0,1,0);if(v==='top')O.up.set(1,0,0);O.lookAt(0,v==='hero'?1.25*big:v==='top'?0:2.9,0);O.updateProjectionMatrix();O.updateMatrixWorld(true);r.setViewport(0,0,innerWidth,innerHeight);r.render(window.S,O)},[v,k]);
  await p.locator('canvas').first().screenshot({path:`img/${k}_${v}.png`})}
}
fs.writeFileSync('geo.json',JSON.stringify(out,null,1));for(const k of names){const o=out[k],f=b=>b.hi.map((h,i)=>+(h-b.lo[i]).toFixed(2)).join('x');console.log(k,'all',f(o.all),'nogun',f(o.nogun),'gun',f(o.gun),'roof',o.roof.toFixed(2),'low',o.body.lo[1].toFixed(2),'tri',o.all.tri,o.gun.tri,'rigs',o.rigs)}
await b.close();
