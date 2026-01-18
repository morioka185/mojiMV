import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LyricsImportDialog } from '../../../components/LyricsImport/LyricsImportDialog';
import { useUIStore } from '../../../stores/uiStore';
import { useProjectStore } from '../../../stores/projectStore';

// ストアをモック
vi.mock('../../../stores/uiStore');
vi.mock('../../../stores/projectStore');

// ファイル読み込みをモック
vi.mock('../../../utils/file', () => ({
  readFileAsText: vi.fn(),
}));

// パーサーと変換関数をモック
vi.mock('../../../utils/lyricsParser', () => ({
  parseLyrics: vi.fn(),
}));

vi.mock('../../../utils/lyricsToElements', () => ({
  lyricsToElements: vi.fn(),
}));

import { readFileAsText } from '../../../utils/file';
import { parseLyrics } from '../../../utils/lyricsParser';
import { lyricsToElements } from '../../../utils/lyricsToElements';

describe('LyricsImportDialog', () => {
  const mockCloseModal = vi.fn();
  const mockAddElements = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // useUIStoreのモック
    vi.mocked(useUIStore).mockReturnValue({
      activeModal: 'lyrics-import',
      closeModal: mockCloseModal,
    } as ReturnType<typeof useUIStore>);

    // useProjectStoreのモック
    vi.mocked(useProjectStore).mockReturnValue({
      addElements: mockAddElements,
      project: {
        id: 'test-project',
        name: 'Test Project',
        audioFile: {
          id: 'audio-1',
          name: 'test.mp3',
          url: 'blob:...',
          duration: 120,
          waveformData: new Float32Array([]),
        },
        duration: 120,
        elements: [],
        width: 1920,
        height: 1080,
        fps: 30,
        backgroundColor: '#000000',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    } as ReturnType<typeof useProjectStore>);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('モーダル開閉テスト', () => {
    it('activeModal が "lyrics-import" の場合、モーダルが表示される', () => {
      render(<LyricsImportDialog />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('歌詞インポート')).toBeInTheDocument();
    });

    it('activeModal が "lyrics-import" でない場合、モーダルは表示されない', () => {
      vi.mocked(useUIStore).mockReturnValue({
        activeModal: 'none',
        closeModal: mockCloseModal,
      } as ReturnType<typeof useUIStore>);

      render(<LyricsImportDialog />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('キャンセルボタンをクリックするとモーダルが閉じる', () => {
      render(<LyricsImportDialog />);

      const cancelButton = screen.getByRole('button', { name: 'キャンセル' });
      fireEvent.click(cancelButton);

      expect(mockCloseModal).toHaveBeenCalled();
    });

    it('閉じるボタンをクリックするとモーダルが閉じる', () => {
      render(<LyricsImportDialog />);

      const closeButton = screen.getByLabelText('閉じる');
      fireEvent.click(closeButton);

      expect(mockCloseModal).toHaveBeenCalled();
    });
  });

  describe('ファイル選択テスト', () => {
    it('ファイル選択inputが表示される', () => {
      render(<LyricsImportDialog />);
      expect(screen.getByTestId('file-input')).toBeInTheDocument();
    });

    it('ファイル選択inputに正しいaccept属性がある', () => {
      render(<LyricsImportDialog />);
      const fileInput = screen.getByTestId('file-input');
      expect(fileInput).toHaveAttribute('accept', '.txt,.lrc,.srt');
    });

    it('ファイルを選択するとパース結果がプレビューに表示される', async () => {
      const mockLyrics = {
        type: 'txt' as const,
        lines: [
          { text: 'Line 1' },
          { text: 'Line 2' },
        ],
        hasTimestamps: false,
        metadata: {},
      };

      vi.mocked(readFileAsText).mockResolvedValue('Line 1\nLine 2');
      vi.mocked(parseLyrics).mockReturnValue(mockLyrics);

      render(<LyricsImportDialog />);

      const fileInput = screen.getByTestId('file-input');
      const file = new File(['Line 1\nLine 2'], 'lyrics.txt', {
        type: 'text/plain',
      });

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByTestId('lyrics-preview')).toBeInTheDocument();
      });
    });

    it('ファイル読み込みエラー時にエラーメッセージが表示される', async () => {
      vi.mocked(readFileAsText).mockRejectedValue(new Error('Read error'));

      render(<LyricsImportDialog />);

      const fileInput = screen.getByTestId('file-input');
      const file = new File(['content'], 'lyrics.txt', {
        type: 'text/plain',
      });

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(
          screen.getByText('ファイルの読み込みに失敗しました')
        ).toBeInTheDocument();
      });
    });
  });

  describe('インポートボタンテスト', () => {
    it('歌詞が読み込まれていない場合、インポートボタンは無効', () => {
      render(<LyricsImportDialog />);

      const importButton = screen.getByRole('button', { name: 'インポート' });
      expect(importButton).toBeDisabled();
    });

    it('歌詞が読み込まれている場合、インポートボタンは有効', async () => {
      const mockLyrics = {
        type: 'txt' as const,
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      vi.mocked(readFileAsText).mockResolvedValue('Line 1');
      vi.mocked(parseLyrics).mockReturnValue(mockLyrics);

      render(<LyricsImportDialog />);

      const fileInput = screen.getByTestId('file-input');
      const file = new File(['Line 1'], 'lyrics.txt', {
        type: 'text/plain',
      });

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        const importButton = screen.getByRole('button', { name: 'インポート' });
        expect(importButton).not.toBeDisabled();
      });
    });

    it('インポートボタンをクリックすると要素が追加されてモーダルが閉じる', async () => {
      const mockLyrics = {
        type: 'txt' as const,
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      const mockElements = [
        {
          id: 'elem-1',
          text: 'Line 1',
          startTime: 0,
          endTime: 3,
          style: {},
          position: { x: 50, y: 80, anchorX: 0.5, anchorY: 0.5 },
          animation: { enter: {} },
        },
      ];

      vi.mocked(readFileAsText).mockResolvedValue('Line 1');
      vi.mocked(parseLyrics).mockReturnValue(mockLyrics);
      vi.mocked(lyricsToElements).mockReturnValue(mockElements);

      render(<LyricsImportDialog />);

      // ファイルを選択
      const fileInput = screen.getByTestId('file-input');
      const file = new File(['Line 1'], 'lyrics.txt', {
        type: 'text/plain',
      });
      fireEvent.change(fileInput, { target: { files: [file] } });

      // インポートボタンが有効になるのを待つ
      await waitFor(() => {
        expect(
          screen.getByRole('button', { name: 'インポート' })
        ).not.toBeDisabled();
      });

      // インポートボタンをクリック
      const importButton = screen.getByRole('button', { name: 'インポート' });
      fireEvent.click(importButton);

      expect(mockAddElements).toHaveBeenCalledWith(mockElements);
      expect(mockCloseModal).toHaveBeenCalled();
    });
  });

  describe('UIコンポーネントの表示', () => {
    it('歌詞ファイルラベルが表示される', () => {
      render(<LyricsImportDialog />);
      expect(
        screen.getByText('歌詞ファイル (.txt, .lrc, .srt)')
      ).toBeInTheDocument();
    });

    it('歌詞読み込み後に配置設定が表示される', async () => {
      const mockLyrics = {
        type: 'txt' as const,
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      vi.mocked(readFileAsText).mockResolvedValue('Line 1');
      vi.mocked(parseLyrics).mockReturnValue(mockLyrics);

      render(<LyricsImportDialog />);

      const fileInput = screen.getByTestId('file-input');
      const file = new File(['Line 1'], 'lyrics.txt', {
        type: 'text/plain',
      });

      fireEvent.change(fileInput, { target: { files: [file] } });

      await waitFor(() => {
        expect(screen.getByTestId('placement-settings')).toBeInTheDocument();
      });
    });
  });
});
