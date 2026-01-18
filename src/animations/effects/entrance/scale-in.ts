/**
 * スケールイン アニメーション
 */

import type { TransitionEffect } from '../types';

export const scaleInEffect: TransitionEffect = {
  template: {
    type: 'scale-in',
    name: 'スケールイン',
    description: '拡大/縮小しながら表示されます',
    category: 'entrance',
    defaultDuration: 0.5,
    defaultEasing: 'ease-out',
    paramSchema: [
      {
        key: 'fromScale',
        name: '開始スケール',
        type: 'number',
        default: 0,
        min: 0,
        max: 3,
        step: 0.1,
      },
    ],
    defaultParams: {
      fromScale: 0,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const fromScale = (params.fromScale as number) ?? 0;
    const scale = fromScale + (1 - fromScale) * (1 - p);
    return { scale, opacity: 1 - p * 0.3 };
  },
};

export const bounceInEffect: TransitionEffect = {
  template: {
    type: 'bounce-in',
    name: 'バウンスイン',
    description: '弾むように表示されます',
    category: 'entrance',
    defaultDuration: 0.6,
    defaultEasing: 'easeOutBounce',
    paramSchema: [
      {
        key: 'fromScale',
        name: '開始スケール',
        type: 'number',
        default: 0,
        min: 0,
        max: 2,
        step: 0.1,
      },
    ],
    defaultParams: {
      fromScale: 0,
    },
  },
  calculate: (progress, _params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const scale = 1 + 0.3 * p;
    return { scale, opacity: 1 - p };
  },
};
