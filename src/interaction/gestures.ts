export interface GestureCallbacks {
 move(x:number,y:number):void;
 start():void;
 drag(dx:number,dy:number,single:boolean):void;
 zoom(delta:number):void;
 end():void;
 cancel():void;
 wheel(delta:number,modified:boolean):void;
 key(key:string,down:boolean):void;
}
export function bindGestures(canvas:HTMLCanvasElement, callbacks:GestureCallbacks):()=>void {
 const active=new Map<number,{x:number;y:number}>();
 const controller=new AbortController(),signal=controller.signal;
 let pinch=0;
 const distance=()=>{const [a,b]=Array.from(active.values());return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0};
 const position=(e:PointerEvent)=>{const rect=canvas.getBoundingClientRect();callbacks.move(Math.max(0,Math.min(1,(e.clientX-rect.left)/Math.max(1,rect.width))),Math.max(0,Math.min(1,(e.clientY-rect.top)/Math.max(1,rect.height))))};
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;active.set(e.pointerId,{x:e.clientX,y:e.clientY});position(e);if(active.size===1)callbacks.start();canvas.setPointerCapture(e.pointerId);pinch=active.size===2?distance():0},{signal});
 canvas.addEventListener('pointermove',e=>{const previous=active.get(e.pointerId);if(previous){active.set(e.pointerId,{x:e.clientX,y:e.clientY});if(active.size===1)callbacks.drag(e.clientX-previous.x,e.clientY-previous.y,true);else if(active.size===2){const d=distance();if(pinch)callbacks.zoom(d-pinch);pinch=d;}}position(e)},{signal});
 const release=(e:PointerEvent)=>{if(!active.delete(e.pointerId))return;pinch=active.size===2?distance():0;if(!active.size)callbacks.end()};
 canvas.addEventListener('pointerup',release,{signal});canvas.addEventListener('pointercancel',release,{signal});canvas.addEventListener('lostpointercapture',release,{signal});
 window.addEventListener('blur',()=>{active.clear();pinch=0;callbacks.cancel()},{signal});
 window.addEventListener('wheel',e=>{if(e.target instanceof Element&&e.target.closest('.library,#colors'))return;callbacks.wheel(e.deltaY,e.shiftKey||e.ctrlKey)},{signal,passive:true});
 window.addEventListener('keydown',e=>{if(e.target instanceof Element&&e.target.closest('button,input,textarea,select,[contenteditable]'))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','1','2','3','4','5'].includes(e.key)){e.preventDefault();callbacks.key(e.key,true)}},{signal});
 window.addEventListener('keyup',e=>{if(e.key===' ')callbacks.key(e.key,false)},{signal});
 return ()=>{controller.abort();active.clear();callbacks.cancel()};
}
