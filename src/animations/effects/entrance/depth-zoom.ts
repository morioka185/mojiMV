/**
 * 奥から迫る（Depth Zoom）アニメーション
 * 心理的圧迫感を演出する3D的拡大効果
 */

import type { TransitionEffect } from '../types';

export const depthZoomEffect: TransitionEffect = {
  template: {
    type: 'depth-zoom',
    name: '奥から迫る',
    description: '画面奥から急速に迫ってくる3D的な拡大効果。圧迫感を演出',
    category: 'entrance',
    defaultDuration: 0.4,
    defaultEasing: 'easeOutExpo',
    paramSchema: [
      {
        key: 'startScale',
        name: '開始スケール',
        type: 'number',
        default: 0.1,
        min: 0,
        max: 0.5,
        step: 0.05,
      },
      {
        key: 'overshoot',
        name: 'オーバーシュート',
        type: 'number',
        default: 1.1,
        min: 1.0,
        max: 1.5,
        step: 0.05,
      },
      {
        key: 'startBlur',
        name: '開始ブラー',
        type: 'number',
        default: 20,
        min: 0,
        max: 50,
        step: 5,
      },
    ],
    defaultParams: {
      startScale: 0.1,
      overshoot: 1.1,
      startBlur: 20,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const startScale = (params.startScale as number) ?? 0.1;
    const overshoot = (params.overshoot as number) ?? 1.1;
    const startBlur = (params.startBlur as number) ?? 20;

    const scale =
      direction === 'enter' ? startScale + (overshoot - startScale) * (1 - p) : 1;
    const blur = startBlur * p;

    return { scale, blur, opacity: 1 - p * 0.3 };
  },
};
