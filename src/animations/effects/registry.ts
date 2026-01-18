/**
 * エフェクトレジストリ
 * 全エフェクトの登録と取得を管理
 */

import type { AnimationType, AnimationEffect } from '../../types';
import type {
  AnimationTemplate,
  TransitionEffect,
  ContinuousEffect,
  AnimationCategory,
} from './types';
import { entranceEffects } from './entrance';
import { exitEffects } from './exit';
import { continuousEffects } from './continuous';

// ============================================================================
// Effect Registry
// ============================================================================

/**
 * 入場・退場アニメーションのエフェクト取得
 */
export function getTransitionEffect(type: string): TransitionEffect | undefined {
  return entranceEffects[type] ?? exitEffects[type];
}

/**
 * 継続エフェクトの取得
 */
export function getContinuousEffect(type: string): ContinuousEffect | undefined {
  return continuousEffects[type];
}

// ============================================================================
// Template Registry
// ============================================================================

/**
 * 全テンプレートのマップを構築
 */
function buildTemplateMap(): Record<AnimationType, AnimationTemplate> {
  const templates: Record<string, AnimationTemplate> = {};

  // 入場アニメーション
  for (const effect of Object.values(entranceEffects)) {
    templates[effect.template.type] = effect.template;
  }

  // 退場アニメーション
  for (const effect of Object.values(exitEffects)) {
    templates[effect.template.type] = effect.template;
  }

  // 継続エフェクト
  for (const effect of Object.values(continuousEffects)) {
    templates[effect.template.type] = effect.template;
  }

  return templates as Record<AnimationType, AnimationTemplate>;
}

// テンプレートマップのキャッシュ
let templateMapCache: Record<AnimationType, AnimationTemplate> | null = null;

/**
 * テンプレートマップを取得（キャッシュ付き）
 */
function getTemplateMap(): Record<AnimationType, AnimationTemplate> {
  if (!templateMapCache) {
    templateMapCache = buildTemplateMap();
  }
  return templateMapCache;
}

/**
 * アニメーションタイプからテンプレートを取得
 */
export function getTemplate(type: AnimationType): AnimationTemplate | undefined {
  return getTemplateMap()[type];
}

/**
 * 全テンプレートを取得
 */
export function getAllTemplates(): AnimationTemplate[] {
  return Object.values(getTemplateMap());
}

/**
 * カテゴリでフィルタリング
 */
function getTemplatesByCategory(category: AnimationCategory): AnimationTemplate[] {
  return getAllTemplates().filter((t) => t.category === category);
}

/**
 * 入場アニメーションのテンプレート一覧
 */
export function getEntranceTemplates(): AnimationTemplate[] {
  return getTemplatesByCategory('entrance');
}

/**
 * 退場アニメーションのテンプレート一覧
 */
export function getExitTemplates(): AnimationTemplate[] {
  return getTemplatesByCategory('exit');
}

/**
 * エフェクト（継続アニメーション）のテンプレート一覧
 */
export function getEffectTemplates(): AnimationTemplate[] {
  return getTemplatesByCategory('effect');
}

/**
 * テンプレートからAnimationEffectを生成
 */
export function createEffectFromTemplate(
  template: AnimationTemplate,
  overrides?: Partial<AnimationEffect>
): AnimationEffect {
  return {
    type: template.type,
    duration: overrides?.duration ?? template.defaultDuration,
    delay: overrides?.delay ?? 0,
    easing: overrides?.easing ?? template.defaultEasing,
    params: { ...template.defaultParams, ...overrides?.params },
  };
}

/**
 * アニメーションタイプからAnimationEffectを生成
 */
export function createEffectFromType(
  type: AnimationType,
  overrides?: Partial<AnimationEffect>
): AnimationEffect | undefined {
  const template = getTemplate(type);
  if (!template) return undefined;
  return createEffectFromTemplate(template, overrides);
}
