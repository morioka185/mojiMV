/**
 * バック（Back）イージング関数
 * オーバーシュート効果
 */

/** Backイージングのオーバーシュート量 */
const BACK_OVERSHOOT = 1.70158;

/**
 * Backイージング（加速・開始時に行き過ぎ）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値（途中で負の値を通る）
 */
export function easeInBack(t: number): number {
  const s = BACK_OVERSHOOT;
  return t * t * ((s + 1) * t - s);
}

/**
 * Backイージング（減速・終了時に行き過ぎ）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値（途中で1を超える値を通る）
 */
export function easeOutBack(t: number): number {
  const s = BACK_OVERSHOOT;
  const t1 = t - 1;
  return t1 * t1 * ((s + 1) * t1 + s) + 1;
}

/**
 * Backイージング（加速→減速・両端で行き過ぎ）
 * @param t - 0から1の進行度
 * @returns イージング適用後の値
 */
export function easeInOutBack(t: number): number {
  const s = BACK_OVERSHOOT * 1.525;
  if (t < 0.5) {
    return (2 * t * 2 * t * ((s + 1) * 2 * t - s)) / 2;
  }
  const t1 = 2 * t - 2;
  return (t1 * t1 * ((s + 1) * t1 + s) + 2) / 2;
}
