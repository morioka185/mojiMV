/**
 * エフェクト統合エクスポート
 */

// 型のエクスポート
export type {
  AnimationCategory,
  ParamSchema,
  AnimationTemplate,
  EffectResult,
  TransitionCalculator,
  ContinuousCalculator,
  TransitionEffect,
  ContinuousEffect,
  EffectDefinition,
} from './types';

// 入場アニメーション
export * from './entrance';
export { entranceEffects } from './entrance';

// 退場アニメーション
export * from './exit';
export { exitEffects } from './exit';

// 継続エフェクト
export * from './continuous';
export { continuousEffects } from './continuous';

// レジストリ
export {
  getTransitionEffect,
  getContinuousEffect,
  getTemplate,
  getAllTemplates,
  getEntranceTemplates,
  getExitTemplates,
  getEffectTemplates,
  createEffectFromTemplate,
} from './registry';

// 追加ユーティリティ
import { getAllTemplates } from './registry';
import type { AnimationCategory, AnimationTemplate } from './types';
import type { AnimationType } from '../../types';

/**
 * カテゴリでテンプレートをフィルタリング
 */
export function getTemplatesByCategory(category: AnimationCategory): AnimationTemplate[] {
  return getAllTemplates().filter((t) => t.category === category);
}

/**
 * 全アニメーションテンプレートのマップ
 */
export const ANIMATION_TEMPLATES: Record<AnimationType, AnimationTemplate> = (() => {
  const templates = getAllTemplates();
  const map: Record<string, AnimationTemplate> = {};
  for (const template of templates) {
    map[template.type] = template;
  }
  return map as Record<AnimationType, AnimationTemplate>;
})();
