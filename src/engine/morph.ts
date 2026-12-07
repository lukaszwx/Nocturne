import type {CanFragment} from './monsterCan';
import type {Point3,FragmentSeed} from './geometry';
import type {HypercarFragment} from './hypercar';
import type {ReaperFragment} from './reaper';
import type {PhantomFragment} from './phantom';
export interface Fragment extends FragmentSeed { jet?:PhantomFragment;bike?:ReaperFragment;car?:HypercarFragment;can?:CanFragment; current?:Point3; origin?:Point3; target?:Point3|null; arcX:number;arcY:number;arcZ:number;stage:number }
export function interpolateMotion(src:Point3,dest:Point3,p:Pick<Fragment,'arcX'|'arcY'|'arcZ'|'stage'>,progress:number,replay:boolean):Point3 {
 const phase=replay?Math.max(0,(progress-.2)/.8):progress;
 const q=Math.max(0,Math.min(1,(phase-p.stage*.18)/.82));
 const e=q*q*q*(q*(q*6-15)+10);
 const a=Math.sin(Math.PI*e)*.22+(replay?Math.sin(Math.PI*Math.min(1,progress/.2)/2)*(1-e)*1.15:0);
 return [src[0]+(dest[0]-src[0])*e+p.arcX*a,src[1]+(dest[1]-src[1])*e+p.arcY*a,src[2]+(dest[2]-src[2])*e+p.arcZ*a];
}
export function stageFor(p:Fragment,id:string):number {
 return id==='jet'&&p.jet?p.jet.stage:id==='bike'&&p.bike?p.bike.stage:id==='car'&&p.car?p.car.stage:id==='can'&&p.can?p.can.stage:id==='can'?1-p.u:id==='pyramid'?p.u:id==='car'?(p.v<.32?.3:p.v>.6?.05:.65):p.m;
}
