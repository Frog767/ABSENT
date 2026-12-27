"""Prepare compact, nonmusical CC0 sound effects from exact public player previews.
Requires NumPy and ffmpeg; no network during conversion.
"""
import subprocess, numpy as np, hashlib
from pathlib import Path
SR=24000
def decode(file):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-f','f32le','-ar',str(SR),'-ac','1','-'])
    return np.frombuffer(raw,np.float32).copy()
def encode(a,file,bitrate):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-map_metadata','-1','-codec:a','libmp3lame','-b:a',bitrate,file],input=a.astype('<f4').tobytes(),check=True)
def gain(a,target_peak_db,target_rms_db=None):
    peak=np.max(np.abs(a));rms=np.sqrt(np.mean(a*a))
    g=(10**(target_peak_db/20))/max(peak,1e-12)
    if target_rms_db is not None:g=min(g,10**(target_rms_db/20)/max(rms,1e-12))
    return a*g
door=decode('door-cc0-public-preview.mp3')[:int(.82*SR)]
fade=int(.025*SR)
door[:fade]*=np.linspace(0,1,fade)
door[-fade:]*=np.linspace(1,0,fade)
door=gain(door,-8)
encode(door,'door-creak.mp3','64k')

rain=decode('rain-cc0-public-preview.mp3')[10*SR:28*SR]
n=int(1.25*SR);t=np.linspace(0,1,n,dtype=np.float32)
# End-to-start crossfade. Loop boundary is between adjacent samples in the source
# head after the crossfade, rather than between unrelated start/end frames.
rain=np.concatenate((rain[n:-n],rain[-n:]*(1-t)+rain[:n]*t))
rain=gain(rain,-4,-28)
encode(rain,'rain-porch-loop.mp3','48k')
for f in ['door-creak.mp3','rain-porch-loop.mp3']:
 a=decode(f)
 print(f,Path(f).stat().st_size,'bytes',len(a)/SR,'seconds','peak_dB',20*np.log10(max(np.max(np.abs(a)),1e-9)),'RMS_dB',20*np.log10(max(np.sqrt(np.mean(a*a)),1e-9)),'SHA256',hashlib.sha256(Path(f).read_bytes()).hexdigest())
