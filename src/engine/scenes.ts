import type {Point3} from './geometry';
export function sceneShape(s:number,a:number,b:number,r:number,u:number,m:number,t:number,energy:number,burst:number):Point3{
  let X=0,Y=0,Z=0;
  if(s===0){
    const f=1+.12*Math.sin(a*5+b*9+t*.35)+.07*Math.cos(b*23-a*3);
    X=Math.sin(b)*Math.cos(a)*r*f;
    Y=Math.cos(b)*r*1.18;
    Z=Math.sin(b)*Math.sin(a)*r*f;
    X+=.12*Math.sin(Y*6+t*.4);
  } else if(s===1){
    const rr=.72+.28*Math.cos(b);
    const twist=a+b*.9+t*.07;
    const crack=Math.sin(a*3+b*2+t*.2)>0?1:-1;
    X=rr*Math.cos(twist)+crack*(.05+energy*.18+burst*.2);
    Z=rr*Math.sin(twist);
    Y=(.38*Math.sin(b)*Math.sin(a*2)+.42*Math.cos(b))*1.45 + crack*.12;
  } else if(s===2){
    const rr=b/Math.PI;
    const twist=a+rr*8+t*.16;
    X=Math.cos(twist)*rr*(1.1+energy*.4);
    Y=Math.sin(twist)*rr*.82;
    Z=(r-.92)*2.1+Math.sin(a*3+rr*9+t*.4)*.18;
    Y+=Math.sin(rr*13+a+t*.7)*.12;
  } else if(s===3){
    const wave=Math.sin(a*4+b*5-t*1.2+burst*5)*.18;
    const rr=.76+.22*Math.sin(b*3+t*.4);
    X=Math.sin(b)*Math.cos(a)*(rr+wave);
    Z=Math.sin(b)*Math.sin(a)*(rr+wave);
    Y=(Math.cos(b)*1.05 + Math.sin(a*3+t*.8)*.14);
  } else {
    const rr=.28 + Math.pow(u,.68)*1.12;
    const ang=a + t*.18 + rr*3.4;
    X=Math.cos(ang)*rr + Math.sin(b*7+t*.5)*.14;
    Z=Math.sin(ang)*rr + Math.cos(a*5-t*.3)*.14;
    Y=(m-.5)*2.2 + Math.sin(rr*7+t*.4)*.22;
  }
  return [X,Y,Z];
}

