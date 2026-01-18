/**
 * ブラーイン アニメーション
 * ぼやけた状態からフォーカスが合う効果
 */

import type { TransitionEffect } from '../types';

export const blurInEffect: TransitionEffect = {
  template: {
    type: 'blur-in',
    name: 'ブラーイン',
    description: 'ぼやけた状態からフォーカスが合う。層の重なりや焦点移動を表現',
    category: 'entrance',
    defaultDuration: 0.5,
    defaultEasing: 'ease-out',
    paramSchema: [
      {
        key: 'startBlur',
        name: '開始ブラー量',
        type: 'number',
        default: 20,
        min: 5,
        max: 50,
        step: 5,
      },
    ],
    defaultParams: {
      startBlur: 20,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const startBlur = (params.startBlur as number) ?? 20;
    return { blur: startBlur * p, opacity: 1 - p * 0.2 };
  },
};
