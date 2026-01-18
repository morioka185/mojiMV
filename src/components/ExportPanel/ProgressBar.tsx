import type { ExportProgress } from '../../types';
import { Button } from '../common/Button';

interface ProgressBarProps {
  progress: ExportProgress;
  onRetry?: () => void;
}

/**
 * エクスポート進捗表示コンポーネント
 */
export function ProgressBar({ progress, onRetry }: ProgressBarProps) {
  const { phase, progress: progressValue, currentFrame, totalFrames, error } = progress;

  /**
   * フェーズに応じたラベルを取得
   */
  const getPhaseLabel = (phase: ExportProgress['phase']): string => {
    switch (phase) {
      case 'preparing':
        return 'FFmpeg読み込み中...';
      case 'rendering':
        return 'フレームレンダリング中...';
      case 'encoding':
        return 'エンコード中...';
      case 'complete':
        return '完了';
      case 'error':
        return 'エラー';
      default:
        return '処理中...';
    }
  };

  /**
   * 残り時間の推定（簡易版）
   */
  const getEstimatedTimeRemaining = (): string | null => {
    if (phase !== 'rendering' || !currentFrame || !totalFrames || currentFrame === 0) {
      return null;
    }
    // 簡易的な推定（実際の実装ではより正確な計算が必要）
    const remainingFrames = totalFrames - currentFrame;
    const estimatedSeconds = Math.ceil(remainingFrames / 30); // 仮に30fpsで処理と仮定
    if (estimatedSeconds < 60) {
      return `残り約${estimatedSeconds}秒`;
    }
    const minutes = Math.ceil(estimatedSeconds / 60);
    return `残り約${minutes}分`;
  };

  const estimatedTime = getEstimatedTimeRemaining();

  // エラー状態の表示
  if (phase === 'error') {
    return (
      <div className="flex flex-col gap-3 p-4 bg-surface rounded border border-error">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-error"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-error font-medium">エクスポートに失敗しました</span>
        </div>
        {error && (
          <p className="text-sm text-text-muted">{error}</p>
        )}
        {onRetry && (
          <Button variant="default" size="sm" onClick={onRetry}>
            再試行
          </Button>
        )}
      </div>
    );
  }

  // 完了状態の表示
  if (phase === 'complete') {
    return (
      <div className="flex flex-col gap-3 p-4 bg-surface rounded border border-success">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-success"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span className="text-success font-medium">エクスポートが完了しました</span>
        </div>
      </div>
    );
  }

  // 進行中の表示
  return (
    <div className="flex flex-col gap-3 p-4 bg-surface rounded border border-border">
      {/* フェーズラベル */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-primary font-medium">
          {getPhaseLabel(phase)}
        </span>
        <span className="text-sm text-text-muted">
          {Math.round(progressValue)}%
        </span>
      </div>

      {/* プログレスバー */}
      <div
        className="w-full h-2 bg-background rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={progressValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={getPhaseLabel(phase)}
      >
        <div
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${progressValue}%` }}
        />
      </div>

      {/* フレーム情報 */}
      {phase === 'rendering' && currentFrame !== undefined && totalFrames !== undefined && (
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            フレーム: {currentFrame} / {totalFrames}
          </span>
          {estimatedTime && (
            <span>{estimatedTime}</span>
          )}
        </div>
      )}
    </div>
  );
}
