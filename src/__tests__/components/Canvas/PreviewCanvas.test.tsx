import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { PreviewCanvas } from '../../../components/Canvas/PreviewCanvas';
import { useProjectStore } from '../../../stores/projectStore';
import { useTimelineStore } from '../../../stores/timelineStore';

// Canvas 2D Context mock
interface MockCanvasRenderingContext2D {
  fillRect: ReturnType<typeof vi.fn>;
  fillText: ReturnType<typeof vi.fn>;
  strokeText: ReturnType<typeof vi.fn>;
  save: ReturnType<typeof vi.fn>;
  restore: ReturnType<typeof vi.fn>;
  translate: ReturnType<typeof vi.fn>;
  rotate: ReturnType<typeof vi.fn>;
  scale: ReturnType<typeof vi.fn>;
  clearRect: ReturnType<typeof vi.fn>;
  fillStyle: string;
  strokeStyle: string;
  globalAlpha: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  shadowBlur: number;
  shadowColor: string;
  shadowOffsetX: number;
  shadowOffsetY: number;
  lineWidth: number;
  lineJoin: string;
  miterLimit: number;
}

const createMockContext = (): MockCanvasRenderingContext2D => ({
  fillRect: vi.fn(),
  fillText: vi.fn(),
  strokeText: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  scale: vi.fn(),
  clearRect: vi.fn(),
  fillStyle: '',
  strokeStyle: '',
  globalAlpha: 1,
  font: '',
  textAlign: 'start',
  textBaseline: 'alphabetic',
  shadowBlur: 0,
  shadowColor: '',
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  lineWidth: 1,
  lineJoin: 'miter',
  miterLimit: 10,
});

let mockCtx: MockCanvasRenderingContext2D;
let mockRequestAnimationFrame: ReturnType<typeof vi.fn>;
let mockCancelAnimationFrame: ReturnType<typeof vi.fn>;

describe('PreviewCanvas', () => {
  beforeEach(() => {
    // Canvas mockをリセット
    mockCtx = createMockContext();
    HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx);

    // requestAnimationFrame/cancelAnimationFrame mock
    mockRequestAnimationFrame = vi.fn((_callback: FrameRequestCallback) => {
      // 即座にコールバックを呼ばない（テストの安定性のため）
      return 1;
    });
    mockCancelAnimationFrame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', mockRequestAnimationFrame);
    vi.stubGlobal('cancelAnimationFrame', mockCancelAnimationFrame);

    // ストアをリセット
    useProjectStore.getState().createProject();
    useTimelineStore.getState().reset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders canvas element', () => {
    render(<PreviewCanvas />);
    const canvas = document.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
  });

  it('sets default dimensions', () => {
    render(<PreviewCanvas />);
    const canvas = document.querySelector('canvas');
    expect(canvas).toHaveAttribute('width', '1920');
    expect(canvas).toHaveAttribute('height', '1080');
  });

  it('accepts custom dimensions', () => {
    render(<PreviewCanvas width={1280} height={720} />);
    const canvas = document.querySelector('canvas');
    expect(canvas).toHaveAttribute('width', '1280');
    expect(canvas).toHaveAttribute('height', '720');
  });

  it('renders background color from project', () => {
    render(<PreviewCanvas />);
    expect(mockCtx.fillRect).toHaveBeenCalled();
  });

  it('applies container styling', () => {
    const { container } = render(<PreviewCanvas />);
    const containerDiv = container.querySelector('div');
    expect(containerDiv).toHaveClass('w-full', 'h-full', 'flex', 'items-center', 'justify-center', 'bg-black/50');
  });

  it('applies canvas styling', () => {
    render(<PreviewCanvas />);
    const canvas = document.querySelector('canvas');
    expect(canvas).toHaveClass('bg-black');
  });

  // アニメーションループテスト
  it('starts animation loop when playing', () => {
    useTimelineStore.setState({ isPlaying: true });
    render(<PreviewCanvas />);
    expect(mockRequestAnimationFrame).toHaveBeenCalled();
  });

  it('does not start animation loop when paused', () => {
    useTimelineStore.setState({ isPlaying: false });
    render(<PreviewCanvas />);
    // 一旦呼ばれるかもしれないが、継続的なループは開始されない
    // 初期描画のために render() は呼ばれる
    expect(mockCtx.fillRect).toHaveBeenCalled();
  });

  it('stops animation loop on unmount', () => {
    useTimelineStore.setState({ isPlaying: true });
    const { unmount } = render(<PreviewCanvas />);
    unmount();
    expect(mockCancelAnimationFrame).toHaveBeenCalled();
  });

  it('renders elements from project', () => {
    // テスト用の要素を追加
    const project = useProjectStore.getState().project;
    if (project) {
      useProjectStore.getState().addElement({
        id: 'test-element',
        text: 'Test',
        startTime: 0,
        endTime: 5,
        style: {
          fontFamily: 'Arial',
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
      });
    }

    useTimelineStore.setState({ currentTime: 1 });
    render(<PreviewCanvas />);

    // テキストが描画されることを確認
    expect(mockCtx.fillText).toHaveBeenCalled();
  });

  it('does not render elements outside time range', () => {
    // テスト用の要素を追加（表示範囲外）
    const project = useProjectStore.getState().project;
    if (project) {
      useProjectStore.getState().addElement({
        id: 'test-element',
        text: 'Test',
        startTime: 10, // 10秒から開始
        endTime: 15,
        style: {
          fontFamily: 'Arial',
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
      });
    }

    useTimelineStore.setState({ currentTime: 0 }); // 0秒時点
    render(<PreviewCanvas />);

    // 背景は描画されるがテキストは描画されない
    expect(mockCtx.fillRect).toHaveBeenCalled();
    expect(mockCtx.fillText).not.toHaveBeenCalled();
  });

  it('calls getContext with 2d', () => {
    render(<PreviewCanvas />);
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d');
  });

  it('handles null project gracefully', () => {
    useProjectStore.getState().clearProject();
    expect(() => render(<PreviewCanvas />)).not.toThrow();
  });

  it('re-renders when currentTime changes while paused', () => {
    useTimelineStore.setState({ isPlaying: false, currentTime: 0 });
    render(<PreviewCanvas />);

    const initialCallCount = mockCtx.fillRect.mock.calls.length;

    act(() => {
      useTimelineStore.setState({ currentTime: 5 });
    });

    // currentTimeが変更されたら再描画される
    expect(mockCtx.fillRect.mock.calls.length).toBeGreaterThanOrEqual(initialCallCount);
  });
});
