/**
 * ID生成ユーティリティ
 * UUID および短いIDの生成を提供します
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * UUID生成
 * RFC4122準拠のUUID v4を生成します
 * @returns UUID文字列
 * @example generateId() -> "550e8400-e29b-41d4-a716-446655440000"
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * 短いID生成（表示用）
 * UUIDの最初の8文字を返します
 * @returns 短いID文字列（8文字）
 * @example generateShortId() -> "550e8400"
 */
export function generateShortId(): string {
  return uuidv4().substring(0, 8);
}
