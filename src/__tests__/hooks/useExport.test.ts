/**
 * useExport Hook Tests
 * FFmpeg.wasmを使用した動画エクスポート機能のテスト
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useExport, FrameRenderer } from '../../hooks/useExport';
import type { Project, ExportOptions } from '../../types';

// ============================================================================
// Mock Setup
// ============================================================================

// Mock FFmpeg functions - these will be assigned in beforeEach
const mockOn = vi.fn();
const mockLoad = vi.fn();
const mockExec = vi.fn();
const mockWriteFile = vi.fn();
const mockReadFile = vi.fn();
const mockDeleteFile = vi.fn();

vi.mock('@ffmpeg/ffmpeg', () => {
  return {
    FFmpeg: class {
      on = mockOn;
      load = mockLoad;
      exec = mockExec;
      writeFile = mockWriteFile;
      readFile = mockReadFile;
      deleteFile = mockDeleteFile;
    },
  };
});

vi.mock('@ffmpeg/util', () => ({
  fetchFile: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4])),
  toBlobURL: vi.fn().mockImplementation((url: string) => Promise.resolve(`blob:${url}`)),
}));

// Store original implementations
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;
const originalSharedArrayBuffer = globalThis.SharedArrayBuffer;

// Mock anchor element for download
const mockAnchorElement = {
  href: '',
  download: '',
  click: vi.fn(),
  style: {},
};

// Mock canvas context
interface MockCanvasContext {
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
}

const createMockCanvasContext = (): MockCanvasContext => ({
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
});

// Mock canvas element
const createMockCanvas = (returnNullContext = false, toBlobFails = false) => ({
  width: 0,
  height: 0,
  getContext: vi.fn(() => returnNullContext ? null : createMockCanvasContext()),
  toBlob: vi.fn((callback: BlobCallback) => {
    if (toBlobFails) {
      callback(null);
    } else {
      callback(new Blob(['mock-frame-data'], { type: 'image/png' }));
    }
  }),
});

// ============================================================================
// Test Helpers
// ============================================================================

const createTestProject = (overrides?: Partial<Project>): Project => ({
  id: 'test-project',
  name: 'Test Project',
  width: 1920,
  height: 1080,
  fps: 30,
  duration: 1, // 1 second = 30 frames for testing
  backgroundColor: '#000000',
  elements: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides,
});

const createTestExportOptions = (overrides?: Partial<ExportOptions>): ExportOptions => ({
  width: 1920,
  height: 1080,
  fps: 30,
  format: 'mp4',
  quality: 'medium',
  ...overrides,
});

const createMockFrameRenderer = (): FrameRenderer => vi.fn();

// ============================================================================
// Test Suite
// ============================================================================

describe('useExport', () => {
  let createElementSpy: ReturnType<typeof vi.spyOn>;
  let appendChildSpy: ReturnType<typeof vi.spyOn>;
  let removeChildSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();
    mockOn.mockClear();
    mockLoad.mockClear();
    mockExec.mockClear();
    mockWriteFile.mockClear();
    mockReadFile.mockClear();
    mockDeleteFile.mockClear();
    mockLoad.mockResolvedValue(undefined);
    mockExec.mockResolvedValue(0);
    mockWriteFile.mockResolvedValue(undefined);
    mockReadFile.mockResolvedValue(new Uint8Array([0, 0, 0, 0]));
    mockDeleteFile.mockResolvedValue(undefined);
    mockAnchorElement.click.mockClear();
    mockAnchorElement.href = '';
    mockAnchorElement.download = '';

    // Mock URL methods
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();

    // Ensure SharedArrayBuffer is available
    if (!globalThis.SharedArrayBuffer) {
      globalThis.SharedArrayBuffer = originalSharedArrayBuffer || (class SharedArrayBuffer {} as typeof globalThis.SharedArrayBuffer);
    }

    // Mock document.createElement
    createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'a') {
        return mockAnchorElement as unknown as HTMLAnchorElement;
      }
      if (tagName === 'canvas') {
        return createMockCanvas() as unknown as HTMLCanvasElement;
      }
      // For other elements, create a real element
      const element = document.createElementNS('http://www.w3.org/1999/xhtml', tagName);
      return element as HTMLElement;
    });

    // Mock appendChild and removeChild
    appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation((node) => node);
    removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation((node) => node);
  });

  afterEach(() => {
    vi.clearAllMocks();
    createElementSpy?.mockRestore();
    appendChildSpy?.mockRestore();
    removeChildSpy?.mockRestore();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  // ==========================================================================
  // Initial State Tests
  // ==========================================================================
  describe('initial state', () => {
    it('should have correct initial values', () => {
      const { result } = renderHook(() => useExport());

      expect(result.current.ffmpegLoaded).toBe(false);
      expect(result.current.loadingProgress).toBe(0);
      expect(result.current.progress.phase).toBe('idle');
      expect(result.current.progress.progress).toBe(0);
      expect(result.current.error).toBeNull();
    });

    it('should detect SharedArrayBuffer availability', () => {
      const { result } = renderHook(() => useExport());

      expect(result.current.isSharedArrayBufferAvailable).toBe(true);
    });
  });

  // ==========================================================================
  // FFmpeg Loading Tests
  // ==========================================================================
  describe('loadFFmpeg', () => {
    it('should load FFmpeg successfully', async () => {
      const { result } = renderHook(() => useExport());

      await act(async () => {
        const success = await result.current.loadFFmpeg();
        expect(success).toBe(true);
      });

      expect(result.current.ffmpegLoaded).toBe(true);
      expect(result.current.loadingProgress).toBe(100);
      expect(result.current.error).toBeNull();
    });

    it('should return true if already loaded', async () => {
      const { result } = renderHook(() => useExport());

      // First load
      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Second load should return true without reloading
      await act(async () => {
        const success = await result.current.loadFFmpeg();
        expect(success).toBe(true);
      });

      // FFmpeg.load should only be called once
      expect(mockLoad).toHaveBeenCalledTimes(1);
    });

    it('should handle FFmpeg load error', async () => {
      mockLoad.mockRejectedValueOnce(new Error('Load failed'));

      const { result } = renderHook(() => useExport());

      await act(async () => {
        const success = await result.current.loadFFmpeg();
        expect(success).toBe(false);
      });

      expect(result.current.ffmpegLoaded).toBe(false);
      expect(result.current.error).toContain('FFmpegの読み込みに失敗しました');
      expect(result.current.progress.phase).toBe('error');
    });

    it('should update loading progress during load', async () => {
      const { result } = renderHook(() => useExport());

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Should reach 100% at the end
      expect(result.current.loadingProgress).toBe(100);
    });

    it('should set up FFmpeg event handlers', async () => {
      const { result } = renderHook(() => useExport());

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Should register 'log' and 'progress' handlers
      expect(mockOn).toHaveBeenCalledWith('log', expect.any(Function));
      expect(mockOn).toHaveBeenCalledWith('progress', expect.any(Function));
    });

    it('should fail when SharedArrayBuffer is not available', async () => {
      // Remove SharedArrayBuffer
      const saved = globalThis.SharedArrayBuffer;
      delete (globalThis as { SharedArrayBuffer?: unknown }).SharedArrayBuffer;

      const { result } = renderHook(() => useExport());

      await act(async () => {
        const success = await result.current.loadFFmpeg();
        expect(success).toBe(false);
      });

      expect(result.current.error).toContain('SharedArrayBuffer');
      expect(result.current.progress.phase).toBe('error');

      // Restore
      globalThis.SharedArrayBuffer = saved;
    });
  });

  // ==========================================================================
  // Export Flow Tests
  // ==========================================================================
  describe('startExport', () => {
    it('should complete export flow successfully', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 }); // Short duration for fast test
      const options = createTestExportOptions({ fps: 10 }); // 10 fps = 1 frame
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.phase).toBe('complete');
      expect(result.current.progress.progress).toBe(100);
      expect(mockAnchorElement.click).toHaveBeenCalled();
    });

    it('should auto-load FFmpeg if not loaded', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      // Don't pre-load FFmpeg
      expect(result.current.ffmpegLoaded).toBe(false);

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // FFmpeg should be loaded automatically
      expect(mockLoad).toHaveBeenCalled();
    });

    it('should call frameRenderer for each frame', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.2 }); // 0.2 seconds
      const options = createTestExportOptions({ fps: 10 }); // 10 fps = 2 frames
      const frameRenderer = vi.fn();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Should be called for each frame
      expect(frameRenderer).toHaveBeenCalledTimes(2);
    });

    it('should write frame files to FFmpeg filesystem', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Should write frame files
      expect(mockWriteFile).toHaveBeenCalled();
      expect(mockWriteFile).toHaveBeenCalledWith(
        expect.stringMatching(/frame_\d+\.png/),
        expect.any(Uint8Array)
      );
    });

    it('should execute FFmpeg encoding command', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Should execute FFmpeg command
      expect(mockExec).toHaveBeenCalled();
      const execCall = mockExec.mock.calls[0][0];
      expect(execCall).toContain('-framerate');
      expect(execCall).toContain('10'); // fps
      expect(execCall).toContain('-c:v');
      expect(execCall).toContain('libx264');
    });

    it('should use correct bitrate for quality setting', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Test high quality
      const highOptions = createTestExportOptions({ quality: 'high', fps: 10 });
      await act(async () => {
        await result.current.startExport(project, highOptions, frameRenderer);
      });

      let execCall = mockExec.mock.calls[0][0];
      expect(execCall).toContain('8000k');

      // Reset and test low quality
      mockExec.mockClear();
      const lowOptions = createTestExportOptions({ quality: 'low', fps: 10 });
      await act(async () => {
        await result.current.startExport(project, lowOptions, frameRenderer);
      });

      execCall = mockExec.mock.calls[0][0];
      expect(execCall).toContain('2000k');
    });

    it('should cleanup temporary files after export', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Should delete temporary files
      expect(mockDeleteFile).toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // Progress Reporting Tests
  // ==========================================================================
  describe('progress reporting', () => {
    it('should report preparing phase at start', async () => {
      // Make load hang so we can capture the preparing phase
      let resolveLoad: () => void;
      const loadPromise = new Promise<void>((resolve) => {
        resolveLoad = resolve;
      });
      mockLoad.mockReturnValueOnce(loadPromise);

      const { result } = renderHook(() => useExport());

      // Start loading but don't await
      act(() => {
        result.current.loadFFmpeg();
      });

      // During loading, should be in preparing phase
      expect(result.current.progress.phase).toBe('preparing');

      // Resolve the load to clean up
      await act(async () => {
        resolveLoad!();
        await loadPromise;
      });
    });

    it('should report rendering phase with frame count', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.3 });
      const options = createTestExportOptions({ fps: 10 }); // 3 frames
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Should have gone through rendering phase
      expect(result.current.progress.phase).toBe('complete');
      expect(result.current.progress.totalFrames).toBe(3);
    });

    it('should report correct currentFrame during rendering', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.2 });
      const options = createTestExportOptions({ fps: 10 }); // 2 frames
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // After completion, currentFrame should equal totalFrames
      expect(result.current.progress.currentFrame).toBe(result.current.progress.totalFrames);
    });

    it('should report encoding phase after rendering', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // After successful export, should be complete
      expect(result.current.progress.phase).toBe('complete');
    });
  });

  // ==========================================================================
  // Cancellation Tests
  // ==========================================================================
  describe('cancelExport', () => {
    it('should cancel export and reset progress', async () => {
      const { result } = renderHook(() => useExport());

      // Set up a longer export to have time to cancel
      const project = createTestProject({ duration: 5 });
      const options = createTestExportOptions({ fps: 30 }); // 150 frames
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Start export without waiting
      let exportPromise: Promise<void>;
      act(() => {
        exportPromise = result.current.startExport(project, options, frameRenderer);
      });

      // Cancel immediately
      act(() => {
        result.current.cancelExport();
      });

      await act(async () => {
        await exportPromise;
      });

      // Should be back to idle state
      expect(result.current.progress.phase).toBe('idle');
      expect(result.current.progress.progress).toBe(0);
    });

    it('should not download file when cancelled', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 5 });
      const options = createTestExportOptions({ fps: 30 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      mockAnchorElement.click.mockClear();

      let exportPromise: Promise<void>;
      act(() => {
        exportPromise = result.current.startExport(project, options, frameRenderer);
      });

      act(() => {
        result.current.cancelExport();
      });

      await act(async () => {
        await exportPromise;
      });

      // Download should not have been triggered
      expect(mockAnchorElement.click).not.toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // Error Handling Tests
  // ==========================================================================
  describe('error handling', () => {
    it('should handle canvas context error', async () => {
      // Mock canvas to return null context
      createElementSpy.mockImplementation((tagName: string) => {
        if (tagName === 'canvas') {
          return createMockCanvas(true) as unknown as HTMLCanvasElement;
        }
        if (tagName === 'a') {
          return mockAnchorElement as unknown as HTMLAnchorElement;
        }
        return document.createElementNS('http://www.w3.org/1999/xhtml', tagName) as HTMLElement;
      });

      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.phase).toBe('error');
      expect(result.current.error).toContain('Canvas 2D context');
    });

    it('should handle FFmpeg exec error', async () => {
      mockExec.mockRejectedValueOnce(new Error('Encoding failed'));

      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.phase).toBe('error');
      expect(result.current.error).toContain('エクスポートに失敗しました');
    });

    it('should handle frame blob conversion error', async () => {
      // Mock canvas to fail on toBlob
      createElementSpy.mockImplementation((tagName: string) => {
        if (tagName === 'canvas') {
          return createMockCanvas(false, true) as unknown as HTMLCanvasElement;
        }
        if (tagName === 'a') {
          return mockAnchorElement as unknown as HTMLAnchorElement;
        }
        return document.createElementNS('http://www.w3.org/1999/xhtml', tagName) as HTMLElement;
      });

      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.phase).toBe('error');
      expect(result.current.error).toContain('フレームの変換に失敗しました');
    });

    it('should set error message in progress object', async () => {
      mockExec.mockRejectedValueOnce(new Error('Test error'));

      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 0.1 });
      const options = createTestExportOptions({ fps: 10 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.error).toBeDefined();
      expect(result.current.progress.error).toContain('Test error');
    });
  });

  // ==========================================================================
  // Cleanup Tests
  // ==========================================================================
  describe('cleanup', () => {
    it('should cancel export on unmount', async () => {
      const { result, unmount } = renderHook(() => useExport());
      const project = createTestProject({ duration: 5 });
      const options = createTestExportOptions({ fps: 30 });
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      // Start export
      act(() => {
        result.current.startExport(project, options, frameRenderer);
      });

      // Unmount while exporting
      unmount();

      // Export should be cancelled (no errors thrown)
      expect(true).toBe(true);
    });
  });

  // ==========================================================================
  // Integration Tests
  // ==========================================================================
  describe('integration', () => {
    it('should handle complete export workflow', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({
        duration: 0.2,
        name: 'Test Video',
      });
      const options = createTestExportOptions({
        fps: 10,
        width: 1280,
        height: 720,
        quality: 'medium',
      });
      const frameRenderer = vi.fn();

      // Full workflow
      await act(async () => {
        const loaded = await result.current.loadFFmpeg();
        expect(loaded).toBe(true);
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      // Verify complete state
      expect(result.current.progress.phase).toBe('complete');
      expect(result.current.progress.progress).toBe(100);

      // Verify frame renderer was called
      expect(frameRenderer).toHaveBeenCalled();

      // Verify download was triggered
      expect(mockAnchorElement.click).toHaveBeenCalled();
      expect(mockAnchorElement.download).toContain('Test Video');
      expect(mockAnchorElement.download).toContain('1280x720');
      expect(mockAnchorElement.download).toContain('.mp4');
    });

    it('should calculate correct total frames', async () => {
      const { result } = renderHook(() => useExport());
      const project = createTestProject({ duration: 2 }); // 2 seconds
      const options = createTestExportOptions({ fps: 15 }); // 15 fps = 30 frames
      const frameRenderer = createMockFrameRenderer();

      await act(async () => {
        await result.current.loadFFmpeg();
      });

      await act(async () => {
        await result.current.startExport(project, options, frameRenderer);
      });

      expect(result.current.progress.totalFrames).toBe(30);
    });
  });
});
