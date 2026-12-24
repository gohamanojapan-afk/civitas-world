import importlib.util
from pathlib import Path
import numpy as np
from rasterio.io import MemoryFile
from rasterio.transform import from_origin
from shapely.geometry import box
spec=importlib.util.spec_from_file_location('extract',Path(__file__).with_name('extract-vegetation.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with MemoryFile() as a,MemoryFile() as b:
    opts=dict(driver='GTiff',width=2,height=1,count=1,dtype='float32',crs='EPSG:6933',transform=from_origin(0,1,1,1),nodata=-9999)
    with a.open(**opts) as ds,b.open(**opts) as mask:
        ds.write(np.array([[2,10]],dtype='float32'),1);mask.write(np.ones((1,2),dtype='float32'),1)
        v,valid,total=m.extract(ds,mask,box(.75,0,2,1))
        assert abs(v-8.4)<1e-12 and valid==total==1.25,(v,valid,total)
        ds.write(np.array([[-2,10]],dtype='float32'),1)
        assert abs(m.extract(ds,mask,box(.75,0,2,1),True)[0]-7.6)<1e-12
        ds.write(np.array([[-9999,10]],dtype='float32'),1)
        assert m.extract(ds,mask,box(.75,0,2,1),True)==(10,1,1.25)
        mask.write(np.array([[1,0]],dtype='float32'),1)
        assert m.extract(ds,mask,box(.75,0,2,1),True)==(None,0,.25)
print('fractional overlap, signed NPP, nodata and water exclusion passed')
