import {westSeries} from '../../../packages/core/src/capabilities/salesData';
export {
  markets,
  months,
  westSeries,
  regions,
  total,
  money,
  followUp,
  opsQuestion,
  share,
  topGain,
} from '../../../packages/core/src/capabilities/salesData';
export const {value: west, growth, previous: lastYear} = westSeries;
export {accounts, salesSnapshot} from '../../../packages/core/src/capabilities/salesData';
export {navigation, projectWest, territories, cityPins, followup} from '../../../packages/core/src/salesModel';
