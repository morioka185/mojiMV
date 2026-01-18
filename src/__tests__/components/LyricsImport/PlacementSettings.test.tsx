import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlacementSettings } from '../../../components/LyricsImport/PlacementSettings';
import type { LyricsImportResult, LyricsImportOptions } from '../../../types';

describe('PlacementSettings', () => {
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

  const lyricsWithoutTimestamps: LyricsImportResult = {
    type: 'txt',
    lines: [{ text: 'Line 1' }, { text: 'Line 2' }],
    hasTimestamps: false,
    metadata: {},
  };

  const lyricsWithTimestamps: LyricsImportResult = {
    type: 'lrc',
    lines: [
      { text: 'Line 1', startTime: 0 },
      { text: 'Line 2', startTime: 5 },
    ],
    hasTimestamps: true,
    metadata: {},
  };

  let mockOnChange: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnChange = vi.fn();
  });

  describe('配置モード切り替えテスト', () => {
    it('タイムスタンプがない場合、配置方法セレクトが表示される', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByLabelText('配置方法')).toBeInTheDocument();
    });

    it('タイムスタンプがある場合、配置方法セレクトは表示されない', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.queryByLabelText('配置方法')).not.toBeInTheDocument();
    });

    it('配置方法を "均等配置" に切り替えると onChange が呼ばれる', () => {
      const manualOptions: LyricsImportOptions = {
        ...defaultOptions,
        placementMode: 'manual',
      };

      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={manualOptions}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByLabelText('配置方法');
      fireEvent.change(select, { target: { value: 'auto-distribute' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          placementMode: 'auto-distribute',
        })
      );
    });

    it('配置方法を "手動配置" に切り替えると onChange が呼ばれる', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByLabelText('配置方法');
      fireEvent.change(select, { target: { value: 'manual' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          placementMode: 'manual',
        })
      );
    });
  });

  describe('オプション変更テスト', () => {
    describe('均等配置オプション', () => {
      it('均等配置モードの場合、配置オプションが表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('開始時間')).toBeInTheDocument();
        expect(screen.getByLabelText('終了時間')).toBeInTheDocument();
        expect(screen.getByLabelText('表示時間（秒）')).toBeInTheDocument();
        expect(screen.getByLabelText('間隔（秒）')).toBeInTheDocument();
      });

      it('手動配置モードの場合、均等配置オプションは表示されない', () => {
        const manualOptions: LyricsImportOptions = {
          ...defaultOptions,
          placementMode: 'manual',
        };

        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={manualOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.queryByLabelText('開始時間')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('終了時間')).not.toBeInTheDocument();
      });

      it('開始時間を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('開始時間');
        fireEvent.change(input, { target: { value: '5' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            autoDistribute: expect.objectContaining({
              startTime: 5,
            }),
          })
        );
      });

      it('終了時間を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('終了時間');
        fireEvent.change(input, { target: { value: '45' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            autoDistribute: expect.objectContaining({
              endTime: 45,
            }),
          })
        );
      });

      it('表示時間を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('表示時間（秒）');
        fireEvent.change(input, { target: { value: '5' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            autoDistribute: expect.objectContaining({
              lineDuration: 5,
            }),
          })
        );
      });

      it('間隔を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('間隔（秒）');
        fireEvent.change(input, { target: { value: '1' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            autoDistribute: expect.objectContaining({
              gap: 1,
            }),
          })
        );
      });
    });

    describe('スタイル設定', () => {
      it('フォントサイズ入力が表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('フォントサイズ')).toBeInTheDocument();
      });

      it('フォントサイズを変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('フォントサイズ');
        fireEvent.change(input, { target: { value: '72' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            defaultStyle: expect.objectContaining({
              fontSize: 72,
            }),
          })
        );
      });

      it('文字色カラーピッカーが表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('文字色')).toBeInTheDocument();
      });
    });

    describe('位置設定', () => {
      it('X位置入力が表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('X位置 (%)')).toBeInTheDocument();
      });

      it('Y位置入力が表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('Y位置 (%)')).toBeInTheDocument();
      });

      it('配置セレクトが表示される', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        expect(screen.getByLabelText('配置')).toBeInTheDocument();
      });

      it('X位置を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('X位置 (%)');
        fireEvent.change(input, { target: { value: '30' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            defaultPosition: expect.objectContaining({
              x: 30,
            }),
          })
        );
      });

      it('Y位置を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const input = screen.getByLabelText('Y位置 (%)');
        fireEvent.change(input, { target: { value: '70' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            defaultPosition: expect.objectContaining({
              y: 70,
            }),
          })
        );
      });

      it('配置を変更すると onChange が呼ばれる', () => {
        render(
          <PlacementSettings
            lyrics={lyricsWithoutTimestamps}
            audioDuration={60}
            options={defaultOptions}
            onChange={mockOnChange}
          />
        );

        const select = screen.getByLabelText('配置');
        fireEvent.change(select, { target: { value: 'left' } });

        expect(mockOnChange).toHaveBeenCalledWith(
          expect.objectContaining({
            defaultPosition: expect.objectContaining({
              alignment: 'left',
            }),
          })
        );
      });
    });
  });

  describe('UIの構造', () => {
    it('配置設定コンテナが表示される', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByTestId('placement-settings')).toBeInTheDocument();
    });

    it('配置設定ヘッダーが表示される', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('配置設定')).toBeInTheDocument();
    });

    it('デフォルトスタイルセクションが表示される', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('デフォルトスタイル')).toBeInTheDocument();
    });

    it('位置セクションが表示される', () => {
      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={defaultOptions}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('位置')).toBeInTheDocument();
    });
  });

  describe('デフォルト値', () => {
    it('フォントサイズにデフォルト値が設定される', () => {
      const optionsWithoutStyle: LyricsImportOptions = {
        ...defaultOptions,
        defaultStyle: undefined,
      };

      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={optionsWithoutStyle}
          onChange={mockOnChange}
        />
      );

      const input = screen.getByLabelText('フォントサイズ');
      expect(input).toHaveValue(48);
    });

    it('X位置にデフォルト値が設定される', () => {
      const optionsWithoutPosition: LyricsImportOptions = {
        ...defaultOptions,
        defaultPosition: undefined,
      };

      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={optionsWithoutPosition}
          onChange={mockOnChange}
        />
      );

      const input = screen.getByLabelText('X位置 (%)');
      expect(input).toHaveValue(50);
    });

    it('Y位置にデフォルト値が設定される', () => {
      const optionsWithoutPosition: LyricsImportOptions = {
        ...defaultOptions,
        defaultPosition: undefined,
      };

      render(
        <PlacementSettings
          lyrics={lyricsWithoutTimestamps}
          audioDuration={60}
          options={optionsWithoutPosition}
          onChange={mockOnChange}
        />
      );

      const input = screen.getByLabelText('Y位置 (%)');
      expect(input).toHaveValue(80);
    });
  });
});
