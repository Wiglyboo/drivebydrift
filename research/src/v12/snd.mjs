import fs from 'fs';const src=fs.readFileSync('synth.js','utf8')+';globalThis.Waves=Waves';(0,eval)(src);
const R=44100;for(const k of ['shot','launch','boom','clank','hiss']){const t=performance.now(),a=Waves[k](R,1),ms=performance.now()-t;let e=0;const bad=a.some(v=>!Number.isFinite(v));const en=[];for(let q=0;q<8;q++){let s=0;const n=a.length/8|0;for(let i=q*n;i<(q+1)*n;i++)s+=a[i]*a[i];en.push(Math.sqrt(s/n).toFixed(2))}
// band energy
const N=4096,bands=[60,150,400,1000,2500,6000,15000],o=[];for(const f of bands){let c=0,s=0,m=Math.min(a.length,R*.5|0);let tot=0;for(let w=0;w+N<m||w===0;w+=N){c=s=0;for(let i=0;i<N&&w+i<a.length;i++){const h=.5-.5*Math.cos(6.283*i/N);c+=a[w+i]*h*Math.cos(6.283*f*i/R);s+=a[w+i]*h*Math.sin(6.283*f*i/R)}tot+=c*c+s*s}o.push(f+':'+(10*Math.log10(tot+1e-9)).toFixed(0))}
console.log(k,'ms',ms.toFixed(0),'bad',bad,'rms/eighth',en.join(' '),'dB',o.join(' '))}
