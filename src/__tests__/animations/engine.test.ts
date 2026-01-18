/**
 * アニメーションエンジンのテスト
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { AnimationEngine, animationEngine } from '../../animations/engine';
import type {
  TextElement,
  AnimationConfig,
  AnimationEffect,
  TextStyle,
  Position,
} from '../../types';

// =============================================================================
// ヘルパー関数
// =============================================================================

/**
 * 浮動小数点数の比較用許容誤差
 */
const EPSILON = 1e-6;

/**
 * 浮動小数点数が近似的に等しいかチェック
 */
function isApproximately(a: number, b: number, epsilon = EPSILON): boolean {
  return Math.abs(a - b) < epsilon;
}

/**
 * デフォルトのテキストスタイルを生成
 */
function createTestStyle(): TextStyle {
  return {
    fontFamily: 'Noto Sans JP',
    fontSize: 48,
    fontWeight: 700,
    color: '#ffffff',
    textAlign: 'center',
  };
}

/**
 * デフォルトの位置設定を生成
 */
function createTestPosition(overrides?: Partial<Position>): Position {
  return {
    x: 50,
    y: 50,
    anchorX: 0.5,
    anchorY: 0.5,
    rotation: 0,
    scale: 1,
    ...overrides,
  };
}

/**
 * デフォルトのアニメーションエフェクトを生成
 */
function createTestEffect(overrides?: Partial<AnimationEffect>): AnimationEffect {
  return {
    type: 'fade-in',
    duration: 0.5,
    delay: 0,
    easing: 'linear',
    params: {},
    ...overrides,
  };
}

/**
 * デフォルトのアニメーション設定を生成
 */
function createTestAnimationConfig(overrides?: Partial<AnimationConfig>): AnimationConfig {
  return {
    enter: createTestEffect({ type: 'fade-in' }),
    exit: createTestEffect({ type: 'fade-out' }),
    during: [],
    ...overrides,
  };
}

/**
 * テスト用のテキスト要素を生成
 */
function createTestElement(overrides?: Partial<TextElement>): TextElement {
  return {
    id: 'test-element-1',
    text: 'テストテキスト',
    startTime: 0,
    endTime: 5,
    style: createTestStyle(),
    position: createTestPosition(),
    animation: createTestAnimationConfig(),
    ...overrides,
  };
}

// =============================================================================
// 基本動作テスト
// =============================================================================

describe('AnimationEngine', () => {
  let engine: AnimationEngine;

  beforeEach(() => {
    engine = new AnimationEngine();
  });

  describe('基本動作', () => {
    it('シングルトンインスタンスが存在する', () => {
      expect(animationEngine).toBeInstanceOf(AnimationEngine);
    });

    it('表示範囲より前の時間で非表示状態を返す', () => {
      const element = createTestElement({ startTime: 5, endTime: 10 });
      const state = engine.calculateState(element, 3);

      expect(state.visible).toBe(false);
      expect(state.opacity).toBe(0);
      expect(state.text).toBe('');
    });

    it('表示範囲より後の時間で非表示状態を返す', () => {
      const element = createTestElement({ startTime: 0, endTime: 5 });
      const state = engine.calculateState(element, 7);

      expect(state.visible).toBe(false);
      expect(state.opacity).toBe(0);
      expect(state.text).toBe('');
    });

    it('表示範囲内で正しい基本状態を返す', () => {
      const element = createTestElement({
        text: 'Hello',
        startTime: 0,
        endTime: 10,
        position: createTestPosition({ x: 30, y: 70, scale: 1.5, rotation: 45 }),
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'none', duration: 0.1 }),
          exit: createTestEffect({ type: 'none', duration: 0.1 }),
        }),
      });

      const state = engine.calculateState(element, 5);

      expect(state.visible).toBe(true);
      expect(state.text).toBe('Hello');
      // x, y はオフセット値（デフォルト0）。位置情報は useCanvasRenderer で element.position から取得される
      expect(state.x).toBe(0);
      expect(state.y).toBe(0);
      expect(state.scale).toBe(1.5);
      expect(state.rotation).toBe(45);
      expect(state.color).toBe('#ffffff');
    });

    it('startTime と endTime が同じ瞬間でも表示される', () => {
      const element = createTestElement({
        startTime: 5,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'none', duration: 0 }),
          exit: undefined,
        }),
      });
      const state = engine.calculateState(element, 5);

      expect(state.visible).toBe(true);
    });
  });

  // ===========================================================================
  // 入場アニメーションテスト
  // ===========================================================================

  describe('入場アニメーション', () => {
    describe('fade-in', () => {
      it('アニメーション開始時にopacityが0', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'fade-in', duration: 1, easing: 'linear' }),
            exit: undefined,
          }),
        });

        const state = engine.calculateState(element, 0);
        expect(isApproximately(state.opacity, 0)).toBe(true);
      });

      it('アニメーション途中でopacityが補間される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'fade-in', duration: 1, easing: 'linear' }),
            exit: undefined,
          }),
        });

        const state = engine.calculateState(element, 0.5);
        expect(isApproximately(state.opacity, 0.5)).toBe(true);
      });

      it('アニメーション終了後にopacityが1', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'fade-in', duration: 1, easing: 'linear' }),
            exit: undefined,
          }),
        });

        const state = engine.calculateState(element, 1.5);
        expect(state.opacity).toBe(1);
      });
    });

    describe('slide-in', () => {
      it('左からスライド: 位置オフセットが正しく計算される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'slide-in',
              duration: 1,
              easing: 'linear',
              params: { direction: 'left', distance: 100 },
            }),
            exit: undefined,
          }),
        });

        // アニメーション開始時: オフセットは-100
        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.x, -100)).toBe(true);

        // アニメーション中間時: オフセットは-50
        const midState = engine.calculateState(element, 0.5);
        expect(isApproximately(midState.x, -50)).toBe(true);
      });

      it('右からスライド: 位置オフセットが正しく計算される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'slide-in',
              duration: 1,
              easing: 'linear',
              params: { direction: 'right', distance: 100 },
            }),
            exit: undefined,
          }),
        });

        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.x, 100)).toBe(true);
      });

      it('上からスライド: 位置オフセットが正しく計算される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'slide-in',
              duration: 1,
              easing: 'linear',
              params: { direction: 'top', distance: 100 },
            }),
            exit: undefined,
          }),
        });

        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.y, -100)).toBe(true);
      });

      it('下からスライド: 位置オフセットが正しく計算される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'slide-in',
              duration: 1,
              easing: 'linear',
              params: { direction: 'bottom', distance: 100 },
            }),
            exit: undefined,
          }),
        });

        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.y, 100)).toBe(true);
      });

      it('スライド中にopacityもフェードする', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'slide-in',
              duration: 1,
              easing: 'linear',
              params: { direction: 'left', distance: 100 },
            }),
            exit: undefined,
          }),
        });

        const startState = engine.calculateState(element, 0);
        // opacity = 1 - p * 0.5 = 1 - 1 * 0.5 = 0.5
        expect(isApproximately(startState.opacity, 0.5)).toBe(true);
      });
    });

    describe('scale-in', () => {
      it('scaleが小さい値から1に変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'scale-in',
              duration: 1,
              easing: 'linear',
              params: { fromScale: 0 },
            }),
            exit: undefined,
          }),
        });

        // 開始時: scale = fromScale + (1 - fromScale) * (1 - p) = 0 + 1 * 0 = 0
        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.scale, 0)).toBe(true);

        // 中間: scale = 0 + 1 * 0.5 = 0.5
        const midState = engine.calculateState(element, 0.5);
        expect(isApproximately(midState.scale, 0.5)).toBe(true);
      });

      it('fromScaleパラメータが適用される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'scale-in',
              duration: 1,
              easing: 'linear',
              params: { fromScale: 0.5 },
            }),
            exit: undefined,
          }),
        });

        // 開始時: scale = 0.5 + 0.5 * 0 = 0.5
        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.scale, 0.5)).toBe(true);
      });
    });

    describe('bounce-in', () => {
      it('scaleがオーバーシュートする', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'bounce-in',
              duration: 1,
              easing: 'linear',
            }),
            exit: undefined,
          }),
        });

        // 開始時: scale = 1 + 0.3 * 1 = 1.3 (オーバーシュート)
        const startState = engine.calculateState(element, 0);
        expect(startState.scale).toBeGreaterThan(1);
      });
    });

    describe('rotate-in', () => {
      it('回転角度が変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'rotate-in',
              duration: 1,
              easing: 'linear',
              params: { degrees: 360 },
            }),
            exit: undefined,
          }),
        });

        // 開始時: rotation = 360 * 1 = 360
        const startState = engine.calculateState(element, 0);
        expect(isApproximately(startState.rotation, 360)).toBe(true);

        // 中間: rotation = 360 * 0.5 = 180
        const midState = engine.calculateState(element, 0.5);
        expect(isApproximately(midState.rotation, 180)).toBe(true);
      });
    });

    describe('delay適用', () => {
      it('delay期間中はopacityが0', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'fade-in',
              duration: 1,
              delay: 0.5,
              easing: 'linear',
            }),
            exit: undefined,
          }),
        });

        // delay期間中
        const delayState = engine.calculateState(element, 0.3);
        expect(delayState.opacity).toBe(0);
      });

      it('delay後にアニメーションが開始する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'fade-in',
              duration: 1,
              delay: 0.5,
              easing: 'linear',
            }),
            exit: undefined,
          }),
        });

        // delay = 0.5 の後、t = 0.5 で progress = 0 なので opacity = 0
        const startState = engine.calculateState(element, 0.5);
        expect(isApproximately(startState.opacity, 0)).toBe(true);

        // delay = 0.5 の後、t = 1.0 で progress = 0.5 なので opacity = 0.5
        const midState = engine.calculateState(element, 1.0);
        expect(isApproximately(midState.opacity, 0.5)).toBe(true);
      });
    });

    describe('instant/none', () => {
      it('noneタイプは状態を変化させない', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'none',
              duration: 1,
              easing: 'linear',
            }),
            exit: undefined,
          }),
        });

        const state = engine.calculateState(element, 0.5);
        expect(state.opacity).toBe(1);
      });

      it('instantタイプは状態を変化させない', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({
              type: 'instant',
              duration: 1,
              easing: 'linear',
            }),
            exit: undefined,
          }),
        });

        const state = engine.calculateState(element, 0.5);
        expect(state.opacity).toBe(1);
      });
    });
  });

  // ===========================================================================
  // 退場アニメーションテスト
  // ===========================================================================

  describe('退場アニメーション', () => {
    describe('fade-out', () => {
      it('退場アニメーション開始前はopacityが1', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: createTestEffect({
              type: 'fade-out',
              duration: 1,
              easing: 'linear',
            }),
          }),
        });

        const state = engine.calculateState(element, 2);
        expect(state.opacity).toBe(1);
      });

      it('退場アニメーション中にopacityが減少する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: createTestEffect({
              type: 'fade-out',
              duration: 1,
              easing: 'linear',
            }),
          }),
        });

        // exit開始: t = 5 - 1 = 4
        // t = 4.5 で progress = 0.5 → opacity = 1 - 0.5 = 0.5
        const midState = engine.calculateState(element, 4.5);
        expect(isApproximately(midState.opacity, 0.5)).toBe(true);
      });

      it('退場アニメーション終了時にopacityが0', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: createTestEffect({
              type: 'fade-out',
              duration: 1,
              easing: 'linear',
            }),
          }),
        });

        const endState = engine.calculateState(element, 5);
        expect(isApproximately(endState.opacity, 0)).toBe(true);
      });
    });

    describe('slide-out', () => {
      it('退場アニメーション中に位置オフセットが変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: createTestEffect({
              type: 'slide-out',
              duration: 1,
              easing: 'linear',
              params: { direction: 'right', distance: 100 },
            }),
          }),
        });

        // exit開始: t = 4, progress = 0 → offset = 0
        const startState = engine.calculateState(element, 4);
        expect(isApproximately(startState.x, 0)).toBe(true);

        // t = 4.5, progress = 0.5 → offset = 50
        const midState = engine.calculateState(element, 4.5);
        expect(isApproximately(midState.x, 50)).toBe(true);

        // t = 5, progress = 1 → offset = 100
        const endState = engine.calculateState(element, 5);
        expect(isApproximately(endState.x, 100)).toBe(true);
      });
    });

    describe('scale-out', () => {
      it('退場アニメーション中にscaleが変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: createTestEffect({
              type: 'scale-out',
              duration: 1,
              easing: 'linear',
              params: { fromScale: 0 },
            }),
          }),
        });

        // exit開始: t = 4, progress = 0 → p = 0 → scale = 1
        const startState = engine.calculateState(element, 4);
        expect(isApproximately(startState.scale, 1)).toBe(true);

        // t = 5, progress = 1 → p = 1 → scale = 0
        const endState = engine.calculateState(element, 5);
        expect(isApproximately(endState.scale, 0)).toBe(true);
      });
    });
  });

  // ===========================================================================
  // 継続エフェクトテスト
  // ===========================================================================

  describe('継続エフェクト', () => {
    describe('glow', () => {
      it('glowIntensityが設定される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'glow',
                duration: 5,
                params: { intensity: 30, color: '#ff0000' },
              }),
            ],
          }),
        });

        const state = engine.calculateState(element, 2);
        expect(state.glowIntensity).toBe(30);
        expect(state.glowColor).toBe('#ff0000');
      });

      it('pulseがtrueの場合、glowIntensityが時間で変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'glow',
                duration: 5,
                params: { intensity: 20, pulse: true, pulseSpeed: 1 },
              }),
            ],
          }),
        });

        const state1 = engine.calculateState(element, 0);
        const state2 = engine.calculateState(element, 0.25);

        // 異なる時間で異なるglowIntensity値になるはず
        expect(state1.glowIntensity).not.toBe(state2.glowIntensity);
      });

      it('デフォルトのglowColorが設定される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'glow',
                duration: 5,
                params: { intensity: 20 },
              }),
            ],
          }),
        });

        const state = engine.calculateState(element, 2);
        expect(state.glowColor).toBe('#ffffff');
      });
    });

    describe('shake', () => {
      it('位置オフセットが振動する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'shake',
                duration: 5,
                params: { intensity: 10, speed: 20 },
              }),
            ],
          }),
        });

        const state1 = engine.calculateState(element, 0);
        const state2 = engine.calculateState(element, 0.1);
        const state3 = engine.calculateState(element, 0.2);

        // 異なる時間で異なるオフセット
        expect(state1.x).not.toBe(state2.x);
        expect(state2.x).not.toBe(state3.x);
      });

      it('intensityパラメータが振幅に影響する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'shake',
                duration: 5,
                params: { intensity: 5, speed: 20 },
              }),
            ],
          }),
        });

        // 任意の時間での状態を取得
        const state = engine.calculateState(element, 1);

        // 振幅がintensity以下であることを確認
        expect(Math.abs(state.x)).toBeLessThanOrEqual(5);
        expect(Math.abs(state.y)).toBeLessThanOrEqual(5);
      });
    });

    describe('wave', () => {
      it('Y位置が波形で変化する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'wave',
                duration: 5,
                params: { amplitude: 20, frequency: 2 },
              }),
            ],
          }),
        });

        const state1 = engine.calculateState(element, 0);
        const state2 = engine.calculateState(element, 0.25);
        const state3 = engine.calculateState(element, 0.5);

        // サイン波に従ってY位置が変化
        expect(state1.y).not.toBe(state2.y);
        expect(state2.y).not.toBe(state3.y);
      });

      it('amplitudeパラメータが振幅に影響する', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'wave',
                duration: 5,
                params: { amplitude: 10, frequency: 2 },
              }),
            ],
          }),
        });

        // 複数時点でのY位置を確認し、振幅がamplitude以下であることを確認
        for (let t = 0; t <= 5; t += 0.1) {
          const state = engine.calculateState(element, t);
          expect(Math.abs(state.y)).toBeLessThanOrEqual(10 + 0.001);
        }
      });
    });

    describe('複数エフェクト', () => {
      it('複数のduringエフェクトが適用される', () => {
        const element = createTestElement({
          startTime: 0,
          endTime: 5,
          animation: createTestAnimationConfig({
            enter: createTestEffect({ type: 'none', duration: 0.1 }),
            exit: undefined,
            during: [
              createTestEffect({
                type: 'glow',
                duration: 5,
                params: { intensity: 20 },
              }),
              createTestEffect({
                type: 'wave',
                duration: 5,
                params: { amplitude: 10, frequency: 1 },
              }),
            ],
          }),
        });

        const state = engine.calculateState(element, 0.25);

        // glowが適用されている
        expect(state.glowIntensity).toBe(20);

        // waveが適用されている (Y位置が変化している)
        expect(state.y).not.toBe(0);
      });
    });
  });

  // ===========================================================================
  // タイプライターテスト
  // ===========================================================================

  describe('タイプライター', () => {
    describe('calculateTypingText', () => {
      it('文字が順次表示される', () => {
        const effect = createTestEffect({
          type: 'typewriter',
          duration: 5,
          delay: 0,
          params: { charDelay: 0.25 },
        });

        expect(engine.calculateTypingText('Hello', effect, 0)).toBe('');
        expect(engine.calculateTypingText('Hello', effect, 0.25)).toBe('H');
        expect(engine.calculateTypingText('Hello', effect, 0.5)).toBe('He');
        expect(engine.calculateTypingText('Hello', effect, 0.75)).toBe('Hel');
        expect(engine.calculateTypingText('Hello', effect, 1.0)).toBe('Hell');
        expect(engine.calculateTypingText('Hello', effect, 1.25)).toBe('Hello');
      });

      it('delay期間中は空文字を返す', () => {
        const effect = createTestEffect({
          type: 'typewriter',
          duration: 5,
          delay: 0.5,
          params: { charDelay: 0.25 },
        });

        expect(engine.calculateTypingText('Hello', effect, 0)).toBe('');
        expect(engine.calculateTypingText('Hello', effect, 0.25)).toBe('');
        expect(engine.calculateTypingText('Hello', effect, 0.5)).toBe('');
        expect(engine.calculateTypingText('Hello', effect, 0.75)).toBe('H');
      });

      it('全文字表示後はフルテキストを返す', () => {
        const effect = createTestEffect({
          type: 'typewriter',
          duration: 2,
          delay: 0,
          params: { charDelay: 0.1 },
        });

        expect(engine.calculateTypingText('Hello', effect, 1)).toBe('Hello');
        expect(engine.calculateTypingText('Hello', effect, 10)).toBe('Hello');
      });

      it('デフォルトのcharDelayが適用される', () => {
        const effect = createTestEffect({
          type: 'typewriter',
          duration: 2,
          delay: 0,
          params: {},
        });

        // デフォルトは0.05秒
        expect(engine.calculateTypingText('AB', effect, 0)).toBe('');
        expect(engine.calculateTypingText('AB', effect, 0.05)).toBe('A');
        expect(engine.calculateTypingText('AB', effect, 0.1)).toBe('AB');
      });

      it('日本語テキストも正しく処理される', () => {
        const effect = createTestEffect({
          type: 'typewriter',
          duration: 5,
          delay: 0,
          params: { charDelay: 0.25 },
        });

        expect(engine.calculateTypingText('こんにちは', effect, 0)).toBe('');
        expect(engine.calculateTypingText('こんにちは', effect, 0.25)).toBe('こ');
        expect(engine.calculateTypingText('こんにちは', effect, 0.75)).toBe('こんに');
        expect(engine.calculateTypingText('こんにちは', effect, 1.25)).toBe('こんにちは');
      });
    });
  });

  // ===========================================================================
  // イージング適用テスト
  // ===========================================================================

  describe('イージング適用', () => {
    it('easeInQuadが正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'easeInQuad',
          }),
          exit: undefined,
        }),
      });

      // t = 0.5 でeaseInQuadは 0.5^2 = 0.25
      // opacity = 1 - (1 - 0.25) = 0.25
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.25)).toBe(true);
    });

    it('easeOutQuadが正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'easeOutQuad',
          }),
          exit: undefined,
        }),
      });

      // t = 0.5 でeaseOutQuadは 0.5 * (2 - 0.5) = 0.75
      // opacity = 1 - (1 - 0.75) = 0.75
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.75)).toBe(true);
    });

    it('easeInOutQuadが正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'easeInOutQuad',
          }),
          exit: undefined,
        }),
      });

      // t = 0.5 でeaseInOutQuadは 0.5
      // opacity = 1 - (1 - 0.5) = 0.5
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.5)).toBe(true);
    });

    it('ease-in (エイリアス) が正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'ease-in',
          }),
          exit: undefined,
        }),
      });

      // ease-in は easeInQuad のエイリアス
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.25)).toBe(true);
    });

    it('ease-out (エイリアス) が正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'ease-out',
          }),
          exit: undefined,
        }),
      });

      // ease-out は easeOutQuad のエイリアス
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.75)).toBe(true);
    });

    it('linearが正しく適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 1,
            easing: 'linear',
          }),
          exit: undefined,
        }),
      });

      // linearは進行度がそのまま
      const state = engine.calculateState(element, 0.5);
      expect(isApproximately(state.opacity, 0.5)).toBe(true);
    });

    it('退場アニメーションにもイージングが適用される', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'none', duration: 0.1 }),
          exit: createTestEffect({
            type: 'fade-out',
            duration: 1,
            easing: 'easeInQuad',
          }),
        }),
      });

      // exit開始: t = 4
      // t = 4.5 で progress = 0.5, easeInQuad(0.5) = 0.25
      // opacity = 1 - 0.25 = 0.75
      const state = engine.calculateState(element, 4.5);
      expect(isApproximately(state.opacity, 0.75)).toBe(true);
    });
  });

  // ===========================================================================
  // エッジケーステスト
  // ===========================================================================

  describe('エッジケース', () => {
    it('durationが0の場合でもクラッシュしない', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'fade-in',
            duration: 0,
            easing: 'linear',
          }),
          exit: undefined,
        }),
      });

      expect(() => engine.calculateState(element, 0)).not.toThrow();
    });

    it('exitがundefinedの場合でも正常に動作する', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: {
          enter: createTestEffect({ type: 'fade-in', duration: 0.5 }),
          exit: undefined,
          during: [],
        },
      });

      const state = engine.calculateState(element, 3);
      expect(state.visible).toBe(true);
      expect(state.opacity).toBe(1);
    });

    it('duringが空配列の場合でも正常に動作する', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'none', duration: 0.1 }),
          exit: undefined,
          during: [],
        }),
      });

      const state = engine.calculateState(element, 3);
      expect(state.visible).toBe(true);
    });

    it('未知のアニメーションタイプは空オブジェクトを返す', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: createTestAnimationConfig({
          enter: createTestEffect({
            type: 'unknown-type' as TextElement['animation']['enter']['type'],
            duration: 1,
            easing: 'linear',
          }),
          exit: undefined,
        }),
      });

      const state = engine.calculateState(element, 0.5);
      expect(state.visible).toBe(true);
      expect(state.opacity).toBe(1);
    });

    it('非常に長い表示時間でも正常に動作する', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 3600,
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'fade-in', duration: 1 }),
          exit: createTestEffect({ type: 'fade-out', duration: 1 }),
        }),
      });

      const midState = engine.calculateState(element, 1800);
      expect(midState.visible).toBe(true);
      expect(midState.opacity).toBe(1);
    });

    it('position.scaleとposition.rotationがundefinedの場合はデフォルト値を使用', () => {
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        position: {
          x: 50,
          y: 50,
          anchorX: 0.5,
          anchorY: 0.5,
          // scale と rotation を省略
        },
        animation: createTestAnimationConfig({
          enter: createTestEffect({ type: 'none', duration: 0.1 }),
          exit: undefined,
        }),
      });

      const state = engine.calculateState(element, 3);
      expect(state.scale).toBe(1);
      expect(state.rotation).toBe(0);
    });
  });
});
