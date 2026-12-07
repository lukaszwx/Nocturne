import type {Point3} from './geometry';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Vector3,Box3,Mesh} from 'three';
export interface HypercarFragment {position:Point3;stage:number;light:number}
const URL='https://cdn.mint.gg/owned-artifacts/0394d9f28ba8057f206d31d149bc96ae3bc75f30ea3f6017eb1e48ae346dae2c';
export async function loadHypercar(count:number):Promise<HypercarFragment[]>{
 const key='https://kata.local/velocity-cc0-v1/'+count;
 let cache:Cache|undefined;
 try{cache=await caches.open('kata-velocity-cc0');const hit=await cache.match(key);if(hit){const p=new Float32Array(await hit.arrayBuffer());if(p.length===count*5)return Array.from({length:count},(_,i)=>({position:[p[i*5],p[i*5+1],p[i*5+2]],stage:p[i*5+3],light:p[i*5+4]}));}}catch{}
 const model=await new GLTFLoader().loadAsync(URL);
 const root=model.scene;root.updateMatrixWorld(true);
 const bounds=new Box3().setFromObject(root),center=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3());
 const scale=2.85/Math.max(size.z,size.x);
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid vehicle geometry');
 const triangles:number[][]=[],cdf:number[]=[];let total=0;
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),ab=new Vector3(),ac=new Vector3();
 const longZ=size.z>=size.x;
 function point(v:Vector3):Point3{return [(longZ?v.z-center.z:v.x-center.x)*scale,-(v.y-center.y)*scale,(longZ?v.x-center.x:v.z-center.z)*scale]}
 try{
 root.traverse(mesh=>{
 if(!(mesh instanceof Mesh))return;
 const g=mesh.geometry,pos=g.attributes.position,idx=g.index;if(!pos)return;
 for(let j=0;j<(idx?idx.count:pos.count);j+=3){
 a.fromBufferAttribute(pos,idx?idx.getX(j):j).applyMatrix4(mesh.matrixWorld);
 b.fromBufferAttribute(pos,idx?idx.getX(j+1):j+1).applyMatrix4(mesh.matrixWorld);
 c.fromBufferAttribute(pos,idx?idx.getX(j+2):j+2).applyMatrix4(mesh.matrixWorld);
 const area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()*.5;if(area<1e-10)continue;
 const p=point(a),q=point(b),s=point(c),x=(p[0]+q[0]+s[0])/3,y=(p[1]+q[1]+s[1])/3,z=(p[2]+q[2]+s[2])/3;
 const wheel=Math.abs(z)>.38&&y>.04&&Math.abs(x)>.55&&Math.abs(x)<1.25;
 const lamp=Math.abs(x)>1.16&&Math.abs(z)>.22&&y>-.14&&y<.045;
 const stage=lamp?.9:wheel?.25:y<-.23?.65:.08;
 total+=area*(wheel?1.5:lamp?1.8:1);cdf.push(total);triangles.push([...p,...q,...s,stage,lamp?1:0]);
 }
 });
 if(!total)throw Error('Empty vehicle geometry');
 let seed=48921;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const result:HypercarFragment[]=[];
 for(let i=0;i<count;i++){const t=rand()*total;let l=0,h=cdf.length-1;while(l<h){const m=(l+h)>>>1;if(cdf[m]<t)l=m+1;else h=m}const q=triangles[l],r=Math.sqrt(rand()),s=rand(),wa=1-r,wb=r*(1-s),wc=r*s;result.push({position:[q[0]*wa+q[3]*wb+q[6]*wc,q[1]*wa+q[4]*wb+q[7]*wc,q[2]*wa+q[5]*wb+q[8]*wc],stage:q[9],light:q[10]});}
 try{if(cache){const packed=new Float32Array(count*5);result.forEach((p,i)=>packed.set([...p.position,p.stage,p.light],i*5));await cache.put(key,new Response(packed.buffer));}}catch{}
 return result;
 }finally{root.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();for(const mat of Array.isArray(m.material)?m.material:[m.material]){for(const v of Object.values(mat)){if(v&&typeof v==='object'&&'isTexture' in v&&v.isTexture&&'dispose' in v&&typeof v.dispose==='function')v.dispose()}mat.dispose()}}});}
}
