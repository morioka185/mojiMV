/**
 * バウンス（Bounce）イージング関数
 */

/**
 * バウンスイージング（減速・終了時にバウンス）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;

  if (t < 1 / d1) {
    return n1 * t * t;
  } else if (t < 2 / d1) {
    const t1 = t - 1.5 / d1;
    return n1 * t1 * t1 + 0.75;
  } else if (t < 2.5 / d1) {
    const t1 = t - 2.25 / d1;
    return n1 * t1 * t1 + 0.9375;
  } else {
    const t1 = t - 2.625 / d1;
    return n1 * t1 * t1 + 0.984375;
  }
}

/**
 * バウンスイージング（加速・開始時にバウンス）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInBounce(t: number): number {
  return 1 - easeOutBounce(1 - t);
}

/**
 * バウンスイージング（加速→減速・両端でバウンス）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutBounce(t: number): number {
  return t < 0.5
    ? (1 - easeOutBounce(1 - 2 * t)) / 2
    : (1 + easeOutBounce(2 * t - 1)) / 2;
}
