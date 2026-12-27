"""Transcode only Kenney's two selected CC0 impact effects to compact offline MP3."""
import subprocess,numpy as np,hashlib,os
FS=24000
for src,out,target in [('impactSoft_medium_001.ogg','impact-soft.mp3',-8),('impactWood_medium_003.ogg','impact-wood.mp3',-10)]:
 pcm=subprocess.check_output(['ffmpeg','-v','error','-i',src,'-f','f32le','-ar',str(FS),'-ac','1','-'])
 a=np.frombuffer(pcm,dtype='<f4').copy()
 fade1=int(.0015*FS);fade2=int(.015*FS)
 a[:fade1]*=np.linspace(0,1,fade1);a[-fade2:]*=np.linspace(1,0,fade2)
 peak=np.max(np.abs(a));a*=10**(target/20)/max(peak,1e-12)
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(FS),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','64k','-map_metadata','-1',out],input=a.astype('<f4').tobytes(),check=True)
 b=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',out,'-f','f32le','-ar',str(FS),'-ac','1','-']),dtype='<f4')
 assert len(b)>0 and np.isfinite(b).all() and np.max(np.abs(b))<.8
 print('PASS',out,'duration',round(len(b)/FS,4),'size',os.stat(out).st_size,'peak dBFS',round(20*np.log10(np.max(np.abs(b))),2),'sha256',hashlib.sha256(open(out,'rb').read()).hexdigest())
