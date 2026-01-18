/**
 * 指数（Expo）イージング関数
 */

/**
 * 指数イージング（加速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInExpo(t: number): number {
  return t === 0 ? 0 : Math.pow(2, 10 * t - 10);
}

/**
 * 指数イージング（減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

/**
 * 指数イージング（加速→減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutExpo(t: number): number {
  if (t === 0) return 0;
  if (t === 1) return 1;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
}
