export interface FragmentSeed { a:number; b:number; r:number; u:number; v:number; m:number; bias:number }
export type Point3 = [number,number,number];
export function geometryPoint(id:string,p:FragmentSeed,t:number,fallback:()=>Point3):Point3{
 const a=p.a,b=p.b,u=p.u,v=p.v,m=p.m,k=p.bias;
 if(id==='sphere')return [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];
 if(id==='cube'){const q:Point3=[u*2-1,v*2-1,m*2-1];q[Math.floor(a/(Math.PI*2)*3)]=k>0?1:-1;return [q[0]*.76,q[1]*.76,q[2]*.76]}
 if(id==='torus'){const r=.76+.27*Math.cos(b*2);return [r*Math.cos(a),.27*Math.sin(b*2),r*Math.sin(a)]}
 if(id==='pyramid'){const y=.65-u*1.65,r=(1-u)*.9;const side=Math.floor(v*4),z=m*2-1;if(p.r<.79)return [z*.9,.65,k*.9];return side===0?[r,y,z*r]:side===1?[-r,y,z*r]:side===2?[z*r,y,r]:[z*r,y,-r]}
 if(id==='helix'){const aa=u*Math.PI*6+(v>.5?Math.PI:0),r=m>.82?Math.abs(k)*.64:.64;return [r*Math.cos(aa),u*2.1-1.05,r*Math.sin(aa)]}
 if(id==='can'){let y=u*2.05-1.025,r=.51;if(y>.85||y<-.88)r=.46;if(v<.13){y=k>0?.99:-1;r=.48*Math.sqrt(m)}return [r*Math.cos(a),y,r*Math.sin(a)]}
 if(id==='car'){
  if(v<.32){const side=m>.5?1:-1,front=u>.5?1:-1,r=.30*Math.sqrt(Math.abs(k)),angle=a;return [front*.86+r*Math.cos(angle),.37+r*Math.sin(angle),side*.60+(p.r-.9)*.12]}
  const X=u*2.65-1.325,roof=Math.max(0,1-Math.pow((X+.13)/.79,4)),width=.59*(.85+.15*Math.sin(Math.PI*u)); 
  if(v<.60)return [X,-.10-roof*.53*Math.sin(Math.PI*m),width*Math.cos(Math.PI*m)];
  return [X,.18-.25*m,(k>0?1:-1)*width];
 }
 if(id==='scatter')return [Math.sin(a)*2.8,Math.cos(b*3)*2.8,Math.cos(a)*1.8];
 return fallback()
}