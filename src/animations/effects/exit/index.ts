/**
 * 退場アニメーション - エクスポート
 */

export { fadeOutEffect } from './fade-out';
export { slideOutEffect } from './slide-out';
export { scaleOutEffect } from './scale-out';
export { blurOutEffect } from './blur-out';
export { scatterEffect } from './scatter';
export { shatterEffect } from './shatter';

import { fadeOutEffect } from './fade-out';
import { slideOutEffect } from './slide-out';
import { scaleOutEffect } from './scale-out';
import { blurOutEffect } from './blur-out';
import { scatterEffect } from './scatter';
import { shatterEffect } from './shatter';
import type { TransitionEffect } from '../types';

/**
 * 全退場エフェクトのマップ
 */
export const exitEffects: Record<string, TransitionEffect> = {
  'fade-out': fadeOutEffect,
  'slide-out': slideOutEffect,
  'scale-out': scaleOutEffect,
  'blur-out': blurOutEffect,
  scatter: scatterEffect,
  shatter: shatterEffect,
};
