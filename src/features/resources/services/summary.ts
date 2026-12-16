import type {GameState} from '../../game/types.ts';
import {clickValue,productionRate,starMultiplier} from '../../shop/services/economy.ts';
import type {ResourceSummary} from '../types.ts';
export function summarize(s:GameState):ResourceSummary{return {energy:s.energy,rate:productionRate(s),click:clickValue(s),total:s.total,multiplier:starMultiplier(s),stars:s.stars};}
