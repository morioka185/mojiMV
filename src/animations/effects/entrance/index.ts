/**
 * 入場アニメーション - エクスポート
 */

export { noneEffect, instantEffect } from './none';
export { fadeInEffect, fadeInCharsEffect } from './fade-in';
export { slideInEffect } from './slide-in';
export { scaleInEffect, bounceInEffect } from './scale-in';
export { rotateInEffect } from './rotate-in';
export { typewriterEffect, calculateTypingText } from './typewriter';
export { depthZoomEffect } from './depth-zoom';
export { blurInEffect } from './blur-in';

import { noneEffect, instantEffect } from './none';
import { fadeInEffect, fadeInCharsEffect } from './fade-in';
import { slideInEffect } from './slide-in';
import { scaleInEffect, bounceInEffect } from './scale-in';
import { rotateInEffect } from './rotate-in';
import { typewriterEffect } from './typewriter';
import { depthZoomEffect } from './depth-zoom';
import { blurInEffect } from './blur-in';
import type { TransitionEffect } from '../types';

/**
 * 全入場エフェクトのマップ
 */
export const entranceEffects: Record<string, TransitionEffect> = {
  none: noneEffect,
  instant: instantEffect,
  'fade-in': fadeInEffect,
  'fade-in-chars': fadeInCharsEffect,
  'slide-in': slideInEffect,
  'scale-in': scaleInEffect,
  'bounce-in': bounceInEffect,
  'rotate-in': rotateInEffect,
  typewriter: typewriterEffect,
  'depth-zoom': depthZoomEffect,
  'blur-in': blurInEffect,
};
