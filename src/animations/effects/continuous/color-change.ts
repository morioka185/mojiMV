/**
 * カラーチェンジ エフェクト
 * テキストの色が変化する効果
 */

import type { ContinuousEffect } from '../types';

/**
 * Hex色コードをRGBに変換
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * RGBをHex色コードに変換
 */
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * 2つの色を補間
 */
function interpolateColor(
  fromColor: string,
  toColor: string,
  progress: number
): string {
  const from = hexToRgb(fromColor);
  const to = hexToRgb(toColor);

  if (!from || !to) {
    return fromColor;
  }

  const r = from.r + (to.r - from.r) * progress;
  const g = from.g + (to.g - from.g) * progress;
  const b = from.b + (to.b - from.b) * progress;

  return rgbToHex(r, g, b);
}

export const colorChangeEffect: ContinuousEffect = {
  template: {
    type: 'color-change',
    name: 'カラーチェンジ',
    description: 'テキストの色が変化します',
    category: 'effect',
    defaultDuration: 2,
    defaultEasing: 'linear',
    paramSchema: [
      {
        key: 'fromColor',
        name: '元の色',
        type: 'string',
        default: '#ffffff',
      },
      {
        key: 'toColor',
        name: '変化先の色',
        type: 'string',
        default: '#ff0000',
      },
      {
        key: 'duration',
        name: '変化時間（秒）',
        type: 'number',
        default: 2,
        min: 0.1,
        max: 10,
        step: 0.1,
      },
      {
        key: 'loop',
        name: 'ループ',
        type: 'boolean',
        default: true,
      },
    ],
    defaultParams: {
      fromColor: '#ffffff',
      toColor: '#ff0000',
      duration: 2,
      loop: true,
    },
  },
  calculate: (time, params) => {
    const fromColor = (params.fromColor as string) ?? '#ffffff';
    const toColor = (params.toColor as string) ?? '#ff0000';
    const duration = (params.duration as number) ?? 2;
    const loop = (params.loop as boolean) ?? true;

    // 進行度を計算
    let progress: number;
    if (loop) {
      // ループ時は往復（0→1→0→1...）
      const cycleTime = time % (duration * 2);
      if (cycleTime < duration) {
        progress = cycleTime / duration;
      } else {
        progress = 1 - (cycleTime - duration) / duration;
      }
    } else {
      // ループなしは0→1で固定
      progress = Math.min(time / duration, 1);
    }

    const color = interpolateColor(fromColor, toColor, progress);

    return { color };
  },
};
