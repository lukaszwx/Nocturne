export type Shape = 'sphere'|'cube'|'torus'|'pyramid'|'helix'|'can'|'car'|'bike'|'jet';
export type Force = 'touch'|'attract'|'repel'|'burst'|'orbit'|'flow'|'gravity'|'compress';
export type Matter = 'metal'|'energy'|'cubes'|'liquid'|'dust';
export type Behavior = 'living'|'free'|'unstable';
export interface Preferences { language:'pt'|'en'; hue:number; saturation:number; audio:boolean; haptics:boolean }
export interface EngineCommands { setShape(shape:Shape):void; restore():void; setColor(hue:number,saturation:number):void }
export interface SimulationBackend extends EngineCommands { setForce(force:Force,intensity:number):void; setMatter(matter:Matter):void; setBehavior(behavior:Behavior):void; dispose():void }
