import { describe, it, expect } from 'vitest';
import {
  hexToRgb,
  rgbToHex,
  interpolateColor,
  adjustBrightness,
  colorWithAlpha,
} from '../../utils/color';

describe('color utilities', () => {
  describe('hexToRgb', () => {
    describe('正常系', () => {
      it('6桁のHEX（#付き）を変換する', () => {
        expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 });
      });

      it('6桁のHEX（#なし）を変換する', () => {
        expect(hexToRgb('00ff00')).toEqual({ r: 0, g: 255, b: 0 });
      });

      it('3桁のショートハンドを変換する', () => {
        expect(hexToRgb('#f00')).toEqual({ r: 255, g: 0, b: 0 });
      });

      it('3桁のショートハンド（#なし）を変換する', () => {
        expect(hexToRgb('0f0')).toEqual({ r: 0, g: 255, b: 0 });
      });

      it('大文字のHEXを変換する', () => {
        expect(hexToRgb('#FF00FF')).toEqual({ r: 255, g: 0, b: 255 });
      });

      it('黒を変換する', () => {
        expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
      });

      it('白を変換する', () => {
        expect(hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
      });

      it('グレーを変換する', () => {
        expect(hexToRgb('#808080')).toEqual({ r: 128, g: 128, b: 128 });
      });

      it('前後のスペースを無視する', () => {
        expect(hexToRgb('  #ff0000  ')).toEqual({ r: 255, g: 0, b: 0 });
      });
    });

    describe('エッジケース・エラーケース', () => {
      it('空文字列でnullを返す', () => {
        expect(hexToRgb('')).toBeNull();
      });

      it('nullでnullを返す', () => {
        expect(hexToRgb(null as unknown as string)).toBeNull();
      });

      it('undefinedでnullを返す', () => {
        expect(hexToRgb(undefined as unknown as string)).toBeNull();
      });

      it('不正な長さでnullを返す', () => {
        expect(hexToRgb('#ff00')).toBeNull();
      });

      it('不正な文字を含む場合nullを返す', () => {
        expect(hexToRgb('#gggggg')).toBeNull();
      });

      it('数値でnullを返す', () => {
        expect(hexToRgb(123 as unknown as string)).toBeNull();
      });
    });
  });

  describe('rgbToHex', () => {
    describe('正常系', () => {
      it('赤をHEXに変換する', () => {
        expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
      });

      it('緑をHEXに変換する', () => {
        expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
      });

      it('青をHEXに変換する', () => {
        expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
      });

      it('黒をHEXに変換する', () => {
        expect(rgbToHex(0, 0, 0)).toBe('#000000');
      });

      it('白をHEXに変換する', () => {
        expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
      });

      it('グレーをHEXに変換する', () => {
        expect(rgbToHex(128, 128, 128)).toBe('#808080');
      });
    });

    describe('エッジケース', () => {
      it('255を超える値は255にクランプする', () => {
        expect(rgbToHex(300, 0, 0)).toBe('#ff0000');
      });

      it('負の値は0にクランプする', () => {
        expect(rgbToHex(-10, 0, 0)).toBe('#000000');
      });

      it('小数は丸める', () => {
        expect(rgbToHex(127.6, 0, 0)).toBe('#800000');
      });

      it('NaNは0として扱う', () => {
        expect(rgbToHex(NaN, 0, 0)).toBe('#000000');
      });

      it('Infinityは0として扱う（非有限値）', () => {
        expect(rgbToHex(Infinity, 0, 0)).toBe('#000000');
      });

      it('-Infinityは0にクランプする', () => {
        expect(rgbToHex(-Infinity, 0, 0)).toBe('#000000');
      });
    });
  });

  describe('interpolateColor', () => {
    describe('正常系', () => {
      it('t=0で開始色を返す', () => {
        expect(interpolateColor('#ff0000', '#0000ff', 0)).toBe('#ff0000');
      });

      it('t=1で終了色を返す', () => {
        expect(interpolateColor('#ff0000', '#0000ff', 1)).toBe('#0000ff');
      });

      it('t=0.5で中間色を返す', () => {
        expect(interpolateColor('#ff0000', '#0000ff', 0.5)).toBe('#800080');
      });

      it('黒から白への補間', () => {
        expect(interpolateColor('#000000', '#ffffff', 0.5)).toBe('#808080');
      });

      it('同じ色同士の補間', () => {
        expect(interpolateColor('#ff0000', '#ff0000', 0.5)).toBe('#ff0000');
      });
    });

    describe('エッジケース', () => {
      it('t < 0は0にクランプする', () => {
        expect(interpolateColor('#ff0000', '#0000ff', -0.5)).toBe('#ff0000');
      });

      it('t > 1は1にクランプする', () => {
        expect(interpolateColor('#ff0000', '#0000ff', 1.5)).toBe('#0000ff');
      });

      it('tがNaNの場合は0として扱う', () => {
        expect(interpolateColor('#ff0000', '#0000ff', NaN)).toBe('#ff0000');
      });

      it('color1が無効な場合はcolor2を返す', () => {
        expect(interpolateColor('invalid', '#0000ff', 0.5)).toBe('#0000ff');
      });

      it('color2が無効な場合はcolor1を返す', () => {
        expect(interpolateColor('#ff0000', 'invalid', 0.5)).toBe('#ff0000');
      });

      it('両方無効な場合は黒を返す', () => {
        expect(interpolateColor('invalid1', 'invalid2', 0.5)).toBe('#000000');
      });
    });
  });

  describe('adjustBrightness', () => {
    describe('正常系', () => {
      it('percent=0で元の色を返す', () => {
        expect(adjustBrightness('#808080', 0)).toBe('#808080');
      });

      it('percent=100で白を返す', () => {
        expect(adjustBrightness('#808080', 100)).toBe('#ffffff');
      });

      it('percent=-100で黒を返す', () => {
        expect(adjustBrightness('#808080', -100)).toBe('#000000');
      });

      it('percent=50で明るくなる', () => {
        const result = adjustBrightness('#808080', 50);
        const rgb = hexToRgb(result);
        expect(rgb).not.toBeNull();
        expect(rgb!.r).toBeGreaterThan(128);
      });

      it('percent=-50で暗くなる', () => {
        const result = adjustBrightness('#808080', -50);
        const rgb = hexToRgb(result);
        expect(rgb).not.toBeNull();
        expect(rgb!.r).toBeLessThan(128);
      });

      it('赤色を明るくする', () => {
        const result = adjustBrightness('#ff0000', 50);
        expect(hexToRgb(result)).toEqual({ r: 255, g: 128, b: 128 });
      });
    });

    describe('エッジケース', () => {
      it('無効なHEXの場合はそのまま返す', () => {
        expect(adjustBrightness('invalid', 50)).toBe('invalid');
      });

      it('空文字列の場合は黒を返す', () => {
        expect(adjustBrightness('', 50)).toBe('#000000');
      });

      it('percentがNaNの場合は元の色を返す', () => {
        expect(adjustBrightness('#808080', NaN)).toBe('#808080');
      });

      it('percent > 100は100にクランプする', () => {
        expect(adjustBrightness('#808080', 200)).toBe('#ffffff');
      });

      it('percent < -100は-100にクランプする', () => {
        expect(adjustBrightness('#808080', -200)).toBe('#000000');
      });
    });
  });

  describe('colorWithAlpha', () => {
    describe('正常系', () => {
      it('alpha=1で完全不透明', () => {
        expect(colorWithAlpha('#ff0000', 1)).toBe('rgba(255, 0, 0, 1)');
      });

      it('alpha=0で完全透明', () => {
        expect(colorWithAlpha('#ff0000', 0)).toBe('rgba(255, 0, 0, 0)');
      });

      it('alpha=0.5で半透明', () => {
        expect(colorWithAlpha('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
      });

      it('黒にアルファを適用', () => {
        expect(colorWithAlpha('#000000', 0.3)).toBe('rgba(0, 0, 0, 0.3)');
      });

      it('白にアルファを適用', () => {
        expect(colorWithAlpha('#ffffff', 0.7)).toBe('rgba(255, 255, 255, 0.7)');
      });
    });

    describe('エッジケース', () => {
      it('alpha < 0は0にクランプする', () => {
        expect(colorWithAlpha('#ff0000', -0.5)).toBe('rgba(255, 0, 0, 0)');
      });

      it('alpha > 1は1にクランプする', () => {
        expect(colorWithAlpha('#ff0000', 1.5)).toBe('rgba(255, 0, 0, 1)');
      });

      it('alphaがNaNの場合は1を使う', () => {
        expect(colorWithAlpha('#ff0000', NaN)).toBe('rgba(255, 0, 0, 1)');
      });

      it('無効なHEXの場合は黒を使う', () => {
        expect(colorWithAlpha('invalid', 0.5)).toBe('rgba(0, 0, 0, 0.5)');
      });

      it('空文字列の場合は黒を使う', () => {
        expect(colorWithAlpha('', 0.5)).toBe('rgba(0, 0, 0, 0.5)');
      });
    });
  });
});
