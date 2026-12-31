import sherpa_onnx as so,json,glob,numpy as np,soundfile as sf,sys,os
from concurrent.futures import ThreadPoolExecutor
d=glob.glob('t1/kokoro*')[0]
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=d+'/model.onnx',voices=d+'/voices.bin',tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data',lexicon=d+'/lexicon-gb-en.txt' if int(sys.argv[1]) in(24,25,26,27) else d+'/lexicon-us-en.txt'),num_threads=4)))
sid=int(sys.argv[1]);out=sys.argv[2];sel=sys.argv[3:];os.makedirs(out,exist_ok=True)
L=json.load(open('lines.json'))
for k,v in L.items():
  if sel and k not in sel: continue
  for i,s in enumerate(v):
    a=t.generate(s,sid=sid,speed=1.2);sf.write(f'{out}/{k}_{i}.wav',np.array(a.samples),a.sample_rate)
