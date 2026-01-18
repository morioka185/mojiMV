/**
 * シェイク（揺れ）エフェクト
 */

import type { ContinuousEffect } from '../types';

export const shakeEffect: ContinuousEffect = {
  template: {
    type: 'shake',
    name: 'シェイク',
    description: 'テキストが揺れます',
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
        key: 'speed',
        name: '速度',
        type: 'number',
        default: 10,
        min: 1,
        max: 50,
        step: 1,
      },
    ],
    defaultParams: {
      intensity: 5,
      speed: 10,
    },
  },
  calculate: (time, params) => {
    const shakeIntensity = (params.intensity as number) ?? 5;
    const speed = (params.speed as number) ?? 20;
    const offsetX = Math.sin(time * speed) * shakeIntensity;
    const offsetY = Math.cos(time * speed * 1.3) * shakeIntensity;
    return { x: offsetX, y: offsetY };
  },
};
