/**
 * タイプライター アニメーション
 */

import type { TransitionEffect } from '../types';

export const typewriterEffect: TransitionEffect = {
  template: {
    type: 'typewriter',
    name: 'タイプライター',
    description: '一文字ずつ順番に表示されます',
    category: 'entrance',
    defaultDuration: 1.0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'charDelay',
        name: '文字間隔',
        type: 'number',
        default: 0.05,
        min: 0.01,
        max: 0.5,
        step: 0.01,
      },
      {
        key: 'cursor',
        name: 'カーソル表示',
        type: 'boolean',
        default: false,
      },
    ],
    defaultParams: {
      charDelay: 0.05,
      cursor: false,
    },
  },
  calculate: () => {
    // タイプライターは文字数で制御するため、別途処理
    return { opacity: 1 };
  },
};

/**
 * タイプライター効果の表示テキストを計算
 */
export function calculateTypingText(
  fullText: string,
  delay: number,
  charDelay: number,
  localTime: number
): string {
  if (localTime < delay) {
    return '';
  }

  const elapsed = localTime - delay;
  const charsToShow = Math.floor(elapsed / charDelay);

  return fullText.slice(0, Math.min(charsToShow, fullText.length));
}
