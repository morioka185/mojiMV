import React, { useState } from 'react';
import { useUIStore } from '../../stores/uiStore';
import { useProjectStore } from '../../stores/projectStore';
import { Modal, Button } from '../common';
import { parseLyrics } from '../../utils/lyricsParser';
import { lyricsToElements } from '../../utils/lyricsToElements';
import { readFileAsText } from '../../utils/file';
import { LyricsPreview } from './LyricsPreview';
import { PlacementSettings } from './PlacementSettings';
import type { LyricsImportResult, LyricsImportOptions } from '../../types';

/**
 * デフォルトのインポートオプションを取得
 */
function getDefaultOptions(audioDuration: number): LyricsImportOptions {
  return {
    placementMode: 'auto-distribute',
    autoDistribute: {
      startTime: 0,
      endTime: audioDuration,
      gap: 0.5,
      lineDuration: 3,
    },
    defaultStyle: {
      fontSize: 48,
      fontFamily: 'Noto Sans JP',
      color: '#ffffff',
    },
    defaultPosition: {
      x: 50,
      y: 80,
      alignment: 'center',
    },
  };
}

/**
 * 歌詞インポートダイアログ
 */
export function LyricsImportDialog() {
  const { activeModal, closeModal } = useUIStore();
  const { addElements, project } = useProjectStore();
  const [file, setFile] = useState<File | null>(null);
  const [lyrics, setLyrics] = useState<LyricsImportResult | null>(null);
  const [options, setOptions] = useState<LyricsImportOptions>(
    getDefaultOptions(60)
  );
  const [error, setError] = useState<string | null>(null);

  const isOpen = activeModal === 'lyrics-import';
  const audioDuration = project?.audioFile?.duration ?? project?.duration ?? 60;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    try {
      const content = await readFileAsText(selectedFile);
      const parsed = parseLyrics(content);
      setFile(selectedFile);
      setLyrics(parsed);
      setError(null);

      // タイムスタンプがない場合は自動配置オプションを設定
      if (!parsed.hasTimestamps) {
        setOptions((prev) => ({
          ...prev,
          placementMode: 'auto-distribute',
          autoDistribute: {
            startTime: 0,
            endTime: audioDuration,
            gap: 0.5,
            lineDuration: 3,
          },
        }));
      } else {
        setOptions((prev) => ({
          ...prev,
          placementMode: 'auto-distribute',
          autoDistribute: {
            startTime: 0,
            endTime: audioDuration,
            gap: 0.5,
            lineDuration: 3,
          },
        }));
      }
    } catch {
      setError('ファイルの読み込みに失敗しました');
    }
  };

  const handleImport = () => {
    if (!lyrics) return;

    // autoDistributeがオブジェクト型の場合の値を取得
    const autoDistributeSettings =
      typeof options.autoDistribute === 'object' && options.autoDistribute
        ? options.autoDistribute
        : { startTime: 0, endTime: audioDuration, gap: 0.5, lineDuration: 3 };

    // lyricsToElements に渡すオプションを変換
    const convertedOptions: LyricsImportOptions = {
      ...options,
      defaultLineDuration: autoDistributeSettings.lineDuration,
      startTime: autoDistributeSettings.startTime,
      endTime: autoDistributeSettings.endTime,
      positionX: options.defaultPosition?.x ?? 50,
      positionY: options.defaultPosition?.y ?? 80,
      autoDistribute: options.placementMode === 'auto-distribute',
    };

    const elements = lyricsToElements(lyrics, convertedOptions, audioDuration);
    addElements(elements);
    closeModal();

    // 状態をリセット
    setFile(null);
    setLyrics(null);
    setOptions(getDefaultOptions(audioDuration));
  };

  const handleClose = () => {
    closeModal();
    // 状態をリセット
    setFile(null);
    setLyrics(null);
    setOptions(getDefaultOptions(audioDuration));
    setError(null);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="歌詞インポート"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>
            キャンセル
          </Button>
          <Button variant="primary" onClick={handleImport} disabled={!lyrics}>
            インポート
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* ファイル選択 */}
        <div>
          <label className="block text-sm text-text-muted mb-2">
            歌詞ファイル (.txt, .lrc, .srt)
          </label>
          <input
            type="file"
            accept=".txt,.lrc,.srt"
            onChange={handleFileSelect}
            className="block w-full text-text-primary
              file:mr-4 file:py-2 file:px-4
              file:rounded file:border-0
              file:bg-primary file:text-white
              file:cursor-pointer"
            data-testid="file-input"
          />
          {file && (
            <p className="text-sm text-text-muted mt-1">
              選択中: {file.name}
            </p>
          )}
          {error && <p className="text-error text-sm mt-1">{error}</p>}
        </div>

        {/* プレビュー */}
        {lyrics && <LyricsPreview lyrics={lyrics} options={options} />}

        {/* 配置設定 */}
        {lyrics && (
          <PlacementSettings
            lyrics={lyrics}
            audioDuration={audioDuration}
            options={options}
            onChange={setOptions}
          />
        )}
      </div>
    </Modal>
  );
}
