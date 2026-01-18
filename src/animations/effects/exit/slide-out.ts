/**
 * スライドアウト アニメーション
 */

import type { TransitionEffect } from '../types';

export const slideOutEffect: TransitionEffect = {
  template: {
    type: 'slide-out',
    name: 'スライドアウト',
    description: '指定方向にスライドして消えます',
    category: 'exit',
    defaultDuration: 0.5,
    defaultEasing: 'ease-in',
    paramSchema: [
      {
        key: 'direction',
        name: '方向',
        type: 'select',
        default: 'right',
        options: [
          { value: 'left', label: '左へ' },
          { value: 'right', label: '右へ' },
          { value: 'top', label: '上へ' },
          { value: 'bottom', label: '下へ' },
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
      direction: 'right',
      distance: 100,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const distance = (params.distance as number) ?? 100;
    const dir = (params.direction as string) ?? 'right';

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
