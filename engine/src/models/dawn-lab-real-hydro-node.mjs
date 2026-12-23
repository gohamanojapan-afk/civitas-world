// Provisional closed-basin control; no inferred rivers or external inflow.
export function realHydroNode(row,{depth=30,sy=.1,basinFraction=.01,pet=1500}={}){
 const a=row.areaKm2,b=row.bands.map(x=>({z:x.z+x.rise/2,area:x.area})),low=Math.min(...row.bands.map(x=>x.z)),high=Math.max(...row.bands.map(x=>x.z+x.rise));
 return {id:row.id,base:low-depth,bands:b,sy,lb:[{z:low,area:a*basinFraction,rise:Math.max(1,(high-low)*.01)}],ground:0,lake:0,pending:0,k:4,sill:low+Math.max(1,high-low)*10,pet,downstream:null,recharge:0,landArea:a*(1-basinFraction),soil:{surface:0,soil:0},soilParams:{capacity:100,infiltration:1800,pet,drainage:12},soilMaxStep:1/1536,rain:0,riverResidence:1/12};
}
