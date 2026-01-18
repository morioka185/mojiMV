/**
 * イージング関数ライブラリ
 *
 * 注意: このファイルは後方互換性のために残されています。
 * 新しいコードでは src/animations/easing/ からインポートしてください。
 */

export {
  // ユーティリティ
  clamp01,
  interpolate,
  interpolateInRange,
  // 線形
  linear,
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
  // ゲッター
  getEasingFunction,
} from './easing/index';
