import type { AnimationEffect, EasingType } from '../../types';
import type { AnimationTemplate, ParamSchema } from '../../animations/effects';
import { Input, Slider, Select, ColorPicker } from '../common';

// イージングオプション
const EASING_OPTIONS = [
  { value: 'linear', label: 'リニア' },
  { value: 'ease-in', label: 'イーズイン' },
  { value: 'ease-out', label: 'イーズアウト' },
  { value: 'ease-in-out', label: 'イーズインアウト' },
  { value: 'easeOutBack', label: 'バック' },
  { value: 'easeOutBounce', label: 'バウンス' },
  { value: 'easeOutElastic', label: 'エラスティック' },
];

interface ParameterEditorProps {
  effect: AnimationEffect;
  template: AnimationTemplate;
  onChange: (effect: AnimationEffect) => void;
}

export function ParameterEditor({ effect, template, onChange }: ParameterEditorProps) {
  const updateEffect = (updates: Partial<AnimationEffect>) => {
    onChange({ ...effect, ...updates });
  };

  const updateParam = (key: string, value: number | string | boolean) => {
    onChange({
      ...effect,
      params: { ...effect.params, [key]: value },
    });
  };

  const renderParamInput = (schema: ParamSchema) => {
    const value = effect.params[schema.key] ?? schema.default;

    switch (schema.type) {
      case 'number':
        return (
          <Slider
            key={schema.key}
            label={schema.name}
            value={value as number}
            onChange={(v) => updateParam(schema.key, v)}
            min={schema.min}
            max={schema.max}
            step={schema.step}
          />
        );

      case 'boolean':
        return (
          <div key={schema.key} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => updateParam(schema.key, e.target.checked)}
              className="rounded"
              id={`param-${schema.key}`}
            />
            <label htmlFor={`param-${schema.key}`} className="text-sm text-text-muted">
              {schema.name}
            </label>
          </div>
        );

      case 'string':
        // 色の場合はColorPicker
        if (schema.key.toLowerCase().includes('color')) {
          return (
            <ColorPicker
              key={schema.key}
              label={schema.name}
              value={value as string}
              onChange={(v) => updateParam(schema.key, v)}
            />
          );
        }
        return (
          <Input
            key={schema.key}
            label={schema.name}
            value={value as string}
            onChange={(e) => updateParam(schema.key, e.target.value)}
          />
        );

      case 'select':
        return (
          <Select
            key={schema.key}
            label={schema.name}
            value={value as string}
            onChange={(v) => updateParam(schema.key, v)}
            options={schema.options ?? []}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="mt-3 space-y-3">
      {/* 時間・イージング（durationが0でない場合のみ） */}
      {template.defaultDuration > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Slider
            label="時間"
            value={effect.duration}
            onChange={(v) => updateEffect({ duration: v })}
            min={0.1}
            max={5}
            step={0.1}
            formatValue={(v) => `${v.toFixed(1)}秒`}
          />
          <Select
            label="イージング"
            value={effect.easing}
            onChange={(v) => updateEffect({ easing: v as EasingType })}
            options={EASING_OPTIONS}
          />
        </div>
      )}

      {/* 遅延（入場アニメーションの場合） */}
      {template.category === 'entrance' && template.defaultDuration > 0 && (
        <Slider
          label="遅延"
          value={effect.delay ?? 0}
          onChange={(v) => updateEffect({ delay: v })}
          min={0}
          max={3}
          step={0.1}
          formatValue={(v) => `${v.toFixed(1)}秒`}
        />
      )}

      {/* カスタムパラメータ */}
      {template.paramSchema.map(renderParamInput)}
    </div>
  );
}
