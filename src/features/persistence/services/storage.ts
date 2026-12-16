import {freshState,type GameState} from '../../game/types.ts';
import {advance} from '../../game/services/simulation.ts';
import {machines} from '../../shop/services/machines.ts';
import {upgrades} from '../../shop/services/upgrades.ts';
import type {LoadResult} from '../types.ts';
export const SAVE_KEY='neon-forge-save-v1';
const number=(n:unknown,fallback=0)=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:fallback;
export function decodeSave(raw:string,now=Date.now()):LoadResult{
 const old=JSON.parse(raw) as Partial<GameState>|null;
 if(!old||typeof old!=='object'||!Number.isFinite(old.energy)||!Number.isFinite(old.total))throw new Error('Partida no válida');
 const safe=freshState(now);
 const s:GameState={...safe,energy:number(old.energy),total:number(old.total),runTotal:number(old.runTotal),stars:Math.min(1e12,number(old.stars)),ascensions:Math.floor(number(old.ascensions)),last:Math.min(now,number(old.last,now)),sound:old.sound===true,machines:Object.fromEntries(machines.map(m=>[m.id,Math.min(5000,Math.floor(number(old.machines?.[m.id])))])),upgrades:upgrades.filter(u=>Array.isArray(old.upgrades)&&old.upgrades.includes(u.id)).map(u=>u.id)};
 const updated=advance(s,now);
 return {state:updated,earned:updated.total-s.total,valid:true};
}
export function loadSave(now=Date.now()):LoadResult{try{const raw=localStorage.getItem(SAVE_KEY);if(raw)return decodeSave(raw,now);}catch{/* Invalid or unavailable storage. */}return {state:freshState(now),earned:0,valid:false};}
export function save(s:GameState):boolean{try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));return true;}catch{return false;}}
export function exportSave(s:GameState){const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='neon-forge-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
