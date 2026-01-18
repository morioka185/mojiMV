import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

/**
 * タイムラインの状態
 */
export interface TimelineState {
  /** 現在の再生位置（秒） */
  currentTime: number;
  /** 再生中かどうか */
  isPlaying: boolean;
  /** ズームレベル (1-10, デフォルト5) */
  zoom: number;
  /** 水平スクロール位置（ピクセル） */
  scrollX: number;
  /** 選択中の要素ID（単一選択） */
  selectedElementId: string | null;
  /** 選択中の要素ID配列（複数選択） */
  selectedElementIds: string[];
  /** 1秒あたりのピクセル数（zoom依存） */
  pixelsPerSecond: number;
}

/**
 * タイムラインのアクション
 */
export interface TimelineActions {
  // 再生制御
  /** 再生を開始 */
  play: () => void;
  /** 再生を一時停止 */
  pause: () => void;
  /** 再生/一時停止を切り替え */
  togglePlayPause: () => void;
  /** 停止して先頭に戻る */
  stop: () => void;

  // 時間操作
  /** 現在時間を設定 */
  setCurrentTime: (time: number) => void;
  /** 指定時間にシーク */
  seekTo: (time: number) => void;
  /** 指定秒数だけ前方にシーク */
  seekForward: (seconds: number) => void;
  /** 指定秒数だけ後方にシーク */
  seekBackward: (seconds: number) => void;
  /** 先頭にシーク */
  seekToStart: () => void;
  /** 末尾にシーク */
  seekToEnd: (duration: number) => void;

  // ズーム・スクロール
  /** ズームレベルを設定 */
  setZoom: (zoom: number) => void;
  /** ズームイン */
  zoomIn: () => void;
  /** ズームアウト */
  zoomOut: () => void;
  /** 水平スクロール位置を設定 */
  setScrollX: (scrollX: number) => void;

  // 選択
  /** 要素を選択（nullで選択解除） */
  selectElement: (id: string | null) => void;
  /** 複数要素を選択 */
  selectElements: (ids: string[]) => void;
  /** 選択に要素を追加 */
  addToSelection: (id: string) => void;
  /** 選択から要素を削除 */
  removeFromSelection: (id: string) => void;
  /** 全ての選択を解除 */
  clearSelection: () => void;

  // ヘルパー
  /** 時間をピクセルに変換 */
  timeToPixels: (time: number) => number;
  /** ピクセルを時間に変換 */
  pixelsToTime: (pixels: number) => number;
  /** 要素が選択されているか確認 */
  isElementSelected: (id: string) => boolean;

  // リセット
  /** 状態をリセット */
  reset: () => void;
}

// ============================================================================
// Constants
// ============================================================================

/** ズームレベルごとのピクセル/秒のマッピング */
export const ZOOM_LEVELS: Record<number, number> = {
  1: 50, // 1秒 = 50px
  2: 75,
  3: 100,
  4: 150,
  5: 200, // デフォルト
  6: 300,
  7: 400,
  8: 500,
  9: 750,
  10: 1000, // 1秒 = 1000px
};

/** 最小ズームレベル */
export const MIN_ZOOM = 1;

/** 最大ズームレベル */
export const MAX_ZOOM = 10;

/** デフォルトズームレベル */
export const DEFAULT_ZOOM = 5;

/** デフォルトの動画長さ（秒） - projectStoreがない場合のフォールバック */
const DEFAULT_DURATION = 300;

// ============================================================================
// Initial State
// ============================================================================

const initialState: TimelineState = {
  currentTime: 0,
  isPlaying: false,
  zoom: DEFAULT_ZOOM,
  scrollX: 0,
  selectedElementId: null,
  selectedElementIds: [],
  pixelsPerSecond: ZOOM_LEVELS[DEFAULT_ZOOM],
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 時間を有効な範囲（0〜duration）にクランプする
 */
const clampTime = (time: number, duration: number = DEFAULT_DURATION): number => {
  return Math.max(0, Math.min(time, duration));
};

/**
 * ズームレベルを有効な範囲（1〜10）にクランプする
 */
const clampZoom = (zoom: number): number => {
  return Math.max(MIN_ZOOM, Math.min(zoom, MAX_ZOOM));
};

// ============================================================================
// Store
// ============================================================================

export const useTimelineStore = create<TimelineState & TimelineActions>()(
  subscribeWithSelector((set, get) => ({
    // 初期状態
    ...initialState,

    // ========================================================================
    // 再生制御
    // ========================================================================

    play: () => {
      set({ isPlaying: true });
    },

    pause: () => {
      set({ isPlaying: false });
    },

    togglePlayPause: () => {
      set((state) => ({ isPlaying: !state.isPlaying }));
    },

    stop: () => {
      set({ isPlaying: false, currentTime: 0 });
    },

    // ========================================================================
    // 時間操作
    // ========================================================================

    setCurrentTime: (time: number) => {
      const clampedTime = clampTime(time);
      set({ currentTime: clampedTime });
    },

    seekTo: (time: number) => {
      // seekTo時はisPlayingを変更しない
      const clampedTime = clampTime(time);
      set({ currentTime: clampedTime });
    },

    seekForward: (seconds: number) => {
      const { currentTime } = get();
      const newTime = clampTime(currentTime + seconds);
      set({ currentTime: newTime });
    },

    seekBackward: (seconds: number) => {
      const { currentTime } = get();
      const newTime = clampTime(currentTime - seconds);
      set({ currentTime: newTime });
    },

    seekToStart: () => {
      set({ currentTime: 0 });
    },

    seekToEnd: (duration: number) => {
      set({ currentTime: duration });
    },

    // ========================================================================
    // ズーム・スクロール
    // ========================================================================

    setZoom: (zoom: number) => {
      const clampedZoom = clampZoom(zoom);
      set({
        zoom: clampedZoom,
        pixelsPerSecond: ZOOM_LEVELS[clampedZoom],
      });
    },

    zoomIn: () => {
      const { zoom } = get();
      const newZoom = clampZoom(zoom + 1);
      set({
        zoom: newZoom,
        pixelsPerSecond: ZOOM_LEVELS[newZoom],
      });
    },

    zoomOut: () => {
      const { zoom } = get();
      const newZoom = clampZoom(zoom - 1);
      set({
        zoom: newZoom,
        pixelsPerSecond: ZOOM_LEVELS[newZoom],
      });
    },

    setScrollX: (scrollX: number) => {
      // スクロール位置は0以上に制限
      set({ scrollX: Math.max(0, scrollX) });
    },

    // ========================================================================
    // 選択
    // ========================================================================

    selectElement: (id: string | null) => {
      if (id === null) {
        set({
          selectedElementId: null,
          selectedElementIds: [],
        });
      } else {
        set({
          selectedElementId: id,
          selectedElementIds: [id],
        });
      }
    },

    selectElements: (ids: string[]) => {
      set({
        selectedElementId: ids.length > 0 ? ids[0] : null,
        selectedElementIds: ids,
      });
    },

    addToSelection: (id: string) => {
      const { selectedElementIds } = get();
      if (!selectedElementIds.includes(id)) {
        const newIds = [...selectedElementIds, id];
        set({
          selectedElementId: newIds[0],
          selectedElementIds: newIds,
        });
      }
    },

    removeFromSelection: (id: string) => {
      const { selectedElementIds } = get();
      const newIds = selectedElementIds.filter((elementId) => elementId !== id);
      set({
        selectedElementId: newIds.length > 0 ? newIds[0] : null,
        selectedElementIds: newIds,
      });
    },

    clearSelection: () => {
      set({
        selectedElementId: null,
        selectedElementIds: [],
      });
    },

    // ========================================================================
    // ヘルパー
    // ========================================================================

    timeToPixels: (time: number) => {
      const { pixelsPerSecond } = get();
      return time * pixelsPerSecond;
    },

    pixelsToTime: (pixels: number) => {
      const { pixelsPerSecond } = get();
      return pixels / pixelsPerSecond;
    },

    isElementSelected: (id: string) => {
      const { selectedElementIds } = get();
      return selectedElementIds.includes(id);
    },

    // ========================================================================
    // リセット
    // ========================================================================

    reset: () => {
      set(initialState);
    },
  }))
);

// ============================================================================
// Selectors
// ============================================================================

/** 現在の再生位置を取得するセレクタ */
export const selectCurrentTime = (state: TimelineState): number => state.currentTime;

/** 再生中かどうかを取得するセレクタ */
export const selectIsPlaying = (state: TimelineState): boolean => state.isPlaying;

/** ズームレベルを取得するセレクタ */
export const selectZoom = (state: TimelineState): number => state.zoom;

/** 水平スクロール位置を取得するセレクタ */
export const selectScrollX = (state: TimelineState): number => state.scrollX;

/** 選択中の要素IDを取得するセレクタ */
export const selectSelectedElementId = (state: TimelineState): string | null =>
  state.selectedElementId;

/** 選択中の要素ID配列を取得するセレクタ */
export const selectSelectedElementIds = (state: TimelineState): string[] =>
  state.selectedElementIds;

/** 1秒あたりのピクセル数を取得するセレクタ */
export const selectPixelsPerSecond = (state: TimelineState): number => state.pixelsPerSecond;
