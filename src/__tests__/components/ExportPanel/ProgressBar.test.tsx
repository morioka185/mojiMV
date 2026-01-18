import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgressBar } from '../../../components/ExportPanel/ProgressBar';
import type { ExportProgress } from '../../../types';

describe('ProgressBar', () => {
  describe('準備中フェーズ', () => {
    it('準備中のラベルが表示される', () => {
      const progress: ExportProgress = {
        phase: 'preparing',
        progress: 0,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('FFmpeg読み込み中...')).toBeInTheDocument();
    });

    it('進捗率が表示される', () => {
      const progress: ExportProgress = {
        phase: 'preparing',
        progress: 25,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('25%')).toBeInTheDocument();
    });

    it('プログレスバーが正しい幅で表示される', () => {
      const progress: ExportProgress = {
        phase: 'preparing',
        progress: 50,
      };

      render(<ProgressBar progress={progress} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '50');
    });
  });

  describe('レンダリングフェーズ', () => {
    it('レンダリング中のラベルが表示される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
        currentFrame: 150,
        totalFrames: 300,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('フレームレンダリング中...')).toBeInTheDocument();
    });

    it('フレーム情報が表示される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
        currentFrame: 150,
        totalFrames: 300,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('フレーム: 150 / 300')).toBeInTheDocument();
    });

    it('残り時間の推定が表示される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
        currentFrame: 150,
        totalFrames: 300,
      };

      render(<ProgressBar progress={progress} />);

      // 残り150フレーム / 30fps = 5秒
      expect(screen.getByText('残り約5秒')).toBeInTheDocument();
    });

    it('残り時間が60秒以上の場合は分で表示される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 10,
        currentFrame: 100,
        totalFrames: 5000,
      };

      render(<ProgressBar progress={progress} />);

      // 残り4900フレーム / 30fps ≈ 163秒 ≈ 3分
      expect(screen.getByText(/残り約\d+分/)).toBeInTheDocument();
    });
  });

  describe('エンコードフェーズ', () => {
    it('エンコード中のラベルが表示される', () => {
      const progress: ExportProgress = {
        phase: 'encoding',
        progress: 75,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('エンコード中...')).toBeInTheDocument();
    });
  });

  describe('完了状態', () => {
    it('完了メッセージが表示される', () => {
      const progress: ExportProgress = {
        phase: 'complete',
        progress: 100,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('エクスポートが完了しました')).toBeInTheDocument();
    });

    it('成功アイコンが表示される', () => {
      const progress: ExportProgress = {
        phase: 'complete',
        progress: 100,
      };

      render(<ProgressBar progress={progress} />);

      const successIcon = screen.getByText('エクスポートが完了しました').parentElement?.querySelector('svg');
      expect(successIcon).toHaveClass('text-success');
    });

    it('プログレスバーは表示されない', () => {
      const progress: ExportProgress = {
        phase: 'complete',
        progress: 100,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  describe('エラー状態', () => {
    it('エラーメッセージが表示される', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
        error: 'エンコードに失敗しました',
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('エクスポートに失敗しました')).toBeInTheDocument();
    });

    it('詳細なエラーメッセージが表示される', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
        error: 'FFmpegの初期化に失敗しました',
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.getByText('FFmpegの初期化に失敗しました')).toBeInTheDocument();
    });

    it('エラーアイコンが表示される', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} />);

      const errorIcon = screen.getByText('エクスポートに失敗しました').parentElement?.querySelector('svg');
      expect(errorIcon).toHaveClass('text-error');
    });

    it('再試行ボタンが表示される', () => {
      const mockOnRetry = vi.fn();
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} onRetry={mockOnRetry} />);

      expect(screen.getByRole('button', { name: '再試行' })).toBeInTheDocument();
    });

    it('再試行ボタンをクリックするとonRetryが呼ばれる', () => {
      const mockOnRetry = vi.fn();
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} onRetry={mockOnRetry} />);

      fireEvent.click(screen.getByRole('button', { name: '再試行' }));

      expect(mockOnRetry).toHaveBeenCalledTimes(1);
    });

    it('onRetryが渡されない場合は再試行ボタンが表示されない', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.queryByRole('button', { name: '再試行' })).not.toBeInTheDocument();
    });

    it('プログレスバーは表示されない', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} />);

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  describe('アクセシビリティ', () => {
    it('プログレスバーにaria-valuenowが設定される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
      };

      render(<ProgressBar progress={progress} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuenow', '50');
    });

    it('プログレスバーにaria-valueminとaria-valuemaxが設定される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
      };

      render(<ProgressBar progress={progress} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    });

    it('プログレスバーにaria-labelが設定される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
      };

      render(<ProgressBar progress={progress} />);

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-label', 'フレームレンダリング中...');
    });

    it('アイコンにaria-hiddenが設定される', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      render(<ProgressBar progress={progress} />);

      const icon = document.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('フェーズ遷移', () => {
    it('preparing -> rendering への遷移', () => {
      const { rerender } = render(
        <ProgressBar
          progress={{
            phase: 'preparing',
            progress: 100,
          }}
        />
      );

      expect(screen.getByText('FFmpeg読み込み中...')).toBeInTheDocument();

      rerender(
        <ProgressBar
          progress={{
            phase: 'rendering',
            progress: 0,
            currentFrame: 0,
            totalFrames: 300,
          }}
        />
      );

      expect(screen.getByText('フレームレンダリング中...')).toBeInTheDocument();
    });

    it('rendering -> encoding への遷移', () => {
      const { rerender } = render(
        <ProgressBar
          progress={{
            phase: 'rendering',
            progress: 100,
            currentFrame: 300,
            totalFrames: 300,
          }}
        />
      );

      expect(screen.getByText('フレームレンダリング中...')).toBeInTheDocument();

      rerender(
        <ProgressBar
          progress={{
            phase: 'encoding',
            progress: 0,
          }}
        />
      );

      expect(screen.getByText('エンコード中...')).toBeInTheDocument();
    });

    it('encoding -> complete への遷移', () => {
      const { rerender } = render(
        <ProgressBar
          progress={{
            phase: 'encoding',
            progress: 100,
          }}
        />
      );

      expect(screen.getByText('エンコード中...')).toBeInTheDocument();

      rerender(
        <ProgressBar
          progress={{
            phase: 'complete',
            progress: 100,
          }}
        />
      );

      expect(screen.getByText('エクスポートが完了しました')).toBeInTheDocument();
    });
  });

  describe('スタイリング', () => {
    it('進行中はborder-borderが適用される', () => {
      const progress: ExportProgress = {
        phase: 'rendering',
        progress: 50,
      };

      const { container } = render(<ProgressBar progress={progress} />);

      expect(container.firstChild).toHaveClass('border-border');
    });

    it('完了時はborder-successが適用される', () => {
      const progress: ExportProgress = {
        phase: 'complete',
        progress: 100,
      };

      const { container } = render(<ProgressBar progress={progress} />);

      expect(container.firstChild).toHaveClass('border-success');
    });

    it('エラー時はborder-errorが適用される', () => {
      const progress: ExportProgress = {
        phase: 'error',
        progress: 0,
      };

      const { container } = render(<ProgressBar progress={progress} />);

      expect(container.firstChild).toHaveClass('border-error');
    });
  });
});
