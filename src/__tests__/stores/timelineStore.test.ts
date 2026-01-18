import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import {
  useTimelineStore,
  ZOOM_LEVELS,
  MIN_ZOOM,
  MAX_ZOOM,
  DEFAULT_ZOOM,
  selectCurrentTime,
  selectIsPlaying,
  selectZoom,
  selectScrollX,
  selectSelectedElementId,
  selectSelectedElementIds,
  selectPixelsPerSecond,
} from '../../stores/timelineStore';

describe('timelineStore', () => {
  beforeEach(() => {
    // 各テストの前に状態をリセット
    act(() => {
      useTimelineStore.getState().reset();
    });
  });

  // ==========================================================================
  // 初期状態のテスト
  // ==========================================================================
  describe('initial state', () => {
    it('should have correct initial values', () => {
      const state = useTimelineStore.getState();

      expect(state.currentTime).toBe(0);
      expect(state.isPlaying).toBe(false);
      expect(state.zoom).toBe(DEFAULT_ZOOM);
      expect(state.scrollX).toBe(0);
      expect(state.selectedElementId).toBeNull();
      expect(state.selectedElementIds).toEqual([]);
      expect(state.pixelsPerSecond).toBe(ZOOM_LEVELS[DEFAULT_ZOOM]);
    });
  });

  // ==========================================================================
  // 再生制御のテスト
  // ==========================================================================
  describe('playback control', () => {
    describe('play', () => {
      it('should set isPlaying to true', () => {
        const { play } = useTimelineStore.getState();

        act(() => {
          play();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(true);
      });
    });

    describe('pause', () => {
      it('should set isPlaying to false', () => {
        const { play, pause } = useTimelineStore.getState();

        act(() => {
          play();
          pause();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(false);
      });
    });

    describe('togglePlayPause', () => {
      it('should toggle isPlaying from false to true', () => {
        const { togglePlayPause } = useTimelineStore.getState();

        act(() => {
          togglePlayPause();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(true);
      });

      it('should toggle isPlaying from true to false', () => {
        const { play, togglePlayPause } = useTimelineStore.getState();

        act(() => {
          play();
          togglePlayPause();
        });

        expect(useTimelineStore.getState().isPlaying).toBe(false);
      });
    });

    describe('stop', () => {
      it('should set isPlaying to false and currentTime to 0', () => {
        const { play, setCurrentTime, stop } = useTimelineStore.getState();

        act(() => {
          play();
          setCurrentTime(10);
          stop();
        });

        const state = useTimelineStore.getState();
        expect(state.isPlaying).toBe(false);
        expect(state.currentTime).toBe(0);
      });
    });
  });

  // ==========================================================================
  // 時間操作のテスト
  // ==========================================================================
  describe('time operations', () => {
    describe('setCurrentTime', () => {
      it('should set current time', () => {
        const { setCurrentTime } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(5);
        });

        expect(useTimelineStore.getState().currentTime).toBe(5);
      });

      it('should clamp negative time to 0', () => {
        const { setCurrentTime } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(-5);
        });

        expect(useTimelineStore.getState().currentTime).toBe(0);
      });

      it('should clamp time exceeding duration', () => {
        const { setCurrentTime } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(1000);
        });

        // DEFAULT_DURATION = 300
        expect(useTimelineStore.getState().currentTime).toBe(300);
      });
    });

    describe('seekTo', () => {
      it('should seek to specified time', () => {
        const { seekTo } = useTimelineStore.getState();

        act(() => {
          seekTo(15);
        });

        expect(useTimelineStore.getState().currentTime).toBe(15);
      });

      it('should not change isPlaying state', () => {
        const { play, seekTo } = useTimelineStore.getState();

        act(() => {
          play();
          seekTo(15);
        });

        expect(useTimelineStore.getState().isPlaying).toBe(true);
      });

      it('should clamp time within valid range', () => {
        const { seekTo } = useTimelineStore.getState();

        act(() => {
          seekTo(-10);
        });
        expect(useTimelineStore.getState().currentTime).toBe(0);

        act(() => {
          seekTo(500);
        });
        expect(useTimelineStore.getState().currentTime).toBe(300);
      });
    });

    describe('seekForward', () => {
      it('should advance time by specified seconds', () => {
        const { setCurrentTime, seekForward } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(10);
          seekForward(5);
        });

        expect(useTimelineStore.getState().currentTime).toBe(15);
      });

      it('should not exceed duration', () => {
        const { setCurrentTime, seekForward } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(290);
          seekForward(20);
        });

        expect(useTimelineStore.getState().currentTime).toBe(300);
      });
    });

    describe('seekBackward', () => {
      it('should rewind time by specified seconds', () => {
        const { setCurrentTime, seekBackward } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(10);
          seekBackward(5);
        });

        expect(useTimelineStore.getState().currentTime).toBe(5);
      });

      it('should not go below 0', () => {
        const { setCurrentTime, seekBackward } = useTimelineStore.getState();

        act(() => {
          setCurrentTime(5);
          seekBackward(10);
        });

        expect(useTimelineStore.getState().currentTime).toBe(0);
      });
    });
  });

  // ==========================================================================
  // ズーム操作のテスト
  // ==========================================================================
  describe('zoom operations', () => {
    describe('setZoom', () => {
      it('should set zoom level', () => {
        const { setZoom } = useTimelineStore.getState();

        act(() => {
          setZoom(8);
        });

        expect(useTimelineStore.getState().zoom).toBe(8);
      });

      it('should update pixelsPerSecond when zoom changes', () => {
        const { setZoom } = useTimelineStore.getState();

        act(() => {
          setZoom(8);
        });

        expect(useTimelineStore.getState().pixelsPerSecond).toBe(ZOOM_LEVELS[8]);
      });

      it('should clamp zoom to minimum', () => {
        const { setZoom } = useTimelineStore.getState();

        act(() => {
          setZoom(0);
        });

        expect(useTimelineStore.getState().zoom).toBe(MIN_ZOOM);
      });

      it('should clamp zoom to maximum', () => {
        const { setZoom } = useTimelineStore.getState();

        act(() => {
          setZoom(15);
        });

        expect(useTimelineStore.getState().zoom).toBe(MAX_ZOOM);
      });
    });

    describe('zoomIn', () => {
      it('should increase zoom level by 1', () => {
        const { zoomIn } = useTimelineStore.getState();

        act(() => {
          zoomIn();
        });

        expect(useTimelineStore.getState().zoom).toBe(DEFAULT_ZOOM + 1);
      });

      it('should not exceed maximum zoom', () => {
        const { setZoom, zoomIn } = useTimelineStore.getState();

        act(() => {
          setZoom(MAX_ZOOM);
          zoomIn();
        });

        expect(useTimelineStore.getState().zoom).toBe(MAX_ZOOM);
      });

      it('should update pixelsPerSecond', () => {
        const { zoomIn } = useTimelineStore.getState();

        act(() => {
          zoomIn();
        });

        expect(useTimelineStore.getState().pixelsPerSecond).toBe(ZOOM_LEVELS[DEFAULT_ZOOM + 1]);
      });
    });

    describe('zoomOut', () => {
      it('should decrease zoom level by 1', () => {
        const { zoomOut } = useTimelineStore.getState();

        act(() => {
          zoomOut();
        });

        expect(useTimelineStore.getState().zoom).toBe(DEFAULT_ZOOM - 1);
      });

      it('should not go below minimum zoom', () => {
        const { setZoom, zoomOut } = useTimelineStore.getState();

        act(() => {
          setZoom(MIN_ZOOM);
          zoomOut();
        });

        expect(useTimelineStore.getState().zoom).toBe(MIN_ZOOM);
      });

      it('should update pixelsPerSecond', () => {
        const { zoomOut } = useTimelineStore.getState();

        act(() => {
          zoomOut();
        });

        expect(useTimelineStore.getState().pixelsPerSecond).toBe(ZOOM_LEVELS[DEFAULT_ZOOM - 1]);
      });
    });
  });

  // ==========================================================================
  // スクロール操作のテスト
  // ==========================================================================
  describe('scroll operations', () => {
    describe('setScrollX', () => {
      it('should set scroll position', () => {
        const { setScrollX } = useTimelineStore.getState();

        act(() => {
          setScrollX(100);
        });

        expect(useTimelineStore.getState().scrollX).toBe(100);
      });

      it('should not allow negative scroll position', () => {
        const { setScrollX } = useTimelineStore.getState();

        act(() => {
          setScrollX(-50);
        });

        expect(useTimelineStore.getState().scrollX).toBe(0);
      });
    });
  });

  // ==========================================================================
  // 選択操作のテスト
  // ==========================================================================
  describe('selection operations', () => {
    describe('selectElement', () => {
      it('should select a single element', () => {
        const { selectElement } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBe('element-1');
        expect(state.selectedElementIds).toEqual(['element-1']);
      });

      it('should clear selection when null is passed', () => {
        const { selectElement } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
          selectElement(null);
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBeNull();
        expect(state.selectedElementIds).toEqual([]);
      });
    });

    describe('selectElements', () => {
      it('should select multiple elements', () => {
        const { selectElements } = useTimelineStore.getState();

        act(() => {
          selectElements(['element-1', 'element-2', 'element-3']);
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBe('element-1');
        expect(state.selectedElementIds).toEqual(['element-1', 'element-2', 'element-3']);
      });

      it('should handle empty array', () => {
        const { selectElement, selectElements } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
          selectElements([]);
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBeNull();
        expect(state.selectedElementIds).toEqual([]);
      });
    });

    describe('addToSelection', () => {
      it('should add element to existing selection', () => {
        const { selectElement, addToSelection } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
          addToSelection('element-2');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementIds).toEqual(['element-1', 'element-2']);
      });

      it('should not add duplicate element', () => {
        const { selectElement, addToSelection } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
          addToSelection('element-1');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementIds).toEqual(['element-1']);
      });

      it('should add element when nothing is selected', () => {
        const { addToSelection } = useTimelineStore.getState();

        act(() => {
          addToSelection('element-1');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBe('element-1');
        expect(state.selectedElementIds).toEqual(['element-1']);
      });
    });

    describe('removeFromSelection', () => {
      it('should remove element from selection', () => {
        const { selectElements, removeFromSelection } = useTimelineStore.getState();

        act(() => {
          selectElements(['element-1', 'element-2', 'element-3']);
          removeFromSelection('element-2');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementIds).toEqual(['element-1', 'element-3']);
      });

      it('should update selectedElementId when removing first element', () => {
        const { selectElements, removeFromSelection } = useTimelineStore.getState();

        act(() => {
          selectElements(['element-1', 'element-2']);
          removeFromSelection('element-1');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBe('element-2');
      });

      it('should set selectedElementId to null when removing last element', () => {
        const { selectElement, removeFromSelection } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
          removeFromSelection('element-1');
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBeNull();
        expect(state.selectedElementIds).toEqual([]);
      });
    });

    describe('clearSelection', () => {
      it('should clear all selections', () => {
        const { selectElements, clearSelection } = useTimelineStore.getState();

        act(() => {
          selectElements(['element-1', 'element-2', 'element-3']);
          clearSelection();
        });

        const state = useTimelineStore.getState();
        expect(state.selectedElementId).toBeNull();
        expect(state.selectedElementIds).toEqual([]);
      });
    });

    describe('isElementSelected', () => {
      it('should return true for selected element', () => {
        const { selectElements } = useTimelineStore.getState();

        act(() => {
          selectElements(['element-1', 'element-2']);
        });

        expect(useTimelineStore.getState().isElementSelected('element-1')).toBe(true);
        expect(useTimelineStore.getState().isElementSelected('element-2')).toBe(true);
      });

      it('should return false for non-selected element', () => {
        const { selectElement } = useTimelineStore.getState();

        act(() => {
          selectElement('element-1');
        });

        expect(useTimelineStore.getState().isElementSelected('element-3')).toBe(false);
      });
    });
  });

  // ==========================================================================
  // 時間⇔ピクセル変換のテスト
  // ==========================================================================
  describe('time-pixel conversion', () => {
    describe('timeToPixels', () => {
      it('should convert time to pixels correctly', () => {
        const { setZoom } = useTimelineStore.getState();

        // デフォルトズーム（5）: 200px/秒
        expect(useTimelineStore.getState().timeToPixels(5)).toBe(1000);

        act(() => {
          setZoom(10);
        });

        // ズーム10: 1000px/秒
        expect(useTimelineStore.getState().timeToPixels(5)).toBe(5000);
      });

      it('should handle zero time', () => {
        expect(useTimelineStore.getState().timeToPixels(0)).toBe(0);
      });
    });

    describe('pixelsToTime', () => {
      it('should convert pixels to time correctly', () => {
        const { setZoom } = useTimelineStore.getState();

        // デフォルトズーム（5）: 200px/秒
        expect(useTimelineStore.getState().pixelsToTime(1000)).toBe(5);

        act(() => {
          setZoom(10);
        });

        // ズーム10: 1000px/秒
        expect(useTimelineStore.getState().pixelsToTime(5000)).toBe(5);
      });

      it('should handle zero pixels', () => {
        expect(useTimelineStore.getState().pixelsToTime(0)).toBe(0);
      });
    });

    it('should maintain consistency between timeToPixels and pixelsToTime', () => {
      const { setZoom } = useTimelineStore.getState();

      // 各ズームレベルでテスト
      for (let zoom = MIN_ZOOM; zoom <= MAX_ZOOM; zoom++) {
        act(() => {
          setZoom(zoom);
        });

        const state = useTimelineStore.getState();
        const time = 7.5;
        const pixels = state.timeToPixels(time);
        const convertedTime = state.pixelsToTime(pixels);

        expect(convertedTime).toBeCloseTo(time, 10);
      }
    });
  });

  // ==========================================================================
  // リセット機能のテスト
  // ==========================================================================
  describe('reset', () => {
    it('should reset all state to initial values', () => {
      const {
        play,
        setCurrentTime,
        setZoom,
        setScrollX,
        selectElements,
        reset,
      } = useTimelineStore.getState();

      // 状態を変更
      act(() => {
        play();
        setCurrentTime(50);
        setZoom(8);
        setScrollX(200);
        selectElements(['element-1', 'element-2']);
      });

      // リセット
      act(() => {
        reset();
      });

      const state = useTimelineStore.getState();
      expect(state.currentTime).toBe(0);
      expect(state.isPlaying).toBe(false);
      expect(state.zoom).toBe(DEFAULT_ZOOM);
      expect(state.scrollX).toBe(0);
      expect(state.selectedElementId).toBeNull();
      expect(state.selectedElementIds).toEqual([]);
      expect(state.pixelsPerSecond).toBe(ZOOM_LEVELS[DEFAULT_ZOOM]);
    });
  });

  // ==========================================================================
  // セレクタのテスト
  // ==========================================================================
  describe('selectors', () => {
    it('selectCurrentTime should return currentTime', () => {
      act(() => {
        useTimelineStore.getState().setCurrentTime(25);
      });

      const state = useTimelineStore.getState();
      expect(selectCurrentTime(state)).toBe(25);
    });

    it('selectIsPlaying should return isPlaying', () => {
      act(() => {
        useTimelineStore.getState().play();
      });

      const state = useTimelineStore.getState();
      expect(selectIsPlaying(state)).toBe(true);
    });

    it('selectZoom should return zoom', () => {
      act(() => {
        useTimelineStore.getState().setZoom(7);
      });

      const state = useTimelineStore.getState();
      expect(selectZoom(state)).toBe(7);
    });

    it('selectScrollX should return scrollX', () => {
      act(() => {
        useTimelineStore.getState().setScrollX(150);
      });

      const state = useTimelineStore.getState();
      expect(selectScrollX(state)).toBe(150);
    });

    it('selectSelectedElementId should return selectedElementId', () => {
      act(() => {
        useTimelineStore.getState().selectElement('test-element');
      });

      const state = useTimelineStore.getState();
      expect(selectSelectedElementId(state)).toBe('test-element');
    });

    it('selectSelectedElementIds should return selectedElementIds', () => {
      act(() => {
        useTimelineStore.getState().selectElements(['el-1', 'el-2']);
      });

      const state = useTimelineStore.getState();
      expect(selectSelectedElementIds(state)).toEqual(['el-1', 'el-2']);
    });

    it('selectPixelsPerSecond should return pixelsPerSecond', () => {
      act(() => {
        useTimelineStore.getState().setZoom(3);
      });

      const state = useTimelineStore.getState();
      expect(selectPixelsPerSecond(state)).toBe(ZOOM_LEVELS[3]);
    });
  });

  // ==========================================================================
  // エッジケースのテスト
  // ==========================================================================
  describe('edge cases', () => {
    it('should handle rapid state changes', () => {
      const { play, pause, setCurrentTime, setZoom } = useTimelineStore.getState();

      act(() => {
        for (let i = 0; i < 100; i++) {
          play();
          pause();
          setCurrentTime(i);
          setZoom((i % 10) + 1);
        }
      });

      // 最後の状態が正しいことを確認
      const state = useTimelineStore.getState();
      expect(state.isPlaying).toBe(false);
      expect(state.currentTime).toBe(99);
      expect(state.zoom).toBe(10);
    });

    it('should handle boundary values for zoom', () => {
      const { setZoom } = useTimelineStore.getState();

      // 境界値テスト
      act(() => {
        setZoom(1);
      });
      expect(useTimelineStore.getState().zoom).toBe(1);
      expect(useTimelineStore.getState().pixelsPerSecond).toBe(ZOOM_LEVELS[1]);

      act(() => {
        setZoom(10);
      });
      expect(useTimelineStore.getState().zoom).toBe(10);
      expect(useTimelineStore.getState().pixelsPerSecond).toBe(ZOOM_LEVELS[10]);
    });

    it('should handle floating point time values', () => {
      const { setCurrentTime, seekForward } = useTimelineStore.getState();

      act(() => {
        setCurrentTime(1.5);
        seekForward(0.25);
      });

      expect(useTimelineStore.getState().currentTime).toBeCloseTo(1.75);
    });
  });
});
