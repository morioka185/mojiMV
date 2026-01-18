/**
 * 二次（Quad）イージング関数
 */

/**
 * 二次イージング（加速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInQuad(t: number): number {
  return t * t;
}

/**
 * 二次イージング（減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutQuad(t: number): number {
  return t * (2 - t);
}

/**
 * 二次イージング（加速→減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}
