/**
 * 継続エフェクト - エクスポート
 */

export { glowEffect } from './glow';
export { shakeEffect } from './shake';
export { waveEffect } from './wave';
export { glitchEffect } from './glitch';
export { flickerEffect } from './flicker';
export { distortEffect } from './distort';
export { pressureEffect } from './pressure';
export { splitEffect } from './split';
export { chromaticEffect } from './chromatic';
export { colorChangeEffect } from './color-change';

import { glowEffect } from './glow';
import { shakeEffect } from './shake';
import { waveEffect } from './wave';
import { glitchEffect } from './glitch';
import { flickerEffect } from './flicker';
import { distortEffect } from './distort';
import { pressureEffect } from './pressure';
import { splitEffect } from './split';
import { chromaticEffect } from './chromatic';
import { colorChangeEffect } from './color-change';
import type { ContinuousEffect } from '../types';

/**
 * 全継続エフェクトのマップ
 */
export const continuousEffects: Record<string, ContinuousEffect> = {
  glow: glowEffect,
  shake: shakeEffect,
  wave: waveEffect,
  glitch: glitchEffect,
  flicker: flickerEffect,
  distort: distortEffect,
  pressure: pressureEffect,
  split: splitEffect,
  chromatic: chromaticEffect,
  'color-change': colorChangeEffect,
};
