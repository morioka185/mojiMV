import type { Position } from '../../types';
import { Button, Slider } from '../common';

interface PositionPanelProps {
  position: Position;
  onChange: (position: Position) => void;
}

export function PositionPanel({ position, onChange }: PositionPanelProps) {
  const updatePosition = <K extends keyof Position>(key: K, value: Position[K]) => {
    onChange({ ...position, [key]: value });
  };

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <h3 className="text-sm font-medium text-text-primary">位置</h3>

      {/* X/Y 位置 */}
      <div className="grid grid-cols-2 gap-4">
        <Slider
          label="X位置"
          value={position.x}
          onChange={(v) => updatePosition('x', v)}
          min={0}
          max={100}
          formatValue={(v) => `${v}%`}
        />
        <Slider
          label="Y位置"
          value={position.y}
          onChange={(v) => updatePosition('y', v)}
          min={0}
          max={100}
          formatValue={(v) => `${v}%`}
        />
      </div>

      {/* プリセットボタン */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { x: 50, y: 20, label: '上' },
          { x: 50, y: 50, label: '中央' },
          { x: 50, y: 80, label: '下' },
        ].map((preset) => (
          <Button
            key={preset.label}
            variant="ghost"
            size="sm"
            onClick={() => onChange({ ...position, x: preset.x, y: preset.y })}
            className={
              position.x === preset.x && position.y === preset.y
                ? 'bg-primary/20'
                : ''
            }
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* 回転・スケール */}
      <div className="grid grid-cols-2 gap-4">
        <Slider
          label="回転"
          value={position.rotation ?? 0}
          onChange={(v) => updatePosition('rotation', v)}
          min={-180}
          max={180}
          formatValue={(v) => `${v}°`}
        />
        <Slider
          label="スケール"
          value={(position.scale ?? 1) * 100}
          onChange={(v) => updatePosition('scale', v / 100)}
          min={10}
          max={300}
          formatValue={(v) => `${v}%`}
        />
      </div>
    </div>
  );
}
