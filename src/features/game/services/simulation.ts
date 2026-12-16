import type {GameState} from '../types.ts';
import {productionRate} from '../../shop/services/economy.ts';
export const OFFLINE_CAP=8*3600;
const safeAdd=(a:number,b:number)=>Math.min(Number.MAX_VALUE,a+b);
export function gain(s:GameState,n:number):GameState{if(!Number.isFinite(n)||n<=0)return s;return {...s,energy:safeAdd(s.energy,n),total:safeAdd(s.total,n),runTotal:safeAdd(s.runTotal,n)};}
export function advance(s:GameState,now:number,cap=OFFLINE_CAP):GameState{const seconds=Math.min(cap,Math.max(0,(now-s.last)/1000));const earned=productionRate(s)*seconds;return {...gain(s,earned),last:Math.max(s.last,now)};}
