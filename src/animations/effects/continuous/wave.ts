/**
 * ウェーブ（波）エフェクト
 */

import type { ContinuousEffect } from '../types';

export const waveEffect: ContinuousEffect = {
  template: {
    type: 'wave',
    name: 'ウェーブ',
    description: 'テキストが波打ちます',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'amplitude',
        name: '振幅',
        type: 'number',
        default: 10,
        min: 1,
        max: 50,
        step: 1,
      },
      {
        key: 'frequency',
        name: '周波数',
        type: 'number',
        default: 2,
        min: 0.5,
        max: 10,
        step: 0.5,
      },
      {
        key: 'speed',
        name: '速度',
        type: 'number',
        default: 1,
        min: 0.1,
        max: 5,
        step: 0.1,
      },
    ],
    defaultParams: {
      amplitude: 10,
      frequency: 2,
      speed: 1,
    },
  },
  calculate: (time, params) => {
    const amplitude = (params.amplitude as number) ?? 10;
    const frequency = (params.frequency as number) ?? 2;
    const offsetY = Math.sin(time * frequency * Math.PI * 2) * amplitude;
    return { y: offsetY };
  },
};
