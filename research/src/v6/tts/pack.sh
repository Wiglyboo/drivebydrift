rm -rf p; mkdir p
ls s26/*.wav | xargs -P4 -I{} sh -c 'ffmpeg -v error -y -i {} -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=110,equalizer=f=2800:t=q:w=1:g=4,acompressor=threshold=-22dB:ratio=5:attack=4:release=90:makeup=6,aecho=0.85:0.7:70|140:0.16|0.08,alimiter=limit=0.89,apad=pad_dur=0.3" -ar 24000 -ac 1 p/$(basename {})'
python3 - <<'P'
import glob,json,wave
L=json.load(open('lines.json'));t=0;C={};o=wave.open('all.wav','wb');o.setparams((1,2,24000,0,'NONE',''));o.writeframes(b'\0\0'*4800);t=.2
for k,v in L.items():
  C[k]=[]
  for i,s in enumerate(v):
    w=wave.open(f'p/{k}_{i}.wav');n=w.getnframes();o.writeframes(w.readframes(n));C[k].append([round(t,2),round(n/24000-.1,2),s]);t+=n/24000
o.close();json.dump(C,open('cues.json','w'),ensure_ascii=False,separators=(',',':'));print('total',t)
P
ffmpeg -v error -y -i all.wav -b:a 48k commentary.mp3; ls -la commentary.mp3
