export class FieldAudio {
 private context:AudioContext|null=null;
 private master:GainNode|null=null;
 private a:OscillatorNode|null=null;
 private b:OscillatorNode|null=null;
 private filter:BiquadFilterNode|null=null;
 private noiseGain:GainNode|null=null;
 enabled=false;
 async toggle():Promise<boolean>{
  if(!this.context){
   const C=window.AudioContext || (window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
   if(!C)return false;
   const ctx=this.context=new C();
   this.master=ctx.createGain();this.master.gain.value=0;this.master.connect(ctx.destination);
   this.a=ctx.createOscillator();this.b=ctx.createOscillator();this.a.type='sine';this.b.type='triangle';
   this.filter=ctx.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=500;
   const beat=ctx.createGain();beat.gain.value=.07;this.a.connect(beat);this.b.connect(beat);beat.connect(this.filter);this.filter.connect(this.master);
   const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.35;
   const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;this.noiseGain=ctx.createGain();this.noiseGain.gain.value=0;noise.connect(this.noiseGain);this.noiseGain.connect(this.filter);
   this.a.start();this.b.start();noise.start();
  }
  if(this.context.state==='suspended')await this.context.resume();
  this.enabled=!this.enabled;return this.enabled;
 }
 update(scene:number,energy:number,burst:number,x:number):void{
  const ctx=this.context,g=this.master,a=this.a,b=this.b,f=this.filter,n=this.noiseGain;
  if(!ctx||!g||!a||!b||!f||!n)return;
  if(!this.enabled&&g.gain.value<=.0001)return;
  const t=ctx.currentTime;g.gain.setTargetAtTime(this.enabled?.18:0,t,.12);
  a.frequency.setTargetAtTime(115+scene*28+energy*70+burst*55,t,.08);
  b.frequency.setTargetAtTime(160+scene*34+x*120,t,.08);
  f.frequency.setTargetAtTime(260+scene*170+burst*900+energy*600,t,.08);
  n.gain.setTargetAtTime(this.enabled?(.004+burst*.02+(scene===3?.016:0)):0,t,.12);
 }
 async dispose():Promise<void>{if(this.context)await this.context.close();this.context=null;this.enabled=false;}
}
