"""S5e PCA using the same S5d methodology and fixed S5d comparison axes.
Run: python evaluation/independent-settlement-v2-s5e/analyze.py
"""
import argparse,json,time
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT=Path(__file__).resolve().parents[2]
parser=argparse.ArgumentParser()
parser.add_argument("--series",type=Path,default=ROOT/"evaluation/independent-settlement-v2-s5e")
parser.add_argument("--delta",type=Path,default=ROOT/"evaluation/independent-settlement-v2-s5e/summary.json")
parser.add_argument("--baseline",type=Path,default=ROOT/"evaluation/independent-settlement-v2-pca/result.json")
parser.add_argument("--out",type=Path,default=Path(__file__).resolve().parent)
args=parser.parse_args()
start=time.monotonic()
args.out.mkdir(parents=True,exist_ok=True)
manifest=json.loads(args.delta.read_text())
names=["food_pc","industry_pc","luxury_pc","food_labor","industry_labor","luxury_labor","happiness","net_growth","log_surplus_pc","migration_rate"]
blocks={}; raw={}; ids=[]; labor_counts={}
for item in manifest["results"]:
    ident=item["id"]; ids.append(ident)
    series=json.loads((args.series/(ident+".json")).read_text())
    rows=series["rows"]
    assert len(rows)==101 and [r["year"] for r in rows]==list(range(101))
    for delta in item["delta"]:
        r=rows[delta["year"]]
        assert r[delta["key"]]==delta["old"]
        r[delta["key"]]=delta["new"]
    assert rows[-1]==item["last"]
    yearly=[]
    for prev,r in zip(rows,rows[1:]):
        n=prev["N"]; endn=r["N"]; p=np.array(r["production"]); R=np.array(r["R"])
        assert n>0 and endn>0 and (p>=0).all()
        labor=p/(R*prev["S"]*n) if prev["S"]>0 else np.full(3,np.nan)
        if prev["S"]>0: assert labor.sum()<=1+1e-9
        surplus=np.maximum(0,np.asarray(r["V"])-[endn,r["K"],endn]).sum()/endn
        yearly.append([*(p/n),*labor,r["S"],(r["births"]-r["starvationDeaths"])/n,np.log1p(surplus),r["migrants"]/n])
    y=np.array(yearly)
    blocks[ident]=np.stack([np.nanmean(y[i:i+10],axis=0) for i in range(0,100,10)])
    labor_counts[ident]=[int(np.isfinite(y[i:i+10,3]).sum()) for i in range(0,100,10)]
    raw[ident]={"R":item["R"],"N100":rows[-1]["N"],"migrants100":rows[-1]["cumulativeMigrants"],"late":blocks[ident][-1].tolist()}
def fit(X,labels,feature_names):
    mean=X.mean(axis=0); sd=X.std(axis=0,ddof=1)
    mask=sd>1e-12
    z=(X[:,mask]-mean[mask])/sd[mask]
    U,s,vt=np.linalg.svd(z,full_matrices=False)
    # Deterministic signs: each component largest absolute coefficient positive.
    for j in range(len(s)):
        if vt[j,np.argmax(np.abs(vt[j]))]<0: vt[j]*=-1
    scores=z@vt.T
    eig=s*s/(len(X)-1)
    assert np.allclose(np.linalg.norm(z-scores@vt),0,atol=1e-10)
    assert np.allclose(eig.sum(),mask.sum(),atol=1e-9)
    return {"features":[a for a,m in zip(feature_names,mask) if m],"dropped":[a for a,m in zip(feature_names,mask) if not m],"mean":mean[mask].tolist(),"sd":sd[mask].tolist(),"explained":(eig/eig.sum()).tolist(),"eigenvalues":eig.tolist(),"coefficients":vt.tolist(),"loadings":(vt.T*np.sqrt(eig)).tolist(),"scores":dict(zip(labels,scores.tolist()))},mask,vt
X=np.stack([blocks[x][-1] for x in ids])
main,mask,vt=fit(X,ids,names)
main["decades"]={x:(((blocks[x][:,mask]-main["mean"])/main["sd"])@vt.T).tolist() for x in ids}
nine=[x for x in ids if x!="scarce"]
focus,_,_=fit(np.stack([blocks[x][-1,:3] for x in nine]),nine,names[:3])
out={"source":"S5e symmetric industrial demand; S5d method","fit_window":[91,100],"decade_end_years":list(range(10,101,10)),"features":names,"raw":raw,"valid_labor_years_per_decade":labor_counts,"main":main,"production_only_nine":focus}
prior=json.loads(args.baseline.read_text())
old=prior["main"]; idx=[names.index(k) for k in old["features"]]
fixed_z=(X[:,idx]-old["mean"])/old["sd"]
fixed_scores=fixed_z@np.array(old["coefficients"]).T
out["s5d_fixed_axes"]={"features":old["features"],"explained":old["explained"],"old_scores":old["scores"],"new_scores":dict(zip(ids,fixed_scores.tolist())), "deltas":dict(zip(ids,(fixed_scores-np.stack([old["scores"][i] for i in ids])).tolist()))}
(args.out/"pca.json").write_text(json.dumps(out,indent=2,allow_nan=False)+"\n")
print(json.dumps({"main_explained":main["explained"][:3],"main_loadings":dict(zip(main["features"],[v[:2] for v in main["loadings"]])),"main_scores":{k:v[:2] for k,v in main["scores"].items()},"focus_explained":focus["explained"][:3],"focus_scores":{k:v[:2] for k,v in focus["scores"].items()},"focus_loadings":dict(zip(focus["features"],[v[:2] for v in focus["loadings"]])),"raw":raw,"time":time.monotonic()-start}))
# Saved charts: ASCII labels avoid dependency on Japanese font installation.
plt.rcParams.update({"font.size":10,"svg.fonttype":"none","axes.spines.top":False,"axes.spines.right":False})
fig,axs=plt.subplots(1,2,figsize=(13,5.5),layout="constrained")
for ax,res,title in [(axs[0],main,"All settlements: standardized indicators"),(axs[1],focus,"9 growing settlements: 3 production indicators")]:
    for key,v in res["scores"].items():
        ax.scatter(v[0],v[1],s=35)
        offset=(4,4)
        if title.startswith("9 growing") and key in ("luxury-rich","luxury-poor"): offset=(4,-12)
        ax.annotate(key,(v[0],v[1]),xytext=offset,textcoords="offset points",fontsize=8)
    ax.axhline(0,color="#aaaaaa",lw=.7);ax.axvline(0,color="#aaaaaa",lw=.7)
    ax.set_title(title);ax.set_xlabel(f"PC1 ({res['explained'][0]*100:.1f}%)");ax.set_ylabel(f"PC2 ({res['explained'][1]*100:.1f}%)");ax.margins(.19)
fig.savefig(args.out/"scores.svg");plt.close(fig)
fig,axs=plt.subplots(2,1,figsize=(10,8),layout="constrained",sharex=True)
for key,values in main["decades"].items():
    for j,ax in enumerate(axs):ax.plot(out["decade_end_years"],np.array(values)[:,j],label=key,marker=".",lw=1.3)
for j,ax in enumerate(axs):ax.set_ylabel("PC"+str(j+1));ax.axhline(0,c="#aaaaaa",lw=.7)
axs[0].legend(ncol=3,fontsize=8);axs[-1].set_xlabel("Decade end year (fixed late-period PCA axes)")
fig.savefig(args.out/"trajectory.svg");plt.close(fig)
