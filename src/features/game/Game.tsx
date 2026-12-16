import {createGameController} from './services/controller';
import {Header} from '../../shared/components/Header';
import {Footer} from '../../shared/components/Footer';
import {Toast} from '../../shared/components/Toast';
import {Resources} from '../resources/Resources';
import {Milestones} from '../milestones/Milestones';
import {Core} from '../core/Core';
import {Prestige} from '../prestige/Prestige';
import {Shop} from '../shop/Shop';
import {Persistence} from '../persistence/Persistence';
import {Tip} from './components/Tip';
export function Game(){const game=createGameController();return <><div class="ambient ambient-a"/><div class="ambient ambient-b"/><Header sound={game.state().sound} onSound={game.toggleSound} onReset={game.reset} actions={<Persistence onExport={game.export} onImport={game.import}/>}/><main class="layout"><aside class="left-column"><Resources summary={game.summary()}/><Milestones total={game.state().total}/><Tip/></aside><section class="center-column"><Core onGenerate={game.generate} sound={game.state().sound}/><Prestige progress={game.progress()} onAscend={game.prestige}/></section><aside class="right-column"><Shop state={game.state()} onMachine={game.machine} onUpgrade={game.upgrade}/></aside></main><Footer status={game.status()}/><Toast message={game.message()}/></>;}
