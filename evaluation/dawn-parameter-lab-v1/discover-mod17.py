import json,urllib.request,urllib.parse,os
rows=json.load(open('vegetation-observation-geometry.json'))
out=[]
for r in rows:
    if r['role']!='primary':continue
    ring=r['ring']
    try:
        xs,ys=zip(*ring)
        params=dict(short_name='MOD17A3HGF',version='061',temporal='2020-01-01T00:00:00Z,2020-12-31T23:59:59Z',bounding_box=','.join(map(str,[min(xs),min(ys),max(xs),max(ys)])),page_size=100)
        url='https://cmr.earthdata.nasa.gov/search/granules.json?'+urllib.parse.urlencode(params)
        with urllib.request.urlopen(url,timeout=30) as f: entries=json.load(f)['feed']['entry']
        links=[dict(id=e['id'],title=e['title'],urls=[l['href'] for l in e.get('links',[]) if l.get('href','').split('?')[0].endswith('.hdf')]) for e in entries]
        out.append(dict(id=r['id'],granules=links,status='metadata-only',credentialConfigured=bool(os.getenv('EARTHDATA_TOKEN'))))
    except Exception as e:out.append(dict(id=r['id'],status='discovery-failed',error=str(e)))
json.dump(out,open('mod17-discovery.json','w'),indent=2)
print(json.dumps(out))
