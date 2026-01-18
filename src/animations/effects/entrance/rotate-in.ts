/**
 * 回転イン アニメーション
 */

import type { TransitionEffect } from '../types';

export const rotateInEffect: TransitionEffect = {
  template: {
    type: 'rotate-in',
    name: '回転イン',
    description: '回転しながら表示されます',
    category: 'entrance',
    defaultDuration: 0.5,
    defaultEasing: 'ease-out',
    paramSchema: [
      {
        key: 'fromRotation',
        name: '開始角度',
        type: 'number',
        default: -180,
        min: -360,
        max: 360,
        step: 15,
      },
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
      fromRotation: -180,
      fromScale: 0,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const degrees = (params.degrees as number) ?? 360;
    const rotation = degrees * p;
    return { rotation, opacity: 1 - p, scale: 1 - p * 0.5 };
  },
};
