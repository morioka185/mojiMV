import { useState, useCallback } from 'react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { ProgressBar } from './ProgressBar';
import { useProjectStore } from '../../stores/projectStore';
import type { ExportProgress } from '../../types';

/**
 * 解像度プリセット
 */
const RESOLUTION_PRESETS = [
  { value: '1920x1080', label: 'Full HD (1920x1080)', width: 1920, height: 1080 },
  { value: '1280x720', label: 'HD (1280x720)', width: 1280, height: 720 },
  { value: '854x480', label: 'SD (854x480)', width: 854, height: 480 },
  { value: 'custom', label: 'カスタム', width: 0, height: 0 },
];

/**
 * FPSオプション
 */
const FPS_OPTIONS = [
  { value: '24', label: '24 fps' },
  { value: '30', label: '30 fps' },
  { value: '60', label: '60 fps' },
];

/**
 * ビデオビットレートオプション
 */
const VIDEO_BITRATE_OPTIONS = [
  { value: '2M', label: '2 Mbps (低品質)' },
  { value: '4M', label: '4 Mbps (標準)' },
  { value: '8M', label: '8 Mbps (高品質)' },
  { value: '12M', label: '12 Mbps (最高品質)' },
];

/**
 * オーディオビットレートオプション
 */
const AUDIO_BITRATE_OPTIONS = [
  { value: '128k', label: '128 kbps' },
  { value: '192k', label: '192 kbps' },
  { value: '256k', label: '256 kbps' },
  { value: '320k', label: '320 kbps' },
];

/**
 * フォーマットオプション
 */
const FORMAT_OPTIONS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'webm', label: 'WebM' },
];

/**
 * エクスポート設定の状態
 */
interface ExportSettings {
  resolution: string;
  customWidth: number;
  customHeight: number;
  fps: string;
  videoBitrate: string;
  audioBitrate: string;
  format: string;
  filename: string;
}

interface ExportPanelProps {
  onExport?: (settings: {
    width: number;
    height: number;
    fps: number;
    videoBitrate: string;
    audioBitrate: string;
    format: string;
    filename: string;
  }) => void;
  onCancel?: () => void;
  isExporting?: boolean;
  progress?: ExportProgress | null;
}

/**
 * エクスポートパネルコンポーネント
 */
export function ExportPanel({
  onExport,
  onCancel,
  isExporting = false,
  progress = null,
}: ExportPanelProps) {
  const project = useProjectStore((state) => state.project);

  // デフォルトのファイル名をプロジェクト名から生成
  const defaultFilename = project?.name || 'output';

  const [settings, setSettings] = useState<ExportSettings>({
    resolution: '1920x1080',
    customWidth: 1920,
    customHeight: 1080,
    fps: '30',
    videoBitrate: '8M',
    audioBitrate: '192k',
    format: 'mp4',
    filename: defaultFilename,
  });

  /**
   * 解像度変更ハンドラー
   */
  const handleResolutionChange = useCallback((value: string) => {
    const preset = RESOLUTION_PRESETS.find((p) => p.value === value);
    if (preset && preset.value !== 'custom') {
      setSettings((prev) => ({
        ...prev,
        resolution: value,
        customWidth: preset.width,
        customHeight: preset.height,
      }));
    } else {
      setSettings((prev) => ({
        ...prev,
        resolution: value,
      }));
    }
  }, []);

  /**
   * 設定変更ハンドラー
   */
  const handleSettingChange = useCallback(
    (key: keyof ExportSettings, value: string | number) => {
      setSettings((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  /**
   * エクスポート開始ハンドラー
   */
  const handleExport = useCallback(() => {
    if (!onExport) return;

    const width =
      settings.resolution === 'custom'
        ? settings.customWidth
        : RESOLUTION_PRESETS.find((p) => p.value === settings.resolution)?.width ?? 1920;
    const height =
      settings.resolution === 'custom'
        ? settings.customHeight
        : RESOLUTION_PRESETS.find((p) => p.value === settings.resolution)?.height ?? 1080;

    onExport({
      width,
      height,
      fps: parseInt(settings.fps, 10),
      videoBitrate: settings.videoBitrate,
      audioBitrate: settings.audioBitrate,
      format: settings.format,
      filename: settings.filename || defaultFilename,
    });
  }, [onExport, settings, defaultFilename]);

  /**
   * 再試行ハンドラー
   */
  const handleRetry = useCallback(() => {
    handleExport();
  }, [handleExport]);

  const isCustomResolution = settings.resolution === 'custom';
  const controlsDisabled = isExporting;

  return (
    <div className="flex flex-col gap-6 p-4 bg-surface rounded-lg border border-border">
      <h2 className="text-lg font-semibold text-text-primary">エクスポート設定</h2>

      {/* 進捗表示 */}
      {progress && (
        <ProgressBar progress={progress} onRetry={handleRetry} />
      )}

      {/* 設定フォーム */}
      <div className="flex flex-col gap-4">
        {/* 解像度 */}
        <Select
          label="解像度"
          options={RESOLUTION_PRESETS.map((p) => ({ value: p.value, label: p.label }))}
          value={settings.resolution}
          onChange={handleResolutionChange}
          disabled={controlsDisabled}
        />

        {/* カスタム解像度入力 */}
        {isCustomResolution && (
          <div className="flex gap-2 items-end">
            <Input
              type="number"
              label="幅"
              value={settings.customWidth}
              onChange={(e) =>
                handleSettingChange('customWidth', parseInt(e.target.value, 10) || 0)
              }
              min={1}
              max={4096}
              disabled={controlsDisabled}
            />
            <span className="text-text-muted pb-2">x</span>
            <Input
              type="number"
              label="高さ"
              value={settings.customHeight}
              onChange={(e) =>
                handleSettingChange('customHeight', parseInt(e.target.value, 10) || 0)
              }
              min={1}
              max={2160}
              disabled={controlsDisabled}
            />
          </div>
        )}

        {/* FPS */}
        <Select
          label="フレームレート"
          options={FPS_OPTIONS}
          value={settings.fps}
          onChange={(value) => handleSettingChange('fps', value)}
          disabled={controlsDisabled}
        />

        {/* ビデオビットレート */}
        <Select
          label="ビデオビットレート"
          options={VIDEO_BITRATE_OPTIONS}
          value={settings.videoBitrate}
          onChange={(value) => handleSettingChange('videoBitrate', value)}
          disabled={controlsDisabled}
        />

        {/* オーディオビットレート */}
        <Select
          label="オーディオビットレート"
          options={AUDIO_BITRATE_OPTIONS}
          value={settings.audioBitrate}
          onChange={(value) => handleSettingChange('audioBitrate', value)}
          disabled={controlsDisabled}
        />

        {/* フォーマット */}
        <Select
          label="フォーマット"
          options={FORMAT_OPTIONS}
          value={settings.format}
          onChange={(value) => handleSettingChange('format', value)}
          disabled={controlsDisabled}
        />

        {/* ファイル名 */}
        <Input
          label="ファイル名"
          value={settings.filename}
          onChange={(e) => handleSettingChange('filename', e.target.value)}
          placeholder={defaultFilename}
          disabled={controlsDisabled}
        />
      </div>

      {/* ボタン */}
      <div className="flex gap-2 justify-end">
        {isExporting ? (
          <Button variant="danger" onClick={onCancel}>
            キャンセル
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleExport}
            disabled={!project}
          >
            エクスポート開始
          </Button>
        )}
      </div>
    </div>
  );
}
