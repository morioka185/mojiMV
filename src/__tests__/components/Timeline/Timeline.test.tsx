import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Timeline } from '../../../components/Timeline/Timeline';
import { useProjectStore } from '../../../stores/projectStore';
import { useTimelineStore } from '../../../stores/timelineStore';
import { useUIStore } from '../../../stores/uiStore';

// ストアのモック
vi.mock('../../../stores/projectStore', () => ({
  useProjectStore: vi.fn(),
}));

vi.mock('../../../stores/timelineStore', () => ({
  useTimelineStore: vi.fn(),
}));

vi.mock('../../../stores/uiStore', () => ({
  useUIStore: vi.fn(),
}));

describe('Timeline', () => {
  const mockSetScrollX = vi.fn();
  const mockSetCurrentTime = vi.fn();
  const mockZoomIn = vi.fn();
  const mockZoomOut = vi.fn();
  const mockTogglePlayPause = vi.fn();
  const mockStop = vi.fn();
  const mockSeekBackward = vi.fn();
  const mockSeekForward = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
      project: {
        duration: 60,
        audioFile: null,
        elements: [],
      },
      addElement: vi.fn(),
    });

    (useTimelineStore as ReturnType<typeof vi.fn>).mockReturnValue({
      currentTime: 0,
      zoom: 5,
      scrollX: 0,
      pixelsPerSecond: 200,
      setScrollX: mockSetScrollX,
      setCurrentTime: mockSetCurrentTime,
      zoomIn: mockZoomIn,
      zoomOut: mockZoomOut,
      selectedElementId: null,
      selectElement: vi.fn(),
      isPlaying: false,
      togglePlayPause: mockTogglePlayPause,
      stop: mockStop,
      seekBackward: mockSeekBackward,
      seekForward: mockSeekForward,
    });

    (useUIStore as ReturnType<typeof vi.fn>).mockReturnValue({
      isSnapEnabled: false,
      toggleSnap: vi.fn(),
    });
  });

  describe('レンダリング', () => {
    it('タイムラインがレンダリングされる', () => {
      render(<Timeline />);
      expect(screen.getByText('5x')).toBeInTheDocument();
    });

    it('ズームレベルが表示される', () => {
      render(<Timeline />);
      expect(screen.getByText('5x')).toBeInTheDocument();
    });

    it('プロジェクトがない場合もレンダリングできる', () => {
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: null,
      });

      render(<Timeline />);
      expect(screen.getByText('5x')).toBeInTheDocument();
    });
  });

  describe('ズーム操作', () => {
    it('ズームインボタンをクリックするとzoomInが呼ばれる', () => {
      render(<Timeline />);
      const zoomInButton = screen.getByTitle('ズームイン');
      fireEvent.click(zoomInButton);
      expect(mockZoomIn).toHaveBeenCalledTimes(1);
    });

    it('ズームアウトボタンをクリックするとzoomOutが呼ばれる', () => {
      render(<Timeline />);
      const zoomOutButton = screen.getByTitle('ズームアウト');
      fireEvent.click(zoomOutButton);
      expect(mockZoomOut).toHaveBeenCalledTimes(1);
    });
  });

  describe('スクロール', () => {
    it('スクロール時にsetScrollXが呼ばれる', () => {
      render(<Timeline />);
      const container = document.querySelector('.timeline-container');
      expect(container).not.toBeNull();

      if (container) {
        Object.defineProperty(container, 'scrollLeft', { value: 100, writable: true });
        fireEvent.scroll(container);
        expect(mockSetScrollX).toHaveBeenCalledWith(100);
      }
    });
  });

  describe('タイムライン幅', () => {
    it('duration * pixelsPerSecondで幅が計算される', () => {
      (useTimelineStore as ReturnType<typeof vi.fn>).mockReturnValue({
        currentTime: 0,
        zoom: 5,
        scrollX: 0,
        pixelsPerSecond: 100,
        setScrollX: mockSetScrollX,
        setCurrentTime: mockSetCurrentTime,
        zoomIn: mockZoomIn,
        zoomOut: mockZoomOut,
        selectedElementId: null,
        selectElement: vi.fn(),
      });

      render(<Timeline />);
      const container = document.querySelector('.timeline-container > div');
      expect(container).not.toBeNull();
      if (container) {
        expect(container).toHaveStyle({ width: '6000px' }); // 60 * 100
      }
    });
  });
});
