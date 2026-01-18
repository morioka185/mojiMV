/**
 * UI状態管理ストア
 * モーダル、パネル、タイムライン、ドラッグ、通知などのUI状態を管理します
 */

import { create } from 'zustand';
import { generateId } from '../utils/id';
import type { TextElement } from '../types';

// ============================================================================
// Types
// ============================================================================

/**
 * モーダルの種類
 */
export type ModalType =
  | 'none'
  | 'lyrics-import'
  | 'export'
  | 'settings'
  | 'project-save'
  | 'project-load'
  | 'confirm'
  | 'shortcuts-help';

/**
 * パネルの種類
 */
export type PanelType = 'text-editor' | 'animation' | 'style';

/**
 * 確認ダイアログの設定
 */
export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  variant?: 'default' | 'danger';
}

/**
 * 通知
 */
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  duration?: number; // ms, undefinedなら自動消去なし
}

/**
 * ドラッグの種類
 */
export type DragType = 'element' | 'playhead' | 'resize-start' | 'resize-end' | null;

/**
 * UI状態
 */
export interface UIState {
  // モーダル
  activeModal: ModalType;
  confirmDialog: ConfirmDialogConfig | null;

  // 右サイドパネル
  activePanel: PanelType;
  isPanelCollapsed: boolean;

  // タイムライン
  isTimelineCollapsed: boolean;
  timelineHeight: number; // ピクセル

  // ドラッグ状態
  isDragging: boolean;
  dragType: DragType;
  dragElementId: string | null;

  // スナップ
  isSnapEnabled: boolean;
  snapInterval: number; // 秒

  // 通知/トースト
  notifications: Notification[];

  // その他
  isLoading: boolean;
  loadingMessage: string;

  // クリップボード
  clipboard: TextElement[];
}

/**
 * UIアクション
 */
export interface UIActions {
  // モーダル
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  showConfirmDialog: (config: ConfirmDialogConfig) => void;
  closeConfirmDialog: () => void;

  // パネル
  setActivePanel: (panel: PanelType) => void;
  togglePanelCollapsed: () => void;
  setPanelCollapsed: (collapsed: boolean) => void;

  // タイムライン
  toggleTimelineCollapsed: () => void;
  setTimelineHeight: (height: number) => void;

  // ドラッグ
  startDrag: (type: DragType, elementId?: string) => void;
  endDrag: () => void;

  // スナップ
  toggleSnap: () => void;
  setSnapInterval: (interval: number) => void;

  // 通知
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // ローディング
  setLoading: (isLoading: boolean, message?: string) => void;

  // クリップボード
  copyToClipboard: (elements: TextElement[]) => void;
  getClipboard: () => TextElement[];
  clearClipboard: () => void;

  // リセット
  reset: () => void;
}

// ============================================================================
// Constants
// ============================================================================

const DEFAULT_TIMELINE_HEIGHT = 200;
const DEFAULT_SNAP_INTERVAL = 0.1; // 0.1秒
const MIN_TIMELINE_HEIGHT = 100;
const MAX_TIMELINE_HEIGHT = 500;

/**
 * 初期状態
 */
const initialState: UIState = {
  activeModal: 'none',
  confirmDialog: null,
  activePanel: 'text-editor',
  isPanelCollapsed: false,
  isTimelineCollapsed: false,
  timelineHeight: DEFAULT_TIMELINE_HEIGHT,
  isDragging: false,
  dragType: null,
  dragElementId: null,
  isSnapEnabled: true,
  snapInterval: DEFAULT_SNAP_INTERVAL,
  notifications: [],
  isLoading: false,
  loadingMessage: '',
  clipboard: [],
};

// ============================================================================
// Store
// ============================================================================

export const useUIStore = create<UIState & UIActions>()((set, get) => ({
  // 初期状態
  ...initialState,

  // モーダル操作
  openModal: (modal: ModalType) => {
    set({ activeModal: modal });
  },

  closeModal: () => {
    set({ activeModal: 'none' });
  },

  showConfirmDialog: (config: ConfirmDialogConfig) => {
    set({
      activeModal: 'confirm',
      confirmDialog: config,
    });
  },

  closeConfirmDialog: () => {
    set({
      activeModal: 'none',
      confirmDialog: null,
    });
  },

  // パネル操作
  setActivePanel: (panel: PanelType) => {
    set({ activePanel: panel });
  },

  togglePanelCollapsed: () => {
    set((state) => ({ isPanelCollapsed: !state.isPanelCollapsed }));
  },

  setPanelCollapsed: (collapsed: boolean) => {
    set({ isPanelCollapsed: collapsed });
  },

  // タイムライン操作
  toggleTimelineCollapsed: () => {
    set((state) => ({ isTimelineCollapsed: !state.isTimelineCollapsed }));
  },

  setTimelineHeight: (height: number) => {
    // 高さの制限を適用
    const clampedHeight = Math.max(MIN_TIMELINE_HEIGHT, Math.min(MAX_TIMELINE_HEIGHT, height));
    set({ timelineHeight: clampedHeight });
  },

  // ドラッグ操作
  startDrag: (type: DragType, elementId?: string) => {
    set({
      isDragging: true,
      dragType: type,
      dragElementId: elementId ?? null,
    });
  },

  endDrag: () => {
    set({
      isDragging: false,
      dragType: null,
      dragElementId: null,
    });
  },

  // スナップ操作
  toggleSnap: () => {
    set((state) => ({ isSnapEnabled: !state.isSnapEnabled }));
  },

  setSnapInterval: (interval: number) => {
    // 0より大きい値のみ許可
    if (interval > 0) {
      set({ snapInterval: interval });
    }
  },

  // 通知操作
  addNotification: (notification: Omit<Notification, 'id'>) => {
    const newNotification: Notification = {
      ...notification,
      id: generateId(),
    };
    set((state) => ({
      notifications: [...state.notifications, newNotification],
    }));

    // 自動消去が設定されている場合
    if (notification.duration !== undefined && notification.duration > 0) {
      setTimeout(() => {
        get().removeNotification(newNotification.id);
      }, notification.duration);
    }
  },

  removeNotification: (id: string) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotifications: () => {
    set({ notifications: [] });
  },

  // ローディング操作
  setLoading: (isLoading: boolean, message?: string) => {
    set({
      isLoading,
      loadingMessage: message ?? '',
    });
  },

  // クリップボード操作
  copyToClipboard: (elements: TextElement[]) => {
    set({ clipboard: [...elements] });
  },

  getClipboard: () => {
    return get().clipboard;
  },

  clearClipboard: () => {
    set({ clipboard: [] });
  },

  // リセット
  reset: () => {
    set(initialState);
  },
}));

// ============================================================================
// Selectors
// ============================================================================

export const selectActiveModal = (state: UIState): ModalType => state.activeModal;
export const selectConfirmDialog = (state: UIState): ConfirmDialogConfig | null => state.confirmDialog;
export const selectActivePanel = (state: UIState): PanelType => state.activePanel;
export const selectIsPanelCollapsed = (state: UIState): boolean => state.isPanelCollapsed;
export const selectIsTimelineCollapsed = (state: UIState): boolean => state.isTimelineCollapsed;
export const selectTimelineHeight = (state: UIState): number => state.timelineHeight;
export const selectIsDragging = (state: UIState): boolean => state.isDragging;
export const selectDragType = (state: UIState): DragType => state.dragType;
export const selectDragElementId = (state: UIState): string | null => state.dragElementId;
export const selectIsSnapEnabled = (state: UIState): boolean => state.isSnapEnabled;
export const selectSnapInterval = (state: UIState): number => state.snapInterval;
export const selectNotifications = (state: UIState): Notification[] => state.notifications;
export const selectIsLoading = (state: UIState): boolean => state.isLoading;
export const selectLoadingMessage = (state: UIState): string => state.loadingMessage;

// ============================================================================
// Hooks for Auto-Remove Notification (to be used in React components)
// ============================================================================

/**
 * 通知の自動消去用hook
 * Reactコンポーネント内でuseEffectと共に使用してください
 *
 * @example
 * ```tsx
 * import { useEffect } from 'react';
 * import { useUIStore, useAutoRemoveNotification } from '../stores/uiStore';
 *
 * function NotificationItem({ notification }) {
 *   const removeNotification = useUIStore((state) => state.removeNotification);
 *
 *   useEffect(() => {
 *     if (notification.duration) {
 *       const timer = setTimeout(() => {
 *         removeNotification(notification.id);
 *       }, notification.duration);
 *       return () => clearTimeout(timer);
 *     }
 *   }, [notification.id, notification.duration, removeNotification]);
 *
 *   return <div>{notification.message}</div>;
 * }
 * ```
 */
export function useAutoRemoveNotification(_id: string, _duration: number | undefined): void {
  // このhookは実際にはReactコンポーネント内でuseEffectを使って実装します
  // ストア内でsetTimeoutを使って自動消去を実装しているため、
  // このhookはオプションとして提供されます
  // 使用例はJSDocを参照してください
}

// ============================================================================
// Constants Export
// ============================================================================

export { DEFAULT_TIMELINE_HEIGHT, DEFAULT_SNAP_INTERVAL, MIN_TIMELINE_HEIGHT, MAX_TIMELINE_HEIGHT };
