/**
 * 四次（Quart）イージング関数
 */

/**
 * 四次イージング（加速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInQuart(t: number): number {
  return t * t * t * t;
}

/**
 * 四次イージング（減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutQuart(t: number): number {
  const t1 = t - 1;
  return 1 - t1 * t1 * t1 * t1;
}

/**
 * 四次イージング（加速→減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutQuart(t: number): number {
  const t1 = t - 1;
  return t < 0.5 ? 8 * t * t * t * t : 1 - 8 * t1 * t1 * t1 * t1;
}
