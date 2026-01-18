/**
 * テストユーティリティ
 * 統合テスト用のヘルパー関数を提供します
 */

import { render, RenderOptions, RenderResult } from '@testing-library/react';
import { ReactElement, ReactNode } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';
import type {
  Project,
  TextElement,
  TextStyle,
  Position,
  AnimationConfig,
  AudioFile,
} from '../../types';
import {
  createDefaultProject,
  createDefaultTextElement,
  createDefaultTextStyle,
  createDefaultPosition,
  createDefaultAnimationConfig,
} from '../../types';

// ============================================================================
// Store Reset Functions
// ============================================================================

/**
 * プロジェクトストアをリセット
 */
export function resetProjectStore(): void {
  useProjectStore.setState({ project: null, isDirty: false });
}

/**
 * タイムラインストアをリセット
 */
export function resetTimelineStore(): void {
  useTimelineStore.getState().reset();
}

/**
 * UIストアをリセット
 */
export function resetUIStore(): void {
  useUIStore.getState().reset();
}

/**
 * 全てのストアをリセット
 */
export function resetAllStores(): void {
  resetProjectStore();
  resetTimelineStore();
  resetUIStore();
}

// ============================================================================
// Mock Data Factories
// ============================================================================

/**
 * モックプロジェクトを作成
 */
export function createMockProject(overrides?: Partial<Project>): Project {
  return createDefaultProject({
    id: 'test-project-id',
    name: 'テストプロジェクト',
    ...overrides,
  });
}

/**
 * モックテキスト要素を作成
 */
export function createMockTextElement(overrides?: Partial<TextElement>): TextElement {
  const id = overrides?.id ?? `element-${Math.random().toString(36).substring(7)}`;
  return createDefaultTextElement({
    id,
    text: 'テストテキスト',
    startTime: 0,
    endTime: 5,
    ...overrides,
  });
}

/**
 * モックテキストスタイルを作成
 */
export function createMockTextStyle(overrides?: Partial<TextStyle>): TextStyle {
  return {
    ...createDefaultTextStyle(),
    ...overrides,
  };
}

/**
 * モック位置設定を作成
 */
export function createMockPosition(overrides?: Partial<Position>): Position {
  return {
    ...createDefaultPosition(),
    ...overrides,
  };
}

/**
 * モックアニメーション設定を作成
 */
export function createMockAnimationConfig(overrides?: Partial<AnimationConfig>): AnimationConfig {
  return {
    ...createDefaultAnimationConfig(),
    ...overrides,
  };
}

/**
 * モック音声ファイルを作成
 */
export function createMockAudioFile(overrides?: Partial<AudioFile>): AudioFile {
  return {
    id: 'audio-test-id',
    name: 'test-audio.mp3',
    url: 'blob:http://localhost/test-audio',
    duration: 180,
    waveformData: new Float32Array([0, 0.2, 0.5, 0.8, 1, 0.8, 0.5, 0.2, 0]),
    ...overrides,
  };
}

/**
 * 複数のモックテキスト要素を作成
 */
export function createMockTextElements(count: number): TextElement[] {
  return Array.from({ length: count }, (_, i) =>
    createMockTextElement({
      id: `element-${i + 1}`,
      text: `歌詞 ${i + 1}`,
      startTime: i * 5,
      endTime: (i + 1) * 5,
    })
  );
}

// ============================================================================
// Store Setup Helpers
// ============================================================================

/**
 * プロジェクトストアを初期化してプロジェクトを作成
 */
export function setupProjectStore(projectOverrides?: Partial<Project>): Project {
  resetProjectStore();
  const project = createMockProject(projectOverrides);
  useProjectStore.getState().loadProject(project);
  return project;
}

/**
 * プロジェクトストアにテキスト要素を追加
 */
export function addTestElement(elementOverrides?: Partial<TextElement>): TextElement {
  const element = createMockTextElement(elementOverrides);
  useProjectStore.getState().addElement(element);
  return element;
}

/**
 * プロジェクトストアに複数のテキスト要素を追加
 */
export function addTestElements(count: number): TextElement[] {
  const elements = createMockTextElements(count);
  useProjectStore.getState().addElements(elements);
  return elements;
}

/**
 * タイムラインストアで要素を選択
 */
export function selectTestElement(elementId: string): void {
  useTimelineStore.getState().selectElement(elementId);
}

/**
 * 音声ファイルを設定
 */
export function setTestAudioFile(audioOverrides?: Partial<AudioFile>): AudioFile {
  const audio = createMockAudioFile(audioOverrides);
  useProjectStore.getState().setAudioFile(audio);
  return audio;
}

// ============================================================================
// Custom Render with Providers
// ============================================================================

/**
 * Providerを含むカスタムレンダリング関数
 * 現時点ではReact Contextプロバイダーは不要だが、
 * 将来の拡張性のためにラッパーを提供
 */
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** プロジェクトストアの初期状態 */
  initialProject?: Partial<Project>;
  /** 選択中の要素ID */
  selectedElementId?: string | null;
  /** UIストアの初期状態 */
  initialUIState?: {
    activeModal?: 'none' | 'lyrics-import' | 'export' | 'settings';
    isPanelCollapsed?: boolean;
    isTimelineCollapsed?: boolean;
  };
}

/**
 * ストアを初期化してコンポーネントをレンダリング
 */
export function renderWithProviders(
  ui: ReactElement,
  options: CustomRenderOptions = {}
): RenderResult & {
  getProjectStore: () => ReturnType<typeof useProjectStore.getState>;
  getTimelineStore: () => ReturnType<typeof useTimelineStore.getState>;
  getUIStore: () => ReturnType<typeof useUIStore.getState>;
} {
  const { initialProject, selectedElementId, initialUIState, ...renderOptions } = options;

  // ストアをリセット
  resetAllStores();

  // プロジェクトを初期化
  if (initialProject !== undefined) {
    const project = createMockProject(initialProject);
    useProjectStore.getState().loadProject(project);
  }

  // 選択状態を設定
  if (selectedElementId !== undefined) {
    useTimelineStore.getState().selectElement(selectedElementId);
  }

  // UI状態を設定
  if (initialUIState) {
    if (initialUIState.activeModal) {
      useUIStore.getState().openModal(initialUIState.activeModal);
    }
    if (initialUIState.isPanelCollapsed !== undefined) {
      useUIStore.getState().setPanelCollapsed(initialUIState.isPanelCollapsed);
    }
    if (initialUIState.isTimelineCollapsed !== undefined) {
      if (initialUIState.isTimelineCollapsed) {
        useUIStore.getState().toggleTimelineCollapsed();
      }
    }
  }

  // カスタムラッパー（現時点では直接レンダリング）
  const Wrapper = ({ children }: { children: ReactNode }) => {
    return <>{children}</>;
  };

  const result = render(ui, { wrapper: Wrapper, ...renderOptions });

  return {
    ...result,
    getProjectStore: () => useProjectStore.getState(),
    getTimelineStore: () => useTimelineStore.getState(),
    getUIStore: () => useUIStore.getState(),
  };
}

// ============================================================================
// Assertion Helpers
// ============================================================================

/**
 * プロジェクトストアに要素が存在することを確認
 */
export function expectElementInStore(elementId: string): TextElement {
  const element = useProjectStore.getState().getElementById(elementId);
  if (!element) {
    throw new Error(`Element with id "${elementId}" not found in store`);
  }
  return element;
}

/**
 * プロジェクトストアに要素が存在しないことを確認
 */
export function expectElementNotInStore(elementId: string): void {
  const element = useProjectStore.getState().getElementById(elementId);
  if (element) {
    throw new Error(`Element with id "${elementId}" should not exist in store`);
  }
}

/**
 * 要素が選択されていることを確認
 */
export function expectElementSelected(elementId: string): void {
  const selectedId = useTimelineStore.getState().selectedElementId;
  if (selectedId !== elementId) {
    throw new Error(
      `Expected element "${elementId}" to be selected, but "${selectedId}" is selected`
    );
  }
}

/**
 * 要素が選択されていないことを確認
 */
export function expectNoElementSelected(): void {
  const selectedId = useTimelineStore.getState().selectedElementId;
  if (selectedId !== null) {
    throw new Error(`Expected no element to be selected, but "${selectedId}" is selected`);
  }
}

// ============================================================================
// Time Helpers
// ============================================================================

/**
 * タイムラインの現在時刻を設定
 */
export function setCurrentTime(time: number): void {
  useTimelineStore.getState().setCurrentTime(time);
}

/**
 * 再生を開始
 */
export function startPlayback(): void {
  useTimelineStore.getState().play();
}

/**
 * 再生を停止
 */
export function stopPlayback(): void {
  useTimelineStore.getState().stop();
}

// ============================================================================
// Mock Functions
// ============================================================================

/**
 * Canvas 2D コンテキストのモック
 */
export function createMockCanvas2DContext(): Partial<CanvasRenderingContext2D> {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn(() => ({ width: 100 } as TextMetrics)),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    arc: vi.fn(),
    globalAlpha: 1,
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    font: '16px sans-serif',
    textAlign: 'left' as CanvasTextAlign,
    textBaseline: 'top' as CanvasTextBaseline,
    shadowBlur: 0,
    shadowColor: 'transparent',
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    lineJoin: 'miter' as CanvasLineJoin,
    miterLimit: 10,
  };
}

/**
 * HTMLCanvasElement のモック
 */
export function createMockCanvasElement(): Partial<HTMLCanvasElement> {
  const ctx = createMockCanvas2DContext();
  return {
    getContext: vi.fn(() => ctx) as unknown as HTMLCanvasElement['getContext'],
    width: 1920,
    height: 1080,
    toDataURL: vi.fn(() => 'data:image/png;base64,mock'),
    toBlob: vi.fn((callback) => callback(new Blob())),
  };
}

/**
 * AudioContext のモック
 */
export function createMockAudioContext(): Partial<AudioContext> {
  return {
    createBufferSource: vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      onended: null,
    })),
    createGain: vi.fn(() => ({
      connect: vi.fn(),
      gain: { value: 1 },
    })),
    destination: {} as AudioDestinationNode,
    currentTime: 0,
    state: 'running' as AudioContextState,
    resume: vi.fn(() => Promise.resolve()),
    close: vi.fn(() => Promise.resolve()),
    decodeAudioData: vi.fn(() =>
      Promise.resolve({
        duration: 180,
        numberOfChannels: 2,
        sampleRate: 44100,
        length: 44100 * 180,
        getChannelData: vi.fn(() => new Float32Array(1000)),
      } as unknown as AudioBuffer)
    ),
  };
}

/**
 * FFmpeg のモック
 */
export function createMockFFmpeg() {
  return {
    load: vi.fn(() => Promise.resolve()),
    loaded: true,
    writeFile: vi.fn(() => Promise.resolve()),
    readFile: vi.fn(() => Promise.resolve(new Uint8Array())),
    exec: vi.fn(() => Promise.resolve(0)),
    on: vi.fn(),
    terminate: vi.fn(),
  };
}

// ============================================================================
// Wait Helpers
// ============================================================================

/**
 * 指定時間待機
 */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 次のフレームまで待機
 */
export function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

// ============================================================================
// Export vi for convenience
// ============================================================================

import { vi } from 'vitest';
export { vi };
