export interface DragDelta {yaw:number;pitch:number}
export function dragDelta(dx:number,dy:number,width:number,height:number):DragDelta {
 const short=Math.max(1,Math.min(width,height));
 return {yaw:dx/short*5.8,pitch:dy/short*4.8};
}
export function smoothPitch(value:number):number{return Math.max(-1.15,Math.min(1.15,value))}
export function pixelRatio(width:number,deviceRatio:number):number{return Math.min(deviceRatio,width<760||matchMedia('(pointer: coarse)').matches?1:1.35)}
