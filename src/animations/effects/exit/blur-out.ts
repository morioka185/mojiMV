/**
 * ブラーアウト アニメーション
 * フォーカスからぼけていく効果
 */

import type { TransitionEffect } from '../types';

export const blurOutEffect: TransitionEffect = {
  template: {
    type: 'blur-out',
    name: 'ブラーアウト',
    description: 'フォーカスからぼけていく。意識の薄れや遠ざかりを表現',
    category: 'exit',
    defaultDuration: 0.5,
    defaultEasing: 'ease-in',
    paramSchema: [
      {
        key: 'endBlur',
        name: '終了ブラー量',
        type: 'number',
        default: 20,
        min: 5,
        max: 50,
        step: 5,
      },
    ],
    defaultParams: {
      endBlur: 20,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const endBlur = (params.endBlur as number) ?? 20;
    return { blur: endBlur * p, opacity: 1 - p };
  },
};
