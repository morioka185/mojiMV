import { Input, Select, ColorPicker } from '../common';
import type { LyricsImportResult, LyricsImportOptions } from '../../types';

interface PlacementSettingsProps {
  lyrics: LyricsImportResult;
  audioDuration: number;
  options: LyricsImportOptions;
  onChange: (options: LyricsImportOptions) => void;
}

/**
 * 配置設定コンポーネント
 */
export function PlacementSettings({
  lyrics,
  audioDuration,
  options,
  onChange,
}: PlacementSettingsProps) {
  const hasTimestamps = lyrics.hasTimestamps;

  const updateOption = <K extends keyof LyricsImportOptions>(
    key: K,
    value: LyricsImportOptions[K]
  ) => {
    onChange({ ...options, [key]: value });
  };

  const updateAutoDistribute = (
    key: 'startTime' | 'endTime' | 'gap' | 'lineDuration',
    value: number
  ) => {
    if (typeof options.autoDistribute === 'object' && options.autoDistribute) {
      onChange({
        ...options,
        autoDistribute: {
          ...options.autoDistribute,
          [key]: value,
        },
      });
    }
  };

  return (
    <div className="space-y-4" data-testid="placement-settings">
      <h3 className="text-sm font-medium text-text-primary">配置設定</h3>

      {/* 配置モード */}
      {!hasTimestamps && (
        <div>
          <Select
            label="配置方法"
            value={options.placementMode}
            onChange={(v) =>
              updateOption(
                'placementMode',
                v as LyricsImportOptions['placementMode']
              )
            }
            options={[
              { value: 'auto-distribute', label: '均等配置' },
              { value: 'manual', label: '手動配置' },
            ]}
          />
        </div>
      )}

      {/* 均等配置オプション */}
      {options.placementMode === 'auto-distribute' &&
        typeof options.autoDistribute === 'object' &&
        options.autoDistribute && (
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="開始時間"
              type="number"
              value={options.autoDistribute.startTime}
              onChange={(e) =>
                updateAutoDistribute('startTime', Number(e.target.value))
              }
              min={0}
              max={audioDuration}
              step={0.1}
            />
            <Input
              label="終了時間"
              type="number"
              value={options.autoDistribute.endTime}
              onChange={(e) =>
                updateAutoDistribute('endTime', Number(e.target.value))
              }
              min={0}
              max={audioDuration}
              step={0.1}
            />
            <Input
              label="表示時間（秒）"
              type="number"
              value={options.autoDistribute.lineDuration}
              onChange={(e) =>
                updateAutoDistribute('lineDuration', Number(e.target.value))
              }
              min={0.1}
              step={0.1}
            />
            <Input
              label="間隔（秒）"
              type="number"
              value={options.autoDistribute.gap}
              onChange={(e) =>
                updateAutoDistribute('gap', Number(e.target.value))
              }
              min={0}
              step={0.1}
            />
          </div>
        )}

      {/* スタイル設定 */}
      <div className="border-t border-border pt-4">
        <h4 className="text-sm text-text-muted mb-2">デフォルトスタイル</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="フォントサイズ"
            type="number"
            value={options.defaultStyle?.fontSize ?? 48}
            onChange={(e) =>
              updateOption('defaultStyle', {
                ...options.defaultStyle,
                fontSize: Number(e.target.value),
              })
            }
            min={12}
            max={200}
          />
          <ColorPicker
            label="文字色"
            value={options.defaultStyle?.color ?? '#ffffff'}
            onChange={(color) =>
              updateOption('defaultStyle', {
                ...options.defaultStyle,
                color,
              })
            }
          />
        </div>
      </div>

      {/* 位置設定 */}
      <div className="border-t border-border pt-4">
        <h4 className="text-sm text-text-muted mb-2">位置</h4>
        <div className="grid grid-cols-3 gap-4">
          <Input
            label="X位置 (%)"
            type="number"
            value={options.defaultPosition?.x ?? 50}
            onChange={(e) =>
              updateOption('defaultPosition', {
                ...options.defaultPosition!,
                x: Number(e.target.value),
              })
            }
            min={0}
            max={100}
          />
          <Input
            label="Y位置 (%)"
            type="number"
            value={options.defaultPosition?.y ?? 80}
            onChange={(e) =>
              updateOption('defaultPosition', {
                ...options.defaultPosition!,
                y: Number(e.target.value),
              })
            }
            min={0}
            max={100}
          />
          <Select
            label="配置"
            value={options.defaultPosition?.alignment ?? 'center'}
            onChange={(v) =>
              updateOption('defaultPosition', {
                ...options.defaultPosition!,
                alignment: v as 'left' | 'center' | 'right',
              })
            }
            options={[
              { value: 'left', label: '左' },
              { value: 'center', label: '中央' },
              { value: 'right', label: '右' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
