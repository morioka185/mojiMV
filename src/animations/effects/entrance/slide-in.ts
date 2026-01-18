/**
 * スライドイン アニメーション
 */

import type { TransitionEffect } from '../types';

export const slideInEffect: TransitionEffect = {
  template: {
    type: 'slide-in',
    name: 'スライドイン',
    description: '指定方向からスライドして表示されます',
    category: 'entrance',
    defaultDuration: 0.5,
    defaultEasing: 'ease-out',
    paramSchema: [
      {
        key: 'direction',
        name: '方向',
        type: 'select',
        default: 'left',
        options: [
          { value: 'left', label: '左から' },
          { value: 'right', label: '右から' },
          { value: 'top', label: '上から' },
          { value: 'bottom', label: '下から' },
        ],
      },
      {
        key: 'distance',
        name: '距離',
        type: 'number',
        default: 100,
        min: 10,
        max: 500,
        step: 10,
      },
    ],
    defaultParams: {
      direction: 'left',
      distance: 100,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const distance = (params.distance as number) ?? 100;
    const dir = (params.direction as string) ?? 'left';

    let offsetX = 0;
    let offsetY = 0;

    switch (dir) {
      case 'left':
        offsetX = -distance * p;
        break;
      case 'right':
        offsetX = distance * p;
        break;
      case 'top':
        offsetY = -distance * p;
        break;
      case 'bottom':
        offsetY = distance * p;
        break;
    }

    return {
      x: offsetX,
      y: offsetY,
      opacity: 1 - p * 0.5,
    };
  },
};
