import sherpa_onnx as so,sys,json,glob,soundfile as sf,re,difflib,numpy as np
a='asr/sherpa-onnx-whisper-base.en/base.en-';r=so.OfflineRecognizer.from_whisper(encoder=a+'encoder.int8.onnx',decoder=a+'decoder.int8.onnx',tokens=a+'tokens.txt',num_threads=2)
L=json.load(open('lines.json'));n=lambda s:re.sub(r'[^a-z ]','',s.lower());
for d in sys.argv[1:]:
  tot=[];dur=0;pv=[]
  for f in sorted(glob.glob(d+'/*.wav')):
    k,i=f.split('/')[-1][:-4].rsplit('_',1);x,s=sf.read(f,dtype='float32');dur+=len(x)/s;st=r.create_stream();st.accept_waveform(s,np.concatenate([np.zeros(s//4,'f'),x,np.zeros(s//2,'f')]));r.decode_stream(st);q=difflib.SequenceMatcher(None,n(L[k][int(i)]),n(st.result.text)).ratio();tot.append(q)
    w=int(.04*s);F=[]
    for j in range(0,len(x)-w*2,w):
      y=x[j:j+w*2];
      if y.std()<.03: continue
      c=np.correlate(y,y,'full')[len(y)-1:];lo,hi=int(s/350),int(s/70);p=lo+c[lo:hi].argmax();
      if c[p]>.5*c[0]:F.append(s/p)
    if F: pv.append((np.median(F),np.std(np.log2(F))*12))
    if q<.86: print(d,f.split('/')[-1],'|',L[k][int(i)],'|',st.result.text)
  print(d,'match %.3f'%np.mean(tot),'sec %.0f'%dur,'pitch %.0f spread %.1f st'%tuple(np.mean(pv,0)))
