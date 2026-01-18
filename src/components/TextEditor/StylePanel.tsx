import type { TextStyle } from '../../types';
import { Select, Slider, ColorPicker, Input } from '../common';

interface StylePanelProps {
  style: TextStyle;
  onChange: (style: TextStyle) => void;
}

const FONT_OPTIONS = [
  { value: 'sans-serif', label: 'ゴシック' },
  { value: 'serif', label: '明朝' },
  { value: 'monospace', label: '等幅' },
  { value: '"Noto Sans JP", sans-serif', label: 'Noto Sans JP' },
  { value: '"M PLUS Rounded 1c", sans-serif', label: 'M PLUS Rounded' },
];

const FONT_WEIGHTS = [
  { value: '400', label: '標準' },
  { value: '500', label: '中' },
  { value: '700', label: '太字' },
  { value: '900', label: '極太' },
];

export function StylePanel({ style, onChange }: StylePanelProps) {
  const updateStyle = <K extends keyof TextStyle>(key: K, value: TextStyle[K]) => {
    onChange({ ...style, [key]: value });
  };

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <h3 className="text-sm font-medium text-text-primary">スタイル</h3>

      {/* フォント */}
      <Select
        label="フォント"
        value={style.fontFamily}
        onChange={(v) => updateStyle('fontFamily', v)}
        options={FONT_OPTIONS}
      />

      {/* フォントサイズと太さ */}
      <div className="grid grid-cols-2 gap-4">
        <Slider
          label="サイズ"
          value={style.fontSize}
          onChange={(v) => updateStyle('fontSize', v)}
          min={12}
          max={200}
          step={1}
          formatValue={(v) => `${v}px`}
        />
        <Select
          label="太さ"
          value={String(style.fontWeight)}
          onChange={(v) => updateStyle('fontWeight', Number(v))}
          options={FONT_WEIGHTS}
        />
      </div>

      {/* 色 */}
      <ColorPicker
        label="文字色"
        value={style.color}
        onChange={(v) => updateStyle('color', v)}
      />

      {/* 縁取り */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!style.strokeWidth && style.strokeWidth > 0}
            onChange={(e) => updateStyle('strokeWidth', e.target.checked ? 2 : 0)}
            className="rounded"
          />
          <span className="text-sm text-text-muted">縁取り</span>
        </div>
        {style.strokeWidth && style.strokeWidth > 0 && (
          <div className="grid grid-cols-2 gap-4 pl-6">
            <Slider
              label="太さ"
              value={style.strokeWidth ?? 2}
              onChange={(v) => updateStyle('strokeWidth', v)}
              min={1}
              max={10}
              step={1}
            />
            <ColorPicker
              label="色"
              value={style.strokeColor ?? '#000000'}
              onChange={(v) => updateStyle('strokeColor', v)}
            />
          </div>
        )}
      </div>

      {/* 影 */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!style.shadowBlur && style.shadowBlur > 0}
            onChange={(e) => updateStyle('shadowBlur', e.target.checked ? 5 : 0)}
            className="rounded"
          />
          <span className="text-sm text-text-muted">影</span>
        </div>
        {style.shadowBlur && style.shadowBlur > 0 && (
          <div className="grid grid-cols-2 gap-4 pl-6">
            <Slider
              label="ぼかし"
              value={style.shadowBlur ?? 5}
              onChange={(v) => updateStyle('shadowBlur', v)}
              min={0}
              max={30}
            />
            <ColorPicker
              label="色"
              value={style.shadowColor ?? 'rgba(0,0,0,0.5)'}
              onChange={(v) => updateStyle('shadowColor', v)}
            />
            <Input
              label="X オフセット"
              type="number"
              value={style.shadowOffsetX ?? 2}
              onChange={(e) => updateStyle('shadowOffsetX', Number(e.target.value))}
            />
            <Input
              label="Y オフセット"
              type="number"
              value={style.shadowOffsetY ?? 2}
              onChange={(e) => updateStyle('shadowOffsetY', Number(e.target.value))}
            />
          </div>
        )}
      </div>

      {/* 文字間隔 */}
      <Slider
        label="文字間隔"
        value={style.letterSpacing ?? 0}
        onChange={(v) => updateStyle('letterSpacing', v)}
        min={-10}
        max={50}
        step={1}
        formatValue={(v) => `${v}px`}
      />

      {/* 配置 */}
      <Select
        label="テキスト配置"
        value={style.textAlign ?? 'center'}
        onChange={(v) => updateStyle('textAlign', v as TextStyle['textAlign'])}
        options={[
          { value: 'left', label: '左' },
          { value: 'center', label: '中央' },
          { value: 'right', label: '右' },
        ]}
      />
    </div>
  );
}
