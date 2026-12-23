// Provisional hypsometry preserving area and sampled mean.
// Not a DEM-derived drainage topology.
export function terrainBands(area,min,mean,max,n=16){
 if(![area,min,mean,max].every(Number.isFinite)||area<=0||min>mean||mean>max||!Number.isInteger(n)||n<1)throw Error('geometry');
 if(max===min)return [{z:min,area,rise:0}];
 // Mixture of uniform elevation and endpoint mass, preserving mean.
 const mid=(min+max)/2,w=mean<=mid?(mean-min)/(mid-min):(max-mean)/(max-mid);
 const bands=[];for(let i=0;i<n;i++)if(w>0)bands.push({z:min+(max-min)*i/n,rise:(max-min)/n,area:area*w/n});
 if(w<1)bands.push({z:mean<=mid?min:max,rise:0,area:area*(1-w)});
 return bands;
}
export function monthlyRainRate(monthly,month){
 if(monthly.length!==12||monthly.some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(month)||month<0||month>11)throw Error('monthly rain');
 return monthly[month]*12;
}
