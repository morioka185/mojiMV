/**
 * 時間変換ユーティリティ
 * 秒、フレーム、フォーマット文字列間の変換を提供します
 */

/**
 * 秒をフォーマット文字列に変換
 * @param seconds - 変換する秒数
 * @returns "MM:SS.mm" 形式の文字列
 * @example formatTime(65.5) -> "01:05.50"
 */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00.00';
  }

  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const centiseconds = Math.round((seconds - totalSeconds) * 100);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  const ms = String(centiseconds).padStart(2, '0');

  return `${mm}:${ss}.${ms}`;
}

/**
 * フォーマット文字列を秒に変換
 * @param timeString - "MM:SS.mm" 形式の文字列
 * @returns 秒数
 * @throws Error フォーマットが不正な場合
 * @example parseTime("01:05.50") -> 65.5
 */
export function parseTime(timeString: string): number {
  if (!timeString || typeof timeString !== 'string') {
    throw new Error('Invalid time string: empty or not a string');
  }

  const trimmed = timeString.trim();

  // "MM:SS.mm" または "MM:SS" 形式をサポート
  const regex = /^(\d{1,2}):(\d{2})(?:\.(\d{1,2}))?$/;
  const match = trimmed.match(regex);

  if (!match) {
    throw new Error(`Invalid time format: "${timeString}". Expected "MM:SS.mm" or "MM:SS"`);
  }

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  const centiseconds = match[3] ? parseInt(match[3].padEnd(2, '0'), 10) : 0;

  if (seconds >= 60) {
    throw new Error(`Invalid seconds value: ${seconds}. Must be less than 60`);
  }

  if (centiseconds >= 100) {
    throw new Error(`Invalid centiseconds value: ${centiseconds}. Must be less than 100`);
  }

  return minutes * 60 + seconds + centiseconds / 100;
}

/**
 * フレーム番号を秒に変換
 * @param frame - フレーム番号
 * @param fps - フレームレート（frames per second）
 * @returns 秒数
 * @throws Error fpsが0以下の場合
 */
export function frameToSeconds(frame: number, fps: number): number {
  if (fps <= 0) {
    throw new Error('FPS must be greater than 0');
  }

  if (!Number.isFinite(frame) || frame < 0) {
    return 0;
  }

  return frame / fps;
}

/**
 * 秒をフレーム番号に変換
 * @param seconds - 秒数
 * @param fps - フレームレート（frames per second）
 * @returns フレーム番号（切り捨て）
 * @throws Error fpsが0以下の場合
 */
export function secondsToFrame(seconds: number, fps: number): number {
  if (fps <= 0) {
    throw new Error('FPS must be greater than 0');
  }

  if (!Number.isFinite(seconds) || seconds < 0) {
    return 0;
  }

  return Math.floor(seconds * fps);
}

/**
 * 時間を指定精度で丸める
 * @param seconds - 丸める秒数
 * @param precision - 小数点以下の桁数（デフォルト: 2）
 * @returns 丸められた秒数
 */
export function roundTime(seconds: number, precision: number = 2): number {
  if (!Number.isFinite(seconds)) {
    return 0;
  }

  if (!Number.isFinite(precision) || precision < 0) {
    precision = 2;
  }

  const multiplier = Math.pow(10, Math.floor(precision));
  return Math.round(seconds * multiplier) / multiplier;
}

/**
 * 時間範囲のクランプ
 * @param time - クランプする時間
 * @param min - 最小値
 * @param max - 最大値
 * @returns クランプされた時間
 */
export function clampTime(time: number, min: number, max: number): number {
  if (!Number.isFinite(time)) {
    return min;
  }

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return time;
  }

  if (min > max) {
    // minとmaxが逆の場合は入れ替え
    [min, max] = [max, min];
  }

  return Math.max(min, Math.min(max, time));
}
