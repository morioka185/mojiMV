/**
 * アニメーションエンジン
 * 時間に基づいてテキスト要素のレンダリング状態を計算する
 */

import type { TextElement, AnimationEffect, RenderState } from '../types';
import { getEasingFunction, clamp01 } from './easing';
import { getTransitionEffect, getContinuousEffect } from './effects';
import { calculateTypingText } from './effects/entrance/typewriter';

export class AnimationEngine {
  /**
   * 指定時間での要素の描画状態を計算
   */
  calculateState(element: TextElement, currentTime: number): RenderState {
    const { startTime, endTime, animation, style, position } = element;

    // 表示範囲外
    if (currentTime < startTime || currentTime > endTime) {
      return this.createHiddenState();
    }

    // 基本状態
    // x, y は位置ではなくオフセット（ピクセル）として扱う
    // 実際の位置は useCanvasRenderer で element.position から計算される
    const baseState: RenderState = {
      visible: true,
      text: element.text,
      opacity: 1,
      x: 0,
      y: 0,
      scale: position.scale ?? 1,
      rotation: position.rotation ?? 0,
      color: style.color,
    };

    const duration = endTime - startTime;
    const localTime = currentTime - startTime;

    // 入場アニメーション適用
    if (animation.enter) {
      const enterState = this.applyEnterAnimation(baseState, animation.enter, localTime);
      Object.assign(baseState, enterState);

      // タイプライター効果の場合、表示テキストを計算
      if (animation.enter.type === 'typewriter') {
        baseState.text = this.calculateTypingText(element.text, animation.enter, localTime);
      }
    }

    // 退場アニメーション適用
    if (animation.exit) {
      const exitState = this.applyExitAnimation(
        baseState,
        animation.exit,
        localTime,
        duration
      );
      Object.assign(baseState, exitState);
    }

    // 途中アニメーション適用
    if (animation.during) {
      for (const effect of animation.during) {
        const duringState = this.applyDuringAnimation(
          baseState,
          effect,
          localTime,
          duration
        );
        Object.assign(baseState, duringState);
      }
    }

    return baseState;
  }

  /**
   * 非表示状態を生成
   */
  private createHiddenState(): RenderState {
    return {
      visible: false,
      text: '',
      opacity: 0,
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
    };
  }

  /**
   * 入場アニメーションを適用
   */
  private applyEnterAnimation(
    _state: RenderState,
    effect: AnimationEffect,
    localTime: number
  ): Partial<RenderState> {
    const { type, duration, delay = 0, easing, params } = effect;

    // 遅延中
    if (localTime < delay) {
      return { opacity: 0 };
    }

    // アニメーション終了後
    if (localTime >= delay + duration) {
      return {};
    }

    // 進行度
    const progress = (localTime - delay) / duration;
    const easedProgress = getEasingFunction(easing)(clamp01(progress));

    return this.calculateAnimationState(type, easedProgress, params, 'enter');
  }

  /**
   * 退場アニメーションを適用
   */
  private applyExitAnimation(
    _state: RenderState,
    effect: AnimationEffect,
    localTime: number,
    totalDuration: number
  ): Partial<RenderState> {
    const { type, duration, easing, params } = effect;

    const exitStartTime = totalDuration - duration;

    // 退場アニメーション開始前
    if (localTime < exitStartTime) {
      return {};
    }

    // 進行度（0→1で消えていく）
    const progress = (localTime - exitStartTime) / duration;
    const easedProgress = getEasingFunction(easing)(clamp01(progress));

    return this.calculateAnimationState(type, easedProgress, params, 'exit');
  }

  /**
   * 途中アニメーションを適用
   */
  private applyDuringAnimation(
    _state: RenderState,
    effect: AnimationEffect,
    localTime: number,
    _totalDuration: number
  ): Partial<RenderState> {
    const { type, params } = effect;

    // 継続的なエフェクト（glow, shake, wave等）
    return this.calculateContinuousEffect(type, localTime, params);
  }

  /**
   * アニメーション状態を計算
   * 個別のエフェクトモジュールに委譲
   */
  private calculateAnimationState(
    type: string,
    progress: number,
    params: Record<string, number | string | boolean>,
    direction: 'enter' | 'exit'
  ): Partial<RenderState> {
    // エフェクトモジュールから取得
    const effect = getTransitionEffect(type);
    if (effect) {
      return effect.calculate(progress, params, direction);
    }

    // フォールバック（未知のタイプ）
    return {};
  }

  /**
   * 継続的エフェクトを計算
   * 個別のエフェクトモジュールに委譲
   */
  private calculateContinuousEffect(
    type: string,
    time: number,
    params: Record<string, number | string | boolean>
  ): Partial<RenderState> {
    // エフェクトモジュールから取得
    const effect = getContinuousEffect(type);
    if (effect) {
      return effect.calculate(time, params);
    }

    // フォールバック（未知のタイプ）
    return {};
  }

  /**
   * タイプライター効果の表示テキストを計算
   */
  calculateTypingText(
    fullText: string,
    effect: AnimationEffect,
    localTime: number
  ): string {
    const { delay = 0, params } = effect;
    const charDelay = (params.charDelay as number) ?? 0.05;
    return calculateTypingText(fullText, delay, charDelay, localTime);
  }
}

// シングルトンインスタンス
export const animationEngine = new AnimationEngine();
