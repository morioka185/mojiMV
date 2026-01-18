/**
 * フリッカー（点滅）エフェクト
 * 不規則な点滅効果
 */

import type { ContinuousEffect } from '../types';

/**
 * 擬似乱数生成（シードベース）
 */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const flickerEffect: ContinuousEffect = {
  template: {
    type: 'flicker',
    name: 'フリッカー',
    description: '不規則な点滅。緊張感や不安定さを演出',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'speed',
        name: '速度',
        type: 'number',
        default: 10,
        min: 1,
        max: 30,
        step: 1,
      },
      {
        key: 'minOpacity',
        name: '最小不透明度',
        type: 'number',
        default: 0.3,
        min: 0,
        max: 0.9,
        step: 0.1,
      },
      {
        key: 'randomness',
        name: 'ランダム性',
        type: 'number',
        default: 0.5,
        min: 0,
        max: 1,
        step: 0.1,
      },
    ],
    defaultParams: {
      speed: 10,
      minOpacity: 0.3,
      randomness: 0.5,
    },
  },
  calculate: (time, params) => {
    const speed = (params.speed as number) ?? 10;
    const minOpacity = (params.minOpacity as number) ?? 0.3;
    const randomness = (params.randomness as number) ?? 0.5;

    // 基本の点滅パターン
    const base = Math.sin(time * speed * Math.PI * 2);
    // ランダム性を加える
    const seed = Math.floor(time * speed * 2);
    const randomFactor = pseudoRandom(seed) * randomness;
    const flicker = ((base + 1) / 2) * (1 - randomFactor) + randomFactor;
    const opacity = minOpacity + (1 - minOpacity) * flicker;

    return { opacity };
  },
};
