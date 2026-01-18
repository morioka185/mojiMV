import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { TemplateSelector } from './TemplateSelector';
import { ParameterEditor } from './ParameterEditor';
import { Button } from '../common';
import type { AnimationConfig, AnimationEffect } from '../../types';
import {
  getEntranceTemplates,
  getExitTemplates,
  getEffectTemplates,
  createEffectFromTemplate,
  getTemplate,
} from '../../animations/effects';
import type { AnimationType } from '../../types';

export function AnimationPanel() {
  const { project, updateElement } = useProjectStore();
  const { selectedElementId } = useTimelineStore();

  const selectedElement = project?.elements.find((e) => e.id === selectedElementId);

  if (!selectedElement) {
    return (
      <div className="p-4 text-text-muted text-center">
        テキスト要素を選択してください
      </div>
    );
  }

  const { animation } = selectedElement;

  const updateAnimation = (updates: Partial<AnimationConfig>) => {
    updateElement(selectedElement.id, {
      animation: { ...animation, ...updates },
    });
  };

  const updateEnterAnimation = (effect: AnimationEffect) => {
    updateAnimation({ enter: effect });
  };

  const updateExitAnimation = (effect: AnimationEffect | undefined) => {
    updateAnimation({ exit: effect });
  };

  const addDuringEffect = (effect: AnimationEffect) => {
    const during = [...(animation.during ?? []), effect];
    updateAnimation({ during });
  };

  const updateDuringEffect = (index: number, effect: AnimationEffect) => {
    const during = [...(animation.during ?? [])];
    during[index] = effect;
    updateAnimation({ during });
  };

  const removeDuringEffect = (index: number) => {
    const during = [...(animation.during ?? [])];
    during.splice(index, 1);
    updateAnimation({ during: during.length > 0 ? during : undefined });
  };

  return (
    <div className="p-4 space-y-6">
      {/* 入場アニメーション */}
      <section>
        <h3 className="text-sm font-medium text-text-primary mb-2">入場</h3>
        <TemplateSelector
          value={animation.enter.type}
          templates={getEntranceTemplates()}
          onChange={(template) => {
            updateEnterAnimation(createEffectFromTemplate(template));
          }}
        />
        <ParameterEditor
          effect={animation.enter}
          template={getTemplate(animation.enter.type)!}
          onChange={updateEnterAnimation}
        />
      </section>

      {/* 退場アニメーション */}
      <section className="border-t border-border pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-text-primary">退場</h3>
          {!animation.exit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                updateExitAnimation({
                  type: 'fade-out',
                  duration: 0.5,
                  easing: 'ease-in',
                  params: {},
                })
              }
            >
              追加
            </Button>
          )}
        </div>
        {animation.exit && (
          <>
            <TemplateSelector
              value={animation.exit.type}
              templates={getExitTemplates()}
              onChange={(template) => {
                updateExitAnimation(createEffectFromTemplate(template));
              }}
            />
            <ParameterEditor
              effect={animation.exit}
              template={getTemplate(animation.exit.type)!}
              onChange={updateExitAnimation}
            />
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-error"
              onClick={() => updateExitAnimation(undefined)}
            >
              削除
            </Button>
          </>
        )}
      </section>

      {/* エフェクト（途中アニメーション） */}
      <section className="border-t border-border pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-text-primary">エフェクト</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const glowTemplate = getTemplate('glow' as AnimationType);
              if (glowTemplate) addDuringEffect(createEffectFromTemplate(glowTemplate));
            }}
          >
            追加
          </Button>
        </div>
        {animation.during?.map((effect, index) => (
          <div key={index} className="mb-4 p-3 bg-background rounded">
            <TemplateSelector
              value={effect.type}
              templates={getEffectTemplates()}
              onChange={(template) => {
                updateDuringEffect(index, createEffectFromTemplate(template));
              }}
            />
            <ParameterEditor
              effect={effect}
              template={getTemplate(effect.type)!}
              onChange={(e) => updateDuringEffect(index, e)}
            />
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-error"
              onClick={() => removeDuringEffect(index)}
            >
              削除
            </Button>
          </div>
        ))}
      </section>
    </div>
  );
}
