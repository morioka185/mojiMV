/**
 * Waveform Component
 * 波形表示コンポーネント
 */

import { useRef, useEffect, useCallback } from 'react';

// ============================================================================
// Types
// ============================================================================

export interface WaveformProps {
  /** 波形データ（正規化された0-1の値） */
  waveformData: Float32Array | null;
  /** 音声の長さ（秒） */
  duration: number;
  /** 現在の再生位置（秒） */
  currentTime: number;
  /** 1秒あたりのピクセル数 */
  pixelsPerSecond: number;
  /** 波形の高さ（ピクセル） */
  height: number;
  /** クリック時のコールバック（クリック位置の時間を渡す） */
  onClick?: (time: number) => void;
}

// ============================================================================
// Constants
// ============================================================================

/** 波形の背景色 */
const BACKGROUND_COLOR = '#1a1a2e';

/** 波形のバーの色 */
const WAVEFORM_COLOR = '#6366f1';

/** 再生済み部分のハイライト色 */
const PLAYED_HIGHLIGHT_COLOR = 'rgba(34, 211, 238, 0.3)';

/** バー間のギャップ（ピクセル） */
const BAR_GAP = 1;

// ============================================================================
// Component
// ============================================================================

export function Waveform({
  waveformData,
  duration,
  currentTime,
  pixelsPerSecond,
  height,
  onClick,
}: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ========================================================================
  // Canvas Drawing
  // ========================================================================

  /**
   * 波形をCanvasに描画
   */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate dimensions
    const width = duration * pixelsPerSecond;

    // Set canvas size (with device pixel ratio for sharp rendering)
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // Clear canvas and draw background
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, width, height);

    // Draw waveform if data is available
    if (waveformData && waveformData.length > 0) {
      ctx.fillStyle = WAVEFORM_COLOR;

      const barWidth = Math.max(1, width / waveformData.length - BAR_GAP);
      const centerY = height / 2;
      const maxBarHeight = height * 0.8;

      for (let i = 0; i < waveformData.length; i++) {
        const barHeight = waveformData[i] * maxBarHeight;
        const x = (i / waveformData.length) * width;
        const y = centerY - barHeight / 2;

        ctx.fillRect(x, y, barWidth, barHeight);
      }
    }

    // Draw played highlight
    if (currentTime > 0) {
      const playedWidth = currentTime * pixelsPerSecond;
      ctx.fillStyle = PLAYED_HIGHLIGHT_COLOR;
      ctx.fillRect(0, 0, playedWidth, height);
    }
  }, [waveformData, duration, pixelsPerSecond, height, currentTime]);

  // ========================================================================
  // Event Handlers
  // ========================================================================

  /**
   * クリックイベントハンドラ
   * クリック位置を時間に変換してコールバックを呼び出す
   */
  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!onClick) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const time = Math.max(0, Math.min(x / pixelsPerSecond, duration));

      onClick(time);
    },
    [onClick, pixelsPerSecond, duration]
  );

  // ========================================================================
  // Render
  // ========================================================================

  return (
    <canvas
      ref={canvasRef}
      className="cursor-pointer"
      onClick={handleClick}
      data-testid="waveform-canvas"
    />
  );
}
