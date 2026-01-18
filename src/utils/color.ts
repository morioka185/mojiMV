/**
 * 色処理ユーティリティ
 * HEX/RGB変換、色補間、明るさ調整などを提供します
 */

/** RGB色オブジェクトの型定義 */
interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/**
 * HEXをRGBに変換
 * @param hex - HEX形式の色文字列（#RGB または #RRGGBB）
 * @returns RGBオブジェクト、または無効な入力の場合はnull
 * @example hexToRgb("#ff0000") -> { r: 255, g: 0, b: 0 }
 */
export function hexToRgb(hex: string): RgbColor | null {
  if (!hex || typeof hex !== 'string') {
    return null;
  }

  // #を除去
  let cleaned = hex.trim();
  if (cleaned.startsWith('#')) {
    cleaned = cleaned.slice(1);
  }

  // 3桁のショートハンドを6桁に展開
  if (cleaned.length === 3) {
    cleaned = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }

  // 6桁でない場合は無効
  if (cleaned.length !== 6) {
    return null;
  }

  // 16進数として解析
  const num = parseInt(cleaned, 16);

  // 無効な16進数の場合
  if (isNaN(num)) {
    return null;
  }

  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * RGBをHEXに変換
 * @param r - 赤（0-255）
 * @param g - 緑（0-255）
 * @param b - 青（0-255）
 * @returns HEX形式の色文字列
 * @example rgbToHex(255, 0, 0) -> "#ff0000"
 */
export function rgbToHex(r: number, g: number, b: number): string {
  // 値を0-255の範囲にクランプ
  const clamp = (value: number): number => {
    if (!Number.isFinite(value)) return 0;
    return Math.max(0, Math.min(255, Math.round(value)));
  };

  const rClamped = clamp(r);
  const gClamped = clamp(g);
  const bClamped = clamp(b);

  const toHex = (value: number): string => value.toString(16).padStart(2, '0');

  return `#${toHex(rClamped)}${toHex(gClamped)}${toHex(bClamped)}`;
}

/**
 * 色の補間（アニメーション用）
 * @param color1 - 開始色（HEX形式）
 * @param color2 - 終了色（HEX形式）
 * @param t - 補間係数（0.0 - 1.0）
 * @returns 補間された色（HEX形式）
 * @example interpolateColor("#ff0000", "#0000ff", 0.5) -> "#800080"
 */
export function interpolateColor(color1: string, color2: string, t: number): string {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  // 無効な色の場合はcolor1を返す（またはデフォルト）
  if (!rgb1) {
    return color2 && hexToRgb(color2) ? color2 : '#000000';
  }
  if (!rgb2) {
    return color1;
  }

  // tを0-1の範囲にクランプ
  const clampedT = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0));

  // 線形補間
  const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * clampedT);
  const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * clampedT);
  const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * clampedT);

  return rgbToHex(r, g, b);
}

/**
 * 色の明るさを調整
 * @param hex - HEX形式の色文字列
 * @param percent - 明るさの変更率（正で明るく、負で暗く）
 * @returns 明るさ調整後の色（HEX形式）
 * @example adjustBrightness("#808080", 50) -> より明るいグレー
 */
export function adjustBrightness(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);

  if (!rgb) {
    return hex || '#000000';
  }

  if (!Number.isFinite(percent)) {
    return hex;
  }

  // percentを-100から100の範囲にクランプ
  const clampedPercent = Math.max(-100, Math.min(100, percent));
  const factor = clampedPercent / 100;

  let r: number;
  let g: number;
  let b: number;

  if (factor >= 0) {
    // 明るくする: 白（255）に向かって補間
    r = Math.round(rgb.r + (255 - rgb.r) * factor);
    g = Math.round(rgb.g + (255 - rgb.g) * factor);
    b = Math.round(rgb.b + (255 - rgb.b) * factor);
  } else {
    // 暗くする: 黒（0）に向かって補間
    r = Math.round(rgb.r * (1 + factor));
    g = Math.round(rgb.g * (1 + factor));
    b = Math.round(rgb.b * (1 + factor));
  }

  return rgbToHex(r, g, b);
}

/**
 * 色のアルファ付きCSS文字列を生成
 * @param hex - HEX形式の色文字列
 * @param alpha - アルファ値（0.0 - 1.0）
 * @returns rgba()形式のCSS色文字列
 * @example colorWithAlpha("#ff0000", 0.5) -> "rgba(255, 0, 0, 0.5)"
 */
export function colorWithAlpha(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);

  if (!rgb) {
    return `rgba(0, 0, 0, ${Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1})`;
  }

  // alphaを0-1の範囲にクランプ
  const clampedAlpha = Math.max(0, Math.min(1, Number.isFinite(alpha) ? alpha : 1));

  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clampedAlpha})`;
}
