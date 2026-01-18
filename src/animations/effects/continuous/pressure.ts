/**
 * 圧迫（Pressure）エフェクト
 * じわじわと迫ってくる圧迫感
 */

import type { ContinuousEffect } from '../types';

export const pressureEffect: ContinuousEffect = {
  template: {
    type: 'pressure',
    name: '圧迫',
    description: 'じわじわと迫ってくる圧迫感。画面を占有するような恐怖を演出',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'maxScale',
        name: '最大スケール',
        type: 'number',
        default: 1.5,
        min: 1.1,
        max: 3,
        step: 0.1,
      },
      {
        key: 'speed',
        name: '速度',
        type: 'number',
        default: 0.5,
        min: 0.1,
        max: 2,
        step: 0.1,
      },
      {
        key: 'pulse',
        name: '脈動',
        type: 'boolean',
        default: true,
      },
    ],
    defaultParams: {
      maxScale: 1.5,
      speed: 0.5,
      pulse: true,
    },
  },
  calculate: (time, params) => {
    const maxScale = (params.maxScale as number) ?? 1.5;
    const speed = (params.speed as number) ?? 0.5;
    const pulse = (params.pulse as boolean) ?? true;

    let scale: number;
    if (pulse) {
      // 脈動しながら徐々に大きくなる
      const baseGrowth = Math.min(time * speed * 0.1, maxScale - 1);
      const pulseAmount = Math.sin(time * speed * Math.PI * 2) * 0.05;
      scale = 1 + baseGrowth + pulseAmount;
    } else {
      // 線形に大きくなる
      scale = Math.min(1 + time * speed * 0.2, maxScale);
    }

    return { scale };
  },
};
