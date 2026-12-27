#!/usr/bin/env python3
"""Build three compact offline simulation inputs for fictional Blackwater.

Pin exact official federal source bytes. No runtime network or user location.
Requires Python 3, Pillow and numpy; no client runtime dependencies.
"""
import argparse
import calendar
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import subprocess
from urllib.parse import urlencode
from zipfile import ZipFile
import numpy as np
from PIL import Image

FDC_URL='https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip'
NOAA_URL='https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/USW00003812.csv'
USGS_URL='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-82.45,35.69,-82.43,35.71&bboxSR=4326&size=64,64&imageSR=4326&format=tiff&pixelType=F32&f=image'
SOURCES={
 'fdc-srlegacy.zip':(FDC_URL,'b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0'),
 'noaa-monthly.csv':(NOAA_URL,'0041c0bdd253456848e98a66285f4aabb8d1a826d5ebd4cd2937ff1f4b310998'),
 'usgs-export.tif':(USGS_URL,'fe1b21b30175d8149d5a50714b8de7416c27363aedc9db22c68a9b7a85f5542d')
}
NUTRIENTS={
 'kcal':('1008','KCAL'),
 'proteinG':('1003','G'),
 'fatG':('1004','G'),
 'carbG':('1005','G'),
 'fiberG':('1079','G'),
 'waterG':('1051','G'),
 'sodiumMg':('1093','MG')
}
# Only generic unbranded food rows. Portion IDs where explicit single-item
# gram weights exist; a None means values are for a 100 g reference.
# Tinned meal maps to vegetarian baked beans as a representative game proxy.
FOODS={
 'tin':('175182','95810'),
 'pear':('169118','84275'),
 'apple':('171688','89193'),
 'cress':('168407','83045'),
 'water':('174158','93846'),
 'tuna':('173709',None),
 'kidneyBeans':('174285',None),
 'blackBeans':('175238',None),
 'rice':('168935',None),
 'oats':('169705',None),
 'potato':('170440',None),
 'carrot':('170393',None),
 'egg':('173424',None),
 'chicken':('171477',None)
}
def digest(blob):
 return hashlib.sha256(blob).hexdigest()
def get_source(cache,name):
 path=cache/name
 url,expected=SOURCES[name]
 if not path.exists():
  subprocess.run(['curl','-fLsS','--max-time','120',url,'-o',str(path)],check=True)
 raw=path.read_bytes()
 if digest(raw)!=expected:
  raise ValueError(f'{name}: source SHA changed ({digest(raw)}); inspect before using')
 return raw

def emit(output,name,identifier,description,obj):
 blob=(f'// {description}\n// See WORLD_DATA_NOTICES.txt and prepare-world-data.py.\n'
       f'const {identifier}=Object.freeze({json.dumps(obj,separators=(",",":"),ensure_ascii=True)});\n').encode()
 (output/name).write_bytes(blob)
 print(name,len(blob),'bytes, SHA-256',digest(blob))

def prepare_food(raw):
 ids={v[0] for v in FOODS.values()}
 nids={v[0] for v in NUTRIENTS.values()}
 prefix='FoodData_Central_sr_legacy_food_csv_2018-04/'
 with ZipFile(io.BytesIO(raw)) as z:
  def rows(name):
   member=prefix+name
   b=z.read(member)
   print(member,'SHA-256',digest(b))
   return csv.DictReader(io.StringIO(b.decode('utf-8-sig')))
  foods={x['fdc_id']:x for x in rows('food.csv') if x['fdc_id'] in ids}
  nutrients={x['id']:x for x in rows('nutrient.csv') if x['id'] in nids}
  assert len(foods)==len(ids)
  assert all(foods[k]['data_type']=='sr_legacy_food' for k in ids)
  for _,(nid,unit) in NUTRIENTS.items():
   assert nutrients[nid]['unit_name']==unit
  values={k:{} for k in ids}
  for x in rows('food_nutrient.csv'):
   fid,nid=x['fdc_id'],x['nutrient_id']
   if fid in ids and nid in nids:
    assert nid not in values[fid],f'duplicate nutrient {fid}/{nid}'
    values[fid][nid]=float(x['amount'])
  portions={x['id']:x for x in rows('food_portion.csv')
            if x['id'] in {v[1] for v in FOODS.values() if v[1]}}
 out={}
 for name,(fid,pid) in FOODS.items():
  values_ordered={k:values[fid][nid] for k,(nid,_) in NUTRIENTS.items()}
  assert len(values_ordered)==len(NUTRIENTS) and all(math.isfinite(v) and v>=0 for v in values_ordered.values())
  assert values_ordered['waterG']<=100 and values_ordered['kcal']<=900
  row={'fdcId':int(fid),'per100g':values_ordered}
  if pid:
   portion=portions[pid]
   assert portion['fdc_id']==fid
   row['portionGrams']=float(portion['gram_weight'])
   row['portionId']=int(pid)
  else:
   row['portionGrams']=100
  out[name]=row
  print(name,foods[fid]['description'],row)
 assert out['pear']['portionGrams']==178 and out['tin']['portionGrams']==254
 assert out['pear']['per100g']['kcal']==57 and out['tin']['per100g']['kcal']==94
 return {'release':'2018-04','foods':out}

def prepare_climate(raw):
 rows=list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))))
 assert len(rows)==12 and all(x['STATION']=='USW00003812' for x in rows)
 assert [int(x['month']) for x in rows]==list(range(1,13))
 def celsius(f):return round((f-32)*5/9,2)
 months=[]
 for month,x in enumerate(rows,1):
  def val(name):
   v=float(x[name])
   if not math.isfinite(v) or v<=-99:raise ValueError('missing climate observation '+name)
   return v
  days=sum(calendar.monthrange(y,month)[1] for y in range(1991,2021))/30
  min_c=celsius(val('MLY-TMIN-NORMAL'));mean_c=celsius(val('MLY-TAVG-NORMAL'));max_c=celsius(val('MLY-TMAX-NORMAL'))
  wet_days=val('MLY-PRCP-AVGNDS-GE001HI')
  snow_days=val('MLY-SNOW-AVGNDS-GE001TI')
  freeze_days=val('MLY-TMIN-AVGNDS-LSTH032')
  precip=round(val('MLY-PRCP-NORMAL')*25.4,2)
  snow=round(val('MLY-SNOW-NORMAL')*25.4,2)
  row={
   'minC':min_c,'meanC':mean_c,'maxC':max_c,
   'precipMm':precip,'wetDays':wet_days,'wetDayRate':round(wet_days/days,4),
   'snowMm':snow,'snowDays':snow_days,'snowDayRate':round(snow_days/days,4),
   'freezeDays':freeze_days,'freezeDayRate':round(freeze_days/days,4)
  }
  assert min_c<=mean_c<=max_c and precip>=0 and snow>=0
  assert all(0<=row[k]<=1 for k in ['wetDayRate','snowDayRate','freezeDayRate'])
  months.append(row)
 print('January',months[0]);print('October',months[9]);print('July',months[6])
 assert months[0]['meanC']<months[6]['meanC'] and months[0]['snowMm']>months[6]['snowMm']
 return {'normalPeriod':[1991,2020],'months':months}

def prepare_terrain(raw):
 with Image.open(io.BytesIO(raw)) as im:
  assert im.mode=='F' and im.size==(64,64)
  a=np.array(im,dtype=np.float64)
 assert np.all(np.isfinite(a)) and a.min()>-100 and a.max()<9000 and np.std(a)>10
 # 2x2 average gives 32x32 source field, then remove mean and location.
 # Replace spatial phase with a deterministic phase field from random
 # real noise. Preserve the real input's periodic 2D amplitude spectrum
 # (roughness at spatial scales); output hills are newly arranged, not
 # copied contours. No source lat/long, absolute elevation or metadata.
 source=a.reshape(32,2,32,2).mean(axis=(1,3))
 source-=source.mean()
 amplitude=np.abs(np.fft.rfft2(source))
 amplitude[0,0]=0
 rng=np.random.default_rng(30298)
 phase_f=np.fft.rfft2(rng.normal(size=(32,32)))
 phase=phase_f/np.where(np.abs(phase_f)>0,np.abs(phase_f),1)
 synth=np.fft.irfft2(amplitude*phase,s=(32,32),axes=(0,1))
 spectral_error=float(np.max(np.abs(np.abs(np.fft.rfft2(synth))-amplitude)))/(float(amplitude.max()) or 1)
 corr=float(np.corrcoef(source.ravel(),synth.ravel())[0,1])
 assert spectral_error<1e-10, spectral_error
 assert abs(corr)<.2, corr
 # Unit normalized quantized relief, no encoded meters or location.
 normalized=(synth-synth.min())/(synth.max()-synth.min())
 height=np.rint(normalized*255).astype(np.uint8)
 assert height.min()==0 and height.max()==255 and len(set(height.flat))>100
 err=float(np.max(np.abs(height.astype(float)/255-normalized)))
 assert err<=.5/255+1e-12
 print('USGS float raster:',a.shape,'meters',float(a.min()),float(a.max()),
       'source/synthetic correlation',corr,'relative spectral error',spectral_error,
       'quantization error',err,'height SHA-256',digest(height.tobytes()))
 return {'size':32,'heightHex':height.tobytes().hex()}

def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--cache',type=Path,default=Path('.'))
 p.add_argument('--output',type=Path,default=Path('.'))
 args=p.parse_args();args.cache.mkdir(parents=True,exist_ok=True);args.output.mkdir(parents=True,exist_ok=True)
 food=prepare_food(get_source(args.cache,'fdc-srlegacy.zip'))
 climate=prepare_climate(get_source(args.cache,'noaa-monthly.csv'))
 terrain=prepare_terrain(get_source(args.cache,'usgs-export.tif'))
 emit(args.output,'food-data-v1.js','ABSENTFoodData','USDA FoodData Central CC0, selected generic nutrient records, per 100g.',food)
 emit(args.output,'climate-data-v1.js','ABSENTClimateData','NOAA 1991–2020 public-domain normals, derived for fictional Blackwater weather.',climate)
 emit(args.output,'terrain-data-v1.js','ABSENTTerrainData','USGS 3DEP public-domain source spectrum; newly arranged fictional normalized heightfield.',terrain)

if __name__=='__main__':main()
