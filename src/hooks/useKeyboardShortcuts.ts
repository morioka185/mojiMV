/**
 * useKeyboardShortcuts Hook
 * グローバルキーボードショートカットを管理するカスタムフック
 */

import { useEffect, useCallback, useRef } from 'react';
import { useTimelineStore } from '../stores/timelineStore';
import { useProjectStore } from '../stores/projectStore';
import { useUIStore } from '../stores/uiStore';
import { generateId } from '../utils/id';

// ============================================================================
// Types
// ============================================================================

/**
 * フックのオプション
 */
export interface UseKeyboardShortcutsOptions {
  /** ショートカットを有効にするかどうか */
  enabled?: boolean;
}

/**
 * フックの戻り値
 */
export interface UseKeyboardShortcutsReturn {
  /** ショートカットが有効かどうか */
  isEnabled: boolean;
}

// ============================================================================
// Constants
// ============================================================================

/** シーク時間（秒） */
const SEEK_NORMAL = 1;
const SEEK_FAST = 5;

/** テキスト入力要素のタグ名 */
const INPUT_ELEMENTS = ['INPUT', 'TEXTAREA', 'SELECT'];

/** contentEditable属性を持つ要素かどうかを判定する */
const isContentEditable = (element: Element | null): boolean => {
  if (!element) return false;
  if (typeof element.getAttribute !== 'function') return false;
  return element.getAttribute('contenteditable') === 'true';
};

/** テキスト入力中かどうかを判定する */
const isTypingInInput = (event: KeyboardEvent): boolean => {
  const target = event.target as Element | null;
  if (!target) return false;

  const tagName = target.tagName;
  if (!tagName) return false;

  if (INPUT_ELEMENTS.includes(tagName)) {
    return true;
  }

  if (isContentEditable(target)) {
    return true;
  }

  return false;
};

/** 修飾キーが押されているか判定（Mac: Cmd, Windows/Linux: Ctrl） */
const hasModifierKey = (event: KeyboardEvent): boolean => {
  const isMac =
    typeof navigator !== 'undefined' &&
    (navigator.platform?.toUpperCase().includes('MAC') ||
      navigator.userAgent?.toUpperCase().includes('MAC'));
  return isMac ? event.metaKey : event.ctrlKey;
};

// ============================================================================
// Hook
// ============================================================================

/**
 * グローバルキーボードショートカットを管理するフック
 *
 * @param options - フックのオプション
 * @returns フックの戻り値
 *
 * ## サポートされるショートカット
 *
 * ### 再生
 * - Space: 再生/一時停止切り替え
 * - ArrowLeft: 1秒戻る
 * - ArrowRight: 1秒進む
 * - Shift+ArrowLeft: 5秒戻る
 * - Shift+ArrowRight: 5秒進む
 * - Home: 先頭に移動
 * - End: 末尾に移動
 * - J: 1秒戻る（動画編集風）
 * - K: 一時停止
 * - L: 1秒進む（動画編集風）
 *
 * ### 編集
 * - Delete/Backspace: 選択中の要素を削除
 * - Cmd/Ctrl+A: 全選択
 * - Cmd/Ctrl+C: コピー
 * - Cmd/Ctrl+V: ペースト
 * - Cmd/Ctrl+D: 複製
 *
 * ### タイムライン
 * - =/+: ズームイン
 * - -: ズームアウト
 * - 0: ズームリセット
 * - Tab: 次の要素を選択
 * - Shift+Tab: 前の要素を選択
 *
 * ### UI
 * - Cmd/Ctrl+E: エクスポートモーダル
 * - Cmd/Ctrl+I: 歌詞インポートモーダル
 * - Cmd/Ctrl+/: ショートカット一覧
 * - F1: ショートカット一覧
 * - Escape: モーダルを閉じる / 選択を解除
 */
export function useKeyboardShortcuts(
  options: UseKeyboardShortcutsOptions = {}
): UseKeyboardShortcutsReturn {
  const { enabled = true } = options;

  // Timeline store actions
  const togglePlayPause = useTimelineStore((state) => state.togglePlayPause);
  const pause = useTimelineStore((state) => state.pause);
  const seekForward = useTimelineStore((state) => state.seekForward);
  const seekBackward = useTimelineStore((state) => state.seekBackward);
  const seekToStart = useTimelineStore((state) => state.seekToStart);
  const seekToEnd = useTimelineStore((state) => state.seekToEnd);
  const selectedElementIds = useTimelineStore((state) => state.selectedElementIds);
  const selectElements = useTimelineStore((state) => state.selectElements);
  const selectElement = useTimelineStore((state) => state.selectElement);
  const clearSelection = useTimelineStore((state) => state.clearSelection);
  const zoomIn = useTimelineStore((state) => state.zoomIn);
  const zoomOut = useTimelineStore((state) => state.zoomOut);
  const setZoom = useTimelineStore((state) => state.setZoom);

  // Project store actions
  const project = useProjectStore((state) => state.project);
  const removeElement = useProjectStore((state) => state.removeElement);
  const removeElements = useProjectStore((state) => state.removeElements);
  const duplicateElement = useProjectStore((state) => state.duplicateElement);
  const addElements = useProjectStore((state) => state.addElements);

  // UI store actions
  const openModal = useUIStore((state) => state.openModal);
  const closeModal = useUIStore((state) => state.closeModal);
  const activeModal = useUIStore((state) => state.activeModal);
  const copyToClipboard = useUIStore((state) => state.copyToClipboard);
  const getClipboard = useUIStore((state) => state.getClipboard);

  // Refs for accessing current values in event handler
  const selectedElementIdsRef = useRef(selectedElementIds);
  const activeModalRef = useRef(activeModal);
  const projectRef = useRef(project);

  // Update refs when values change
  useEffect(() => {
    selectedElementIdsRef.current = selectedElementIds;
  }, [selectedElementIds]);

  useEffect(() => {
    activeModalRef.current = activeModal;
  }, [activeModal]);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  /**
   * キーボードイベントハンドラー
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // 入力フィールドでのタイピング中はショートカットを無効化
      if (isTypingInInput(event)) {
        return;
      }

      const { key, shiftKey } = event;
      const hasModifier = hasModifierKey(event);
      const keyLower = key.toLowerCase();

      // ========================================================================
      // Space: 再生/一時停止切り替え
      // ========================================================================
      if (key === ' ' || key === 'Space') {
        event.preventDefault();
        togglePlayPause();
        return;
      }

      // ========================================================================
      // ArrowLeft: 戻る
      // ========================================================================
      if (key === 'ArrowLeft') {
        event.preventDefault();
        if (shiftKey) {
          seekBackward(SEEK_FAST);
        } else {
          seekBackward(SEEK_NORMAL);
        }
        return;
      }

      // ========================================================================
      // ArrowRight: 進む
      // ========================================================================
      if (key === 'ArrowRight') {
        event.preventDefault();
        if (shiftKey) {
          seekForward(SEEK_FAST);
        } else {
          seekForward(SEEK_NORMAL);
        }
        return;
      }

      // ========================================================================
      // Home: 先頭に移動
      // ========================================================================
      if (key === 'Home') {
        event.preventDefault();
        seekToStart();
        return;
      }

      // ========================================================================
      // End: 末尾に移動
      // ========================================================================
      if (key === 'End') {
        event.preventDefault();
        const currentProject = projectRef.current;
        if (currentProject) {
          seekToEnd(currentProject.duration);
        }
        return;
      }

      // ========================================================================
      // J: 戻る（動画編集風）
      // ========================================================================
      if (keyLower === 'j' && !hasModifier) {
        event.preventDefault();
        seekBackward(SEEK_NORMAL);
        return;
      }

      // ========================================================================
      // K: 一時停止（動画編集風）
      // ========================================================================
      if (keyLower === 'k' && !hasModifier) {
        event.preventDefault();
        pause();
        return;
      }

      // ========================================================================
      // L: 進む（動画編集風）
      // ========================================================================
      if (keyLower === 'l' && !hasModifier) {
        event.preventDefault();
        seekForward(SEEK_NORMAL);
        return;
      }

      // ========================================================================
      // Delete / Backspace: 選択中の要素を削除
      // ========================================================================
      if (key === 'Delete' || key === 'Backspace') {
        const currentSelectedIds = selectedElementIdsRef.current;
        if (currentSelectedIds.length > 0) {
          event.preventDefault();
          if (currentSelectedIds.length === 1) {
            removeElement(currentSelectedIds[0]);
          } else {
            removeElements(currentSelectedIds);
          }
          clearSelection();
        }
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+A: 全選択
      // ========================================================================
      if (hasModifier && keyLower === 'a') {
        event.preventDefault();
        const currentProject = projectRef.current;
        if (currentProject && currentProject.elements.length > 0) {
          const allIds = currentProject.elements.map((el) => el.id);
          selectElements(allIds);
        }
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+C: コピー
      // ========================================================================
      if (hasModifier && keyLower === 'c') {
        const currentSelectedIds = selectedElementIdsRef.current;
        const currentProject = projectRef.current;
        if (currentSelectedIds.length > 0 && currentProject) {
          event.preventDefault();
          const selectedElements = currentProject.elements.filter((el) =>
            currentSelectedIds.includes(el.id)
          );
          copyToClipboard(selectedElements);
        }
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+V: ペースト
      // ========================================================================
      if (hasModifier && keyLower === 'v') {
        event.preventDefault();
        const clipboardElements = getClipboard();
        if (clipboardElements.length > 0) {
          // 新しいIDを生成してペースト
          const newElements = clipboardElements.map((el) => ({
            ...el,
            id: generateId(),
            // 少しずらしてペースト
            startTime: el.startTime + 0.5,
            endTime: el.endTime + 0.5,
          }));
          addElements(newElements);
          // ペーストした要素を選択
          selectElements(newElements.map((el) => el.id));
        }
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+D: 選択中の要素を複製
      // ========================================================================
      if (hasModifier && keyLower === 'd') {
        const currentSelectedIds = selectedElementIdsRef.current;
        if (currentSelectedIds.length > 0) {
          event.preventDefault();
          const newElement = duplicateElement(currentSelectedIds[0]);
          if (newElement) {
            selectElement(newElement.id);
          }
        }
        return;
      }

      // ========================================================================
      // = / +: ズームイン
      // ========================================================================
      if ((key === '=' || key === '+') && !hasModifier) {
        event.preventDefault();
        zoomIn();
        return;
      }

      // ========================================================================
      // -: ズームアウト
      // ========================================================================
      if (key === '-' && !hasModifier) {
        event.preventDefault();
        zoomOut();
        return;
      }

      // ========================================================================
      // 0: ズームリセット
      // ========================================================================
      if (key === '0' && !hasModifier) {
        event.preventDefault();
        setZoom(5); // デフォルトズームレベル
        return;
      }

      // ========================================================================
      // Tab: 次の要素を選択 / Shift+Tab: 前の要素を選択
      // ========================================================================
      if (key === 'Tab') {
        const currentProject = projectRef.current;
        if (currentProject && currentProject.elements.length > 0) {
          event.preventDefault();
          const currentSelectedIds = selectedElementIdsRef.current;
          const elements = currentProject.elements;

          if (currentSelectedIds.length === 0) {
            // 何も選択されていない場合は最初の要素を選択
            selectElement(elements[0].id);
          } else {
            // 現在選択中の最初の要素のインデックスを取得
            const currentIndex = elements.findIndex(
              (el) => el.id === currentSelectedIds[0]
            );

            if (shiftKey) {
              // 前の要素を選択
              const prevIndex =
                currentIndex <= 0 ? elements.length - 1 : currentIndex - 1;
              selectElement(elements[prevIndex].id);
            } else {
              // 次の要素を選択
              const nextIndex =
                currentIndex >= elements.length - 1 ? 0 : currentIndex + 1;
              selectElement(elements[nextIndex].id);
            }
          }
        }
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+E: エクスポートモーダルを開く
      // ========================================================================
      if (hasModifier && keyLower === 'e') {
        event.preventDefault();
        openModal('export');
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+I: 歌詞インポートモーダルを開く
      // ========================================================================
      if (hasModifier && keyLower === 'i') {
        event.preventDefault();
        openModal('lyrics-import');
        return;
      }

      // ========================================================================
      // Cmd/Ctrl+/ または ?: ショートカット一覧を開く
      // ========================================================================
      if ((hasModifier && key === '/') || key === '?') {
        event.preventDefault();
        openModal('shortcuts-help');
        return;
      }

      // ========================================================================
      // F1: ショートカット一覧を開く
      // ========================================================================
      if (key === 'F1') {
        event.preventDefault();
        openModal('shortcuts-help');
        return;
      }

      // ========================================================================
      // Escape: モーダルを閉じる / 選択を解除
      // ========================================================================
      if (key === 'Escape') {
        event.preventDefault();
        const currentModal = activeModalRef.current;
        if (currentModal !== 'none') {
          closeModal();
        } else {
          clearSelection();
        }
        return;
      }
    },
    [
      togglePlayPause,
      pause,
      seekForward,
      seekBackward,
      seekToStart,
      seekToEnd,
      removeElement,
      removeElements,
      duplicateElement,
      addElements,
      selectElements,
      selectElement,
      clearSelection,
      zoomIn,
      zoomOut,
      setZoom,
      openModal,
      closeModal,
      copyToClipboard,
      getClipboard,
    ]
  );

  // イベントリスナーの登録・解除
  useEffect(() => {
    if (!enabled) {
      return;
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [enabled, handleKeyDown]);

  return {
    isEnabled: enabled,
  };
}

export default useKeyboardShortcuts;
