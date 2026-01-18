import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { createRef } from 'react';
import { RenderCanvas, RenderCanvasRef } from '../../../components/Canvas/RenderCanvas';
import type { TextElement } from '../../../types';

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
  getImageData: ReturnType<typeof vi.fn>;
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
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: string;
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
  getImageData: vi.fn(() => ({
    width: 1920,
    height: 1080,
    data: new Uint8ClampedArray(1920 * 1080 * 4),
  })),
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
  imageSmoothingEnabled: true,
  imageSmoothingQuality: 'low',
});

// Mock document.createElement for offscreen canvas
const originalCreateElement = document.createElement.bind(document);

const createTestElement = (overrides?: Partial<TextElement>): TextElement => ({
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
  ...overrides,
});

let mockCtx: MockCanvasRenderingContext2D;

describe('RenderCanvas', () => {
  beforeEach(() => {
    mockCtx = createMockContext();

    // Mock document.createElement to return mock canvas
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        const canvas = originalCreateElement('canvas');
        canvas.getContext = vi.fn(() => mockCtx) as typeof canvas.getContext;
        return canvas;
      }
      return originalCreateElement(tagName);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('does not render anything to DOM', () => {
      const ref = createRef<RenderCanvasRef>();
      const { container } = render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      expect(container.innerHTML).toBe('');
    });

    it('creates canvas element on first renderFrame call', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(document.createElement).toHaveBeenCalledWith('canvas');
    });

    it('returns ImageData from renderFrame', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      const imageData = ref.current?.renderFrame(0);
      expect(imageData).toBeDefined();
      expect(imageData?.width).toBe(1920);
      expect(imageData?.height).toBe(1080);
    });

    it('renders background color', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          backgroundColor="#ff0000"
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(mockCtx.fillStyle).toBe('#ff0000');
      expect(mockCtx.fillRect).toHaveBeenCalledWith(0, 0, 1920, 1080);
    });

    it('uses default black background when not specified', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(mockCtx.fillStyle).toBe('#000000');
    });
  });

  describe('Resolution handling', () => {
    it('sets exact canvas dimensions', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1280}
          height={720}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      const canvas = ref.current?.getCanvas();
      expect(canvas?.width).toBe(1280);
      expect(canvas?.height).toBe(720);
    });

    it('updates canvas dimensions when props change', () => {
      const ref = createRef<RenderCanvasRef>();
      const { rerender } = render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      let canvas = ref.current?.getCanvas();
      expect(canvas?.width).toBe(1920);
      expect(canvas?.height).toBe(1080);

      rerender(
        <RenderCanvas
          ref={ref}
          width={1280}
          height={720}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      canvas = ref.current?.getCanvas();
      expect(canvas?.width).toBe(1280);
      expect(canvas?.height).toBe(720);
    });

    it('calls getImageData with correct dimensions', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(mockCtx.getImageData).toHaveBeenCalledWith(0, 0, 1920, 1080);
    });

    it('supports 4K resolution', () => {
      const ref = createRef<RenderCanvasRef>();
      mockCtx.getImageData = vi.fn(() => ({
        width: 3840,
        height: 2160,
        data: new Uint8ClampedArray(3840 * 2160 * 4),
      }));

      render(
        <RenderCanvas
          ref={ref}
          width={3840}
          height={2160}
          elements={[]}
        />
      );

      const imageData = ref.current?.renderFrame(0);
      expect(imageData?.width).toBe(3840);
      expect(imageData?.height).toBe(2160);
    });
  });

  describe('Element rendering with animations', () => {
    it('renders visible elements', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      ref.current?.renderFrame(2); // 2秒時点（表示範囲内）
      expect(mockCtx.fillText).toHaveBeenCalled();
    });

    it('does not render elements before startTime', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 5,
        endTime: 10,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      ref.current?.renderFrame(2); // 2秒時点（表示範囲外）
      expect(mockCtx.fillText).not.toHaveBeenCalled();
    });

    it('does not render elements after endTime', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      ref.current?.renderFrame(10); // 10秒時点（表示範囲外）
      expect(mockCtx.fillText).not.toHaveBeenCalled();
    });

    it('renders multiple elements sorted by startTime', () => {
      const ref = createRef<RenderCanvasRef>();
      const element1 = createTestElement({
        id: 'element-1',
        text: 'First',
        startTime: 2,
        endTime: 10,
      });
      const element2 = createTestElement({
        id: 'element-2',
        text: 'Second',
        startTime: 0,
        endTime: 10,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element1, element2]}
        />
      );

      ref.current?.renderFrame(5);
      expect(mockCtx.fillText).toHaveBeenCalledTimes(2);
    });

    it('applies fade-in animation at start', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
        animation: {
          enter: {
            type: 'fade-in',
            duration: 0.5,
            easing: 'linear',
            params: {},
          },
        },
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // アニメーション途中（0.25秒 = 50%進行）
      ref.current?.renderFrame(0.25);
      // 透明度が設定されていることを確認
      expect(mockCtx.globalAlpha).toBeLessThan(1);
    });

    it('renders element with stroke', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        style: {
          fontFamily: 'Arial',
          fontSize: 48,
          fontWeight: 700,
          color: '#ffffff',
          strokeWidth: 2,
          strokeColor: '#000000',
        },
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      ref.current?.renderFrame(2);
      expect(mockCtx.strokeText).toHaveBeenCalled();
    });

    it('applies glow effect', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        animation: {
          enter: {
            type: 'fade-in',
            duration: 0.3,
            easing: 'ease-out',
            params: {},
          },
          during: [
            {
              type: 'glow',
              duration: 5,
              easing: 'linear',
              params: {
                intensity: 20,
                color: '#ff0000',
              },
            },
          ],
        },
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      ref.current?.renderFrame(2);
      expect(mockCtx.shadowBlur).toBeGreaterThan(0);
    });
  });

  describe('Frame rendering at different times', () => {
    it('renders different frames at different times', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 10,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // Frame at 0 seconds
      ref.current?.renderFrame(0);
      expect(mockCtx.fillRect).toHaveBeenCalled();

      mockCtx.fillRect.mockClear();
      mockCtx.fillText.mockClear();

      // Frame at 5 seconds
      ref.current?.renderFrame(5);
      expect(mockCtx.fillRect).toHaveBeenCalled();
      expect(mockCtx.fillText).toHaveBeenCalled();
    });

    it('renders frame at exact boundary times', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 1,
        endTime: 3,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // At exact startTime
      ref.current?.renderFrame(1);
      expect(mockCtx.fillText).toHaveBeenCalled();

      mockCtx.fillText.mockClear();

      // At exact endTime
      ref.current?.renderFrame(3);
      expect(mockCtx.fillText).toHaveBeenCalled();
    });

    it('handles fractional time values', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // Fractional time
      const imageData = ref.current?.renderFrame(2.5);
      expect(imageData).toBeDefined();
    });

    it('handles very small time increments (1/60 second)', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement();

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // 60fps increment
      const frameTime = 1 / 60;
      const imageData = ref.current?.renderFrame(frameTime);
      expect(imageData).toBeDefined();
    });
  });

  describe('Edge cases', () => {
    it('handles empty elements array', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      const imageData = ref.current?.renderFrame(0);
      expect(imageData).toBeDefined();
      expect(mockCtx.fillRect).toHaveBeenCalled(); // Background is rendered
      expect(mockCtx.fillText).not.toHaveBeenCalled(); // No text elements
    });

    it('handles negative time values', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      const imageData = ref.current?.renderFrame(-1);
      expect(imageData).toBeDefined();
      expect(mockCtx.fillText).not.toHaveBeenCalled(); // Element not visible at negative time
    });

    it('handles very large time values', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 0,
        endTime: 5,
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      const imageData = ref.current?.renderFrame(999999);
      expect(imageData).toBeDefined();
      expect(mockCtx.fillText).not.toHaveBeenCalled(); // Element not visible
    });

    it('handles zero-duration elements', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 5,
        endTime: 5, // Zero duration
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      const imageData = ref.current?.renderFrame(5);
      expect(imageData).toBeDefined();
    });

    it('handles elements with startTime > endTime gracefully', () => {
      const ref = createRef<RenderCanvasRef>();
      const element = createTestElement({
        startTime: 10,
        endTime: 5, // Invalid: startTime > endTime
      });

      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[element]}
        />
      );

      // Should not throw
      expect(() => ref.current?.renderFrame(7)).not.toThrow();
    });
  });

  describe('getCanvas method', () => {
    it('returns null before first renderFrame call', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      expect(ref.current?.getCanvas()).toBeNull();
    });

    it('returns canvas after renderFrame call', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      const canvas = ref.current?.getCanvas();
      expect(canvas).toBeDefined();
      expect(canvas).toBeInstanceOf(HTMLCanvasElement);
    });

    it('returns the same canvas instance on multiple calls', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      const canvas1 = ref.current?.getCanvas();
      ref.current?.renderFrame(1);
      const canvas2 = ref.current?.getCanvas();
      expect(canvas1).toBe(canvas2);
    });
  });

  describe('High-quality rendering', () => {
    it('enables image smoothing', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(mockCtx.imageSmoothingEnabled).toBe(true);
    });

    it('sets high quality image smoothing', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      expect(mockCtx.imageSmoothingQuality).toBe('high');
    });
  });

  describe('Context options', () => {
    it('requests 2d context', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      ref.current?.renderFrame(0);
      const canvas = ref.current?.getCanvas();
      expect(canvas?.getContext).toHaveBeenCalledWith('2d', expect.any(Object));
    });
  });

  describe('Ref interface', () => {
    it('exposes renderFrame method via ref', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      expect(ref.current?.renderFrame).toBeDefined();
      expect(typeof ref.current?.renderFrame).toBe('function');
    });

    it('exposes getCanvas method via ref', () => {
      const ref = createRef<RenderCanvasRef>();
      render(
        <RenderCanvas
          ref={ref}
          width={1920}
          height={1080}
          elements={[]}
        />
      );

      expect(ref.current?.getCanvas).toBeDefined();
      expect(typeof ref.current?.getCanvas).toBe('function');
    });
  });
});
