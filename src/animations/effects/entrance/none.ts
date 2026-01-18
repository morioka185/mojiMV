/**
 * なし / 即時表示 アニメーション
 */

import type { TransitionEffect } from '../types';

export const noneEffect: TransitionEffect = {
  template: {
    type: 'none',
    name: 'なし',
    description: 'アニメーションなしで即座に表示',
    category: 'entrance',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [],
    defaultParams: {},
  },
  calculate: () => ({}),
};

export const instantEffect: TransitionEffect = {
  template: {
    type: 'instant',
    name: '即時表示',
    description: '即座に表示されます',
    category: 'entrance',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [],
    defaultParams: {},
  },
  calculate: () => ({}),
};
