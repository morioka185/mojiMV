/**
 * フェードイン アニメーション
 */

import type { TransitionEffect } from '../types';

export const fadeInEffect: TransitionEffect = {
  template: {
    type: 'fade-in',
    name: 'フェードイン',
    description: '透明から徐々に表示されます',
    category: 'entrance',
    defaultDuration: 0.5,
    defaultEasing: 'ease-out',
    paramSchema: [],
    defaultParams: {},
  },
  calculate: (progress, _params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    return { opacity: 1 - p };
  },
};

export const fadeInCharsEffect: TransitionEffect = {
  template: {
    type: 'fade-in-chars',
    name: '文字フェード',
    description: '一文字ずつフェードインします',
    category: 'entrance',
    defaultDuration: 0.8,
    defaultEasing: 'ease-out',
    paramSchema: [
      {
        key: 'charDelay',
        name: '文字間隔',
        type: 'number',
        default: 0.03,
        min: 0.01,
        max: 0.3,
        step: 0.01,
      },
      {
        key: 'stagger',
        name: 'ずれ時間',
        type: 'number',
        default: 0.05,
        min: 0,
        max: 0.5,
        step: 0.01,
      },
    ],
    defaultParams: {
      charDelay: 0.03,
      stagger: 0.05,
    },
  },
  calculate: (progress, _params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    return { opacity: 1 - p };
  },
};
