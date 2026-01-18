/**
 * 歪み（Distort）エフェクト
 * テキストが歪む効果
 */

import type { ContinuousEffect } from '../types';

export const distortEffect: ContinuousEffect = {
  template: {
    type: 'distort',
    name: '歪み',
    description: 'テキストが歪む。心理的な歪みや不安を視覚化',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'amount',
        name: '歪み量',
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
      amount: 10,
      frequency: 2,
      speed: 1,
    },
  },
  calculate: (time, params) => {
    const amount = (params.amount as number) ?? 10;
    const frequency = (params.frequency as number) ?? 2;
    const speed = (params.speed as number) ?? 1;

    const distortX = Math.sin(time * speed * Math.PI * 2) * amount;
    const distortY = Math.cos(time * speed * Math.PI * 2 * 0.7) * amount * 0.5;
    const skewX = Math.sin(time * speed * Math.PI) * 5;

    return {
      x: distortX,
      y: distortY,
      skewX,
      distortAmount: amount,
      distortFrequency: frequency,
    };
  },
};
