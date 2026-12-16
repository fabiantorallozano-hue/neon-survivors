export type RunMode='playing'|'choice'|'paused'|'dead'|'won'|'stageClear';
export type SkillId='power'|'rapid'|'multi'|'pierce'|'orbit'|'nova'|'speed'|'magnet'|'vital';
export interface Direction{x:number;y:number}
export interface SurvivorProfile{credits:number;best:number;runs:number;unlockedStage:number;completedStages:number;research:{damage:number;flatDamage:number;health:number;speed:number}}
