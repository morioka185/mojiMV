/**
 * App.tsx - mojiPV アプリケーションのメインコンポーネント
 *
 * すべてのコンポーネントを統合し、完全なアプリケーションを提供します。
 */

import { useEffect, useRef, useCallback } from 'react';

// Layout Components
import { MainLayout, Panel } from './components/Layout';

// Canvas Components
import { PreviewCanvas } from './components/Canvas';

// Timeline Components
import { Timeline } from './components/Timeline';

// TextEditor Components
import { TextEditor, StylePanel } from './components/TextEditor';

// Animation Components
import { AnimationPanel } from './components/AnimationPanel';

// Lyrics Import Components
import { LyricsImportDialog } from './components/LyricsImport';

// Export Components
import { ExportPanel } from './components/ExportPanel';

// Shortcuts Help Components
import { ShortcutsHelpModal } from './components/ShortcutsHelp';

// Common Components
import { Modal, Button } from './components/common';

// Stores
import { useProjectStore } from './stores/projectStore';
import { useTimelineStore } from './stores/timelineStore';
import { useUIStore } from './stores/uiStore';

// Hooks
import { useAudio, useCanvasRenderer, useExport, usePlayback, useKeyboardShortcuts } from './hooks';

// Config
import { isMac } from './config/shortcuts';

// ============================================================================
// Custom Header Component with Audio Integration
// ============================================================================

/**
 * AppHeader - ヘッダーコンポーネント（音声読み込み機能付き）
 */
function AppHeader() {
  const project = useProjectStore((state) => state.project);
  const openModal = useUIStore((state) => state.openModal);
  const { loadAudio, error: audioError } = useAudio();
  const audioInputRef = useRef<HTMLInputElement>(null);

  /**
   * 音声ファイルの読み込み処理
   */
  const handleAudioFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        await loadAudio(file);
      } catch {
        // エラーはuseAudioで処理される
      }

      // inputをリセット（同じファイルを再選択可能にする）
      if (audioInputRef.current) {
        audioInputRef.current.value = '';
      }
    },
    [loadAudio]
  );

  /**
   * 音声ファイル選択ボタンのクリック処理
   */
  const handleLoadAudioClick = useCallback(() => {
    audioInputRef.current?.click();
  }, []);

  return (
    <div className="h-12 bg-surface border-b border-border flex items-center px-4 gap-4">
      {/* 左側 - ロゴとプロジェクト名 */}
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold text-primary">mojiPV</h1>
        {project && (
          <span className="text-sm text-text-muted" data-testid="project-name">
            {project.name}
          </span>
        )}
      </div>

      {/* 中央 - ファイル操作ボタン */}
      <div className="flex-1 flex items-center justify-center gap-2">
        {/* 音声ファイル読み込み */}
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          onChange={handleAudioFileChange}
          className="hidden"
          data-testid="audio-file-input"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLoadAudioClick}
          data-testid="load-audio-button"
        >
          Load Audio
        </Button>

        {/* 歌詞インポート */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openModal('lyrics-import')}
          data-testid="import-lyrics-button"
          title={`Import Lyrics (${isMac() ? 'Cmd' : 'Ctrl'}+I)`}
        >
          Import Lyrics
        </Button>

        {/* 音声読み込みエラー表示 */}
        {audioError && (
          <span className="text-error text-xs" data-testid="audio-error">
            {audioError}
          </span>
        )}

        {/* 音声ファイル情報 */}
        {project?.audioFile && (
          <span className="text-xs text-text-muted" data-testid="audio-file-name">
            {project.audioFile.name}
          </span>
        )}
      </div>

      {/* 右側 - エクスポートとヘルプ */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openModal('shortcuts-help')}
          title="Keyboard Shortcuts (? or F1)"
        >
          ?
        </Button>
        <Button
          variant="primary"
          onClick={() => openModal('export')}
          data-testid="export-button"
          title={`Export Video (${isMac() ? 'Cmd' : 'Ctrl'}+E)`}
        >
          Export
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// Panel Content Component
// ============================================================================

/**
 * StylePanelWrapper - スタイルタブ用ラッパー
 * 選択された要素のスタイルのみを編集
 */
function StylePanelWrapper() {
  const { project, updateElement } = useProjectStore();
  const selectedElementId = useTimelineStore((state) => state.selectedElementId);

  const selectedElement = project?.elements.find((e) => e.id === selectedElementId);

  if (!selectedElement) {
    return (
      <div className="p-4">
        <p className="text-text-muted text-center">
          テキスト要素を選択してください
        </p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <StylePanel
        style={selectedElement.style}
        onChange={(style) => updateElement(selectedElement.id, { style })}
      />
    </div>
  );
}

/**
 * PanelContent - パネルコンテンツ（タブに応じて表示を切り替え）
 */
function PanelContent() {
  const activePanel = useUIStore((state) => state.activePanel);

  return (
    <>
      {activePanel === 'text-editor' && <TextEditor />}
      {activePanel === 'animation' && <AnimationPanel />}
      {activePanel === 'style' && <StylePanelWrapper />}
    </>
  );
}

// ============================================================================
// Export Modal Component
// ============================================================================

/**
 * ExportModal - エクスポートモーダル
 */
function ExportModal() {
  const activeModal = useUIStore((state) => state.activeModal);
  const closeModal = useUIStore((state) => state.closeModal);
  const project = useProjectStore((state) => state.project);
  const { progress, startExport, cancelExport } = useExport();
  const { renderFrame } = useCanvasRenderer();

  const isOpen = activeModal === 'export';
  const isExporting = progress.phase !== 'idle' && progress.phase !== 'complete' && progress.phase !== 'error';

  /**
   * エクスポート開始処理
   */
  const handleExport = useCallback(
    async (settings: {
      width: number;
      height: number;
      fps: number;
      videoBitrate: string;
      audioBitrate: string;
      format: string;
      filename: string;
    }) => {
      if (!project) return;

      await startExport(
        project,
        {
          width: settings.width,
          height: settings.height,
          fps: settings.fps,
          format: settings.format as 'mp4' | 'webm',
          quality: 'high',
        },
        renderFrame
      );
    },
    [project, startExport, renderFrame]
  );

  /**
   * モーダルクローズ処理
   */
  const handleClose = useCallback(() => {
    if (isExporting) {
      cancelExport();
    }
    closeModal();
  }, [isExporting, cancelExport, closeModal]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Export Video"
      size="lg"
    >
      <ExportPanel
        onExport={handleExport}
        onCancel={cancelExport}
        isExporting={isExporting}
        progress={isExporting || progress.phase === 'complete' || progress.phase === 'error' ? progress : null}
      />
    </Modal>
  );
}

// ============================================================================
// Audio Sync Hook
// ============================================================================

/**
 * useAudioSync - 音声再生とタイムラインの同期
 */
function useAudioSync() {
  const isPlaying = useTimelineStore((state) => state.isPlaying);
  const { play, pause, isLoaded } = useAudio();

  useEffect(() => {
    if (!isLoaded) return;

    if (isPlaying) {
      play();
    } else {
      pause();
    }
  }, [isPlaying, isLoaded, play, pause]);
}

// ============================================================================
// Demo Data Loader
// ============================================================================

/**
 * デモ用のサンプルテキスト要素を追加
 * 全27種類のアニメーションを網羅したデモ
 *
 * 【入場アニメーション (11種)】
 * none, instant, fade-in, fade-in-chars, slide-in, scale-in, bounce-in,
 * rotate-in, typewriter, depth-zoom, blur-in
 *
 * 【退場アニメーション (6種)】
 * fade-out, slide-out, scale-out, blur-out, scatter, shatter
 *
 * 【継続エフェクト (10種)】
 * glow, shake, wave, color-change, glitch, flicker, distort, pressure, split, chromatic
 */
function loadDemoProject() {
  const { project, addElement, updateProject } = useProjectStore.getState();
  if (!project || project.elements.length > 0) return;

  // プロジェクト設定を更新
  updateProject({
    name: '全アニメーションデモ',
    duration: 150,
    backgroundColor: '#0a0a0f',
  });

  // ============================================================================
  // パート1: 入場アニメーション紹介（0秒〜44秒）
  // ============================================================================

  // --- シーン1: タイトル + none/instant (0-4秒) ---
  const scene1Elements = [
    {
      text: '入場アニメーション',
      startTime: 0.5,
      endTime: 4,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 900,
        color: '#6366f1',
      },
      position: { x: 50, y: 30, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '即座に表示',
      startTime: 1.5,
      endTime: 4,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 60,
        fontWeight: 700,
        color: '#ffffff',
      },
      position: { x: 50, y: 50, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'none' as const, duration: 0, easing: 'linear' as const, params: {} },
      },
    },
    {
      text: 'NONE / INSTANT',
      startTime: 2,
      endTime: 4,
      track: 2,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#94a3b8',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'instant' as const, duration: 0, easing: 'linear' as const, params: {} },
      },
    },
  ];

  // --- シーン2: fade-in (4-8秒) ---
  const scene2Elements = [
    {
      text: 'ふわっと出現',
      startTime: 4.5,
      endTime: 8,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#a5b4fc',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 1.0, easing: 'ease-out' as const, params: {} },
        exit: { type: 'fade-out' as const, duration: 0.5, easing: 'ease-in' as const, params: {} },
      },
    },
    {
      text: 'FADE-IN',
      startTime: 5.5,
      endTime: 8,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン3: fade-in-chars (8-13秒) ---
  const scene3Elements = [
    {
      text: '一文字ずつ',
      startTime: 8.5,
      endTime: 13,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#c4b5fd',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'fade-in-chars' as const,
          duration: 1.5,
          easing: 'ease-out' as const,
          params: { staggerDelay: 0.1 },
        },
      },
    },
    {
      text: 'FADE-IN-CHARS',
      startTime: 10.5,
      endTime: 13,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン4: slide-in (13-17秒) ---
  const scene4Elements = [
    {
      text: '左からスライド',
      startTime: 13.5,
      endTime: 17,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 70,
        fontWeight: 700,
        color: '#fbbf24',
      },
      position: { x: 50, y: 35, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'slide-in' as const,
          duration: 0.6,
          easing: 'easeOutBack' as const,
          params: { direction: 'left', distance: 100 },
        },
      },
    },
    {
      text: '右からスライド',
      startTime: 14,
      endTime: 17,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 70,
        fontWeight: 700,
        color: '#f97316',
      },
      position: { x: 50, y: 55, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'slide-in' as const,
          duration: 0.6,
          easing: 'easeOutBack' as const,
          params: { direction: 'right', distance: 100 },
        },
        exit: {
          type: 'slide-out' as const,
          duration: 0.5,
          easing: 'ease-in' as const,
          params: { direction: 'right', distance: 100 },
        },
      },
    },
    {
      text: 'SLIDE-IN',
      startTime: 14.5,
      endTime: 17,
      track: 2,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 80, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン5: scale-in (17-21秒) ---
  const scene5Elements = [
    {
      text: '拡大して出現',
      startTime: 17.5,
      endTime: 21,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#34d399',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'scale-in' as const,
          duration: 0.5,
          easing: 'easeOutBack' as const,
          params: { fromScale: 0 },
        },
        exit: {
          type: 'scale-out' as const,
          duration: 0.4,
          easing: 'ease-in' as const,
          params: { toScale: 0 },
        },
      },
    },
    {
      text: 'SCALE-IN',
      startTime: 18.5,
      endTime: 21,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン6: bounce-in (21-25秒) ---
  const scene6Elements = [
    {
      text: 'バウンド！',
      startTime: 21.5,
      endTime: 25,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 90,
        fontWeight: 900,
        color: '#f472b6',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'bounce-in' as const,
          duration: 0.8,
          easing: 'easeOutBounce' as const,
          params: { fromScale: 0 },
        },
      },
    },
    {
      text: 'BOUNCE-IN',
      startTime: 22.5,
      endTime: 25,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン7: rotate-in (25-29秒) ---
  const scene7Elements = [
    {
      text: '回転登場',
      startTime: 25.5,
      endTime: 29,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#06b6d4',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'rotate-in' as const,
          duration: 0.7,
          easing: 'easeOutBack' as const,
          params: { fromRotation: -180, fromScale: 0.5 },
        },
      },
    },
    {
      text: 'ROTATE-IN',
      startTime: 26.5,
      endTime: 29,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン8: typewriter (29-35秒) ---
  const scene8Elements = [
    {
      text: 'タイプライター効果...',
      startTime: 29.5,
      endTime: 35,
      track: 0,
      style: {
        fontFamily: 'monospace',
        fontSize: 60,
        fontWeight: 500,
        color: '#22c55e',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'typewriter' as const,
          duration: 3,
          easing: 'linear' as const,
          params: { cursor: true, cursorChar: '|' },
        },
      },
    },
    {
      text: 'TYPEWRITER',
      startTime: 33,
      endTime: 35,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン9: depth-zoom (35-39秒) ---
  const scene9Elements = [
    {
      text: '奥から迫る',
      startTime: 35.5,
      endTime: 39,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 100,
        fontWeight: 900,
        color: '#ffffff',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'depth-zoom' as const,
          duration: 0.6,
          easing: 'easeOutExpo' as const,
          params: { startScale: 0.1, overshoot: 1.15, startBlur: 30 },
        },
      },
    },
    {
      text: 'DEPTH-ZOOM',
      startTime: 36.5,
      endTime: 39,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン10: blur-in (39-44秒) ---
  const scene10Elements = [
    {
      text: 'ブラーからフォーカス',
      startTime: 39.5,
      endTime: 44,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 70,
        fontWeight: 700,
        color: '#a5b4fc',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'blur-in' as const,
          duration: 1.0,
          easing: 'ease-out' as const,
          params: { startBlur: 30 },
        },
        exit: {
          type: 'blur-out' as const,
          duration: 0.5,
          easing: 'ease-in' as const,
          params: { endBlur: 25 },
        },
      },
    },
    {
      text: 'BLUR-IN',
      startTime: 41,
      endTime: 44,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // ============================================================================
  // パート2: 退場アニメーション紹介（44秒〜68秒）
  // ============================================================================

  // --- シーン11: 退場アニメーションタイトル (44-48秒) ---
  const scene11Elements = [
    {
      text: '退場アニメーション',
      startTime: 44.5,
      endTime: 48,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 900,
        color: '#ef4444',
      },
      position: { x: 50, y: 40, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'scale-in' as const, duration: 0.5, easing: 'easeOutBack' as const, params: { fromScale: 0 } },
      },
    },
    {
      text: '6種類',
      startTime: 45.5,
      endTime: 48,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 48,
        fontWeight: 500,
        color: '#fca5a5',
      },
      position: { x: 50, y: 60, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン12: fade-out (48-52秒) ---
  const scene12Elements = [
    {
      text: 'ふわっと消える',
      startTime: 48.5,
      endTime: 52,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#f9a8d4',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
        exit: { type: 'fade-out' as const, duration: 1.5, easing: 'ease-in' as const, params: {} },
      },
    },
    {
      text: 'FADE-OUT',
      startTime: 49,
      endTime: 51,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン13: slide-out (52-56秒) ---
  const scene13Elements = [
    {
      text: 'スライドして退場',
      startTime: 52.5,
      endTime: 56,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#fbbf24',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        exit: {
          type: 'slide-out' as const,
          duration: 0.8,
          easing: 'easeInBack' as const,
          params: { direction: 'down', distance: 150 },
        },
      },
    },
    {
      text: 'SLIDE-OUT',
      startTime: 53,
      endTime: 55,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン14: scale-out (56-60秒) ---
  const scene14Elements = [
    {
      text: '縮小して消える',
      startTime: 56.5,
      endTime: 60,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#4ade80',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'scale-in' as const, duration: 0.4, easing: 'easeOutBack' as const, params: { fromScale: 0 } },
        exit: { type: 'scale-out' as const, duration: 0.8, easing: 'easeInBack' as const, params: { toScale: 0 } },
      },
    },
    {
      text: 'SCALE-OUT',
      startTime: 57,
      endTime: 59,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン15: scatter (60-64秒) ---
  const scene15Elements = [
    {
      text: '散り散りに',
      startTime: 60.5,
      endTime: 64,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 90,
        fontWeight: 900,
        color: '#34d399',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'depth-zoom' as const, duration: 0.3, easing: 'easeOutExpo' as const, params: { startScale: 0.1, overshoot: 1.1, startBlur: 20 } },
        exit: { type: 'scatter' as const, duration: 1.2, easing: 'easeOutExpo' as const, params: { distance: 400, rotationRange: 360, fadeOut: true } },
      },
    },
    {
      text: 'SCATTER',
      startTime: 61,
      endTime: 63,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン16: shatter (64-68秒) ---
  const scene16Elements = [
    {
      text: '粉々に砕ける',
      startTime: 64.5,
      endTime: 68,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 900,
        color: '#f472b6',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'bounce-in' as const, duration: 0.5, easing: 'easeOutBounce' as const, params: { fromScale: 0 } },
        exit: { type: 'shatter' as const, duration: 1.0, easing: 'easeOutExpo' as const, params: { gridX: 5, gridY: 3, distance: 200, rotationRange: 180 } },
      },
    },
    {
      text: 'SHATTER',
      startTime: 65,
      endTime: 67,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // ============================================================================
  // パート3: 継続エフェクト紹介（68秒〜120秒）
  // ============================================================================

  // --- シーン17: 継続エフェクトタイトル (68-72秒) ---
  const scene17Elements = [
    {
      text: '継続エフェクト',
      startTime: 68.5,
      endTime: 72,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 900,
        color: '#8b5cf6',
      },
      position: { x: 50, y: 40, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'depth-zoom' as const, duration: 0.5, easing: 'easeOutExpo' as const, params: { startScale: 0.1, overshoot: 1.15, startBlur: 25 } },
      },
    },
    {
      text: '10種類',
      startTime: 69.5,
      endTime: 72,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 48,
        fontWeight: 500,
        color: '#c4b5fd',
      },
      position: { x: 50, y: 60, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン18: glow (72-77秒) ---
  const scene18Elements = [
    {
      text: '輝くテキスト',
      startTime: 72.5,
      endTime: 77,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#fbbf24',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'glow' as const, duration: 0, easing: 'linear' as const, params: { intensity: 20, color: '#fbbf24', pulse: true, pulseSpeed: 2 } },
        ],
      },
    },
    {
      text: 'GLOW',
      startTime: 73.5,
      endTime: 77,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン19: shake (77-82秒) ---
  const scene19Elements = [
    {
      text: '震えるテキスト',
      startTime: 77.5,
      endTime: 82,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#ef4444',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'shake' as const, duration: 0, easing: 'linear' as const, params: { intensity: 8, speed: 30 } },
        ],
      },
    },
    {
      text: 'SHAKE',
      startTime: 78.5,
      endTime: 82,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン20: wave (82-87秒) ---
  const scene20Elements = [
    {
      text: '波のように揺れる',
      startTime: 82.5,
      endTime: 87,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 70,
        fontWeight: 700,
        color: '#06b6d4',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'wave' as const, duration: 0, easing: 'linear' as const, params: { amplitude: 15, frequency: 2, speed: 3 } },
        ],
      },
    },
    {
      text: 'WAVE',
      startTime: 83.5,
      endTime: 87,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン21: color-change (87-92秒) ---
  const scene21Elements = [
    {
      text: '色が変わる',
      startTime: 87.5,
      endTime: 92,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#ffffff',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'color-change' as const, duration: 0, easing: 'linear' as const, params: { colors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'], speed: 1.5 } },
        ],
      },
    },
    {
      text: 'COLOR-CHANGE',
      startTime: 88.5,
      endTime: 92,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン22: glitch (92-97秒) ---
  const scene22Elements = [
    {
      text: 'エラー発生',
      startTime: 92.5,
      endTime: 97,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 90,
        fontWeight: 900,
        color: '#ef4444',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.1, easing: 'linear' as const, params: {} },
        during: [
          { type: 'glitch' as const, duration: 0, easing: 'linear' as const, params: { intensity: 10, sliceCount: 5, rgbSplit: 6, frequency: 0.5 } },
        ],
      },
    },
    {
      text: 'GLITCH',
      startTime: 93.5,
      endTime: 97,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン23: flicker (97-102秒) ---
  const scene23Elements = [
    {
      text: '点滅する',
      startTime: 97.5,
      endTime: 102,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 80,
        fontWeight: 700,
        color: '#fbbf24',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.2, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'flicker' as const, duration: 0, easing: 'linear' as const, params: { speed: 15, minOpacity: 0.2, randomness: 0.7 } },
        ],
      },
    },
    {
      text: 'FLICKER',
      startTime: 98.5,
      endTime: 102,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン24: distort (102-107秒) ---
  const scene24Elements = [
    {
      text: '歪む世界',
      startTime: 102.5,
      endTime: 107,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 90,
        fontWeight: 900,
        color: '#a855f7',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'distort' as const, duration: 0, easing: 'linear' as const, params: { amount: 20, frequency: 3, speed: 2 } },
        ],
      },
    },
    {
      text: 'DISTORT',
      startTime: 103.5,
      endTime: 107,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン25: pressure (107-112秒) ---
  const scene25Elements = [
    {
      text: '圧迫感',
      startTime: 107.5,
      endTime: 112,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 100,
        fontWeight: 900,
        color: '#dc2626',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.2, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'pressure' as const, duration: 0, easing: 'linear' as const, params: { maxScale: 1.8, speed: 0.4, pulse: true } },
        ],
      },
    },
    {
      text: 'PRESSURE',
      startTime: 108.5,
      endTime: 112,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 75, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン26: split (112-117秒) ---
  const scene26Elements = [
    {
      text: '分裂する',
      startTime: 112.5,
      endTime: 117,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 90,
        fontWeight: 900,
        color: '#f472b6',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'split' as const, duration: 0, easing: 'linear' as const, params: { splitX: 15, splitY: 5, alternate: true, speed: 1 } },
        ],
      },
    },
    {
      text: 'SPLIT',
      startTime: 113.5,
      endTime: 117,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // --- シーン27: chromatic (117-122秒) ---
  const scene27Elements = [
    {
      text: '色収差',
      startTime: 117.5,
      endTime: 122,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 100,
        fontWeight: 900,
        color: '#ffffff',
      },
      position: { x: 50, y: 45, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.2, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'chromatic' as const, duration: 0, easing: 'linear' as const, params: { offset: 8, angle: 0, animate: true, speed: 2.5 } },
        ],
      },
    },
    {
      text: 'CHROMATIC',
      startTime: 118.5,
      endTime: 122,
      track: 1,
      style: {
        fontFamily: 'monospace',
        fontSize: 24,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 70, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // ============================================================================
  // パート4: 複合デモ＋エンディング（122秒〜150秒）
  // ============================================================================

  // --- シーン28: 複合エフェクトデモ (122-135秒) ---
  const scene28Elements = [
    {
      text: '複合エフェクト',
      startTime: 122.5,
      endTime: 126,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 70,
        fontWeight: 900,
        color: '#8b5cf6',
      },
      position: { x: 50, y: 30, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'depth-zoom' as const, duration: 0.5, easing: 'easeOutExpo' as const, params: { startScale: 0.1, overshoot: 1.15, startBlur: 20 } },
      },
    },
    // 背景に薄い文字を配置
    {
      text: '闇 闇 闇 闇 闇 闇 闇 闇',
      startTime: 126.5,
      endTime: 135,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 30,
        fontWeight: 400,
        color: 'rgba(255, 50, 50, 0.12)',
      },
      position: { x: 50, y: 20, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 1, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '闇 闇 闇 闇 闇 闇 闇 闇',
      startTime: 126.5,
      endTime: 135,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 30,
        fontWeight: 400,
        color: 'rgba(255, 50, 50, 0.12)',
      },
      position: { x: 50, y: 40, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 1, delay: 0.2, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '闇 闇 闇 闇 闇 闇 闇 闇',
      startTime: 126.5,
      endTime: 135,
      track: 2,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 30,
        fontWeight: 400,
        color: 'rgba(255, 50, 50, 0.12)',
      },
      position: { x: 50, y: 60, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 1, delay: 0.4, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '闇 闇 闇 闇 闇 闇 闇 闇',
      startTime: 126.5,
      endTime: 135,
      track: 3,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 30,
        fontWeight: 400,
        color: 'rgba(255, 50, 50, 0.12)',
      },
      position: { x: 50, y: 80, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 1, delay: 0.6, easing: 'ease-out' as const, params: {} },
      },
    },
    // メインテキスト：複数エフェクト同時適用
    {
      text: '逃げられない',
      startTime: 128,
      endTime: 135,
      track: 4,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 110,
        fontWeight: 900,
        color: '#ffffff',
      },
      position: { x: 50, y: 50, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: {
          type: 'depth-zoom' as const,
          duration: 0.4,
          easing: 'easeOutExpo' as const,
          params: { startScale: 0.05, overshoot: 1.2, startBlur: 50 },
        },
        during: [
          { type: 'pressure' as const, duration: 0, easing: 'linear' as const, params: { maxScale: 1.6, speed: 0.3, pulse: true } },
          { type: 'glitch' as const, duration: 0, easing: 'linear' as const, params: { intensity: 4, sliceCount: 3, rgbSplit: 5, frequency: 0.25 } },
          { type: 'chromatic' as const, duration: 0, easing: 'linear' as const, params: { offset: 3, angle: 0, animate: true, speed: 1.5 } },
        ],
        exit: { type: 'shatter' as const, duration: 1.2, easing: 'easeOutExpo' as const, params: { gridX: 6, gridY: 4, distance: 300, rotationRange: 270 } },
      },
    },
    // サブテキスト
    {
      text: 'there is no escape...',
      startTime: 130,
      endTime: 135,
      track: 5,
      style: {
        fontFamily: 'monospace',
        fontSize: 16,
        fontWeight: 400,
        color: 'rgba(255, 255, 255, 0.25)',
      },
      position: { x: 80, y: 88, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, easing: 'ease-out' as const, params: {} },
        during: [
          { type: 'flicker' as const, duration: 0, easing: 'linear' as const, params: { speed: 10, minOpacity: 0.1, randomness: 0.6 } },
        ],
      },
    },
  ];

  // --- シーン29: エンディング (135-150秒) ---
  const scene29Elements = [
    {
      text: 'mojiMV',
      startTime: 136,
      endTime: 148,
      track: 0,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 130,
        fontWeight: 900,
        color: '#ffffff',
        strokeColor: '#6366f1',
        strokeWidth: 4,
      },
      position: { x: 50, y: 35, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'blur-in' as const, duration: 1.0, easing: 'ease-out' as const, params: { startBlur: 40 } },
        during: [
          { type: 'glow' as const, duration: 0, easing: 'linear' as const, params: { intensity: 15, color: '#6366f1', pulse: true, pulseSpeed: 1.5 } },
        ],
      },
    },
    {
      text: '全27種類のアニメーション',
      startTime: 138,
      endTime: 148,
      track: 1,
      style: {
        fontFamily: 'Noto Sans JP',
        fontSize: 40,
        fontWeight: 500,
        color: '#a5b4fc',
      },
      position: { x: 50, y: 55, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.5, delay: 0.3, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '入場: none, instant, fade-in, fade-in-chars',
      startTime: 139.5,
      endTime: 148,
      track: 2,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 68, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 0.5, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: 'slide-in, scale-in, bounce-in, rotate-in',
      startTime: 140,
      endTime: 148,
      track: 3,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 73, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 0.6, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: 'typewriter, depth-zoom, blur-in',
      startTime: 140.5,
      endTime: 148,
      track: 4,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#6366f1',
      },
      position: { x: 50, y: 78, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 0.7, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '退場: fade-out, slide-out, scale-out, blur-out, scatter, shatter',
      startTime: 141,
      endTime: 148,
      track: 5,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#ef4444',
      },
      position: { x: 50, y: 84, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 0.8, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: '継続: glow, shake, wave, color-change, glitch',
      startTime: 141.5,
      endTime: 148,
      track: 6,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#8b5cf6',
      },
      position: { x: 50, y: 89, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 0.9, easing: 'ease-out' as const, params: {} },
      },
    },
    {
      text: 'flicker, distort, pressure, split, chromatic',
      startTime: 142,
      endTime: 148,
      track: 7,
      style: {
        fontFamily: 'monospace',
        fontSize: 18,
        fontWeight: 400,
        color: '#8b5cf6',
      },
      position: { x: 50, y: 94, anchorX: 0.5, anchorY: 0.5 },
      animation: {
        enter: { type: 'fade-in' as const, duration: 0.3, delay: 1.0, easing: 'ease-out' as const, params: {} },
      },
    },
  ];

  // すべての要素を追加
  const allElements = [
    ...scene1Elements,
    ...scene2Elements,
    ...scene3Elements,
    ...scene4Elements,
    ...scene5Elements,
    ...scene6Elements,
    ...scene7Elements,
    ...scene8Elements,
    ...scene9Elements,
    ...scene10Elements,
    ...scene11Elements,
    ...scene12Elements,
    ...scene13Elements,
    ...scene14Elements,
    ...scene15Elements,
    ...scene16Elements,
    ...scene17Elements,
    ...scene18Elements,
    ...scene19Elements,
    ...scene20Elements,
    ...scene21Elements,
    ...scene22Elements,
    ...scene23Elements,
    ...scene24Elements,
    ...scene25Elements,
    ...scene26Elements,
    ...scene27Elements,
    ...scene28Elements,
    ...scene29Elements,
  ];

  allElements.forEach((elem) => {
    addElement(elem as Parameters<typeof addElement>[0]);
  });
}

// ============================================================================
// Main App Component
// ============================================================================

/**
 * App - メインアプリケーションコンポーネント
 */
function App() {
  const createProject = useProjectStore((state) => state.createProject);
  const project = useProjectStore((state) => state.project);

  // プロジェクトが存在しない場合は初期化
  useEffect(() => {
    if (!project) {
      createProject('Untitled Project');
    }
  }, [project, createProject]);

  // デモプロジェクトを読み込み（初回のみ）
  useEffect(() => {
    if (project && project.elements.length === 0) {
      loadDemoProject();
    }
  }, [project]);

  // 音声同期フック
  useAudioSync();

  // 再生ループフック（音声がない場合の時間更新）
  usePlayback();

  // キーボードショートカットフック
  useKeyboardShortcuts();

  // プロジェクトがまだ初期化されていない場合はローディング表示
  if (!project) {
    return (
      <div className="min-h-screen bg-background text-text-primary flex items-center justify-center">
        <p className="text-text-muted">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <MainLayout
        header={<AppHeader />}
        preview={<PreviewCanvas />}
        panel={
          <Panel>
            <PanelContent />
          </Panel>
        }
        timeline={<Timeline />}
      />

      {/* モーダル */}
      <LyricsImportDialog />
      <ExportModal />
      <ShortcutsHelpModal />
    </div>
  );
}

export default App;
