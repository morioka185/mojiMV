/**
 * 分裂（Split）エフェクト
 * 文字が分離していく効果
 */

import type { ContinuousEffect } from '../types';

export const splitEffect: ContinuousEffect = {
  template: {
    type: 'split',
    name: '分裂',
    description: '文字が分離していく。二面性や内なる分裂を表現',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'splitX',
        name: 'X方向分離',
        type: 'number',
        default: 20,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        key: 'splitY',
        name: 'Y方向分離',
        type: 'number',
        default: 0,
        min: 0,
        max: 100,
        step: 1,
      },
      {
        key: 'alternate',
        name: '交互分離',
        type: 'boolean',
        default: true,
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
      splitX: 20,
      splitY: 0,
      alternate: true,
      speed: 1,
    },
  },
  calculate: (time, params) => {
    const splitX = (params.splitX as number) ?? 20;
    const splitY = (params.splitY as number) ?? 0;
    const speed = (params.speed as number) ?? 1;

    // 時間に応じて分離度が脈動（0.5〜1.0の範囲で変化、常に分裂が見える）
    const pulse = Math.sin(time * speed * Math.PI * 2) * 0.25 + 0.75;

    // 分離量を計算（レンダラー側で±この値でテキストを2回描画）
    const splitOffsetX = splitX * pulse;
    const splitOffsetY = splitY * pulse;

    return {
      splitOffsetX,
      splitOffsetY,
    };
  },
};
