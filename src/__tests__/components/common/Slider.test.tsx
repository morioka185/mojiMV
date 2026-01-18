import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Slider } from '../../../components/common/Slider';

describe('Slider', () => {
  const defaultProps = {
    value: 50,
    onChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('レンダリング', () => {
    it('スライダーをレンダリングする', () => {
      render(<Slider {...defaultProps} />);
      expect(screen.getByRole('slider')).toBeInTheDocument();
    });

    it('初期値が正しく設定される', () => {
      render(<Slider {...defaultProps} value={75} />);
      const slider = screen.getByRole('slider') as HTMLInputElement;
      expect(slider.value).toBe('75');
    });
  });

  describe('min/max/step プロパティ', () => {
    it('min値が設定される', () => {
      render(<Slider {...defaultProps} min={10} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('min', '10');
    });

    it('max値が設定される', () => {
      render(<Slider {...defaultProps} max={200} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('max', '200');
    });

    it('step値が設定される', () => {
      render(<Slider {...defaultProps} step={5} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('step', '5');
    });

    it('デフォルト値が適用される', () => {
      render(<Slider {...defaultProps} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('min', '0');
      expect(slider).toHaveAttribute('max', '100');
      expect(slider).toHaveAttribute('step', '1');
    });
  });

  describe('label プロパティ', () => {
    it('ラベルを表示する', () => {
      render(<Slider {...defaultProps} label="音量" />);
      expect(screen.getByText('音量')).toBeInTheDocument();
    });

    it('ラベルとスライダーが関連付けられる', () => {
      render(<Slider {...defaultProps} label="音量" />);
      const slider = screen.getByRole('slider');
      const label = screen.getByText('音量');
      expect(label).toHaveAttribute('for', slider.id);
    });
  });

  describe('showValue プロパティ', () => {
    it('showValue=true の場合、値を表示する', () => {
      render(<Slider {...defaultProps} showValue />);
      expect(screen.getByText('50')).toBeInTheDocument();
    });

    it('showValue=false の場合、値を表示しない', () => {
      render(<Slider {...defaultProps} showValue={false} />);
      expect(screen.queryByText('50')).not.toBeInTheDocument();
    });

    it('デフォルトで値を表示する', () => {
      render(<Slider {...defaultProps} />);
      expect(screen.getByText('50')).toBeInTheDocument();
    });
  });

  describe('formatValue プロパティ', () => {
    it('値をフォーマットして表示する', () => {
      render(
        <Slider
          {...defaultProps}
          value={50}
          formatValue={(v) => `${v}%`}
        />
      );
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('カスタムフォーマット関数が使える', () => {
      render(
        <Slider
          {...defaultProps}
          value={1.5}
          formatValue={(v) => `${v}秒`}
        />
      );
      expect(screen.getByText('1.5秒')).toBeInTheDocument();
    });
  });

  describe('disabled プロパティ', () => {
    it('disabled=true の場合、スライダーが無効化される', () => {
      render(<Slider {...defaultProps} disabled />);
      expect(screen.getByRole('slider')).toBeDisabled();
    });

    it('無効化時にスタイルが適用される', () => {
      render(<Slider {...defaultProps} disabled />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveClass('disabled:opacity-50');
      expect(slider).toHaveClass('disabled:cursor-not-allowed');
    });
  });

  describe('ユーザーインタラクション', () => {
    it('値を変更するとonChangeが呼ばれる', () => {
      const handleChange = vi.fn();
      render(<Slider {...defaultProps} onChange={handleChange} />);

      const slider = screen.getByRole('slider');
      fireEvent.change(slider, { target: { value: '75' } });

      expect(handleChange).toHaveBeenCalledWith(75);
    });

    it('数値として値が渡される', () => {
      const handleChange = vi.fn();
      render(<Slider {...defaultProps} onChange={handleChange} />);

      const slider = screen.getByRole('slider');
      fireEvent.change(slider, { target: { value: '30' } });

      expect(handleChange).toHaveBeenCalledWith(30);
      expect(typeof handleChange.mock.calls[0][0]).toBe('number');
    });
  });

  describe('アクセシビリティ', () => {
    it('aria-valuemin が設定される', () => {
      render(<Slider {...defaultProps} min={10} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('aria-valuemin', '10');
    });

    it('aria-valuemax が設定される', () => {
      render(<Slider {...defaultProps} max={200} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('aria-valuemax', '200');
    });

    it('aria-valuenow が設定される', () => {
      render(<Slider {...defaultProps} value={75} />);
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('aria-valuenow', '75');
    });

    it('aria-valuetext が設定される', () => {
      render(
        <Slider
          {...defaultProps}
          value={50}
          formatValue={(v) => `${v}%`}
        />
      );
      const slider = screen.getByRole('slider');
      expect(slider).toHaveAttribute('aria-valuetext', '50%');
    });

    it('aria-live で値の変更を通知する', () => {
      render(<Slider {...defaultProps} value={50} />);
      const valueDisplay = screen.getByText('50');
      expect(valueDisplay).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('カスタムClassName', () => {
    it('追加のclassNameが適用される', () => {
      render(<Slider {...defaultProps} className="custom-class" />);
      const container = screen.getByRole('slider').parentElement;
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('ラベルと値の表示', () => {
    it('ラベルと値の両方を表示できる', () => {
      render(
        <Slider
          {...defaultProps}
          label="音量"
          showValue
          value={80}
          formatValue={(v) => `${v}%`}
        />
      );

      expect(screen.getByText('音量')).toBeInTheDocument();
      expect(screen.getByText('80%')).toBeInTheDocument();
    });

    it('ラベルなし、値のみ表示できる', () => {
      render(<Slider {...defaultProps} showValue value={60} />);

      expect(screen.getByText('60')).toBeInTheDocument();
    });

    it('ラベルのみ、値なしで表示できる', () => {
      render(<Slider {...defaultProps} label="速度" showValue={false} />);

      expect(screen.getByText('速度')).toBeInTheDocument();
      expect(screen.queryByText('50')).not.toBeInTheDocument();
    });
  });
});
