/**
 * エフェクト共通型定義
 */

import type { AnimationType, EasingType, RenderState } from '../../types';

/**
 * アニメーションカテゴリ
 */
export type AnimationCategory = 'entrance' | 'exit' | 'effect';

/**
 * パラメータスキーマ
 */
export interface ParamSchema {
  key: string;
  name: string;
  type: 'number' | 'boolean' | 'string' | 'select';
  default: number | boolean | string;
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
}

/**
 * アニメーションテンプレート
 */
export interface AnimationTemplate {
  type: AnimationType;
  name: string;
  description: string;
  category: AnimationCategory;
  defaultDuration: number;
  defaultEasing: EasingType;
  paramSchema: ParamSchema[];
  defaultParams: Record<string, number | string | boolean>;
}

/**
 * エフェクト計算結果
 */
export type EffectResult = Partial<RenderState>;

/**
 * 入場・退場アニメーション計算関数
 */
export type TransitionCalculator = (
  progress: number,
  params: Record<string, number | string | boolean>,
  direction: 'enter' | 'exit'
) => EffectResult;

/**
 * 継続エフェクト計算関数
 */
export type ContinuousCalculator = (
  time: number,
  params: Record<string, number | string | boolean>
) => EffectResult;

/**
 * エフェクト定義（入場・退場用）
 */
export interface TransitionEffect {
  template: AnimationTemplate;
  calculate: TransitionCalculator;
}

/**
 * エフェクト定義（継続エフェクト用）
 */
export interface ContinuousEffect {
  template: AnimationTemplate;
  calculate: ContinuousCalculator;
}

/**
 * 汎用エフェクト定義
 */
export type EffectDefinition = TransitionEffect | ContinuousEffect;
