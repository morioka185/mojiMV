/**
 * テキストトラックコンポーネント
 * タイムライン上にテキスト要素を表示し、ドラッグ・リサイズ操作を提供します。
 * 複数トラック対応、Y軸ドラッグでトラック間移動、スナップ機能付き
 */

import { useEffect, useRef, useMemo } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';
import type { TextElement } from '../../types';

// ============================================================================
// Constants
// ============================================================================

/** 各トラックの高さ（ピクセル） */
const TRACK_HEIGHT = 50;

/** トラック内の要素のパディング */
const ITEM_PADDING = 4;

/** 要素の高さ */
const ITEM_HEIGHT = TRACK_HEIGHT - ITEM_PADDING * 2;

/** スナップのしきい値（ピクセル） */
const SNAP_THRESHOLD_PX = 10;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 他の要素の開始・終了位置にスナップする
 */
function snapToNearestPoint(
  time: number,
  elements: TextElement[],
  excludeId: string,
  pixelsPerSecond: number,
  isSnapEnabled: boolean
): number {
  if (!isSnapEnabled) return time;

  const threshold = SNAP_THRESHOLD_PX / pixelsPerSecond;
  const snapPoints = elements
    .filter((el) => el.id !== excludeId)
    .flatMap((el) => [el.startTime, el.endTime]);

  // 0秒地点もスナップポイントに追加
  snapPoints.push(0);

  for (const point of snapPoints) {
    if (Math.abs(time - point) < threshold) {
      return point;
    }
  }
  return time;
}

/**
 * 要素移動時に開始位置と終了位置の両方でスナップを試み、
 * より近い方にスナップする
 */
function snapElementMove(
  startTime: number,
  duration: number,
  elements: TextElement[],
  excludeId: string,
  pixelsPerSecond: number,
  isSnapEnabled: boolean
): number {
  if (!isSnapEnabled) return startTime;

  const endTime = startTime + duration;
  const threshold = SNAP_THRESHOLD_PX / pixelsPerSecond;
  const snapPoints = elements
    .filter((el) => el.id !== excludeId)
    .flatMap((el) => [el.startTime, el.endTime]);

  // 0秒地点もスナップポイントに追加
  snapPoints.push(0);

  let bestSnap: { newStartTime: number; distance: number } | null = null;

  for (const point of snapPoints) {
    // 開始位置でのスナップをチェック
    const startDistance = Math.abs(startTime - point);
    if (startDistance < threshold) {
      if (!bestSnap || startDistance < bestSnap.distance) {
        bestSnap = { newStartTime: point, distance: startDistance };
      }
    }

    // 終了位置でのスナップをチェック
    const endDistance = Math.abs(endTime - point);
    if (endDistance < threshold) {
      if (!bestSnap || endDistance < bestSnap.distance) {
        bestSnap = { newStartTime: point - duration, distance: endDistance };
      }
    }
  }

  return bestSnap ? bestSnap.newStartTime : startTime;
}

// ============================================================================
// TextTrack Component
// ============================================================================

/**
 * テキストトラックコンポーネント（複数トラック対応）
 */
export function TextTrack() {
  const { project } = useProjectStore();
  const { pixelsPerSecond, selectedElementId, selectElement } = useTimelineStore();
  const { isSnapEnabled } = useUIStore();

  const elements = project?.elements ?? [];

  // 使用中のトラック数を計算（最低1トラック）
  const trackCount = useMemo(() => {
    if (elements.length === 0) return 1;
    const maxTrack = Math.max(...elements.map((el) => el.track ?? 0));
    return maxTrack + 1;
  }, [elements]);

  // コンテナの高さを計算
  const containerHeight = trackCount * TRACK_HEIGHT;

  return (
    <div
      className="text-track-container relative bg-surface"
      style={{ height: containerHeight, minHeight: TRACK_HEIGHT }}
    >
      {/* トラック背景 */}
      {Array.from({ length: trackCount }).map((_, index) => (
        <div
          key={`track-bg-${index}`}
          className={`absolute left-0 right-0 border-b border-border/30 ${
            index % 2 === 0 ? 'bg-surface' : 'bg-surface-alt/30'
          }`}
          style={{
            top: index * TRACK_HEIGHT,
            height: TRACK_HEIGHT,
          }}
        />
      ))}

      {/* 要素 */}
      {elements.map((element) => (
        <TextTrackItem
          key={element.id}
          element={element}
          allElements={elements}
          pixelsPerSecond={pixelsPerSecond}
          isSelected={element.id === selectedElementId}
          isSnapEnabled={isSnapEnabled}
          onSelect={() => selectElement(element.id)}
        />
      ))}
    </div>
  );
}

// ============================================================================
// TextTrackItem Component
// ============================================================================

interface TextTrackItemProps {
  /** テキスト要素 */
  element: TextElement;
  /** 全要素（スナップ計算用） */
  allElements: TextElement[];
  /** 1秒あたりのピクセル数 */
  pixelsPerSecond: number;
  /** 選択されているかどうか */
  isSelected: boolean;
  /** スナップが有効かどうか */
  isSnapEnabled: boolean;
  /** 選択時のコールバック */
  onSelect: () => void;
}

/**
 * テキストトラックアイテムコンポーネント
 */
function TextTrackItem({
  element,
  allElements,
  pixelsPerSecond,
  isSelected,
  isSnapEnabled,
  onSelect,
}: TextTrackItemProps) {
  const { updateElement } = useProjectStore();
  const { startDrag, endDrag, isDragging, dragType, dragElementId } = useUIStore();

  // useRefで最新の値を追跡（useEffectの依存配列から除外するため）
  const elementRef = useRef(element);
  const allElementsRef = useRef(allElements);
  const pixelsPerSecondRef = useRef(pixelsPerSecond);
  const isSnapEnabledRef = useRef(isSnapEnabled);
  // ドラッグ開始時のオフセット
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  // 値が変わったらrefを更新
  elementRef.current = element;
  allElementsRef.current = allElements;
  pixelsPerSecondRef.current = pixelsPerSecond;
  isSnapEnabledRef.current = isSnapEnabled;

  const left = element.startTime * pixelsPerSecond;
  const width = (element.endTime - element.startTime) * pixelsPerSecond;
  const top = (element.track ?? 0) * TRACK_HEIGHT + ITEM_PADDING;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect();

    // ドラッグ開始時のオフセットを計算
    const container = document.querySelector('.timeline-container');
    const trackContainer = document.querySelector('.text-track-container');
    if (container && trackContainer) {
      const containerRect = container.getBoundingClientRect();
      const trackRect = trackContainer.getBoundingClientRect();
      const mouseX = e.clientX - containerRect.left + container.scrollLeft;
      // TextTrackコンテナを基準にY座標を計算
      const mouseY = e.clientY - trackRect.top;
      const elementLeft = element.startTime * pixelsPerSecond;
      const elementTop = (element.track ?? 0) * TRACK_HEIGHT + ITEM_PADDING;
      dragOffsetRef.current = {
        x: mouseX - elementLeft,
        y: mouseY - elementTop,
      };
    }

    startDrag('element', element.id);
  };

  const handleResizeStart = (e: React.MouseEvent, edge: 'start' | 'end') => {
    e.stopPropagation();
    e.preventDefault();
    onSelect();
    dragOffsetRef.current = { x: 0, y: 0 };
    startDrag(edge === 'start' ? 'resize-start' : 'resize-end', element.id);
  };

  // ドラッグ・リサイズ処理
  useEffect(() => {
    if (!isDragging || dragElementId !== element.id) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = document.querySelector('.timeline-container');
      const trackContainer = document.querySelector('.text-track-container');
      if (!container || !trackContainer) return;

      const containerRect = container.getBoundingClientRect();
      const trackRect = trackContainer.getBoundingClientRect();
      const x = e.clientX - containerRect.left + container.scrollLeft;
      // TextTrackコンテナを基準にY座標を計算
      const y = e.clientY - trackRect.top;
      const pps = pixelsPerSecondRef.current;
      const currentElement = elementRef.current;
      const elements = allElementsRef.current;
      const snapEnabled = isSnapEnabledRef.current;

      if (dragType === 'element') {
        // 要素全体を移動（X軸 + Y軸）
        const adjustedX = x - dragOffsetRef.current.x;
        let time = Math.max(0, adjustedX / pps);
        const duration = currentElement.endTime - currentElement.startTime;

        // スナップ処理（開始位置と終了位置の両方でスナップ）
        time = snapElementMove(time, duration, elements, currentElement.id, pps, snapEnabled);
        // 0秒より前にならないように補正
        time = Math.max(0, time);

        // Y座標からトラック番号を計算
        const newTrack = Math.max(0, Math.floor(y / TRACK_HEIGHT));

        updateElement(currentElement.id, {
          startTime: time,
          endTime: time + duration,
          track: newTrack,
        });
      } else if (dragType === 'resize-start') {
        // 開始時間を変更
        let time = Math.max(0, x / pps);
        time = snapToNearestPoint(time, elements, currentElement.id, pps, snapEnabled);
        const newStartTime = Math.min(time, currentElement.endTime - 0.1);
        updateElement(currentElement.id, {
          startTime: Math.max(0, newStartTime),
        });
      } else if (dragType === 'resize-end') {
        // 終了時間を変更
        let time = Math.max(0, x / pps);
        time = snapToNearestPoint(time, elements, currentElement.id, pps, snapEnabled);
        const newEndTime = Math.max(time, currentElement.startTime + 0.1);
        updateElement(currentElement.id, {
          endTime: newEndTime,
        });
      }
    };

    const handleMouseUp = () => {
      endDrag();
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragType, dragElementId, element.id, updateElement, endDrag]);

  return (
    <div
      className={`
        absolute rounded cursor-move select-none z-10
        ${isSelected ? 'bg-primary ring-2 ring-accent z-20' : 'bg-primary/70 hover:bg-primary/80'}
      `}
      style={{
        left,
        top,
        width: Math.max(width, 20),
        height: ITEM_HEIGHT,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* 左リサイズハンドル */}
      <div
        className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20 z-10"
        onMouseDown={(e) => handleResizeStart(e, 'start')}
      />

      {/* テキスト */}
      <div className="px-3 py-1 truncate text-sm text-white pointer-events-none h-full flex items-center">
        {element.text}
      </div>

      {/* 右リサイズハンドル */}
      <div
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20 z-10"
        onMouseDown={(e) => handleResizeStart(e, 'end')}
      />
    </div>
  );
}
