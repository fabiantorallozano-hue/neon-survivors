import {freshState,type GameState} from '../../game/types.ts';
import type {PrestigeProgress} from '../types.ts';
export const THRESHOLD=100000;
export function prestigeProgress(s:GameState):PrestigeProgress{return {reward:Math.floor(Math.sqrt(s.runTotal/THRESHOLD)),percent:Math.min(100,s.runTotal/THRESHOLD*100),remaining:Math.max(0,THRESHOLD-s.runTotal)};}
export function ascend(s:GameState,now=Date.now()):GameState{const {reward}=prestigeProgress(s);return reward>0?{...freshState(now),stars:s.stars+reward,ascensions:s.ascensions+1,sound:s.sound}:s;}
