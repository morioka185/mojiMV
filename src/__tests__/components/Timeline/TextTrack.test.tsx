import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TextTrack } from '../../../components/Timeline/TextTrack';
import { useProjectStore } from '../../../stores/projectStore';
import { useTimelineStore } from '../../../stores/timelineStore';
import { useUIStore } from '../../../stores/uiStore';
import type { TextElement } from '../../../types';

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

// テスト用のテキスト要素を作成するヘルパー
const createMockElement = (overrides: Partial<TextElement> = {}): TextElement => ({
  id: 'element-1',
  text: 'テストテキスト',
  startTime: 0,
  endTime: 5,
  style: {
    fontFamily: 'Noto Sans JP',
    fontSize: 48,
    fontWeight: 700,
    color: '#ffffff',
  },
  position: {
    x: 50,
    y: 50,
    anchorX: 0.5,
    anchorY: 0.5,
  },
  animation: {
    enter: {
      type: 'fade-in',
      duration: 0.3,
      easing: 'ease-out',
      params: {},
    },
  },
  ...overrides,
});

describe('TextTrack', () => {
  const mockSelectElement = vi.fn();
  const mockUpdateElement = vi.fn();
  const mockStartDrag = vi.fn();
  const mockEndDrag = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
      project: {
        elements: [],
      },
      updateElement: mockUpdateElement,
    });

    (useTimelineStore as ReturnType<typeof vi.fn>).mockReturnValue({
      pixelsPerSecond: 100,
      selectedElementId: null,
      selectElement: mockSelectElement,
    });

    (useUIStore as ReturnType<typeof vi.fn>).mockReturnValue({
      startDrag: mockStartDrag,
      endDrag: mockEndDrag,
      isDragging: false,
      dragType: null,
      dragElementId: null,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('レンダリング', () => {
    it('TextTrackがレンダリングされる', () => {
      const { container } = render(<TextTrack />);
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toHaveClass('text-track-container');
    });

    it('要素がない場合は空のトラックが表示される', () => {
      const { container } = render(<TextTrack />);
      expect(container.firstChild).toBeInTheDocument();
      expect(container.querySelectorAll('.cursor-move').length).toBe(0);
    });

    it('要素が表示される', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: {
          elements: [mockElement],
        },
        updateElement: mockUpdateElement,
      });

      render(<TextTrack />);
      expect(screen.getByText('テストテキスト')).toBeInTheDocument();
    });

    it('複数の要素が表示される', () => {
      const elements = [
        createMockElement({ id: 'el-1', text: '要素1', startTime: 0, endTime: 2 }),
        createMockElement({ id: 'el-2', text: '要素2', startTime: 3, endTime: 5 }),
        createMockElement({ id: 'el-3', text: '要素3', startTime: 6, endTime: 8 }),
      ];

      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements },
        updateElement: mockUpdateElement,
      });

      render(<TextTrack />);
      expect(screen.getByText('要素1')).toBeInTheDocument();
      expect(screen.getByText('要素2')).toBeInTheDocument();
      expect(screen.getByText('要素3')).toBeInTheDocument();
    });
  });

  describe('要素の位置とサイズ', () => {
    it('要素が正しい位置に配置される', () => {
      const mockElement = createMockElement({ startTime: 2, endTime: 5 });
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      const element = container.querySelector('.cursor-move');
      // 2秒 * 100px/秒 = 200px
      expect(element).toHaveStyle({ left: '200px' });
    });

    it('要素が正しい幅で表示される', () => {
      const mockElement = createMockElement({ startTime: 0, endTime: 3 });
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      const element = container.querySelector('.cursor-move');
      // (3 - 0) * 100 = 300px
      expect(element).toHaveStyle({ width: '300px' });
    });

    it('最小幅が20pxで保証される', () => {
      const mockElement = createMockElement({ startTime: 0, endTime: 0.1 });
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      const element = container.querySelector('.cursor-move');
      // (0.1 - 0) * 100 = 10px < 20px なので 20px
      expect(element).toHaveStyle({ width: '20px' });
    });
  });

  describe('選択', () => {
    it('要素をクリックするとselectElementが呼ばれる', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      render(<TextTrack />);
      const element = screen.getByText('テストテキスト');
      fireEvent.mouseDown(element.closest('.cursor-move') as Element);

      expect(mockSelectElement).toHaveBeenCalledWith('element-1');
    });

    it('選択された要素にはリングスタイルが適用される', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      (useTimelineStore as ReturnType<typeof vi.fn>).mockReturnValue({
        pixelsPerSecond: 100,
        selectedElementId: 'element-1',
        selectElement: mockSelectElement,
      });

      const { container } = render(<TextTrack />);
      const element = container.querySelector('.cursor-move');
      expect(element).toHaveClass('ring-2');
      expect(element).toHaveClass('ring-accent');
    });
  });

  describe('ドラッグ', () => {
    it('要素をマウスダウンするとstartDragが呼ばれる', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      render(<TextTrack />);
      const element = screen.getByText('テストテキスト');
      fireEvent.mouseDown(element.closest('.cursor-move') as Element);

      expect(mockStartDrag).toHaveBeenCalledWith('element', 'element-1');
    });
  });

  describe('リサイズ', () => {
    it('左リサイズハンドルをマウスダウンするとresize-startが開始される', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      const leftHandle = container.querySelector('.cursor-ew-resize');
      expect(leftHandle).not.toBeNull();

      if (leftHandle) {
        fireEvent.mouseDown(leftHandle);
        expect(mockStartDrag).toHaveBeenCalledWith('resize-start', 'element-1');
      }
    });

    it('右リサイズハンドルをマウスダウンするとresize-endが開始される', () => {
      const mockElement = createMockElement();
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      const handles = container.querySelectorAll('.cursor-ew-resize');
      const rightHandle = handles[1]; // 2番目のハンドル
      expect(rightHandle).not.toBeNull();

      if (rightHandle) {
        fireEvent.mouseDown(rightHandle);
        expect(mockStartDrag).toHaveBeenCalledWith('resize-end', 'element-1');
      }
    });
  });

  describe('プロジェクトがない場合', () => {
    it('プロジェクトがnullでもエラーにならない', () => {
      (useProjectStore as ReturnType<typeof vi.fn>).mockReturnValue({
        project: null,
        updateElement: mockUpdateElement,
      });

      const { container } = render(<TextTrack />);
      expect(container.firstChild).toBeInTheDocument();
    });
  });
});
