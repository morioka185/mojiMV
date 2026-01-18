/**
 * イージングユーティリティ関数
 */

import type { EasingFunction } from '../../types';

/**
 * 値を0から1の範囲にクランプする
 * @param t - 入力値
 * @returns 0から1の範囲にクランプされた値
 */
export function clamp01(t: number): number {
  if (t < 0) return 0;
  if (t > 1) return 1;
  return t;
}

/**
 * 値の補間にイージングを適用する
 * @param start - 開始値
 * @param end - 終了値
 * @param t - 0から1の進行度
 * @param easing - イージング関数（省略時はlinear）
 * @returns 補間された値
 */
export function interpolate(
  start: number,
  end: number,
  t: number,
  easing: EasingFunction = (x) => x
): number {
  const clampedT = clamp01(t);
  const easedT = easing(clampedT);
  return start + (end - start) * easedT;
}

/**
 * 範囲を指定した補間
 * 入力値を入力範囲から出力範囲にマッピングする
 * @param value - 入力値
 * @param inputStart - 入力範囲の開始値
 * @param inputEnd - 入力範囲の終了値
 * @param outputStart - 出力範囲の開始値
 * @param outputEnd - 出力範囲の終了値
 * @param easing - イージング関数（省略時はlinear）
 * @returns マッピングされた値
 */
export function interpolateInRange(
  value: number,
  inputStart: number,
  inputEnd: number,
  outputStart: number,
  outputEnd: number,
  easing: EasingFunction = (x) => x
): number {
  // 入力範囲が0の場合は出力の開始値を返す
  if (inputEnd === inputStart) {
    return outputStart;
  }

  // 入力値を0-1の範囲に正規化
  const t = (value - inputStart) / (inputEnd - inputStart);

  return interpolate(outputStart, outputEnd, t, easing);
}
