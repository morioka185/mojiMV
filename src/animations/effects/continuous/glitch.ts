/**
 * グリッチ エフェクト
 * デジタルノイズ的な揺らぎとRGBズレ
 */

import type { ContinuousEffect } from '../types';

/**
 * 擬似乱数生成（シードベース）
 */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const glitchEffect: ContinuousEffect = {
  template: {
    type: 'glitch',
    name: 'グリッチ',
    description: 'デジタルノイズ的な揺らぎとRGBズレ。不安定さや狂気を表現',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'intensity',
        name: '強度',
        type: 'number',
        default: 5,
        min: 1,
        max: 30,
        step: 1,
      },
      {
        key: 'sliceCount',
        name: 'スライス数',
        type: 'number',
        default: 3,
        min: 1,
        max: 10,
        step: 1,
      },
      {
        key: 'rgbSplit',
        name: 'RGB分離',
        type: 'number',
        default: 3,
        min: 0,
        max: 20,
        step: 1,
      },
      {
        key: 'frequency',
        name: '発生頻度',
        type: 'number',
        default: 0.3,
        min: 0.1,
        max: 1,
        step: 0.1,
      },
    ],
    defaultParams: {
      intensity: 5,
      sliceCount: 3,
      rgbSplit: 3,
      frequency: 0.3,
    },
  },
  calculate: (time, params) => {
    const intensity = (params.intensity as number) ?? 5;
    const sliceCount = (params.sliceCount as number) ?? 3;
    const rgbSplit = (params.rgbSplit as number) ?? 3;
    const frequency = (params.frequency as number) ?? 0.3;

    // 擬似ランダム（時間ベース）
    const seed = Math.floor(time * 60);
    const random = pseudoRandom(seed);

    // グリッチが発生するかどうか
    const isGlitching = random < frequency;

    if (isGlitching) {
      const offsetX = (pseudoRandom(seed + 1) - 0.5) * intensity * 2;
      const offsetY = (pseudoRandom(seed + 2) - 0.5) * intensity;
      return {
        x: offsetX,
        y: offsetY,
        glitchIntensity: intensity,
        glitchSlices: sliceCount,
        chromaticOffset: rgbSplit,
      };
    }
    return {};
  },
};
