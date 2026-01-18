/**
 * 弾性（Elastic）イージング関数
 */

/** Elasticイージングの周期 */
const ELASTIC_PERIOD = (2 * Math.PI) / 3;

/**
 * 弾性イージング（加速・開始時に弾性効果）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInElastic(t: number): number {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ELASTIC_PERIOD);
}

/**
 * 弾性イージング（減速・終了時に弾性効果）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutElastic(t: number): number {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ELASTIC_PERIOD) + 1;
}

/**
 * 弾性イージング（加速→減速・両端で弾性効果）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutElastic(t: number): number {
  const c5 = (2 * Math.PI) / 4.5;

  if (t === 0) return 0;
  if (t === 1) return 1;

  return t < 0.5
    ? -(Math.pow(2, 20 * t - 10) * Math.sin((20 * t - 11.125) * c5)) / 2
    : (Math.pow(2, -20 * t + 10) * Math.sin((20 * t - 11.125) * c5)) / 2 + 1;
}
