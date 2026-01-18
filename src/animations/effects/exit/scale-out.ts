/**
 * スケールアウト アニメーション
 */

import type { TransitionEffect } from '../types';

export const scaleOutEffect: TransitionEffect = {
  template: {
    type: 'scale-out',
    name: 'スケールアウト',
    description: '縮小しながら消えます',
    category: 'exit',
    defaultDuration: 0.5,
    defaultEasing: 'ease-in',
    paramSchema: [
      {
        key: 'toScale',
        name: '終了スケール',
        type: 'number',
        default: 0,
        min: 0,
        max: 3,
        step: 0.1,
      },
    ],
    defaultParams: {
      toScale: 0,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const fromScale = (params.fromScale as number) ?? 0;
    const scale = fromScale + (1 - fromScale) * (1 - p);
    return { scale, opacity: 1 - p * 0.3 };
  },
};
