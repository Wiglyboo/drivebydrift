// minimal nostr relay for tests
import {createRequire} from 'module';const {WebSocketServer}=createRequire('/tmp/w/tr/')('ws');
export const relay=port=>{const w=new WebSocketServer({port}),subs=new Map();let n=0;
 const ok=(f,e)=>(!f.kinds||f.kinds.includes(e.kind))&&(!f['#x']||e.tags.some(t=>t[0]=='x'&&f['#x'].includes(t[1])));
 w.on('connection',c=>{subs.set(c,new Map());c.on('close',()=>subs.delete(c));c.on('message',m=>{const [k,...a]=JSON.parse(m);
  if(k=='REQ'){subs.get(c).set(a[0],a.slice(1));c.send(JSON.stringify(['EOSE',a[0]]))}if(k=='CLOSE')subs.get(c).delete(a[0]);
  if(k=='EVENT'){n++;c.send(JSON.stringify(['OK',a[0].id,true,'']));for(const[d,s]of subs)for(const[id,fs]of s)if(fs.some(f=>ok(f,a[0])))d.send(JSON.stringify(['EVENT',id,a[0]]))}})});return {w,count:()=>n}};
