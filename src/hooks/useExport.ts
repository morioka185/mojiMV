/**
 * useExport Hook
 * FFmpeg.wasmを使用した動画エクスポート機能を提供するフック
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import type { ExportOptions, ExportProgress, Project } from '../types';

// ============================================================================
// Types
// ============================================================================

/**
 * フレームレンダラー関数の型
 * 指定された時間のフレームをCanvasに描画する
 */
export type FrameRenderer = (
  ctx: CanvasRenderingContext2D,
  project: Project,
  time: number
) => void;

export interface UseExportReturn {
  /** FFmpegが読み込まれているか */
  ffmpegLoaded: boolean;
  /** FFmpegの読み込み進捗（0-100） */
  loadingProgress: number;
  /** エクスポート進捗状態 */
  progress: ExportProgress;
  /** エクスポートを開始 */
  startExport: (
    project: Project,
    options: ExportOptions,
    frameRenderer: FrameRenderer
  ) => Promise<void>;
  /** エクスポートをキャンセル */
  cancelExport: () => void;
  /** FFmpegを手動で読み込む */
  loadFFmpeg: () => Promise<boolean>;
  /** SharedArrayBufferが利用可能か */
  isSharedArrayBufferAvailable: boolean;
  /** エラーメッセージ */
  error: string | null;
}

// ============================================================================
// Constants
// ============================================================================

/** Quality presets for video bitrate */
const QUALITY_BITRATES: Record<ExportOptions['quality'], string> = {
  high: '8000k',
  medium: '4000k',
  low: '2000k',
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * SharedArrayBufferが利用可能かどうかを確認
 * FFmpeg.wasmのマルチスレッドモードに必要
 */
const checkSharedArrayBufferAvailability = (): boolean => {
  try {
    return typeof SharedArrayBuffer !== 'undefined';
  } catch {
    return false;
  }
};

/**
 * BlobからダウンロードURLを作成してダウンロードを実行
 */
const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// ============================================================================
// FFmpeg Instance (singleton)
// ============================================================================

const ffmpeg = createFFmpeg({
  log: true,
  corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
});

// ============================================================================
// Hook Implementation
// ============================================================================

export function useExport(): UseExportReturn {
  // State
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [progress, setProgress] = useState<ExportProgress>({
    phase: 'idle',
    progress: 0,
  });
  const [error, setError] = useState<string | null>(null);

  // Refs
  const cancelledRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isSharedArrayBufferAvailable = checkSharedArrayBufferAvailability();

  // ========================================================================
  // FFmpeg Loading
  // ========================================================================

  /**
   * FFmpegを読み込む
   */
  const loadFFmpeg = useCallback(async (): Promise<boolean> => {
    if (ffmpegLoaded || ffmpeg.isLoaded()) {
      setFfmpegLoaded(true);
      return true;
    }

    // SharedArrayBufferが利用できない場合はエラー
    if (!isSharedArrayBufferAvailable) {
      const errorMessage =
        'SharedArrayBufferが利用できません。' +
        'サーバーがCross-Origin-Isolationヘッダーを設定している必要があります。' +
        '開発環境では、Vite設定で適切なヘッダーを追加してください。';
      setError(errorMessage);
      setProgress({
        phase: 'error',
        progress: 0,
        error: errorMessage,
      });
      return false;
    }

    setProgress({
      phase: 'preparing',
      progress: 0,
    });
    setLoadingProgress(0);
    setError(null);

    try {
      console.log('[FFmpeg] Starting load...');
      console.log('[FFmpeg] SharedArrayBuffer available:', isSharedArrayBufferAvailable);

      // Set progress callback
      ffmpeg.setProgress(({ ratio }) => {
        const percent = Math.round(ratio * 100);
        setProgress((prev) => {
          if (prev.phase === 'encoding') {
            return { ...prev, progress: percent };
          }
          return prev;
        });
      });

      setLoadingProgress(50);
      console.log('[FFmpeg] Loading FFmpeg...');
      await ffmpeg.load();
      console.log('[FFmpeg] Load complete!');
      setLoadingProgress(100);

      setFfmpegLoaded(true);
      setProgress({
        phase: 'idle',
        progress: 0,
      });

      return true;
    } catch (e) {
      console.error('[FFmpeg] Load error:', e);
      const errorMessage =
        e instanceof Error
          ? `FFmpegの読み込みに失敗しました: ${e.message}`
          : 'FFmpegの読み込みに失敗しました';
      setError(errorMessage);
      setProgress({
        phase: 'error',
        progress: 0,
        error: errorMessage,
      });
      return false;
    }
  }, [ffmpegLoaded, isSharedArrayBufferAvailable]);

  // ========================================================================
  // Export Functions
  // ========================================================================

  /**
   * エクスポートをキャンセル
   */
  const cancelExport = useCallback(() => {
    cancelledRef.current = true;
    setProgress({
      phase: 'idle',
      progress: 0,
    });
  }, []);

  /**
   * エクスポートを開始
   */
  const startExport = useCallback(
    async (
      project: Project,
      options: ExportOptions,
      frameRenderer: FrameRenderer
    ): Promise<void> => {
      // Reset cancellation flag
      cancelledRef.current = false;
      setError(null);

      // Ensure FFmpeg is loaded
      if (!ffmpeg.isLoaded()) {
        const loaded = await loadFFmpeg();
        if (!loaded) {
          return;
        }
      }

      try {
        // ====================================================================
        // Phase 1: Preparing
        // ====================================================================
        setProgress({
          phase: 'preparing',
          progress: 0,
        });

        // Create offscreen canvas for rendering frames
        const canvas = document.createElement('canvas');
        canvas.width = options.width;
        canvas.height = options.height;
        canvasRef.current = canvas;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D contextの取得に失敗しました');
        }

        // Calculate total frames
        const totalFrames = Math.ceil(project.duration * options.fps);
        const frameDuration = 1 / options.fps;

        // ====================================================================
        // Phase 2: Rendering frames
        // ====================================================================
        setProgress({
          phase: 'rendering',
          progress: 0,
          currentFrame: 0,
          totalFrames,
        });

        // Render each frame and write to FFmpeg virtual filesystem
        for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
          // Check for cancellation
          if (cancelledRef.current) {
            setProgress({
              phase: 'idle',
              progress: 0,
            });
            return;
          }

          const currentTime = frameIndex * frameDuration;

          // Render frame to canvas
          frameRenderer(ctx, project, currentTime);

          // Convert canvas to blob and write to FFmpeg
          const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => {
                if (b) resolve(b);
                else reject(new Error('フレームの変換に失敗しました'));
              },
              'image/png'
            );
          });

          const frameData = await fetchFile(blob);
          const paddedIndex = String(frameIndex).padStart(6, '0');
          ffmpeg.FS('writeFile', `frame_${paddedIndex}.png`, frameData);

          // Update progress
          const renderProgress = Math.round(((frameIndex + 1) / totalFrames) * 100);
          setProgress({
            phase: 'rendering',
            progress: renderProgress,
            currentFrame: frameIndex + 1,
            totalFrames,
          });
        }

        // Check for cancellation before encoding
        if (cancelledRef.current) {
          setProgress({
            phase: 'idle',
            progress: 0,
          });
          return;
        }

        // ====================================================================
        // Phase 3: Encoding
        // ====================================================================
        setProgress({
          phase: 'encoding',
          progress: 0,
          currentFrame: totalFrames,
          totalFrames,
        });

        // Build FFmpeg command
        const videoBitrate = QUALITY_BITRATES[options.quality];
        const outputFilename = `output.${options.format}`;

        // FFmpeg command for encoding frames to video
        await ffmpeg.run(
          '-framerate',
          String(options.fps),
          '-i',
          'frame_%06d.png',
          '-c:v',
          'libx264',
          '-pix_fmt',
          'yuv420p',
          '-b:v',
          videoBitrate,
          '-preset',
          'medium',
          '-movflags',
          '+faststart',
          outputFilename
        );

        // Check for cancellation after encoding
        if (cancelledRef.current) {
          setProgress({
            phase: 'idle',
            progress: 0,
          });
          return;
        }

        // ====================================================================
        // Phase 4: Download
        // ====================================================================
        setProgress({
          phase: 'encoding',
          progress: 100,
          currentFrame: totalFrames,
          totalFrames,
        });

        // Read output file
        const data = ffmpeg.FS('readFile', outputFilename);
        const videoBlob = new Blob([data as BlobPart], { type: `video/${options.format}` });

        // Download the file
        const filename = options.width && options.height
          ? `${project.name}_${options.width}x${options.height}.${options.format}`
          : `${project.name}.${options.format}`;
        downloadBlob(videoBlob, filename);

        // ====================================================================
        // Cleanup
        // ====================================================================
        // Delete temporary files from FFmpeg virtual filesystem
        for (let i = 0; i < totalFrames; i++) {
          const paddedIndex = String(i).padStart(6, '0');
          try {
            ffmpeg.FS('unlink', `frame_${paddedIndex}.png`);
          } catch {
            // Ignore errors during cleanup
          }
        }
        try {
          ffmpeg.FS('unlink', outputFilename);
        } catch {
          // Ignore errors during cleanup
        }

        // Complete
        setProgress({
          phase: 'complete',
          progress: 100,
          currentFrame: totalFrames,
          totalFrames,
        });
      } catch (e) {
        const errorMessage =
          e instanceof Error
            ? `エクスポートに失敗しました: ${e.message}`
            : 'エクスポートに失敗しました';
        setError(errorMessage);
        setProgress({
          phase: 'error',
          progress: 0,
          error: errorMessage,
        });
      }
    },
    [loadFFmpeg]
  );

  // ========================================================================
  // Cleanup Effect
  // ========================================================================

  useEffect(() => {
    return () => {
      // Cancel any ongoing export on unmount
      cancelledRef.current = true;
    };
  }, []);

  // ========================================================================
  // Return Value
  // ========================================================================

  return {
    ffmpegLoaded,
    loadingProgress,
    progress,
    startExport,
    cancelExport,
    loadFFmpeg,
    isSharedArrayBufferAvailable,
    error,
  };
}
