import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimeRuler } from '../../../components/Timeline/TimeRuler';

describe('TimeRuler', () => {
  describe('レンダリング', () => {
    it('タイムルーラーがレンダリングされる', () => {
      render(<TimeRuler duration={10} pixelsPerSecond={100} />);
      // 1秒間隔で表示されるはず
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
    });

    it('時間マーカーが表示される', () => {
      render(<TimeRuler duration={10} pixelsPerSecond={100} />);
      expect(screen.getByText('00:01.00')).toBeInTheDocument();
      expect(screen.getByText('00:02.00')).toBeInTheDocument();
    });
  });

  describe('目盛り間隔計算', () => {
    it('pixelsPerSecond >= 500 の場合、0.1秒間隔で表示される', () => {
      render(<TimeRuler duration={1} pixelsPerSecond={500} />);
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      expect(screen.getByText('00:00.10')).toBeInTheDocument();
      expect(screen.getByText('00:00.20')).toBeInTheDocument();
    });

    it('pixelsPerSecond >= 200 の場合、0.5秒間隔で表示される', () => {
      render(<TimeRuler duration={2} pixelsPerSecond={200} />);
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      expect(screen.getByText('00:00.50')).toBeInTheDocument();
      expect(screen.getByText('00:01.00')).toBeInTheDocument();
    });

    it('pixelsPerSecond >= 100 の場合、1秒間隔で表示される', () => {
      render(<TimeRuler duration={5} pixelsPerSecond={100} />);
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      expect(screen.getByText('00:01.00')).toBeInTheDocument();
      expect(screen.getByText('00:02.00')).toBeInTheDocument();
    });

    it('pixelsPerSecond >= 50 の場合、5秒間隔で表示される', () => {
      render(<TimeRuler duration={20} pixelsPerSecond={50} />);
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      expect(screen.getByText('00:05.00')).toBeInTheDocument();
      expect(screen.getByText('00:10.00')).toBeInTheDocument();
    });

    it('pixelsPerSecond < 50 の場合、10秒間隔で表示される', () => {
      render(<TimeRuler duration={30} pixelsPerSecond={30} />);
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
      expect(screen.getByText('00:10.00')).toBeInTheDocument();
      expect(screen.getByText('00:20.00')).toBeInTheDocument();
    });
  });

  describe('時間フォーマット', () => {
    it('分が正しく表示される', () => {
      render(<TimeRuler duration={120} pixelsPerSecond={30} />);
      expect(screen.getByText('01:00.00')).toBeInTheDocument();
      expect(screen.getByText('01:10.00')).toBeInTheDocument();
    });
  });

  describe('スタイル', () => {
    it('背景クラスが適用される', () => {
      const { container } = render(<TimeRuler duration={10} pixelsPerSecond={100} />);
      const ruler = container.firstChild;
      expect(ruler).toHaveClass('bg-background');
      expect(ruler).toHaveClass('border-b');
      expect(ruler).toHaveClass('border-border');
    });

    it('高さが設定される', () => {
      const { container } = render(<TimeRuler duration={10} pixelsPerSecond={100} />);
      const ruler = container.firstChild;
      expect(ruler).toHaveClass('h-6');
    });
  });

  describe('マーカー位置', () => {
    it('マーカーが正しい位置に配置される', () => {
      const { container } = render(<TimeRuler duration={5} pixelsPerSecond={100} />);
      const markers = container.querySelectorAll('.absolute');

      // 最初のマーカーは0の位置
      expect(markers[0]).toHaveStyle({ left: '0px' });

      // 2番目のマーカーは100pxの位置（1秒 * 100px/秒）
      expect(markers[1]).toHaveStyle({ left: '100px' });

      // 3番目のマーカーは200pxの位置
      expect(markers[2]).toHaveStyle({ left: '200px' });
    });
  });
});
