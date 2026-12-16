import {milestones} from './milestones.ts';
export const completedCount=(total:number)=>milestones.filter(m=>total>=m.goal).length;
