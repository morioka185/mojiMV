import React, { useId } from 'react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  presetColors?: string[];
}

const DEFAULT_PRESETS = [
  '#ffffff',
  '#000000',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
];

export function ColorPicker({
  value,
  onChange,
  label,
  presetColors = DEFAULT_PRESETS,
}: ColorPickerProps) {
  const colorInputId = useId();
  const hexInputId = useId();

  /**
   * HEX値のバリデーションと正規化
   */
  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let hex = e.target.value;
    // #がなければ追加
    if (!hex.startsWith('#')) {
      hex = '#' + hex;
    }
    onChange(hex);
  };

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label htmlFor={colorInputId} className="text-sm text-text-muted">
          {label}
        </label>
      )}

      <div className="flex items-center gap-2">
        {/* カラー入力 */}
        <input
          id={colorInputId}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded border border-border cursor-pointer bg-transparent"
          aria-label={label ?? 'カラーピッカー'}
        />

        {/* HEX入力 */}
        <div className="relative flex-1">
          <input
            id={hexInputId}
            type="text"
            value={value}
            onChange={handleHexChange}
            className="
              w-full h-10 px-3 rounded border bg-background text-text-primary
              border-border focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary
              font-mono uppercase
            "
            maxLength={7}
            placeholder="#000000"
            aria-label="HEXカラーコード"
          />
        </div>
      </div>

      {/* プリセット */}
      <div className="flex flex-wrap gap-1" role="group" aria-label="プリセットカラー">
        {presetColors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className={`w-6 h-6 rounded border-2 transition-colors ${
              value.toLowerCase() === color.toLowerCase()
                ? 'border-primary'
                : 'border-transparent hover:border-border'
            }`}
            style={{ backgroundColor: color }}
            aria-label={`カラー ${color}`}
            aria-pressed={value.toLowerCase() === color.toLowerCase()}
          />
        ))}
      </div>
    </div>
  );
}
