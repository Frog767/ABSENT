import json,math,base64,numpy as np
for n in ['deer','fish']:
 d=json.load(open(n+'-prop.json'));a=json.load(open(n+'-motion.json'));v,f=d['v'],d['f']
 assert all(len(p)==3 and all(math.isfinite(x)for x in p)for p in v)
 assert all(len(t)==4 and min(t[:3])>=0 and max(t[:3])<len(v) and len(set(t[:3]))==3 and 0<=t[3]<=0xffffff for t in f)
 assert min(p[2]for p in v)==0
 arr=np.frombuffer(base64.b64decode(a['framesB64']),dtype='<i2')
 assert arr.size==a['count']*a['vertices']*3 and a['vertices']==len(v)
 arr=arr.reshape((a['count'],len(v),3))*a['scale']
 assert np.isfinite(arr).all() and np.max(np.abs(arr[1]-arr[0]))>.005
 print('PASS',n,len(v),'verts',len(f),'faces',a['count'],'sampled animation frames; ranges',arr.min(axis=(0,1)).tolist(),arr.max(axis=(0,1)).tolist(),'wrap diff',np.max(np.abs(arr[-1]-arr[0])))
