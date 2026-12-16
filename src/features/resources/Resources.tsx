import {Panel} from '../../shared/components/Panel';
import {formatNumber as fmt} from '../../shared/utils/format';
import {ResourceStat} from './components/ResourceStat';
import type {ResourceSummary} from './types';
export function Resources(props:{summary:ResourceSummary}){return <Panel class="resource-panel"><div class="eyebrow">TU IMPERIO ENERGÉTICO</div><div class="currency-title">⚡ ENERGÍA</div><div class="main-value">{fmt(props.summary.energy)}</div><div class="rate-line"><span>+{fmt(props.summary.rate)} /s</span><span>+{fmt(props.summary.click)} por clic</span></div><div class="divider"/><ResourceStat label="Producción total" value={fmt(props.summary.total)}/><ResourceStat label="Multiplicador global" value={'×'+props.summary.multiplier.toFixed(1)}/><ResourceStat label="Estrellas cósmicas" value={'✦ '+fmt(props.summary.stars)}/></Panel>;}
