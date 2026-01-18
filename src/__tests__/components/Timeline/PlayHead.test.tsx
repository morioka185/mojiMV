import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PlayHead } from '../../../components/Timeline/PlayHead';
import { useTimelineStore } from '../../../stores/timelineStore';
import { useUIStore } from '../../../stores/uiStore';

// ストアのモック
vi.mock('../../../stores/timelineStore', () => ({
  useTimelineStore: vi.fn(),
}));

vi.mock('../../../stores/uiStore', () => ({
  useUIStore: vi.fn(),
}));

describe('PlayHead', () => {
  const mockSetCurrentTime = vi.fn();
  const mockStartDrag = vi.fn();
  const mockEndDrag = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    (useTimelineStore as ReturnType<typeof vi.fn>).mockReturnValue({
      setCurrentTime: mockSetCurrentTime,
    });

    (useUIStore as ReturnType<typeof vi.fn>).mockReturnValue({
      startDrag: mockStartDrag,
      endDrag: mockEndDrag,
      isDragging: false,
      dragType: null,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('レンダリング', () => {
    it('再生ヘッドがレンダリングされる', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      expect(container.firstChild).toBeInTheDocument();
    });

    it('正しい位置に配置される', () => {
      const { container } = render(
        <PlayHead currentTime={5} pixelsPerSecond={100} />
      );
      // 5秒 * 100px/秒 = 500px
      expect(container.firstChild).toHaveStyle({ left: '500px' });
    });

    it('異なるpixelsPerSecondで正しく位置が計算される', () => {
      const { container } = render(
        <PlayHead currentTime={10} pixelsPerSecond={50} />
      );
      // 10秒 * 50px/秒 = 500px
      expect(container.firstChild).toHaveStyle({ left: '500px' });
    });
  });

  describe('ドラッグ操作', () => {
    it('ハンドルをマウスダウンするとstartDragが呼ばれる', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      const handle = container.querySelector('.cursor-grab');
      expect(handle).not.toBeNull();

      if (handle) {
        fireEvent.mouseDown(handle);
        expect(mockStartDrag).toHaveBeenCalledWith('playhead');
      }
    });

    it('ドラッグ中にmousemoveでsetCurrentTimeが呼ばれる', () => {
      // ドラッグ中の状態をモック
      (useUIStore as ReturnType<typeof vi.fn>).mockReturnValue({
        startDrag: mockStartDrag,
        endDrag: mockEndDrag,
        isDragging: true,
        dragType: 'playhead',
      });

      // タイムラインコンテナのモック
      const mockContainer = document.createElement('div');
      mockContainer.className = 'timeline-container';
      Object.defineProperty(mockContainer, 'scrollLeft', { value: 0 });
      mockContainer.getBoundingClientRect = vi.fn(() => ({
        left: 0,
        top: 0,
        right: 1000,
        bottom: 100,
        width: 1000,
        height: 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }));
      document.body.appendChild(mockContainer);

      render(<PlayHead currentTime={0} pixelsPerSecond={100} />);

      // mousemoveイベントを発火
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 500,
        bubbles: true,
      });
      document.dispatchEvent(mouseMoveEvent);

      expect(mockSetCurrentTime).toHaveBeenCalledWith(5); // 500px / 100px/秒 = 5秒

      document.body.removeChild(mockContainer);
    });

    it('mouseupでendDragが呼ばれる', () => {
      (useUIStore as ReturnType<typeof vi.fn>).mockReturnValue({
        startDrag: mockStartDrag,
        endDrag: mockEndDrag,
        isDragging: true,
        dragType: 'playhead',
      });

      // タイムラインコンテナのモック
      const mockContainer = document.createElement('div');
      mockContainer.className = 'timeline-container';
      document.body.appendChild(mockContainer);

      render(<PlayHead currentTime={0} pixelsPerSecond={100} />);

      // mouseupイベントを発火
      const mouseUpEvent = new MouseEvent('mouseup', { bubbles: true });
      document.dispatchEvent(mouseUpEvent);

      expect(mockEndDrag).toHaveBeenCalled();

      document.body.removeChild(mockContainer);
    });
  });

  describe('スタイル', () => {
    it('pointer-events-noneクラスがコンテナに適用される', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      expect(container.firstChild).toHaveClass('pointer-events-none');
    });

    it('ハンドルにpointer-events-autoが適用される', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      const handle = container.querySelector('.cursor-grab');
      expect(handle).toHaveClass('pointer-events-auto');
    });

    it('アクセントカラーが適用される', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      const handle = container.querySelector('.cursor-grab');
      expect(handle).toHaveClass('bg-accent');
    });
  });

  describe('表示位置', () => {
    it('currentTime=0の場合、left=0pxになる', () => {
      const { container } = render(
        <PlayHead currentTime={0} pixelsPerSecond={100} />
      );
      expect(container.firstChild).toHaveStyle({ left: '0px' });
    });

    it('小数点のcurrentTimeも正しく処理される', () => {
      const { container } = render(
        <PlayHead currentTime={2.5} pixelsPerSecond={100} />
      );
      expect(container.firstChild).toHaveStyle({ left: '250px' });
    });
  });
});
