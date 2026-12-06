import type { Preferences } from '../engine/contracts';
export interface PreferencesRepository { load():Preferences; save(value:Preferences):void }
const defaults:Preferences={language:'pt',hue:8,saturation:85,audio:false,haptics:false};
export class LocalPreferences implements PreferencesRepository {
 load():Preferences {
  try {const v=JSON.parse(localStorage.getItem('kata.preferences.v1')||'{}');
   return {language:v.language==='en'?'en':v.language==='pt'?'pt':localStorage.getItem('nocturne-language')==='en'?'en':'pt',hue:Number.isFinite(v.hue)?Math.max(0,Math.min(359,v.hue)):8,saturation:Number.isFinite(v.saturation)?Math.max(0,Math.min(100,v.saturation)):85,audio:v.audio===true,haptics:v.haptics===true};
  } catch {return {...defaults}}
 }
 save(value:Preferences):void {try {localStorage.setItem('kata.preferences.v1',JSON.stringify(value))} catch {/* storage is optional */}}
}
