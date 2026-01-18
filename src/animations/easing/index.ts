/**
 * イージング関数ライブラリ
 * アニメーションの進行度を変換するための関数群
 */

import type { EasingType, EasingFunction } from '../../types';

// ユーティリティ
export { clamp01, interpolate, interpolateInRange } from './utils';

// 線形
export { linear } from './linear';

// Quad（二次）
export { easeInQuad, easeOutQuad, easeInOutQuad } from './quad';

// Cubic（三次）
export { easeInCubic, easeOutCubic, easeInOutCubic } from './cubic';

// Quart（四次）
export { easeInQuart, easeOutQuart, easeInOutQuart } from './quart';

// Sine（サイン波）
export { easeInSine, easeOutSine, easeInOutSine } from './sine';

// Expo（指数）
export { easeInExpo, easeOutExpo, easeInOutExpo } from './expo';

// Back（オーバーシュート）
export { easeInBack, easeOutBack, easeInOutBack } from './back';

// Bounce（バウンス）
export { easeInBounce, easeOutBounce, easeInOutBounce } from './bounce';

// Elastic（弾性）
export { easeInElastic, easeOutElastic, easeInOutElastic } from './elastic';

// 各関数をインポート
import { linear } from './linear';
import { easeInQuad, easeOutQuad, easeInOutQuad } from './quad';
import { easeInCubic, easeOutCubic, easeInOutCubic } from './cubic';
import { easeInQuart, easeOutQuart, easeInOutQuart } from './quart';
import { easeInSine, easeOutSine, easeInOutSine } from './sine';
import { easeInExpo, easeOutExpo, easeInOutExpo } from './expo';
import { easeInBack, easeOutBack, easeInOutBack } from './back';
import { easeInBounce, easeOutBounce, easeInOutBounce } from './bounce';
import { easeInElastic, easeOutElastic, easeInOutElastic } from './elastic';

/**
 * イージング関数のマッピングテーブル
 */
const easingFunctions: Record<EasingType, EasingFunction> = {
  // 線形
  linear,

  // 汎用エイリアス
  'ease-in': easeInQuad,
  'ease-out': easeOutQuad,
  'ease-in-out': easeInOutQuad,

  // Quad
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,

  // Cubic
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,

  // Quart
  easeInQuart,
  easeOutQuart,
  easeInOutQuart,

  // Sine
  easeInSine,
  easeOutSine,
  easeInOutSine,

  // Expo
  easeInExpo,
  easeOutExpo,
  easeInOutExpo,

  // Back
  easeInBack,
  easeOutBack,
  easeInOutBack,

  // Bounce
  easeInBounce,
  easeOutBounce,
  easeInOutBounce,

  // Elastic
  easeInElastic,
  easeOutElastic,
  easeInOutElastic,
};

/**
 * EasingType文字列からイージング関数を取得する
 * @param type - イージングタイプ文字列
 * @returns 対応するイージング関数
 */
export function getEasingFunction(type: EasingType): EasingFunction {
  return easingFunctions[type];
}
