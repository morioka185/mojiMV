import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ColorPicker } from '../../../components/common/ColorPicker';

describe('ColorPicker', () => {
  const defaultProps = {
    value: '#3b82f6',
    onChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('レンダリング', () => {
    it('カラーピッカーをレンダリングする', () => {
      render(<ColorPicker {...defaultProps} />);
      // color inputが存在する
      const colorInput = document.querySelector('input[type="color"]');
      expect(colorInput).toBeInTheDocument();
    });

    it('現在の色が表示される', () => {
      render(<ColorPicker {...defaultProps} value="#ff0000" />);
      const colorInput = document.querySelector('input[type="color"]') as HTMLInputElement;
      expect(colorInput.value).toBe('#ff0000');
    });

    it('HEX入力フィールドが表示される', () => {
      render(<ColorPicker {...defaultProps} />);
      const hexInput = screen.getByLabelText('HEXカラーコード');
      expect(hexInput).toBeInTheDocument();
      expect(hexInput).toHaveValue('#3b82f6');
    });
  });

  describe('label プロパティ', () => {
    it('ラベルを表示する', () => {
      render(<ColorPicker {...defaultProps} label="背景色" />);
      expect(screen.getByText('背景色')).toBeInTheDocument();
    });

    it('ラベルとカラー入力が関連付けられる', () => {
      render(<ColorPicker {...defaultProps} label="テキスト色" />);
      const colorInput = document.querySelector('input[type="color"]');
      const label = screen.getByText('テキスト色');
      expect(label).toHaveAttribute('for', colorInput?.id);
    });
  });

  describe('プリセットカラー', () => {
    it('デフォルトのプリセットカラーを表示する', () => {
      render(<ColorPicker {...defaultProps} />);

      // デフォルトプリセットの確認（10色）
      const presetButtons = screen.getAllByRole('button');
      expect(presetButtons.length).toBe(10);
    });

    it('カスタムプリセットカラーを表示する', () => {
      const customPresets = ['#ff0000', '#00ff00', '#0000ff'];
      render(<ColorPicker {...defaultProps} presetColors={customPresets} />);

      const presetButtons = screen.getAllByRole('button');
      expect(presetButtons.length).toBe(3);
    });

    it('プリセットボタンをクリックすると色が変更される', () => {
      const handleChange = vi.fn();
      render(<ColorPicker {...defaultProps} onChange={handleChange} />);

      // 最初のプリセット（#ffffff）をクリック
      const whiteButton = screen.getByLabelText('カラー #ffffff');
      fireEvent.click(whiteButton);

      expect(handleChange).toHaveBeenCalledWith('#ffffff');
    });

    it('選択中のプリセットにボーダーが表示される', () => {
      render(<ColorPicker {...defaultProps} value="#ffffff" />);

      const selectedButton = screen.getByLabelText('カラー #ffffff');
      expect(selectedButton).toHaveClass('border-primary');
    });

    it('選択されていないプリセットにはボーダーがない', () => {
      render(<ColorPicker {...defaultProps} value="#ffffff" />);

      const unselectedButton = screen.getByLabelText('カラー #000000');
      expect(unselectedButton).toHaveClass('border-transparent');
    });
  });

  describe('カラー入力', () => {
    it('カラー入力で色を変更できる', () => {
      const handleChange = vi.fn();
      render(<ColorPicker {...defaultProps} onChange={handleChange} />);

      const colorInput = document.querySelector('input[type="color"]') as HTMLInputElement;
      fireEvent.change(colorInput, { target: { value: '#ff00ff' } });

      expect(handleChange).toHaveBeenCalledWith('#ff00ff');
    });
  });

  describe('HEX入力', () => {
    it('HEX入力で色を変更できる', () => {
      const handleChange = vi.fn();
      render(<ColorPicker {...defaultProps} onChange={handleChange} />);

      const hexInput = screen.getByLabelText('HEXカラーコード');
      fireEvent.change(hexInput, { target: { value: '#ff00ff' } });

      expect(handleChange).toHaveBeenCalledWith('#ff00ff');
    });

    it('#なしで入力すると#が追加される', () => {
      const handleChange = vi.fn();
      render(<ColorPicker {...defaultProps} onChange={handleChange} />);

      const hexInput = screen.getByLabelText('HEXカラーコード');
      fireEvent.change(hexInput, { target: { value: 'aabbcc' } });

      expect(handleChange).toHaveBeenCalledWith('#aabbcc');
    });

    it('HEX入力は最大7文字に制限される', () => {
      render(<ColorPicker {...defaultProps} />);
      const hexInput = screen.getByLabelText('HEXカラーコード');
      expect(hexInput).toHaveAttribute('maxLength', '7');
    });
  });

  describe('アクセシビリティ', () => {
    it('カラー入力にaria-labelがある', () => {
      render(<ColorPicker {...defaultProps} label="背景色" />);
      const colorInput = document.querySelector('input[type="color"]');
      expect(colorInput).toHaveAttribute('aria-label', '背景色');
    });

    it('ラベルがない場合、デフォルトのaria-labelが設定される', () => {
      render(<ColorPicker {...defaultProps} />);
      const colorInput = document.querySelector('input[type="color"]');
      expect(colorInput).toHaveAttribute('aria-label', 'カラーピッカー');
    });

    it('HEX入力にaria-labelがある', () => {
      render(<ColorPicker {...defaultProps} />);
      const hexInput = screen.getByLabelText('HEXカラーコード');
      expect(hexInput).toBeInTheDocument();
    });

    it('プリセットグループにrole="group"がある', () => {
      render(<ColorPicker {...defaultProps} />);
      const group = screen.getByRole('group', { name: 'プリセットカラー' });
      expect(group).toBeInTheDocument();
    });

    it('プリセットボタンにaria-pressedがある', () => {
      render(<ColorPicker {...defaultProps} value="#ffffff" />);

      const selectedButton = screen.getByLabelText('カラー #ffffff');
      expect(selectedButton).toHaveAttribute('aria-pressed', 'true');

      const unselectedButton = screen.getByLabelText('カラー #000000');
      expect(unselectedButton).toHaveAttribute('aria-pressed', 'false');
    });
  });

  describe('スタイル', () => {
    it('プリセットボタンに背景色が適用される', () => {
      render(<ColorPicker {...defaultProps} />);
      const whiteButton = screen.getByLabelText('カラー #ffffff');
      expect(whiteButton).toHaveStyle({ backgroundColor: '#ffffff' });
    });
  });

  describe('大文字小文字の比較', () => {
    it('大文字で入力された値も比較できる', () => {
      render(<ColorPicker {...defaultProps} value="#FFFFFF" />);

      const selectedButton = screen.getByLabelText('カラー #ffffff');
      expect(selectedButton).toHaveClass('border-primary');
    });
  });
});
