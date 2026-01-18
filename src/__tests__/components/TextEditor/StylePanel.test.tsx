import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StylePanel } from '../../../components/TextEditor/StylePanel';
import { createDefaultTextStyle } from '../../../types';
import type { TextStyle } from '../../../types';

describe('StylePanel', () => {
  const mockOnChange = vi.fn();
  let defaultStyle: TextStyle;

  beforeEach(() => {
    vi.clearAllMocks();
    defaultStyle = createDefaultTextStyle();
  });

  describe('レンダリング', () => {
    it('スタイルセクションのタイトルが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('スタイル')).toBeInTheDocument();
    });

    it('フォント選択が表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByLabelText('フォント')).toBeInTheDocument();
    });

    it('サイズスライダーが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('サイズ')).toBeInTheDocument();
    });

    it('太さ選択が表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByLabelText('太さ')).toBeInTheDocument();
    });

    it('文字色ピッカーが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('文字色')).toBeInTheDocument();
    });

    it('縁取りチェックボックスが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('縁取り')).toBeInTheDocument();
    });

    it('影チェックボックスが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('影')).toBeInTheDocument();
    });

    it('テキスト配置選択が表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByLabelText('テキスト配置')).toBeInTheDocument();
    });
  });

  describe('フォント設定', () => {
    it('フォントを変更できる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      const fontSelect = screen.getByLabelText('フォント');

      fireEvent.change(fontSelect, { target: { value: 'serif' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        fontFamily: 'serif',
      });
    });

    it('太さを変更できる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      const weightSelect = screen.getByLabelText('太さ');

      fireEvent.change(weightSelect, { target: { value: '900' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        fontWeight: 900,
      });
    });
  });

  describe('色設定', () => {
    it('文字色を変更できる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      // 文字色のカラーピッカーを取得（aria-labelが「文字色」のもの）
      const colorInput = screen.getByLabelText('文字色');

      fireEvent.change(colorInput, { target: { value: '#ff0000' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        color: '#ff0000',
      });
    });
  });

  describe('縁取り設定', () => {
    it('縁取りを有効にできる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      const strokeCheckbox = screen.getAllByRole('checkbox')[0];

      fireEvent.click(strokeCheckbox);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        strokeWidth: 2,
      });
    });

    it('縁取りを無効にできる', () => {
      const styleWithStroke: TextStyle = {
        ...defaultStyle,
        strokeWidth: 2,
        strokeColor: '#000000',
      };
      render(<StylePanel style={styleWithStroke} onChange={mockOnChange} />);
      const strokeCheckbox = screen.getAllByRole('checkbox')[0];

      fireEvent.click(strokeCheckbox);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...styleWithStroke,
        strokeWidth: 0,
      });
    });

    it('縁取り有効時に追加の設定が表示される', () => {
      const styleWithStroke: TextStyle = {
        ...defaultStyle,
        strokeWidth: 2,
        strokeColor: '#000000',
      };
      render(<StylePanel style={styleWithStroke} onChange={mockOnChange} />);

      // 縁取りの太さスライダーが表示される
      const sliders = screen.getAllByRole('slider');
      expect(sliders.length).toBeGreaterThan(2); // サイズ、文字間隔、縁取り太さ
    });
  });

  describe('影設定', () => {
    it('影を有効にできる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      const shadowCheckbox = screen.getAllByRole('checkbox')[1];

      fireEvent.click(shadowCheckbox);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        shadowBlur: 5,
      });
    });

    it('影を無効にできる', () => {
      const styleWithShadow: TextStyle = {
        ...defaultStyle,
        shadowBlur: 5,
        shadowColor: 'rgba(0,0,0,0.5)',
        shadowOffsetX: 2,
        shadowOffsetY: 2,
      };
      render(<StylePanel style={styleWithShadow} onChange={mockOnChange} />);
      const shadowCheckbox = screen.getAllByRole('checkbox')[1];

      fireEvent.click(shadowCheckbox);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...styleWithShadow,
        shadowBlur: 0,
      });
    });

    it('影有効時にオフセット設定が表示される', () => {
      const styleWithShadow: TextStyle = {
        ...defaultStyle,
        shadowBlur: 5,
        shadowColor: 'rgba(0,0,0,0.5)',
      };
      render(<StylePanel style={styleWithShadow} onChange={mockOnChange} />);

      expect(screen.getByLabelText('X オフセット')).toBeInTheDocument();
      expect(screen.getByLabelText('Y オフセット')).toBeInTheDocument();
    });
  });

  describe('テキスト配置設定', () => {
    it('テキスト配置を変更できる', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      const alignSelect = screen.getByLabelText('テキスト配置');

      fireEvent.change(alignSelect, { target: { value: 'left' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultStyle,
        textAlign: 'left',
      });
    });
  });

  describe('文字間隔設定', () => {
    it('文字間隔スライダーが表示される', () => {
      render(<StylePanel style={defaultStyle} onChange={mockOnChange} />);
      expect(screen.getByText('文字間隔')).toBeInTheDocument();
    });
  });
});
