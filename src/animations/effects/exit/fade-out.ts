/**
 * フェードアウト アニメーション
 */

import type { TransitionEffect } from '../types';

export const fadeOutEffect: TransitionEffect = {
  template: {
    type: 'fade-out',
    name: 'フェードアウト',
    description: '徐々に透明になって消えます',
    category: 'exit',
    defaultDuration: 0.5,
    defaultEasing: 'ease-in',
    paramSchema: [],
    defaultParams: {},
  },
  calculate: (progress, _params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    return { opacity: 1 - p };
  },
};
