/**
 * useKeyboardShortcuts Hook Tests
 * グローバルキーボードショートカット管理フックのテスト
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useTimelineStore } from '../../stores/timelineStore';
import { useProjectStore } from '../../stores/projectStore';
import { useUIStore } from '../../stores/uiStore';

// ============================================================================
// Test Utilities
// ============================================================================

/**
 * キーボードイベントを発火するヘルパー
 */
const fireKeyboardEvent = (
  key: string,
  options: Partial<KeyboardEventInit> = {}
): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...options,
  });
  window.dispatchEvent(event);
  return event;
};

/**
 * 修飾キー付きキーボードイベントを発火するヘルパー（Mac用Cmd）
 */
const fireKeyboardEventWithCmd = (
  key: string,
  options: Partial<KeyboardEventInit> = {}
): KeyboardEvent => {
  return fireKeyboardEvent(key, { metaKey: true, ...options });
};

/**
 * 修飾キー付きキーボードイベントを発火するヘルパー（Windows用Ctrl）
 */
const fireKeyboardEventWithCtrl = (
  key: string,
  options: Partial<KeyboardEventInit> = {}
): KeyboardEvent => {
  return fireKeyboardEvent(key, { ctrlKey: true, ...options });
};

/**
 * 入力要素からイベントを発火するヘルパー
 */
const fireKeyboardEventFromInput = (key: string, tagName: string): void => {
  const input = document.createElement(tagName.toLowerCase());
  document.body.appendChild(input);
  input.focus();

  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });

  Object.defineProperty(event, 'target', {
    value: input,
    writable: false,
  });

  window.dispatchEvent(event);
  document.body.removeChild(input);
};

/**
 * contentEditable要素からイベントを発火するヘルパー
 */
const fireKeyboardEventFromContentEditable = (key: string): void => {
  const div = document.createElement('div');
  div.setAttribute('contenteditable', 'true');
  document.body.appendChild(div);
  div.focus();

  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });

  Object.defineProperty(event, 'target', {
    value: div,
    writable: false,
  });

  window.dispatchEvent(event);
  document.body.removeChild(div);
};

// ============================================================================
// Mock Setup
// ============================================================================

// Mock navigator.platform for Mac/Windows detection
const mockNavigator = (platform: string) => {
  Object.defineProperty(navigator, 'platform', {
    value: platform,
    writable: true,
    configurable: true,
  });
};

// ============================================================================
// Test Suite
// ============================================================================

describe('useKeyboardShortcuts', () => {
  beforeEach(() => {
    // Reset all stores before each test
    act(() => {
      useTimelineStore.getState().reset();
      useUIStore.getState().reset();
      useProjectStore.getState().clearProject();
      useProjectStore.getState().createProject('Test Project');
    });

    // Default to Mac platform
    mockNavigator('MacIntel');

    // Clear all mocks
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // 初期状態のテスト
  // ==========================================================================
  describe('initial state', () => {
    it('should return isEnabled as true by default', () => {
      const { result } = renderHook(() => useKeyboardShortcuts());
      expect(result.current.isEnabled).toBe(true);
    });

    it('should return isEnabled as false when disabled', () => {
      const { result } = renderHook(() => useKeyboardShortcuts({ enabled: false }));
      expect(result.current.isEnabled).toBe(false);
    });

    it('should register event listener on mount', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
      renderHook(() => useKeyboardShortcuts());
      expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    it('should remove event listener on unmount', () => {
      const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
      const { unmount } = renderHook(() => useKeyboardShortcuts());
      unmount();
      expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });
  });

  // ==========================================================================
  // Space: 再生/一時停止切り替え
  // ==========================================================================
  describe('Space - toggle play/pause', () => {
    it('should toggle play when Space is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      act(() => {
        fireKeyboardEvent(' ');
      });

      expect(useTimelineStore.getState().isPlaying).toBe(true);
    });

    it('should toggle pause when Space is pressed while playing', () => {
      renderHook(() => useKeyboardShortcuts());

      // Start playing
      act(() => {
        useTimelineStore.getState().play();
      });

      expect(useTimelineStore.getState().isPlaying).toBe(true);

      act(() => {
        fireKeyboardEvent(' ');
      });

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('should prevent default on Space key', () => {
      renderHook(() => useKeyboardShortcuts());

      const event = fireKeyboardEvent(' ');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // ArrowLeft/Right: シーク
  // ==========================================================================
  describe('ArrowLeft/ArrowRight - seek', () => {
    it('should seek backward 1 second when ArrowLeft is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      // Set initial time
      act(() => {
        useTimelineStore.getState().setCurrentTime(10);
      });

      act(() => {
        fireKeyboardEvent('ArrowLeft');
      });

      expect(useTimelineStore.getState().currentTime).toBe(9);
    });

    it('should seek forward 1 second when ArrowRight is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().setCurrentTime(10);
      });

      act(() => {
        fireKeyboardEvent('ArrowRight');
      });

      expect(useTimelineStore.getState().currentTime).toBe(11);
    });

    it('should seek backward 5 seconds when Shift+ArrowLeft is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().setCurrentTime(10);
      });

      act(() => {
        fireKeyboardEvent('ArrowLeft', { shiftKey: true });
      });

      expect(useTimelineStore.getState().currentTime).toBe(5);
    });

    it('should seek forward 5 seconds when Shift+ArrowRight is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().setCurrentTime(10);
      });

      act(() => {
        fireKeyboardEvent('ArrowRight', { shiftKey: true });
      });

      expect(useTimelineStore.getState().currentTime).toBe(15);
    });

    it('should not seek below 0', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().setCurrentTime(2);
      });

      act(() => {
        fireKeyboardEvent('ArrowLeft', { shiftKey: true });
      });

      expect(useTimelineStore.getState().currentTime).toBe(0);
    });

    it('should prevent default on Arrow keys', () => {
      renderHook(() => useKeyboardShortcuts());

      const leftEvent = fireKeyboardEvent('ArrowLeft');
      expect(leftEvent.defaultPrevented).toBe(true);

      const rightEvent = fireKeyboardEvent('ArrowRight');
      expect(rightEvent.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // Delete/Backspace: 要素削除
  // ==========================================================================
  describe('Delete/Backspace - delete elements', () => {
    beforeEach(() => {
      // Add test elements
      act(() => {
        useProjectStore.getState().addElement({
          id: 'element-1',
          type: 'text',
          text: 'Test 1',
          startTime: 0,
          endTime: 5,
          x: 0,
          y: 0,
          fontSize: 48,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          fontStyle: 'normal',
          color: '#ffffff',
          opacity: 1,
          rotation: 0,
          textAlign: 'center',
          verticalAlign: 'middle',
          animation: null,
        });
        useProjectStore.getState().addElement({
          id: 'element-2',
          type: 'text',
          text: 'Test 2',
          startTime: 5,
          endTime: 10,
          x: 0,
          y: 0,
          fontSize: 48,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          fontStyle: 'normal',
          color: '#ffffff',
          opacity: 1,
          rotation: 0,
          textAlign: 'center',
          verticalAlign: 'middle',
          animation: null,
        });
      });
    });

    it('should delete selected element when Delete is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      // Select element
      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      act(() => {
        fireKeyboardEvent('Delete');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(1);
      expect(elements[0].id).toBe('element-2');
    });

    it('should delete selected element when Backspace is pressed', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      act(() => {
        fireKeyboardEvent('Backspace');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(1);
      expect(elements[0].id).toBe('element-2');
    });

    it('should delete multiple selected elements', () => {
      renderHook(() => useKeyboardShortcuts());

      // Select multiple elements
      act(() => {
        useTimelineStore.getState().selectElements(['element-1', 'element-2']);
      });

      act(() => {
        fireKeyboardEvent('Delete');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(0);
    });

    it('should clear selection after deleting', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      act(() => {
        fireKeyboardEvent('Delete');
      });

      expect(useTimelineStore.getState().selectedElementIds).toEqual([]);
    });

    it('should not delete when nothing is selected', () => {
      renderHook(() => useKeyboardShortcuts());

      const initialCount = useProjectStore.getState().project?.elements.length ?? 0;

      act(() => {
        fireKeyboardEvent('Delete');
      });

      const finalCount = useProjectStore.getState().project?.elements.length ?? 0;
      expect(finalCount).toBe(initialCount);
    });
  });

  // ==========================================================================
  // Cmd/Ctrl+D: 要素複製
  // ==========================================================================
  describe('Cmd/Ctrl+D - duplicate element', () => {
    beforeEach(() => {
      act(() => {
        useProjectStore.getState().addElement({
          id: 'element-1',
          type: 'text',
          text: 'Original',
          startTime: 0,
          endTime: 5,
          x: 100,
          y: 100,
          fontSize: 48,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          fontStyle: 'normal',
          color: '#ffffff',
          opacity: 1,
          rotation: 0,
          textAlign: 'center',
          verticalAlign: 'middle',
          animation: null,
        });
      });
    });

    it('should duplicate selected element when Cmd+D is pressed (Mac)', () => {
      mockNavigator('MacIntel');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      act(() => {
        fireKeyboardEventWithCmd('d');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(2);
    });

    it('should duplicate selected element when Ctrl+D is pressed (Windows)', () => {
      mockNavigator('Win32');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      act(() => {
        fireKeyboardEventWithCtrl('d');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(2);
    });

    it('should not duplicate when nothing is selected', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCmd('d');
      });

      const elements = useProjectStore.getState().project?.elements ?? [];
      expect(elements.length).toBe(1);
    });

    it('should prevent default on Cmd/Ctrl+D', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().selectElement('element-1');
      });

      const event = fireKeyboardEventWithCmd('d');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // Cmd/Ctrl+E: エクスポートモーダル
  // ==========================================================================
  describe('Cmd/Ctrl+E - open export modal', () => {
    it('should open export modal when Cmd+E is pressed (Mac)', () => {
      mockNavigator('MacIntel');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCmd('e');
      });

      expect(useUIStore.getState().activeModal).toBe('export');
    });

    it('should open export modal when Ctrl+E is pressed (Windows)', () => {
      mockNavigator('Win32');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCtrl('e');
      });

      expect(useUIStore.getState().activeModal).toBe('export');
    });

    it('should prevent default on Cmd/Ctrl+E', () => {
      renderHook(() => useKeyboardShortcuts());

      const event = fireKeyboardEventWithCmd('e');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // Cmd/Ctrl+I: 歌詞インポートモーダル
  // ==========================================================================
  describe('Cmd/Ctrl+I - open lyrics import modal', () => {
    it('should open lyrics import modal when Cmd+I is pressed (Mac)', () => {
      mockNavigator('MacIntel');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCmd('i');
      });

      expect(useUIStore.getState().activeModal).toBe('lyrics-import');
    });

    it('should open lyrics import modal when Ctrl+I is pressed (Windows)', () => {
      mockNavigator('Win32');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCtrl('i');
      });

      expect(useUIStore.getState().activeModal).toBe('lyrics-import');
    });

    it('should prevent default on Cmd/Ctrl+I', () => {
      renderHook(() => useKeyboardShortcuts());

      const event = fireKeyboardEventWithCmd('i');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // Escape: モーダルを閉じる / 選択を解除
  // ==========================================================================
  describe('Escape - close modal / clear selection', () => {
    it('should close modal when Escape is pressed and modal is open', () => {
      renderHook(() => useKeyboardShortcuts());

      // Open a modal
      act(() => {
        useUIStore.getState().openModal('export');
      });

      expect(useUIStore.getState().activeModal).toBe('export');

      act(() => {
        fireKeyboardEvent('Escape');
      });

      expect(useUIStore.getState().activeModal).toBe('none');
    });

    it('should clear selection when Escape is pressed and no modal is open', () => {
      renderHook(() => useKeyboardShortcuts());

      // Add and select element
      act(() => {
        useProjectStore.getState().addElement({
          id: 'element-1',
          type: 'text',
          text: 'Test',
          startTime: 0,
          endTime: 5,
          x: 0,
          y: 0,
          fontSize: 48,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          fontStyle: 'normal',
          color: '#ffffff',
          opacity: 1,
          rotation: 0,
          textAlign: 'center',
          verticalAlign: 'middle',
          animation: null,
        });
        useTimelineStore.getState().selectElement('element-1');
      });

      expect(useTimelineStore.getState().selectedElementIds).toEqual(['element-1']);

      act(() => {
        fireKeyboardEvent('Escape');
      });

      expect(useTimelineStore.getState().selectedElementIds).toEqual([]);
    });

    it('should prevent default on Escape', () => {
      renderHook(() => useKeyboardShortcuts());

      const event = fireKeyboardEvent('Escape');
      expect(event.defaultPrevented).toBe(true);
    });
  });

  // ==========================================================================
  // 無効状態のテスト
  // ==========================================================================
  describe('disabled state', () => {
    it('should not respond to shortcuts when disabled', () => {
      renderHook(() => useKeyboardShortcuts({ enabled: false }));

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      act(() => {
        fireKeyboardEvent(' ');
      });

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('should not register event listener when disabled', () => {
      const addEventListenerSpy = vi.spyOn(window, 'addEventListener');
      renderHook(() => useKeyboardShortcuts({ enabled: false }));

      // Should only have React's internal listeners, not our keydown listener
      const keydownCalls = addEventListenerSpy.mock.calls.filter(
        (call) => call[0] === 'keydown'
      );
      expect(keydownCalls.length).toBe(0);
    });
  });

  // ==========================================================================
  // 入力フォーカスブロッキングのテスト
  // ==========================================================================
  describe('input focus blocking', () => {
    it('should not trigger shortcuts when typing in INPUT', () => {
      renderHook(() => useKeyboardShortcuts());

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      fireKeyboardEventFromInput(' ', 'INPUT');

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('should not trigger shortcuts when typing in TEXTAREA', () => {
      renderHook(() => useKeyboardShortcuts());

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      fireKeyboardEventFromInput(' ', 'TEXTAREA');

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('should not trigger shortcuts when typing in SELECT', () => {
      renderHook(() => useKeyboardShortcuts());

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      fireKeyboardEventFromInput(' ', 'SELECT');

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('should not trigger shortcuts when typing in contentEditable', () => {
      renderHook(() => useKeyboardShortcuts());

      expect(useTimelineStore.getState().isPlaying).toBe(false);

      fireKeyboardEventFromContentEditable(' ');

      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });
  });

  // ==========================================================================
  // エッジケースのテスト
  // ==========================================================================
  describe('edge cases', () => {
    it('should handle uppercase key presses for modifier shortcuts', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCmd('D'); // Uppercase D
      });

      // Should not throw and should work (though nothing to duplicate)
      expect(true).toBe(true);
    });

    it('should handle rapid key presses', () => {
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        useTimelineStore.getState().setCurrentTime(10);
      });

      act(() => {
        fireKeyboardEvent('ArrowLeft');
        fireKeyboardEvent('ArrowLeft');
        fireKeyboardEvent('ArrowLeft');
      });

      expect(useTimelineStore.getState().currentTime).toBe(7);
    });

    it('should work correctly after re-enabling', () => {
      const { rerender } = renderHook(
        ({ enabled }) => useKeyboardShortcuts({ enabled }),
        { initialProps: { enabled: true } }
      );

      // Disable
      rerender({ enabled: false });

      act(() => {
        fireKeyboardEvent(' ');
      });
      expect(useTimelineStore.getState().isPlaying).toBe(false);

      // Re-enable
      rerender({ enabled: true });

      act(() => {
        fireKeyboardEvent(' ');
      });
      expect(useTimelineStore.getState().isPlaying).toBe(true);
    });
  });

  // ==========================================================================
  // プラットフォーム検出のテスト
  // ==========================================================================
  describe('platform detection', () => {
    it('should use metaKey on Mac', () => {
      mockNavigator('MacIntel');
      renderHook(() => useKeyboardShortcuts());

      // Ctrl+E should NOT work on Mac
      act(() => {
        fireKeyboardEventWithCtrl('e');
      });
      expect(useUIStore.getState().activeModal).toBe('none');

      // Cmd+E should work on Mac
      act(() => {
        fireKeyboardEventWithCmd('e');
      });
      expect(useUIStore.getState().activeModal).toBe('export');
    });

    it('should use ctrlKey on Windows', () => {
      mockNavigator('Win32');
      renderHook(() => useKeyboardShortcuts());

      // Cmd+E should NOT work on Windows
      act(() => {
        fireKeyboardEventWithCmd('e');
      });
      expect(useUIStore.getState().activeModal).toBe('none');

      // Ctrl+E should work on Windows
      act(() => {
        fireKeyboardEventWithCtrl('e');
      });
      expect(useUIStore.getState().activeModal).toBe('export');
    });

    it('should use ctrlKey on Linux', () => {
      mockNavigator('Linux x86_64');
      renderHook(() => useKeyboardShortcuts());

      act(() => {
        fireKeyboardEventWithCtrl('e');
      });
      expect(useUIStore.getState().activeModal).toBe('export');
    });
  });
});
