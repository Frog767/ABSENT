"""Recover selected files from exact official free Downtown Standard ZIP."""
import sys,hashlib,zipfile,json
from pathlib import Path
src=sys.argv[1];out=Path(sys.argv[2] if len(sys.argv)>2 else 'downtown-source')
h=hashlib.sha256()
with open(src,'rb') as f:
 while b:=f.read(2**20):h.update(b)
if h.hexdigest()!='5b1a945576d54cdbb4ccc9c3d52711e6d530da74c74c586407ecc28b165335da':raise ValueError('wrong Standard archive')
out.mkdir(exist_ok=True)
root='Exports/glTF (Godot)/'
with zipfile.ZipFile(src) as z:
 lic=z.read('License_Standard.txt').decode('utf-8-sig')
 assert 'standard FREE version' in lic and 'CC0 1.0 Universal' in lic
 for n in ['Brick_Window_Trim_Single','Cornice_Trim_Center']:
  gltf=n+'.gltf';j=json.loads(z.read(root+gltf))
  for name in [gltf]+[b['uri'] for b in j['buffers']]+[im['uri'] for im in j['images']]:
   payload=z.read(root+name);(out/name).write_bytes(payload)
