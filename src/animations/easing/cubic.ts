/**
 * 三次（Cubic）イージング関数
 */

/**
 * 三次イージング（加速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInCubic(t: number): number {
  return t * t * t;
}

/**
 * 三次イージング（減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutCubic(t: number): number {
  const t1 = t - 1;
  return t1 * t1 * t1 + 1;
}

/**
 * 三次イージング（加速→減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
}
