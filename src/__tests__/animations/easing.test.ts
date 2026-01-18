/**
 * イージング関数のテスト
 */

import { describe, it, expect } from 'vitest';
import {
  // ユーティリティ
  clamp01,
  interpolate,
  interpolateInRange,
  // 線形
  linear,
  // Quad
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,
  // Cubic
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,
  // Quart
  easeInQuart,
  easeOutQuart,
  easeInOutQuart,
  // Sine
  easeInSine,
  easeOutSine,
  easeInOutSine,
  // Expo
  easeInExpo,
  easeOutExpo,
  easeInOutExpo,
  // Back
  easeInBack,
  easeOutBack,
  easeInOutBack,
  // Bounce
  easeInBounce,
  easeOutBounce,
  easeInOutBounce,
  // Elastic
  easeInElastic,
  easeOutElastic,
  easeInOutElastic,
  // マッピング
  getEasingFunction,
} from '../../animations/easing';
import type { EasingType, EasingFunction } from '../../types';

// =============================================================================
// ヘルパー関数
// =============================================================================

/**
 * 浮動小数点数の比較用許容誤差
 */
const EPSILON = 1e-10;

/**
 * 浮動小数点数が近似的に等しいかチェック
 */
function isApproximately(a: number, b: number, epsilon = EPSILON): boolean {
  return Math.abs(a - b) < epsilon;
}

// =============================================================================
// 全イージング関数のリスト
// =============================================================================

interface EasingTestCase {
  name: string;
  fn: EasingFunction;
  type: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
}

const allEasings: EasingTestCase[] = [
  // 線形
  { name: 'linear', fn: linear, type: 'linear' },
  // Quad
  { name: 'easeInQuad', fn: easeInQuad, type: 'easeIn' },
  { name: 'easeOutQuad', fn: easeOutQuad, type: 'easeOut' },
  { name: 'easeInOutQuad', fn: easeInOutQuad, type: 'easeInOut' },
  // Cubic
  { name: 'easeInCubic', fn: easeInCubic, type: 'easeIn' },
  { name: 'easeOutCubic', fn: easeOutCubic, type: 'easeOut' },
  { name: 'easeInOutCubic', fn: easeInOutCubic, type: 'easeInOut' },
  // Quart
  { name: 'easeInQuart', fn: easeInQuart, type: 'easeIn' },
  { name: 'easeOutQuart', fn: easeOutQuart, type: 'easeOut' },
  { name: 'easeInOutQuart', fn: easeInOutQuart, type: 'easeInOut' },
  // Sine
  { name: 'easeInSine', fn: easeInSine, type: 'easeIn' },
  { name: 'easeOutSine', fn: easeOutSine, type: 'easeOut' },
  { name: 'easeInOutSine', fn: easeInOutSine, type: 'easeInOut' },
  // Expo
  { name: 'easeInExpo', fn: easeInExpo, type: 'easeIn' },
  { name: 'easeOutExpo', fn: easeOutExpo, type: 'easeOut' },
  { name: 'easeInOutExpo', fn: easeInOutExpo, type: 'easeInOut' },
  // Back
  { name: 'easeInBack', fn: easeInBack, type: 'easeIn' },
  { name: 'easeOutBack', fn: easeOutBack, type: 'easeOut' },
  { name: 'easeInOutBack', fn: easeInOutBack, type: 'easeInOut' },
  // Bounce
  { name: 'easeInBounce', fn: easeInBounce, type: 'easeIn' },
  { name: 'easeOutBounce', fn: easeOutBounce, type: 'easeOut' },
  { name: 'easeInOutBounce', fn: easeInOutBounce, type: 'easeInOut' },
  // Elastic
  { name: 'easeInElastic', fn: easeInElastic, type: 'easeIn' },
  { name: 'easeOutElastic', fn: easeOutElastic, type: 'easeOut' },
  { name: 'easeInOutElastic', fn: easeInOutElastic, type: 'easeInOut' },
];

// =============================================================================
// ユーティリティ関数のテスト
// =============================================================================

describe('clamp01', () => {
  it('0未満の値を0にクランプする', () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(-100)).toBe(0);
  });

  it('1より大きい値を1にクランプする', () => {
    expect(clamp01(1.5)).toBe(1);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(100)).toBe(1);
  });

  it('0から1の範囲内の値はそのまま返す', () => {
    expect(clamp01(0)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(1)).toBe(1);
    expect(clamp01(0.25)).toBe(0.25);
    expect(clamp01(0.75)).toBe(0.75);
  });
});

describe('interpolate', () => {
  it('基本的な補間ができる', () => {
    expect(interpolate(0, 100, 0)).toBe(0);
    expect(interpolate(0, 100, 0.5)).toBe(50);
    expect(interpolate(0, 100, 1)).toBe(100);
  });

  it('負の値を含む範囲でも補間できる', () => {
    expect(interpolate(-50, 50, 0)).toBe(-50);
    expect(interpolate(-50, 50, 0.5)).toBe(0);
    expect(interpolate(-50, 50, 1)).toBe(50);
  });

  it('逆方向の補間ができる', () => {
    expect(interpolate(100, 0, 0)).toBe(100);
    expect(interpolate(100, 0, 0.5)).toBe(50);
    expect(interpolate(100, 0, 1)).toBe(0);
  });

  it('範囲外のtはクランプされる', () => {
    expect(interpolate(0, 100, -0.5)).toBe(0);
    expect(interpolate(0, 100, 1.5)).toBe(100);
  });

  it('イージング関数を適用できる', () => {
    // easeInQuadの場合、t=0.5で0.25になる
    const result = interpolate(0, 100, 0.5, easeInQuad);
    expect(result).toBe(25);
  });

  it('カスタムイージング関数を使用できる', () => {
    const customEasing = (t: number) => t * t * t;
    const result = interpolate(0, 100, 0.5, customEasing);
    expect(result).toBe(12.5); // 0.5^3 = 0.125 -> 12.5
  });
});

describe('interpolateInRange', () => {
  it('入力範囲を出力範囲にマッピングできる', () => {
    expect(interpolateInRange(0, 0, 100, 0, 1)).toBe(0);
    expect(interpolateInRange(50, 0, 100, 0, 1)).toBe(0.5);
    expect(interpolateInRange(100, 0, 100, 0, 1)).toBe(1);
  });

  it('異なる範囲間でマッピングできる', () => {
    expect(interpolateInRange(5, 0, 10, 0, 100)).toBe(50);
    expect(interpolateInRange(150, 100, 200, 0, 50)).toBe(25);
  });

  it('入力範囲が同じ場合は出力の開始値を返す', () => {
    expect(interpolateInRange(5, 10, 10, 0, 100)).toBe(0);
  });

  it('範囲外の入力値はクランプされる', () => {
    expect(interpolateInRange(-50, 0, 100, 0, 1)).toBe(0);
    expect(interpolateInRange(150, 0, 100, 0, 1)).toBe(1);
  });

  it('イージング関数を適用できる', () => {
    const result = interpolateInRange(50, 0, 100, 0, 100, easeInQuad);
    expect(result).toBe(25); // t=0.5, eased=0.25
  });
});

// =============================================================================
// 境界値テスト（全イージング共通）
// =============================================================================

describe('境界値テスト', () => {
  describe.each(allEasings)('$name', ({ fn }) => {
    it('t=0 のとき 0 を返す', () => {
      expect(isApproximately(fn(0), 0)).toBe(true);
    });

    it('t=1 のとき 1 を返す', () => {
      expect(isApproximately(fn(1), 1)).toBe(true);
    });
  });
});

// =============================================================================
// 特性テスト
// =============================================================================

describe('linear', () => {
  it('t=0.5で0.5を返す', () => {
    expect(linear(0.5)).toBe(0.5);
  });

  it('任意の値に対してそのまま返す', () => {
    expect(linear(0.25)).toBe(0.25);
    expect(linear(0.75)).toBe(0.75);
  });
});

describe('easeIn系', () => {
  const easeInFunctions = allEasings.filter((e) => e.type === 'easeIn');

  describe.each(easeInFunctions)('$name', ({ fn, name }) => {
    it('t=0.5で0.5より小さい値を返す（加速）', () => {
      const value = fn(0.5);
      // Back と Elastic は例外（オーバーシュートや振動があるため）
      if (!name.includes('Back') && !name.includes('Elastic')) {
        expect(value).toBeLessThan(0.5);
      }
    });

    it('単調増加である（Back, Elastic, Bounce以外）', () => {
      // Back, Elastic, Bounce は途中で行き過ぎや振動があるためスキップ
      if (
        name.includes('Back') ||
        name.includes('Elastic') ||
        name.includes('Bounce')
      ) {
        return;
      }

      let prev = fn(0);
      for (let t = 0.1; t <= 1; t += 0.1) {
        const current = fn(t);
        expect(current).toBeGreaterThanOrEqual(prev);
        prev = current;
      }
    });
  });
});

describe('easeOut系', () => {
  const easeOutFunctions = allEasings.filter((e) => e.type === 'easeOut');

  describe.each(easeOutFunctions)('$name', ({ fn, name }) => {
    it('t=0.5で0.5より大きい値を返す（減速）', () => {
      const value = fn(0.5);
      // Back と Elastic は例外
      if (!name.includes('Back') && !name.includes('Elastic')) {
        expect(value).toBeGreaterThan(0.5);
      }
    });

    it('単調増加である（Back, Elastic, Bounce以外）', () => {
      if (
        name.includes('Back') ||
        name.includes('Elastic') ||
        name.includes('Bounce')
      ) {
        return;
      }

      let prev = fn(0);
      for (let t = 0.1; t <= 1; t += 0.1) {
        const current = fn(t);
        expect(current).toBeGreaterThanOrEqual(prev);
        prev = current;
      }
    });
  });
});

describe('easeInOut系', () => {
  const easeInOutFunctions = allEasings.filter((e) => e.type === 'easeInOut');

  describe.each(easeInOutFunctions)('$name', ({ fn, name }) => {
    it('t=0.5で0.5付近の値を返す', () => {
      const value = fn(0.5);
      // Back, Elastic, Bounce は例外的な動きをする可能性があるため許容範囲を広げる
      if (
        name.includes('Back') ||
        name.includes('Elastic') ||
        name.includes('Bounce')
      ) {
        expect(Math.abs(value - 0.5)).toBeLessThan(0.3);
      } else {
        expect(Math.abs(value - 0.5)).toBeLessThan(0.1);
      }
    });
  });
});

// =============================================================================
// Back系特殊テスト
// =============================================================================

describe('Back系特殊テスト', () => {
  describe('easeInBack', () => {
    it('途中で負の値を通る', () => {
      let hasNegative = false;
      for (let t = 0; t <= 1; t += 0.01) {
        if (easeInBack(t) < 0) {
          hasNegative = true;
          break;
        }
      }
      expect(hasNegative).toBe(true);
    });

    it('開始付近で負の値になる', () => {
      // t=0.1 から t=0.3 あたりで負の値
      expect(easeInBack(0.2)).toBeLessThan(0);
    });
  });

  describe('easeOutBack', () => {
    it('途中で1を超える値を通る', () => {
      let exceedsOne = false;
      for (let t = 0; t <= 1; t += 0.01) {
        if (easeOutBack(t) > 1) {
          exceedsOne = true;
          break;
        }
      }
      expect(exceedsOne).toBe(true);
    });

    it('終了付近で1を超える', () => {
      // t=0.7 から t=0.9 あたりで1を超える
      expect(easeOutBack(0.8)).toBeGreaterThan(1);
    });
  });

  describe('easeInOutBack', () => {
    it('前半で負の値を通る', () => {
      let hasNegative = false;
      for (let t = 0; t < 0.5; t += 0.01) {
        if (easeInOutBack(t) < 0) {
          hasNegative = true;
          break;
        }
      }
      expect(hasNegative).toBe(true);
    });

    it('後半で1を超える値を通る', () => {
      let exceedsOne = false;
      for (let t = 0.5; t <= 1; t += 0.01) {
        if (easeInOutBack(t) > 1) {
          exceedsOne = true;
          break;
        }
      }
      expect(exceedsOne).toBe(true);
    });
  });
});

// =============================================================================
// Bounce系特殊テスト
// =============================================================================

describe('Bounce系特殊テスト', () => {
  describe('easeOutBounce', () => {
    it('複数回のバウンスが発生する', () => {
      // バウンスを検出：値が一度増加した後に減少し、再び増加するパターンを探す
      const values: number[] = [];
      for (let t = 0; t <= 1; t += 0.01) {
        values.push(easeOutBounce(t));
      }

      // 局所的な極大値の数をカウント（バウンス回数）
      let bounceCount = 0;
      for (let i = 1; i < values.length - 1; i++) {
        if (values[i] > values[i - 1] && values[i] > values[i + 1]) {
          bounceCount++;
        }
      }

      // easeOutBounce は3回バウンスする
      expect(bounceCount).toBeGreaterThanOrEqual(3);
    });

    it('最終的に1に収束する', () => {
      expect(easeOutBounce(1)).toBe(1);
    });

    it('0から1の範囲内に収まる', () => {
      for (let t = 0; t <= 1; t += 0.01) {
        const value = easeOutBounce(t);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('easeInBounce', () => {
    it('easeOutBounceの反転である', () => {
      for (let t = 0; t <= 1; t += 0.1) {
        const inValue = easeInBounce(t);
        const outValue = easeOutBounce(1 - t);
        expect(isApproximately(inValue, 1 - outValue)).toBe(true);
      }
    });
  });
});

// =============================================================================
// Elastic系特殊テスト
// =============================================================================

describe('Elastic系特殊テスト', () => {
  describe('easeOutElastic', () => {
    it('振動しながら1に収束する', () => {
      // 1を超えた後に1を下回るパターンを探す
      let exceedsOne = false;
      let belowOneAfterExceed = false;

      for (let t = 0; t <= 1; t += 0.01) {
        const value = easeOutElastic(t);
        if (value > 1) {
          exceedsOne = true;
        } else if (exceedsOne && value < 1) {
          belowOneAfterExceed = true;
          break;
        }
      }

      expect(exceedsOne).toBe(true);
      expect(belowOneAfterExceed).toBe(true);
    });
  });

  describe('easeInElastic', () => {
    it('振動しながら加速する', () => {
      // 負の値を通過することを確認
      let hasNegative = false;
      for (let t = 0; t <= 1; t += 0.01) {
        if (easeInElastic(t) < 0) {
          hasNegative = true;
          break;
        }
      }
      expect(hasNegative).toBe(true);
    });
  });
});

// =============================================================================
// getEasingFunctionテスト
// =============================================================================

describe('getEasingFunction', () => {
  const easingTypes: EasingType[] = [
    'linear',
    'ease-in',
    'ease-out',
    'ease-in-out',
    'easeInQuad',
    'easeOutQuad',
    'easeInOutQuad',
    'easeInCubic',
    'easeOutCubic',
    'easeInOutCubic',
    'easeInQuart',
    'easeOutQuart',
    'easeInOutQuart',
    'easeInSine',
    'easeOutSine',
    'easeInOutSine',
    'easeInExpo',
    'easeOutExpo',
    'easeInOutExpo',
    'easeInBack',
    'easeOutBack',
    'easeInOutBack',
    'easeInBounce',
    'easeOutBounce',
    'easeInOutBounce',
    'easeInElastic',
    'easeOutElastic',
    'easeInOutElastic',
  ];

  it.each(easingTypes)('"%s"に対応する関数を返す', (type) => {
    const fn = getEasingFunction(type);
    expect(typeof fn).toBe('function');
    // 関数として機能することを確認（浮動小数点誤差を考慮）
    expect(isApproximately(fn(0), 0)).toBe(true);
    expect(isApproximately(fn(1), 1)).toBe(true);
  });

  describe('汎用エイリアス', () => {
    it('ease-in は easeInQuad と同じ', () => {
      const easeIn = getEasingFunction('ease-in');
      expect(easeIn(0.5)).toBe(easeInQuad(0.5));
    });

    it('ease-out は easeOutQuad と同じ', () => {
      const easeOut = getEasingFunction('ease-out');
      expect(easeOut(0.5)).toBe(easeOutQuad(0.5));
    });

    it('ease-in-out は easeInOutQuad と同じ', () => {
      const easeInOut = getEasingFunction('ease-in-out');
      expect(easeInOut(0.5)).toBe(easeInOutQuad(0.5));
    });
  });
});

// =============================================================================
// Expo特殊テスト
// =============================================================================

describe('Expo特殊テスト', () => {
  describe('easeInExpo', () => {
    it('t=0で正確に0を返す', () => {
      expect(easeInExpo(0)).toBe(0);
    });

    it('非常に急激に増加する', () => {
      // t=0.5でまだかなり小さい値
      expect(easeInExpo(0.5)).toBeLessThan(0.1);
    });
  });

  describe('easeOutExpo', () => {
    it('t=1で正確に1を返す', () => {
      expect(easeOutExpo(1)).toBe(1);
    });

    it('急速に1に近づく', () => {
      // t=0.5ですでにかなり大きい値
      expect(easeOutExpo(0.5)).toBeGreaterThan(0.9);
    });
  });

  describe('easeInOutExpo', () => {
    it('t=0とt=1で正確な境界値を返す', () => {
      expect(easeInOutExpo(0)).toBe(0);
      expect(easeInOutExpo(1)).toBe(1);
    });
  });
});

// =============================================================================
// Sine特殊テスト
// =============================================================================

describe('Sine特殊テスト', () => {
  it('easeInSineはサイン関数に基づく', () => {
    // sin(π/4) = √2/2 ≈ 0.707
    const expected = 1 - Math.cos((0.5 * Math.PI) / 2);
    expect(easeInSine(0.5)).toBeCloseTo(expected);
  });

  it('easeOutSineはサイン関数に基づく', () => {
    const expected = Math.sin((0.5 * Math.PI) / 2);
    expect(easeOutSine(0.5)).toBeCloseTo(expected);
  });
});
