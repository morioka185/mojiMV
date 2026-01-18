/**
 * useAudio Hook Tests
 * Web Audio APIを使用した音声処理フックのテスト
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAudio } from '../../hooks/useAudio';
import { useTimelineStore } from '../../stores/timelineStore';
import { useProjectStore } from '../../stores/projectStore';

// ============================================================================
// Mock Setup
// ============================================================================

// AudioBuffer mock
const createMockAudioBuffer = (duration: number = 10): AudioBuffer => {
  const sampleRate = 44100;
  const length = Math.floor(sampleRate * duration);
  const channelData = new Float32Array(length);

  // Generate mock waveform data
  for (let i = 0; i < length; i++) {
    channelData[i] = Math.sin((i / sampleRate) * Math.PI * 2 * 440) * 0.5;
  }

  return {
    duration,
    length,
    numberOfChannels: 1,
    sampleRate,
    getChannelData: vi.fn(() => channelData),
    copyFromChannel: vi.fn(),
    copyToChannel: vi.fn(),
  } as unknown as AudioBuffer;
};

// AudioBufferSourceNode mock
const createMockSourceNode = () => {
  const node = {
    buffer: null as AudioBuffer | null,
    connect: vi.fn(),
    disconnect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    onended: null as (() => void) | null,
  };
  return node as unknown as AudioBufferSourceNode;
};

// AudioContext mock (used for type inference)
const _createMockAudioContext = () => {
  let currentTime = 0;
  const sourceNodes: ReturnType<typeof createMockSourceNode>[] = [];

  const ctx = {
    state: 'running' as AudioContextState,
    currentTime,
    destination: {} as AudioDestinationNode,
    sampleRate: 44100,
    resume: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined),
    suspend: vi.fn().mockResolvedValue(undefined),
    decodeAudioData: vi.fn().mockImplementation((_arrayBuffer: ArrayBuffer) => {
      return Promise.resolve(createMockAudioBuffer(10));
    }),
    createBufferSource: vi.fn(() => {
      const source = createMockSourceNode();
      sourceNodes.push(source);
      return source;
    }),
    // Helper to advance time (for testing)
    _advanceTime: (seconds: number) => {
      currentTime += seconds;
      (ctx as { currentTime: number }).currentTime = currentTime;
    },
    _getSourceNodes: () => sourceNodes,
  };

  // Use getter for currentTime
  Object.defineProperty(ctx, 'currentTime', {
    get: () => currentTime,
    set: (value: number) => { currentTime = value; },
  });

  return ctx;
};

// Mock AudioContext globally
let mockAudioContext: ReturnType<typeof _createMockAudioContext>;

// Create a proper constructor mock using a class
class MockAudioContext {
  state: AudioContextState = 'running';
  currentTime: number = 0;
  destination: AudioDestinationNode = {} as AudioDestinationNode;
  sampleRate: number = 44100;
  resume = vi.fn().mockResolvedValue(undefined);
  close = vi.fn().mockResolvedValue(undefined);
  suspend = vi.fn().mockResolvedValue(undefined);
  decodeAudioData = vi.fn().mockImplementation(() => {
    return Promise.resolve(createMockAudioBuffer(10));
  });
  _sourceNodes: ReturnType<typeof createMockSourceNode>[] = [];
  createBufferSource = vi.fn(() => {
    const source = createMockSourceNode();
    this._sourceNodes.push(source);
    return source;
  });
  _getSourceNodes = () => this._sourceNodes;

  constructor() {
    mockAudioContext = this as unknown as ReturnType<typeof _createMockAudioContext>;
  }
}

vi.stubGlobal('AudioContext', MockAudioContext);

// Mock URL.createObjectURL
vi.stubGlobal('URL', {
  createObjectURL: vi.fn(() => 'blob:mock-url'),
  revokeObjectURL: vi.fn(),
});

// Mock requestAnimationFrame
let rafCallbacks: ((time: number) => void)[] = [];
vi.stubGlobal('requestAnimationFrame', vi.fn((callback: (time: number) => void) => {
  rafCallbacks.push(callback);
  return rafCallbacks.length;
}));

vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => {
  rafCallbacks = rafCallbacks.filter((_, index) => index !== id - 1);
}));

// ============================================================================
// Test Suite
// ============================================================================

describe('useAudio', () => {
  beforeEach(() => {
    // Reset stores
    act(() => {
      useTimelineStore.getState().reset();
    });
    act(() => {
      useProjectStore.getState().clearProject();
      useProjectStore.getState().createProject('Test Project');
    });

    // Reset RAF callbacks
    rafCallbacks = [];

    // Reset mocks
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // 初期状態のテスト
  // ==========================================================================
  describe('initial state', () => {
    it('should have correct initial values', () => {
      const { result } = renderHook(() => useAudio());

      expect(result.current.isLoaded).toBe(false);
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.currentTime).toBe(0);
      expect(result.current.duration).toBe(0);
      expect(result.current.waveformData).toBeNull();
      expect(result.current.error).toBeNull();
    });
  });

  // ==========================================================================
  // loadAudio テスト
  // ==========================================================================
  describe('loadAudio', () => {
    it('should load audio file successfully', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(result.current.isLoaded).toBe(true);
      expect(result.current.error).toBeNull();
    });

    it('should generate waveform data', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(result.current.waveformData).not.toBeNull();
      expect(result.current.waveformData).toBeInstanceOf(Float32Array);
      expect(result.current.waveformData?.length).toBe(1000); // WAVEFORM_SAMPLES
    });

    it('should return AudioFile object with correct properties', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      let audioFile;
      await act(async () => {
        audioFile = await result.current.loadAudio(mockFile);
      });

      expect(audioFile).toHaveProperty('id');
      expect(audioFile).toHaveProperty('name', 'test.mp3');
      expect(audioFile).toHaveProperty('url', 'blob:mock-url');
      expect(audioFile).toHaveProperty('duration', 10);
      expect(audioFile).toHaveProperty('waveformData');
    });

    it('should update project store with audio file', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      const projectState = useProjectStore.getState();
      expect(projectState.project?.audioFile).toBeDefined();
      expect(projectState.project?.audioFile?.name).toBe('test.mp3');
    });

    it('should handle decodeAudioData error', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      // First trigger loadAudio to initialize AudioContext
      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      // Now mock decodeAudioData to throw error for next call
      mockAudioContext.decodeAudioData.mockRejectedValueOnce(new Error('Failed to decode'));

      await act(async () => {
        try {
          await result.current.loadAudio(mockFile);
        } catch (e) {
          expect((e as Error).message).toBe('Failed to decode');
        }
      });

      expect(result.current.error).toBe('Failed to decode');
    });

    it('should resume AudioContext if suspended', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      // First trigger loadAudio to initialize AudioContext
      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      // Set AudioContext to suspended state for next call
      mockAudioContext.state = 'suspended';

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(mockAudioContext.resume).toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // play/pause/stop テスト
  // ==========================================================================
  describe('playback controls', () => {
    const setupLoadedAudio = async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      return result;
    };

    describe('play', () => {
      it('should start playback', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        expect(result.current.isPlaying).toBe(true);
      });

      it('should create and start AudioBufferSourceNode', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        const sourceNodes = mockAudioContext._getSourceNodes();
        expect(sourceNodes.length).toBeGreaterThan(0);
        const lastSource = sourceNodes[sourceNodes.length - 1];
        expect(lastSource.start).toHaveBeenCalled();
        expect(lastSource.connect).toHaveBeenCalled();
      });

      it('should update timeline store isPlaying', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(true);
      });

      it('should not play if audio is not loaded', () => {
        const { result } = renderHook(() => useAudio());

        act(() => {
          result.current.play();
        });

        expect(result.current.isPlaying).toBe(false);
      });
    });

    describe('pause', () => {
      it('should pause playback', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        act(() => {
          result.current.pause();
        });

        expect(result.current.isPlaying).toBe(false);
      });

      it('should stop the source node', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        const sourceNodes = mockAudioContext._getSourceNodes();
        const lastSource = sourceNodes[sourceNodes.length - 1];

        act(() => {
          result.current.pause();
        });

        expect(lastSource.stop).toHaveBeenCalled();
      });

      it('should update timeline store isPlaying', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
          result.current.pause();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(false);
      });
    });

    describe('stop', () => {
      it('should stop playback and reset time to 0', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
          useTimelineStore.getState().setCurrentTime(5);
        });

        act(() => {
          result.current.stop();
        });

        expect(result.current.isPlaying).toBe(false);
        expect(result.current.currentTime).toBe(0);
      });

      it('should update timeline store', async () => {
        const result = await setupLoadedAudio();

        act(() => {
          result.current.play();
        });

        act(() => {
          result.current.stop();
        });

        const timelineState = useTimelineStore.getState();
        expect(timelineState.isPlaying).toBe(false);
        expect(timelineState.currentTime).toBe(0);
      });
    });
  });

  // ==========================================================================
  // seekTo テスト
  // ==========================================================================
  describe('seekTo', () => {
    const setupLoadedAudio = async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      return result;
    };

    it('should seek to specified time', async () => {
      const result = await setupLoadedAudio();

      act(() => {
        result.current.seekTo(5);
      });

      expect(result.current.currentTime).toBe(5);
    });

    it('should update timeline store currentTime', async () => {
      const result = await setupLoadedAudio();

      act(() => {
        result.current.seekTo(7.5);
      });

      expect(useTimelineStore.getState().currentTime).toBe(7.5);
    });

    it('should restart playback from new position if playing', async () => {
      const result = await setupLoadedAudio();

      act(() => {
        result.current.play();
      });

      const initialSourceCount = mockAudioContext._getSourceNodes().length;

      act(() => {
        result.current.seekTo(5);
      });

      // New source should be created
      expect(mockAudioContext._getSourceNodes().length).toBeGreaterThan(initialSourceCount);
      expect(result.current.isPlaying).toBe(true);
    });

    it('should not start playback if paused', async () => {
      const result = await setupLoadedAudio();

      act(() => {
        result.current.seekTo(5);
      });

      expect(result.current.isPlaying).toBe(false);
    });
  });

  // ==========================================================================
  // 波形データ生成テスト
  // ==========================================================================
  describe('waveform data generation', () => {
    it('should generate normalized waveform data (0-1 range)', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      const waveform = result.current.waveformData;
      expect(waveform).not.toBeNull();

      if (waveform) {
        for (let i = 0; i < waveform.length; i++) {
          expect(waveform[i]).toBeGreaterThanOrEqual(0);
          expect(waveform[i]).toBeLessThanOrEqual(1);
        }
      }
    });

    it('should downsample to 1000 samples', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(result.current.waveformData?.length).toBe(1000);
    });
  });

  // ==========================================================================
  // duration テスト
  // ==========================================================================
  describe('duration', () => {
    it('should return 0 when no audio is loaded', () => {
      const { result } = renderHook(() => useAudio());

      expect(result.current.duration).toBe(0);
    });

    it('should return audio duration after loading', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(result.current.duration).toBe(10); // Mock AudioBuffer duration
    });
  });

  // ==========================================================================
  // エラーハンドリングテスト
  // ==========================================================================
  describe('error handling', () => {
    it('should set error message on load failure', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      // First trigger loadAudio to initialize AudioContext
      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      // Now mock decodeAudioData to throw error for next call
      mockAudioContext.decodeAudioData.mockRejectedValueOnce(new Error('Decode failed'));

      await act(async () => {
        try {
          await result.current.loadAudio(mockFile);
        } catch {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Decode failed');
    });

    it('should clear error on successful load', async () => {
      const { result } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      // First trigger loadAudio to initialize AudioContext
      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      // Now mock decodeAudioData to throw error for next call
      mockAudioContext.decodeAudioData.mockRejectedValueOnce(new Error('Decode failed'));

      await act(async () => {
        try {
          await result.current.loadAudio(mockFile);
        } catch {
          // Expected error
        }
      });

      expect(result.current.error).toBe('Decode failed');

      // Second load succeeds (default mock behavior)
      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      expect(result.current.error).toBeNull();
    });
  });

  // ==========================================================================
  // クリーンアップテスト
  // ==========================================================================
  describe('cleanup', () => {
    it('should close AudioContext on unmount', async () => {
      const { result, unmount } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      unmount();

      expect(mockAudioContext.close).toHaveBeenCalled();
    });

    it('should stop source node on unmount', async () => {
      const { result, unmount } = renderHook(() => useAudio());

      const mockFile = new File(['audio data'], 'test.mp3', { type: 'audio/mp3' });
      Object.defineProperty(mockFile, 'arrayBuffer', {
        value: vi.fn().mockResolvedValue(new ArrayBuffer(1024)),
      });

      await act(async () => {
        await result.current.loadAudio(mockFile);
      });

      act(() => {
        result.current.play();
      });

      const sourceNodes = mockAudioContext._getSourceNodes();
      const lastSource = sourceNodes[sourceNodes.length - 1];

      unmount();

      expect(lastSource.stop).toHaveBeenCalled();
    });
  });
});
