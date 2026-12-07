import type {Point3} from './geometry';
export interface CanFragment {position:Point3;stage:number;logo:boolean}
// Original unbranded beverage vessel with a KATA-inspired V insignia.
export async function loadCan(count:number):Promise<CanFragment[]>{
 let seed=4981;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const result:CanFragment[]=[];
 const profile=[[-1.10,.42],[-1.085,.47],[-1.055,.49],[-1.02,.49],[-.96,.46],[-.87,.515],[.86,.515],[.97,.49],[1.035,.46],[1.065,.48],[1.095,.48],[1.10,.44]];
 function radius(y:number){let j=0;while(j<profile.length-2&&y>profile[j+1][0])j++;const a=profile[j],b=profile[j+1];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}
 for(let i=0;i<count;i++){
  const k=rand(),a=rand()*Math.PI*2;let p:Point3,stage=.12,logo=false;
  if(k<.69){const y=-1.1+rand()*2.2,r=radius(y);p=[r*Math.sin(a),y,r*Math.cos(a)];stage=Math.abs(y)>.86?.6:.12;}
  else if(k<.77){const y=rand()<.6?-1.074:1.078,r=.43*Math.sqrt(rand());p=[r*Math.sin(a),y,r*Math.cos(a)];stage=.6;}
  else if(k<.81){const y=rand()<.5?-1.096:1.094,r=.463+(rand()-.5)*.035;p=[r*Math.sin(a),y,r*Math.cos(a)];stage=.7;}
  else if(k<.85){const t=rand()*Math.PI*2;const x=.105*Math.cos(t),z=.18*Math.sin(t)-.035; p=[x,-1.086,z];stage=.78;}
  else{
   // Asymmetric double-chevron sigil, not an existing beverage trademark.
   const u=rand(),side=rand()<.5?-1:1,layer=rand()<.72?0:1;
   const x=side*(.035+u*.29)+(rand()-.5)*.045;
   const y=.36-u*.79+layer*.24+(rand()-.5)*.065;
   const theta=x/.515,r=.531;p=[r*Math.sin(theta),y,r*Math.cos(theta)];logo=true;stage=.95;
  }
  result.push({position:p,stage,logo});
 }
 return result;
}
