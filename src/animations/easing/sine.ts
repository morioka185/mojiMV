/**
 * サイン波（Sine）イージング関数
 */

/**
 * サインイージング（加速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInSine(t: number): number {
  return 1 - Math.cos((t * Math.PI) / 2);
}

/**
 * サインイージング（減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeOutSine(t: number): number {
  return Math.sin((t * Math.PI) / 2);
}

/**
 * サインイージング（加速→減速）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}
