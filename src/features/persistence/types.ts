import type {GameState} from '../game/types.ts';
export interface LoadResult {state:GameState;earned:number;valid:boolean}
export type SaveStatus='Guardado automático activo'|'Partida guardada ✓'|'Guardado no disponible';
