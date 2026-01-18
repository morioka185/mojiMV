/**
 * Waveform Component Tests
 * 波形表示コンポーネントのテスト
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Waveform } from '../../../components/Timeline/Waveform';

// ============================================================================
// Mock Setup
// ============================================================================

// Canvas 2D Context mock
const createMockContext = () => ({
  fillStyle: '',
  fillRect: vi.fn(),
  clearRect: vi.fn(),
  scale: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
});

let mockContext: ReturnType<typeof createMockContext>;

// Mock HTMLCanvasElement.getContext
beforeEach(() => {
  mockContext = createMockContext();
  HTMLCanvasElement.prototype.getContext = vi.fn((contextId: string) => {
    if (contextId === '2d') {
      return mockContext as unknown as CanvasRenderingContext2D;
    }
    return null;
  });

  // Mock devicePixelRatio
  Object.defineProperty(window, 'devicePixelRatio', {
    writable: true,
    value: 1,
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

// ============================================================================
// Test Data
// ============================================================================

const createMockWaveformData = (length: number = 1000, _value: number = 0.5): Float32Array => {
  const data = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    data[i] = Math.sin((i / length) * Math.PI * 2) * 0.5 + 0.5;
  }
  return data;
};

const defaultProps = {
  waveformData: createMockWaveformData(),
  duration: 10,
  currentTime: 0,
  pixelsPerSecond: 100,
  height: 80,
};

// ============================================================================
// Test Suite
// ============================================================================

describe('Waveform', () => {
  // ==========================================================================
  // レンダリングテスト
  // ==========================================================================
  describe('rendering', () => {
    it('should render canvas element', () => {
      render(<Waveform {...defaultProps} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas).toBeInTheDocument();
      expect(canvas.tagName).toBe('CANVAS');
    });

    it('should have cursor-pointer class', () => {
      render(<Waveform {...defaultProps} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas).toHaveClass('cursor-pointer');
    });

    it('should set canvas dimensions based on duration and pixelsPerSecond', () => {
      const duration = 10;
      const pixelsPerSecond = 100;

      render(
        <Waveform
          {...defaultProps}
          duration={duration}
          pixelsPerSecond={pixelsPerSecond}
        />
      );

      const canvas = screen.getByTestId('waveform-canvas');
      const expectedWidth = duration * pixelsPerSecond; // 1000px

      expect(canvas.style.width).toBe(`${expectedWidth}px`);
    });

    it('should set canvas height', () => {
      const height = 120;

      render(<Waveform {...defaultProps} height={height} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas.style.height).toBe(`${height}px`);
    });
  });

  // ==========================================================================
  // Canvas描画テスト
  // ==========================================================================
  describe('canvas drawing', () => {
    it('should get 2D context from canvas', () => {
      render(<Waveform {...defaultProps} />);

      expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d');
    });

    it('should draw background', () => {
      render(<Waveform {...defaultProps} />);

      // Background should be drawn first (index 0 or early)
      expect(mockContext.fillRect).toHaveBeenCalled();
    });

    it('should scale context for device pixel ratio', () => {
      Object.defineProperty(window, 'devicePixelRatio', { value: 2 });

      render(<Waveform {...defaultProps} />);

      expect(mockContext.scale).toHaveBeenCalledWith(2, 2);
    });

    it('should draw waveform when data is provided', () => {
      const waveformData = createMockWaveformData(1000);

      render(<Waveform {...defaultProps} waveformData={waveformData} />);

      // fillRect should be called multiple times for waveform bars
      expect(mockContext.fillRect.mock.calls.length).toBeGreaterThan(1);
    });

    it('should not draw waveform when data is null', () => {
      render(<Waveform {...defaultProps} waveformData={null} />);

      // Only background should be drawn (1 call)
      // Actually, there might be 2 calls if played highlight is drawn
      const fillRectCalls = mockContext.fillRect.mock.calls.length;
      // Background + maybe played highlight = at most 2 if currentTime > 0
      // With currentTime = 0, should be just 1 (background)
      expect(fillRectCalls).toBeLessThanOrEqual(2);
    });

    it('should draw played highlight when currentTime > 0', () => {
      render(<Waveform {...defaultProps} currentTime={5} />);

      // Check that fillRect is called with played highlight width
      // The played highlight should cover 5 * 100 = 500 pixels
      const calls = mockContext.fillRect.mock.calls;
      const playedHighlightCall = calls.find(
        (call: [number, number, number, number]) => call[2] === 500 && call[0] === 0
      );

      expect(playedHighlightCall).toBeDefined();
    });

    it('should redraw when waveformData changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} />);

      const initialCallCount = mockContext.fillRect.mock.calls.length;

      const newWaveformData = createMockWaveformData(1000, 0.8);
      rerender(<Waveform {...defaultProps} waveformData={newWaveformData} />);

      expect(mockContext.fillRect.mock.calls.length).toBeGreaterThan(initialCallCount);
    });

    it('should redraw when currentTime changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} currentTime={0} />);

      const initialCallCount = mockContext.fillRect.mock.calls.length;

      rerender(<Waveform {...defaultProps} currentTime={5} />);

      expect(mockContext.fillRect.mock.calls.length).toBeGreaterThan(initialCallCount);
    });

    it('should redraw when pixelsPerSecond changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} pixelsPerSecond={100} />);

      const initialCallCount = mockContext.fillRect.mock.calls.length;

      rerender(<Waveform {...defaultProps} pixelsPerSecond={200} />);

      expect(mockContext.fillRect.mock.calls.length).toBeGreaterThan(initialCallCount);
    });
  });

  // ==========================================================================
  // クリックイベントテスト
  // ==========================================================================
  describe('click events', () => {
    it('should call onClick with correct time when clicked', () => {
      const handleClick = vi.fn();

      render(<Waveform {...defaultProps} onClick={handleClick} />);

      const canvas = screen.getByTestId('waveform-canvas');

      // Mock getBoundingClientRect
      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        right: 1000,
        bottom: 80,
        width: 1000,
        height: 80,
        x: 0,
        y: 0,
        toJSON: vi.fn(),
      });

      // Click at 500px (5 seconds with 100px/second)
      fireEvent.click(canvas, { clientX: 500, clientY: 40 });

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(5);
    });

    it('should calculate time correctly based on pixelsPerSecond', () => {
      const handleClick = vi.fn();
      const pixelsPerSecond = 50; // 50px per second

      render(
        <Waveform
          {...defaultProps}
          pixelsPerSecond={pixelsPerSecond}
          onClick={handleClick}
        />
      );

      const canvas = screen.getByTestId('waveform-canvas');

      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        right: 500,
        bottom: 80,
        width: 500,
        height: 80,
        x: 0,
        y: 0,
        toJSON: vi.fn(),
      });

      // Click at 250px (5 seconds with 50px/second)
      fireEvent.click(canvas, { clientX: 250, clientY: 40 });

      expect(handleClick).toHaveBeenCalledWith(5);
    });

    it('should not call onClick if not provided', () => {
      render(<Waveform {...defaultProps} />);

      const canvas = screen.getByTestId('waveform-canvas');

      // This should not throw
      expect(() => {
        fireEvent.click(canvas, { clientX: 500, clientY: 40 });
      }).not.toThrow();
    });

    it('should handle offset canvas position', () => {
      const handleClick = vi.fn();

      render(<Waveform {...defaultProps} onClick={handleClick} />);

      const canvas = screen.getByTestId('waveform-canvas');

      // Canvas starts at x=100
      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 100,
        top: 0,
        right: 1100,
        bottom: 80,
        width: 1000,
        height: 80,
        x: 100,
        y: 0,
        toJSON: vi.fn(),
      });

      // Click at screen position 600 (canvas position 500 = 5 seconds)
      fireEvent.click(canvas, { clientX: 600, clientY: 40 });

      expect(handleClick).toHaveBeenCalledWith(5);
    });

    it('should clamp click time to valid range (0 to duration)', () => {
      const handleClick = vi.fn();
      const duration = 10;

      render(
        <Waveform
          {...defaultProps}
          duration={duration}
          onClick={handleClick}
        />
      );

      const canvas = screen.getByTestId('waveform-canvas');

      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        right: 1000,
        bottom: 80,
        width: 1000,
        height: 80,
        x: 0,
        y: 0,
        toJSON: vi.fn(),
      });

      // Click past the end (1500px = 15 seconds, but duration is 10)
      fireEvent.click(canvas, { clientX: 1500, clientY: 40 });

      expect(handleClick).toHaveBeenCalledWith(10); // Clamped to duration
    });

    it('should clamp negative click position to 0', () => {
      const handleClick = vi.fn();

      render(<Waveform {...defaultProps} onClick={handleClick} />);

      const canvas = screen.getByTestId('waveform-canvas');

      vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 100,
        top: 0,
        right: 1100,
        bottom: 80,
        width: 1000,
        height: 80,
        x: 100,
        y: 0,
        toJSON: vi.fn(),
      });

      // Click before the canvas (negative relative position)
      fireEvent.click(canvas, { clientX: 50, clientY: 40 });

      expect(handleClick).toHaveBeenCalledWith(0); // Clamped to 0
    });
  });

  // ==========================================================================
  // エッジケーステスト
  // ==========================================================================
  describe('edge cases', () => {
    it('should handle empty waveform data', () => {
      const emptyData = new Float32Array(0);

      expect(() => {
        render(<Waveform {...defaultProps} waveformData={emptyData} />);
      }).not.toThrow();
    });

    it('should handle zero duration', () => {
      expect(() => {
        render(<Waveform {...defaultProps} duration={0} />);
      }).not.toThrow();
    });

    it('should handle very small pixelsPerSecond', () => {
      expect(() => {
        render(<Waveform {...defaultProps} pixelsPerSecond={0.1} />);
      }).not.toThrow();
    });

    it('should handle very large duration', () => {
      expect(() => {
        render(<Waveform {...defaultProps} duration={3600} />);
      }).not.toThrow();
    });

    it('should handle currentTime greater than duration', () => {
      expect(() => {
        render(<Waveform {...defaultProps} currentTime={20} duration={10} />);
      }).not.toThrow();
    });

    it('should handle negative currentTime', () => {
      expect(() => {
        render(<Waveform {...defaultProps} currentTime={-5} />);
      }).not.toThrow();
    });

    it('should handle high device pixel ratio', () => {
      Object.defineProperty(window, 'devicePixelRatio', { value: 3 });

      expect(() => {
        render(<Waveform {...defaultProps} />);
      }).not.toThrow();

      expect(mockContext.scale).toHaveBeenCalledWith(3, 3);
    });
  });

  // ==========================================================================
  // props更新テスト
  // ==========================================================================
  describe('props updates', () => {
    it('should update canvas size when duration changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} duration={10} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas.style.width).toBe('1000px');

      rerender(<Waveform {...defaultProps} duration={20} />);

      expect(canvas.style.width).toBe('2000px');
    });

    it('should update canvas size when pixelsPerSecond changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} pixelsPerSecond={100} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas.style.width).toBe('1000px');

      rerender(<Waveform {...defaultProps} pixelsPerSecond={200} />);

      expect(canvas.style.width).toBe('2000px');
    });

    it('should update canvas height when height prop changes', () => {
      const { rerender } = render(<Waveform {...defaultProps} height={80} />);

      const canvas = screen.getByTestId('waveform-canvas');
      expect(canvas.style.height).toBe('80px');

      rerender(<Waveform {...defaultProps} height={120} />);

      expect(canvas.style.height).toBe('120px');
    });
  });
});
