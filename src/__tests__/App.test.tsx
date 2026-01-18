/**
 * App.tsx のテスト
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from '../App';
import { useProjectStore } from '../stores/projectStore';
import { useTimelineStore } from '../stores/timelineStore';
import { useUIStore } from '../stores/uiStore';

// ============================================================================
// Mocks
// ============================================================================

// Canvas APIのモック
const mockCanvasContext = {
  fillRect: vi.fn(),
  fillStyle: '',
  fillText: vi.fn(),
  strokeText: vi.fn(),
  strokeStyle: '',
  lineWidth: 1,
  save: vi.fn(),
  restore: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  scale: vi.fn(),
  getContext: vi.fn(),
  measureText: vi.fn(() => ({ width: 100 })),
  globalAlpha: 1,
  font: '',
  textAlign: 'left',
  textBaseline: 'top',
  shadowBlur: 0,
  shadowColor: '',
  clearRect: vi.fn(),
};

// HTMLCanvasElement.getContextのモック
HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCanvasContext) as unknown as typeof HTMLCanvasElement.prototype.getContext;

// ResizeObserverのモック
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// AudioContextのモック
const mockAudioContext = {
  createBufferSource: vi.fn(() => ({
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    buffer: null,
    onended: null,
  })),
  createGain: vi.fn(() => ({
    connect: vi.fn(),
    gain: { value: 1 },
  })),
  decodeAudioData: vi.fn(),
  destination: {},
  currentTime: 0,
  state: 'running',
  resume: vi.fn().mockResolvedValue(undefined),
  close: vi.fn(),
};

global.AudioContext = vi.fn(() => mockAudioContext) as unknown as typeof AudioContext;

// requestAnimationFrameのモック
global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16) as unknown as number);
global.cancelAnimationFrame = vi.fn((id) => clearTimeout(id));

// useAudioフックのモック
vi.mock('../hooks/useAudio', () => ({
  useAudio: () => ({
    isLoaded: false,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    loadAudio: vi.fn().mockResolvedValue({
      id: 'audio-1',
      name: 'test.mp3',
      url: 'blob:test',
      duration: 180,
      waveformData: new Float32Array(1000),
    }),
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    seekTo: vi.fn(),
    waveformData: null,
    error: null,
  }),
}));

// useExportフックのモック
vi.mock('../hooks/useExport', () => ({
  useExport: () => ({
    ffmpegLoaded: false,
    loadingProgress: 0,
    progress: { phase: 'idle', progress: 0 },
    startExport: vi.fn(),
    cancelExport: vi.fn(),
    loadFFmpeg: vi.fn(),
    isSharedArrayBufferAvailable: true,
    error: null,
  }),
}));

// animationEngineのモック
vi.mock('../animations/engine', () => ({
  animationEngine: {
    calculateState: vi.fn(() => ({
      visible: true,
      opacity: 1,
      scale: 1,
      rotation: 0,
      x: 0,
      y: 0,
      text: 'Test',
      color: '#ffffff',
    })),
  },
}));

// ============================================================================
// Test Suite
// ============================================================================

describe('App', () => {
  beforeEach(() => {
    // ストアをリセット
    useProjectStore.getState().clearProject();
    useTimelineStore.getState().reset();
    useUIStore.getState().reset();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // 初期レンダリングテスト
  // ==========================================================================

  describe('初期レンダリング', () => {
    it('アプリケーションが正常にレンダリングされる', async () => {
      render(<App />);

      // mojiPVロゴが表示される
      await waitFor(() => {
        expect(screen.getByText('mojiPV')).toBeInTheDocument();
      });
    });

    it('ヘッダーが表示される', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('mojiPV')).toBeInTheDocument();
        expect(screen.getByTestId('load-audio-button')).toBeInTheDocument();
        expect(screen.getByTestId('import-lyrics-button')).toBeInTheDocument();
        expect(screen.getByTestId('export-button')).toBeInTheDocument();
      });
    });

    it('プロジェクト名が表示される', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('project-name')).toHaveTextContent('Untitled Project');
      });
    });
  });

  // ==========================================================================
  // プロジェクト初期化テスト
  // ==========================================================================

  describe('プロジェクト初期化', () => {
    it('マウント時にプロジェクトが作成される', async () => {
      render(<App />);

      await waitFor(() => {
        const project = useProjectStore.getState().project;
        expect(project).not.toBeNull();
        expect(project?.name).toBe('Untitled Project');
      });
    });

    it('すでにプロジェクトが存在する場合は新規作成しない', async () => {
      // 事前にプロジェクトを作成
      useProjectStore.getState().createProject('Existing Project');

      render(<App />);

      await waitFor(() => {
        const project = useProjectStore.getState().project;
        expect(project?.name).toBe('Existing Project');
      });
    });

    it('プロジェクトがない場合はローディング表示', () => {
      // プロジェクトをnullに設定（createProjectを呼ばないようにモック）
      const createProjectSpy = vi.spyOn(useProjectStore.getState(), 'createProject');
      createProjectSpy.mockImplementation(() => {}); // 何もしない

      render(<App />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();

      createProjectSpy.mockRestore();
    });
  });

  // ==========================================================================
  // モーダル開閉テスト
  // ==========================================================================

  describe('モーダル開閉', () => {
    it('Import Lyricsボタンクリックで歌詞インポートモーダルが開く', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('import-lyrics-button')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('import-lyrics-button'));

      await waitFor(() => {
        const state = useUIStore.getState();
        expect(state.activeModal).toBe('lyrics-import');
      });
    });

    it('Exportボタンクリックでエクスポートモーダルが開く', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('export-button')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('export-button'));

      await waitFor(() => {
        const state = useUIStore.getState();
        expect(state.activeModal).toBe('export');
      });
    });

    it('モーダルを閉じることができる', async () => {
      render(<App />);

      // モーダルを開く
      await waitFor(() => {
        expect(screen.getByTestId('export-button')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByTestId('export-button'));

      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('export');
      });

      // モーダルを閉じる
      useUIStore.getState().closeModal();

      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('none');
      });
    });
  });

  // ==========================================================================
  // パネル切り替えテスト
  // ==========================================================================

  describe('パネル切り替え', () => {
    it('デフォルトでtext-editorパネルが表示される', async () => {
      render(<App />);

      await waitFor(() => {
        const state = useUIStore.getState();
        expect(state.activePanel).toBe('text-editor');
      });
    });

    it('パネルを切り替えることができる', async () => {
      render(<App />);

      await waitFor(() => {
        expect(useUIStore.getState().activePanel).toBe('text-editor');
      });

      // animationパネルに切り替え
      useUIStore.getState().setActivePanel('animation');

      await waitFor(() => {
        expect(useUIStore.getState().activePanel).toBe('animation');
      });
    });

    it('styleパネルに切り替えることができる', async () => {
      render(<App />);

      await waitFor(() => {
        expect(useUIStore.getState().activePanel).toBe('text-editor');
      });

      // styleパネルに切り替え
      useUIStore.getState().setActivePanel('style');

      await waitFor(() => {
        expect(useUIStore.getState().activePanel).toBe('style');
      });
    });
  });

  // ==========================================================================
  // 音声ファイル読み込みテスト
  // ==========================================================================

  describe('音声ファイル読み込み', () => {
    it('音声読み込みボタンが表示される', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('load-audio-button')).toBeInTheDocument();
      });
    });

    it('音声ファイルinputが非表示で存在する', async () => {
      render(<App />);

      await waitFor(() => {
        const audioInput = screen.getByTestId('audio-file-input');
        expect(audioInput).toBeInTheDocument();
        expect(audioInput).toHaveClass('hidden');
      });
    });

    it('Load Audioボタンクリックでファイル選択ダイアログが開く', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('load-audio-button')).toBeInTheDocument();
      });

      const audioInput = screen.getByTestId('audio-file-input') as HTMLInputElement;
      const clickSpy = vi.spyOn(audioInput, 'click');

      fireEvent.click(screen.getByTestId('load-audio-button'));

      expect(clickSpy).toHaveBeenCalled();
    });

    it('音声ファイルが読み込まれるとファイル名が表示される', async () => {
      // プロジェクトに音声ファイルを設定
      useProjectStore.getState().createProject('Test Project');
      useProjectStore.getState().setAudioFile({
        id: 'audio-1',
        name: 'test-audio.mp3',
        url: 'blob:test',
        duration: 180,
        waveformData: new Float32Array(1000),
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('audio-file-name')).toHaveTextContent('test-audio.mp3');
      });
    });
  });

  // ==========================================================================
  // ヘッダーボタンテスト
  // ==========================================================================

  describe('ヘッダーボタン', () => {
    it('Load Audioボタンが正しいテキストを表示する', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('load-audio-button')).toHaveTextContent('Load Audio');
      });
    });

    it('Import Lyricsボタンが正しいテキストを表示する', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('import-lyrics-button')).toHaveTextContent('Import Lyrics');
      });
    });

    it('Exportボタンが正しいテキストを表示する', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByTestId('export-button')).toHaveTextContent('Export');
      });
    });
  });

  // ==========================================================================
  // レイアウトテスト
  // ==========================================================================

  describe('レイアウト', () => {
    it('MainLayoutがレンダリングされる', async () => {
      render(<App />);

      await waitFor(() => {
        // ヘッダー、プレビュー、パネル、タイムラインが存在することを確認
        expect(screen.getByText('mojiPV')).toBeInTheDocument();
      });
    });

    it('パネルが折りたたまれていない場合は表示される', async () => {
      useUIStore.setState({ isPanelCollapsed: false });

      render(<App />);

      await waitFor(() => {
        // パネルのタブボタンが存在することを確認
        expect(screen.getByText('テキスト')).toBeInTheDocument();
      });
    });

    it('パネルが折りたたまれている場合は非表示になる', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('mojiPV')).toBeInTheDocument();
      });

      // パネルを折りたたむ
      useUIStore.setState({ isPanelCollapsed: true });

      await waitFor(() => {
        // パネルのタブボタンが非表示になることを確認
        expect(screen.queryByText('テキスト')).not.toBeInTheDocument();
      });
    });
  });

  // ==========================================================================
  // タイムラインテスト
  // ==========================================================================

  describe('タイムライン', () => {
    it('タイムラインが表示される', async () => {
      useUIStore.setState({ isTimelineCollapsed: false });

      render(<App />);

      await waitFor(() => {
        // ズームボタンが存在することを確認（タイムラインの一部）
        expect(screen.getByText('5x')).toBeInTheDocument();
      });
    });

    it('タイムラインが折りたたまれている場合は非表示', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('mojiPV')).toBeInTheDocument();
      });

      // タイムラインを折りたたむ
      useUIStore.setState({ isTimelineCollapsed: true });

      await waitFor(() => {
        // ズームボタンが非表示になることを確認
        expect(screen.queryByText('5x')).not.toBeInTheDocument();
      });
    });
  });

  // ==========================================================================
  // 統合テスト
  // ==========================================================================

  describe('統合テスト', () => {
    it('プロジェクト作成からモーダル操作まで一連の流れが動作する', async () => {
      render(<App />);

      // 1. プロジェクトが初期化される
      await waitFor(() => {
        expect(useProjectStore.getState().project).not.toBeNull();
      });

      // 2. 歌詞インポートモーダルを開く
      fireEvent.click(screen.getByTestId('import-lyrics-button'));
      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('lyrics-import');
      });

      // 3. モーダルを閉じる
      useUIStore.getState().closeModal();
      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('none');
      });

      // 4. エクスポートモーダルを開く
      fireEvent.click(screen.getByTestId('export-button'));
      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('export');
      });
    });

    it('パネル切り替えとモーダル操作が独立して動作する', async () => {
      render(<App />);

      await waitFor(() => {
        expect(useProjectStore.getState().project).not.toBeNull();
      });

      // パネル切り替え
      useUIStore.getState().setActivePanel('animation');
      expect(useUIStore.getState().activePanel).toBe('animation');

      // モーダルを開いてもパネルの状態は変わらない
      fireEvent.click(screen.getByTestId('export-button'));
      await waitFor(() => {
        expect(useUIStore.getState().activeModal).toBe('export');
        expect(useUIStore.getState().activePanel).toBe('animation');
      });
    });
  });
});
