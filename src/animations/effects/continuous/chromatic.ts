/**
 * 色収差（Chromatic Aberration）エフェクト
 * RGBがずれる効果
 */

import type { ContinuousEffect } from '../types';

export const chromaticEffect: ContinuousEffect = {
  template: {
    type: 'chromatic',
    name: '色収差',
    description: 'RGBがずれる色収差効果。デジタルな異常や視覚的不安を表現',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'offset',
        name: 'オフセット量',
        type: 'number',
        default: 3,
        min: 1,
        max: 20,
        step: 1,
      },
      {
        key: 'angle',
        name: '角度',
        type: 'number',
        default: 0,
        min: 0,
        max: 360,
        step: 15,
      },
      {
        key: 'animate',
        name: 'アニメーション',
        type: 'boolean',
        default: false,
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
      offset: 3,
      angle: 0,
      animate: false,
      speed: 1,
    },
  },
  calculate: (time, params) => {
    const offset = (params.offset as number) ?? 3;
    const angle = (params.angle as number) ?? 0;
    const animate = (params.animate as boolean) ?? false;
    const speed = (params.speed as number) ?? 1;

    let chromaticOffset = offset;
    if (animate) {
      chromaticOffset = offset * (Math.sin(time * speed * Math.PI * 2) * 0.5 + 0.5) + 1;
    }

    return { chromaticOffset, chromaticAngle: angle };
  },
};
