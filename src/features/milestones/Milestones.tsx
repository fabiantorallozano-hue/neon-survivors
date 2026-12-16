import {For} from 'solid-js';
import {Panel} from '../../shared/components/Panel';
import {milestones} from './services/milestones';
import {completedCount} from './services/progress';
import {MilestoneRow} from './components/MilestoneRow';
export function Milestones(props:{total:number}){return <Panel><div class="section-title"><span>◈</span> Objetivos <small>{completedCount(props.total)}/{milestones.length}</small></div><div class="milestones"><For each={milestones}>{m=><MilestoneRow text={m.text} done={props.total>=m.goal}/>}</For></div></Panel>;}
