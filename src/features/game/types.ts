export interface GameState { energy:number; total:number; runTotal:number; stars:number; ascensions:number; machines:Record<string,number>; upgrades:string[]; last:number; sound:boolean }
export const freshState = (now=Date.now()):GameState => ({energy:0,total:0,runTotal:0,stars:0,ascensions:0,machines:{},upgrades:[],last:now,sound:false});
