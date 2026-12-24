// Conceptual effective porosity and connected fracture conductivity.
export function rockHydrology({thickness=4,porosity=.1,fractures=.5,matrixConductivity=.05,fractureConductivity=1}={}){
 if(![thickness,porosity,fractures,matrixConductivity,fractureConductivity].every(v=>Number.isFinite(v)&&v>=0)||porosity>1||fractures>1||!thickness||!porosity)throw RangeError('rock geometry');
 const yieldValue=porosity+(1-porosity)*fractures*.2;
 const conductivity=matrixConductivity+fractures*fractureConductivity;
 return {yield:yieldValue,deepCapacity:thickness*yieldValue,conductivity,capillaryRate:.4*Math.min(1,conductivity)};
}
