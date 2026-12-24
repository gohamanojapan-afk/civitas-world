import numpy as np
def decode(raw,qc):
    raw=np.asarray(raw);qc=np.asarray(qc)
    assert raw.shape==qc.shape
    valid=(raw>=-30000)&(raw<=32700)
    return np.where(valid,raw.astype(float)*.0001,np.nan),np.where((qc>=0)&(qc<=100),qc.astype(float),np.nan)
if __name__=='__main__':
    a,q=decode([-30000,-1,0,32700,32765,32766,32767],[0,85,100,10,255,255,255])
    assert np.allclose(a[:4],[-3,-.0001,0,3.27])
    assert np.isnan(a[4:]).all() and q[1]==85 and np.isnan(q[4:]).all()
    print('MOD17 scale, signed range, fill and QC tests passed')
