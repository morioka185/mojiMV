/**
 * グロー（発光）エフェクト
 */

import type { ContinuousEffect } from '../types';

export const glowEffect: ContinuousEffect = {
  template: {
    type: 'glow',
    name: 'グロー',
    description: 'テキストが光り輝きます',
    category: 'effect',
    defaultDuration: 0,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'glowColor',
        name: 'グローの色',
        type: 'string',
        default: '#ffffff',
      },
      {
        key: 'glowIntensity',
        name: '強度',
        type: 'number',
        default: 10,
        min: 1,
        max: 50,
        step: 1,
      },
      {
        key: 'pulse',
        name: '点滅',
        type: 'boolean',
        default: false,
      },
      {
        key: 'pulseSpeed',
        name: '点滅速度',
        type: 'number',
        default: 1,
        min: 0.1,
        max: 5,
        step: 0.1,
      },
    ],
    defaultParams: {
      glowColor: '#ffffff',
      glowIntensity: 10,
      pulse: false,
      pulseSpeed: 1,
    },
  },
  calculate: (time, params) => {
    const intensity = (params.intensity as number) ?? (params.glowIntensity as number) ?? 20;
    const pulse = (params.pulse as boolean) ?? false;
    const pulseSpeed = (params.pulseSpeed as number) ?? 1;

    const glowValue = pulse
      ? intensity * (0.5 + 0.5 * Math.sin(time * pulseSpeed * Math.PI * 2))
      : intensity;

    return {
      glowIntensity: glowValue,
      glowColor: (params.color as string) ?? (params.glowColor as string) ?? '#ffffff',
    };
  },
};
