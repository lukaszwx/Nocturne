import type {Point3} from './geometry';
export interface HypercarFragment {position:Point3;stage:number;light:number}
// Original parametric concept car. Coordinates are authored in KATA space.
export async function loadHypercar(count:number):Promise<HypercarFragment[]>{
 let seed=48921;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const result:HypercarFragment[]=[];
 // Longitudinal cross-sections: x, half-width, sill, shoulder, crown.
 const sections=[[ -1.425,.43,.15,-.015,-.08],[-1.28,.59,.21,-.10,-.16],[-.94,.65,.23,-.19,-.23],[-.61,.59,.24,-.15,-.25],[-.31,.53,.24,-.12,-.27],[.03,.55,.24,-.15,-.23],[.40,.64,.24,-.20,-.24],[.82,.66,.23,-.22,-.27],[1.16,.61,.21,-.16,-.20],[1.425,.48,.14,-.07,-.10]];
 function body(x:number,a:number):Point3{let j=0;while(j<sections.length-2&&x>sections[j+1][0])j++;const l=sections[j],r=sections[j+1],t=(x-l[0])/(r[0]-l[0]);const mix=(k:number)=>l[k]+(r[k]-l[k])*t;const w=mix(1),low=mix(2),shoulder=mix(3),crown=mix(4);const c=Math.cos(a),s=Math.sin(a);return [x,c>0?shoulder+(crown-shoulder)*c:shoulder+(low-shoulder)*(-c),w*s];}
 for(let i=0;i<count;i++){
  const k=rand();let p:Point3,stage=.08,light=0;
  if(k<.44){
   let x=0,a=0;do{x=-1.425+rand()*2.85;a=rand()*Math.PI*2;p=body(x,a);}while(Math.abs(p[2])>.43&&p[1]>.015&&Math.min(Math.abs(x+.91),Math.abs(x-.86))**2+(p[1]-.13)**2<.29**2);
  }else if(k<.48){
   const side=rand()<.5?-1:1;const a=rand()*Math.PI*2;const q=Math.sqrt(rand());const b=body(side*1.425,a);p=[side*1.425,b[1]*q+.035*(1-q),b[2]*q];
  }else if(k<.68){
   const x=-.69+rand()*1.32,a=rand()*Math.PI;const u=(x+.69)/1.32;const envelope=Math.pow(Math.sin(Math.PI*u),.72);const width=.36+.06*Math.sin(Math.PI*u);p=[x,-.16-.34*envelope*Math.sin(a),width*Math.cos(a)*(.6+.4*envelope)];stage=.64;
  }else if(k<.91){
   const x0=rand()<.5?-.91:.86,side=rand()<.5?-1:1,a=rand()*Math.PI*2;const face=rand();let rr=.285,z=side*(.48+rand()*.17);
   if(face<.56){rr=.285;z=side*(.46+rand()*.19);}else if(face<.86){rr=.19+rand()*.095;z=side*.655;}else{const spoke=Math.floor(rand()*5)*Math.PI*2/5+(rand()-.5)*.14;rr=.045+rand()*.15;p=[x0+Math.cos(spoke)*rr,.13+Math.sin(spoke)*rr,side*.657];result.push({position:p,stage:.25,light:0});continue;}
   p=[x0+rr*Math.cos(a),.13+rr*Math.sin(a),z];stage=.25;
  }else if(k<.95){
   const side=rand()<.5?-1:1,u=rand();p=[-1.36+.23*u,-.07-.055*u+(rand()-.5)*.025,side*(.21+.32*u)];stage=.9;light=1;
  }else if(k<.975){
   const side=rand()<.5?-1:1,u=rand();p=[1.38-.12*u,-.095+(rand()-.5)*.022,side*(.12+.39*u)];stage=.9;light=1;
  }else{
   const u=rand();p=[1.08+rand()*.29,-.28+(rand()-.5)*.035,(u-.5)*1.25];stage=.55;
  }
  result.push({position:p,stage,light});
 }
 return result;
}
