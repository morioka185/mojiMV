import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ExportPanel } from '../../../components/ExportPanel/ExportPanel';
import { useProjectStore } from '../../../stores/projectStore';
import { createDefaultProject } from '../../../types';

// モックの設定
vi.mock('../../../stores/projectStore', () => ({
  useProjectStore: vi.fn(),
}));

describe('ExportPanel', () => {
  const mockOnExport = vi.fn();
  const mockOnCancel = vi.fn();
  const mockProject = createDefaultProject({ name: 'テストプロジェクト' });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useProjectStore).mockReturnValue(mockProject);
  });

  describe('レンダリング', () => {
    it('タイトルが表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('エクスポート設定')).toBeInTheDocument();
    });

    it('解像度選択が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('解像度')).toBeInTheDocument();
    });

    it('フレームレート選択が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('フレームレート')).toBeInTheDocument();
    });

    it('ビデオビットレート選択が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('ビデオビットレート')).toBeInTheDocument();
    });

    it('オーディオビットレート選択が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('オーディオビットレート')).toBeInTheDocument();
    });

    it('フォーマット選択が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('フォーマット')).toBeInTheDocument();
    });

    it('ファイル名入力が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByText('ファイル名')).toBeInTheDocument();
    });

    it('エクスポートボタンが表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      expect(screen.getByRole('button', { name: 'エクスポート開始' })).toBeInTheDocument();
    });
  });

  describe('解像度プリセット', () => {
    it('Full HDがデフォルトで選択されている', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const resolutionSelect = screen.getAllByRole('combobox')[0];
      expect(resolutionSelect).toHaveValue('1920x1080');
    });

    it('解像度を変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const resolutionSelect = screen.getAllByRole('combobox')[0];

      fireEvent.change(resolutionSelect, { target: { value: '1280x720' } });

      expect(resolutionSelect).toHaveValue('1280x720');
    });

    it('カスタム解像度を選択するとカスタム入力が表示される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const resolutionSelect = screen.getAllByRole('combobox')[0];

      fireEvent.change(resolutionSelect, { target: { value: 'custom' } });

      expect(screen.getByLabelText('幅')).toBeInTheDocument();
      expect(screen.getByLabelText('高さ')).toBeInTheDocument();
    });

    it('カスタム解像度の値を変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const resolutionSelect = screen.getAllByRole('combobox')[0];

      fireEvent.change(resolutionSelect, { target: { value: 'custom' } });

      const widthInput = screen.getByLabelText('幅');
      const heightInput = screen.getByLabelText('高さ');

      fireEvent.change(widthInput, { target: { value: '800' } });
      fireEvent.change(heightInput, { target: { value: '600' } });

      expect(widthInput).toHaveValue(800);
      expect(heightInput).toHaveValue(600);
    });
  });

  describe('FPS選択', () => {
    it('30fpsがデフォルトで選択されている', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const fpsSelect = screen.getAllByRole('combobox')[1];
      expect(fpsSelect).toHaveValue('30');
    });

    it('FPSを変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const fpsSelect = screen.getAllByRole('combobox')[1];

      fireEvent.change(fpsSelect, { target: { value: '60' } });

      expect(fpsSelect).toHaveValue('60');
    });
  });

  describe('ビットレート選択', () => {
    it('ビデオビットレートを変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const videoBitrateSelect = screen.getAllByRole('combobox')[2];

      fireEvent.change(videoBitrateSelect, { target: { value: '12M' } });

      expect(videoBitrateSelect).toHaveValue('12M');
    });

    it('オーディオビットレートを変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const audioBitrateSelect = screen.getAllByRole('combobox')[3];

      fireEvent.change(audioBitrateSelect, { target: { value: '320k' } });

      expect(audioBitrateSelect).toHaveValue('320k');
    });
  });

  describe('フォーマット選択', () => {
    it('MP4がデフォルトで選択されている', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const formatSelect = screen.getAllByRole('combobox')[4];
      expect(formatSelect).toHaveValue('mp4');
    });

    it('フォーマットを変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const formatSelect = screen.getAllByRole('combobox')[4];

      fireEvent.change(formatSelect, { target: { value: 'webm' } });

      expect(formatSelect).toHaveValue('webm');
    });
  });

  describe('ファイル名', () => {
    it('プロジェクト名からデフォルトファイル名が生成される', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const filenameInput = screen.getByLabelText('ファイル名');
      expect(filenameInput).toHaveValue('テストプロジェクト');
    });

    it('ファイル名を変更できる', () => {
      render(<ExportPanel onExport={mockOnExport} />);
      const filenameInput = screen.getByLabelText('ファイル名');

      fireEvent.change(filenameInput, { target: { value: 'custom_filename' } });

      expect(filenameInput).toHaveValue('custom_filename');
    });
  });

  describe('エクスポート機能', () => {
    it('エクスポートボタンをクリックするとonExportが呼ばれる', () => {
      render(<ExportPanel onExport={mockOnExport} />);

      fireEvent.click(screen.getByRole('button', { name: 'エクスポート開始' }));

      expect(mockOnExport).toHaveBeenCalledTimes(1);
      expect(mockOnExport).toHaveBeenCalledWith(
        expect.objectContaining({
          width: 1920,
          height: 1080,
          fps: 30,
          videoBitrate: '8M',
          audioBitrate: '192k',
          format: 'mp4',
        })
      );
    });

    it('カスタム解像度でエクスポートすると正しい値が渡される', () => {
      render(<ExportPanel onExport={mockOnExport} />);

      const resolutionSelect = screen.getAllByRole('combobox')[0];
      fireEvent.change(resolutionSelect, { target: { value: 'custom' } });

      const widthInput = screen.getByLabelText('幅');
      const heightInput = screen.getByLabelText('高さ');
      fireEvent.change(widthInput, { target: { value: '800' } });
      fireEvent.change(heightInput, { target: { value: '600' } });

      fireEvent.click(screen.getByRole('button', { name: 'エクスポート開始' }));

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.objectContaining({
          width: 800,
          height: 600,
        })
      );
    });

    it('プロジェクトがない場合はエクスポートボタンが無効になる', () => {
      vi.mocked(useProjectStore).mockReturnValue(null);

      render(<ExportPanel onExport={mockOnExport} />);

      expect(screen.getByRole('button', { name: 'エクスポート開始' })).toBeDisabled();
    });
  });

  describe('エクスポート中の状態', () => {
    it('エクスポート中はキャンセルボタンが表示される', () => {
      render(
        <ExportPanel
          onExport={mockOnExport}
          onCancel={mockOnCancel}
          isExporting={true}
        />
      );

      expect(screen.getByRole('button', { name: 'キャンセル' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'エクスポート開始' })).not.toBeInTheDocument();
    });

    it('キャンセルボタンをクリックするとonCancelが呼ばれる', () => {
      render(
        <ExportPanel
          onExport={mockOnExport}
          onCancel={mockOnCancel}
          isExporting={true}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: 'キャンセル' }));

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('エクスポート中はコントロールが無効になる', () => {
      render(
        <ExportPanel
          onExport={mockOnExport}
          isExporting={true}
        />
      );

      const selects = screen.getAllByRole('combobox');
      selects.forEach((select) => {
        expect(select).toBeDisabled();
      });

      const filenameInput = screen.getByLabelText('ファイル名');
      expect(filenameInput).toBeDisabled();
    });
  });

  describe('進捗表示', () => {
    it('進捗情報が渡されるとProgressBarが表示される', () => {
      render(
        <ExportPanel
          onExport={mockOnExport}
          progress={{
            phase: 'rendering',
            progress: 50,
            currentFrame: 150,
            totalFrames: 300,
          }}
        />
      );

      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('進捗情報がnullの場合はProgressBarが表示されない', () => {
      render(
        <ExportPanel
          onExport={mockOnExport}
          progress={null}
        />
      );

      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  describe('バリデーション', () => {
    it('空のファイル名の場合はデフォルトファイル名が使用される', () => {
      render(<ExportPanel onExport={mockOnExport} />);

      const filenameInput = screen.getByLabelText('ファイル名');
      fireEvent.change(filenameInput, { target: { value: '' } });

      fireEvent.click(screen.getByRole('button', { name: 'エクスポート開始' }));

      expect(mockOnExport).toHaveBeenCalledWith(
        expect.objectContaining({
          filename: 'テストプロジェクト',
        })
      );
    });
  });
});
