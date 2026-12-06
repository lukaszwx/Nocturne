import { create } from 'zustand';
import type { Shape, Force, Matter, Behavior } from '../engine/contracts';
import { LocalPreferences } from '../services/preferences';
import type { Preferences } from '../engine/contracts';
const repository = new LocalPreferences();
interface ExperienceState { shape:Shape; force:Force; matter:Matter; behavior:Behavior; intensity:number; preferences:Preferences; updatePreferences:(patch:Partial<Preferences>)=>void }
export const useExperience = create<ExperienceState>((set,get)=>({
 shape:'sphere',force:'touch',matter:'metal',behavior:'living',intensity:1,preferences:repository.load(),
 updatePreferences:patch=>{const preferences={...get().preferences,...patch}; repository.save(preferences);set({preferences});}
}));
