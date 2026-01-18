import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useCanvasRenderer } from '../../hooks/useCanvasRenderer';
import type { TextElement, RenderState, Project } from '../../types';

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

const createTestElement = (overrides?: Partial<TextElement>): TextElement => ({
  id: 'test-element',
  text: 'Test Text',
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

const createTestState = (overrides?: Partial<RenderState>): RenderState => ({
  visible: true,
  text: 'Test Text',
  opacity: 1,
  x: 0,
  y: 0,
  scale: 1,
  rotation: 0,
  color: '#ffffff',
  ...overrides,
});

const createTestProject = (overrides?: Partial<Project>): Project => ({
  id: 'test-project',
  name: 'Test Project',
  width: 1920,
  height: 1080,
  fps: 30,
  duration: 60,
  backgroundColor: '#000000',
  elements: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides,
});

describe('useCanvasRenderer', () => {
  let mockCtx: MockCanvasRenderingContext2D;

  beforeEach(() => {
    mockCtx = createMockContext();
  });

  describe('renderElement', () => {
    it('saves and restores context state', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState();

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.save).toHaveBeenCalledTimes(1);
      expect(mockCtx.restore).toHaveBeenCalledTimes(1);
    });

    it('applies opacity from state', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState({ opacity: 0.5 });

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.globalAlpha).toBe(0.5);
    });

    it('applies transform operations', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState({ rotation: 45, scale: 2 });

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.translate).toHaveBeenCalled();
      expect(mockCtx.rotate).toHaveBeenCalledWith((45 * Math.PI) / 180);
      expect(mockCtx.scale).toHaveBeenCalledWith(2, 2);
    });

    it('sets font properties correctly', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement({
        style: {
          fontFamily: 'Noto Sans JP',
          fontSize: 64,
          fontWeight: 400,
          color: '#ff0000',
        },
      });
      const state = createTestState();

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.font).toBe('400 64px Noto Sans JP');
      expect(mockCtx.textAlign).toBe('center');
      expect(mockCtx.textBaseline).toBe('middle');
    });

    it('draws text with fillText', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState({ text: 'Hello World' });

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.fillText).toHaveBeenCalledWith('Hello World', 0, 0);
    });

    it('applies glow effect when glowIntensity is set', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState({
        glowIntensity: 20,
        glowColor: '#00ff00',
      });

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.shadowBlur).toBe(20);
      expect(mockCtx.shadowColor).toBe('#00ff00');
    });

    it('applies shadow effect from style', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement({
        style: {
          fontFamily: 'Arial',
          fontSize: 48,
          fontWeight: 700,
          color: '#ffffff',
          shadowBlur: 10,
          shadowColor: '#000000',
          shadowOffsetX: 5,
          shadowOffsetY: 5,
        },
      });
      const state = createTestState(); // No glow

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.shadowBlur).toBe(10);
      expect(mockCtx.shadowColor).toBe('#000000');
      expect(mockCtx.shadowOffsetX).toBe(5);
      expect(mockCtx.shadowOffsetY).toBe(5);
    });

    it('draws stroke when strokeWidth is set', () => {
      const { result } = renderHook(() => useCanvasRenderer());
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
      const state = createTestState();

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.strokeStyle).toBe('#000000');
      expect(mockCtx.lineWidth).toBe(4); // strokeWidth * 2
      expect(mockCtx.lineJoin).toBe('round');
      expect(mockCtx.strokeText).toHaveBeenCalled();
    });

    it('calculates position from percentage to pixels', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement({
        position: {
          x: 25, // 25%
          y: 75, // 75%
          anchorX: 0.5,
          anchorY: 0.5,
        },
      });
      const state = createTestState({ x: 10, y: 20 }); // offset

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      // 25% of 1920 = 480, + offset 10 = 490
      // 75% of 1080 = 810, + offset 20 = 830
      expect(mockCtx.translate).toHaveBeenCalledWith(490, 830);
    });

    it('uses color from state when provided', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const element = createTestElement();
      const state = createTestState({ color: '#ff0000' });

      result.current.renderElement(
        mockCtx as unknown as CanvasRenderingContext2D,
        element,
        state,
        1920,
        1080
      );

      expect(mockCtx.fillStyle).toBe('#ff0000');
    });
  });

  describe('renderFrame', () => {
    it('fills background with project backgroundColor', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const project = createTestProject({ backgroundColor: '#112233' });

      result.current.renderFrame(
        mockCtx as unknown as CanvasRenderingContext2D,
        project,
        0
      );

      expect(mockCtx.fillStyle).toBe('#112233');
      expect(mockCtx.fillRect).toHaveBeenCalledWith(0, 0, 1920, 1080);
    });

    it('renders visible elements', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const project = createTestProject({
        elements: [createTestElement()],
      });

      result.current.renderFrame(
        mockCtx as unknown as CanvasRenderingContext2D,
        project,
        1 // Within element's time range (0-5)
      );

      expect(mockCtx.fillText).toHaveBeenCalled();
    });

    it('does not render elements outside time range', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const project = createTestProject({
        elements: [
          createTestElement({
            startTime: 10,
            endTime: 15,
          }),
        ],
      });

      result.current.renderFrame(
        mockCtx as unknown as CanvasRenderingContext2D,
        project,
        0 // Outside element's time range
      );

      // Background is rendered but not text
      expect(mockCtx.fillRect).toHaveBeenCalled();
      expect(mockCtx.fillText).not.toHaveBeenCalled();
    });

    it('sorts elements by startTime before rendering', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const project = createTestProject({
        elements: [
          createTestElement({ id: 'elem2', startTime: 2, endTime: 5 }),
          createTestElement({ id: 'elem1', startTime: 0, endTime: 5 }),
          createTestElement({ id: 'elem3', startTime: 4, endTime: 8 }),
        ],
      });

      result.current.renderFrame(
        mockCtx as unknown as CanvasRenderingContext2D,
        project,
        4.5 // All elements visible
      );

      // All three elements should be rendered
      expect(mockCtx.save).toHaveBeenCalledTimes(3);
      expect(mockCtx.restore).toHaveBeenCalledTimes(3);
    });

    it('renders multiple elements in correct order', () => {
      const { result } = renderHook(() => useCanvasRenderer());
      const renderOrder: string[] = [];

      const originalFillText = mockCtx.fillText;
      mockCtx.fillText = vi.fn((text: string) => {
        renderOrder.push(text);
        return originalFillText(text, 0, 0);
      });

      const project = createTestProject({
        elements: [
          createTestElement({ id: 'elem2', text: 'Second', startTime: 2, endTime: 10 }),
          createTestElement({ id: 'elem1', text: 'First', startTime: 0, endTime: 10 }),
        ],
      });

      result.current.renderFrame(
        mockCtx as unknown as CanvasRenderingContext2D,
        project,
        5 // Both elements visible
      );

      // Elements should be rendered in startTime order
      expect(renderOrder[0]).toBe('First');
      expect(renderOrder[1]).toBe('Second');
    });
  });

  describe('hook stability', () => {
    it('returns stable function references', () => {
      const { result, rerender } = renderHook(() => useCanvasRenderer());

      const initialRenderFrame = result.current.renderFrame;
      const initialRenderElement = result.current.renderElement;

      rerender();

      expect(result.current.renderFrame).toBe(initialRenderFrame);
      expect(result.current.renderElement).toBe(initialRenderElement);
    });
  });
});
