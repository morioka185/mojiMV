import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LyricsPreview } from '../../../components/LyricsImport/LyricsPreview';
import type { LyricsImportResult, LyricsImportOptions } from '../../../types';

describe('LyricsPreview', () => {
  const defaultOptions: LyricsImportOptions = {
    placementMode: 'auto-distribute',
    autoDistribute: {
      startTime: 0,
      endTime: 60,
      gap: 0.5,
      lineDuration: 3,
    },
    defaultStyle: {
      fontSize: 48,
      color: '#ffffff',
    },
    defaultPosition: {
      x: 50,
      y: 80,
      alignment: 'center',
    },
  };

  describe('歌詞表示テスト', () => {
    it('歌詞行が正しく表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [
          { text: '最初の行' },
          { text: '二番目の行' },
          { text: '三番目の行' },
        ],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText('最初の行')).toBeInTheDocument();
      expect(screen.getByText('二番目の行')).toBeInTheDocument();
      expect(screen.getByText('三番目の行')).toBeInTheDocument();
    });

    it('行数が正しく表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [
          { text: 'Line 1' },
          { text: 'Line 2' },
          { text: 'Line 3' },
          { text: 'Line 4' },
          { text: 'Line 5' },
        ],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/5行/)).toBeInTheDocument();
    });

    it('ファイル形式が正しく表示される（TXT）', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/TXT形式/)).toBeInTheDocument();
    });

    it('ファイル形式が正しく表示される（LRC）', () => {
      const lyrics: LyricsImportResult = {
        type: 'lrc',
        lines: [{ text: 'Line 1', startTime: 0 }],
        hasTimestamps: true,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/LRC形式/)).toBeInTheDocument();
    });

    it('ファイル形式が正しく表示される（SRT）', () => {
      const lyrics: LyricsImportResult = {
        type: 'srt',
        lines: [{ text: 'Line 1', startTime: 0, endTime: 5 }],
        hasTimestamps: true,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/SRT形式/)).toBeInTheDocument();
    });
  });

  describe('メタデータ表示テスト', () => {
    it('タイトルが表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'lrc',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {
          title: 'テスト曲',
        },
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/タイトル: テスト曲/)).toBeInTheDocument();
    });

    it('タイトルとアーティストが表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'lrc',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {
          title: 'テスト曲',
          artist: 'テストアーティスト',
        },
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(
        screen.getByText(/タイトル: テスト曲 \/ テストアーティスト/)
      ).toBeInTheDocument();
    });

    it('メタデータがない場合はタイトル行が表示されない', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.queryByText(/タイトル:/)).not.toBeInTheDocument();
    });
  });

  describe('タイムスタンプ表示テスト', () => {
    it('タイムスタンプありの場合は "(タイムスタンプあり)" と表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'lrc',
        lines: [
          { text: 'Line 1', startTime: 0 },
          { text: 'Line 2', startTime: 5 },
        ],
        hasTimestamps: true,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/タイムスタンプあり/)).toBeInTheDocument();
    });

    it('タイムスタンプなしの場合は "(タイムスタンプなし)" と表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [
          { text: 'Line 1' },
          { text: 'Line 2' },
        ],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText(/タイムスタンプなし/)).toBeInTheDocument();
    });

    it('タイムスタンプがある行は時間が表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'lrc',
        lines: [
          { text: 'Line 1', startTime: 0 },
          { text: 'Line 2', startTime: 65.5 },
        ],
        hasTimestamps: true,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      // formatTime(0) = "00:00.00"
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      // formatTime(65.5) = "01:05.50"
      expect(screen.getByText('01:05.50')).toBeInTheDocument();
    });

    it('タイムスタンプがない行は時間が表示されない', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [
          { text: 'Line without time' },
        ],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      // 時間表示要素がないことを確認
      const lyricsLines = screen.getByTestId('lyrics-lines');
      expect(lyricsLines.querySelector('.font-mono')).not.toBeInTheDocument();
    });
  });

  describe('プレビューコンテナ', () => {
    it('プレビューコンテナが表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByTestId('lyrics-preview')).toBeInTheDocument();
    });

    it('プレビューヘッダーが表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [{ text: 'Line 1' }],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByText('プレビュー')).toBeInTheDocument();
    });
  });

  describe('空の歌詞', () => {
    it('歌詞が空の場合でもエラーなく表示される', () => {
      const lyrics: LyricsImportResult = {
        type: 'txt',
        lines: [],
        hasTimestamps: false,
        metadata: {},
      };

      render(<LyricsPreview lyrics={lyrics} options={defaultOptions} />);

      expect(screen.getByTestId('lyrics-preview')).toBeInTheDocument();
      expect(screen.getByText(/0行/)).toBeInTheDocument();
    });
  });
});
