/**
 * 再生ヘッドコンポーネント
 * 現在の再生位置を示す縦線。ドラッグして再生位置を変更できます。
 */

import { useEffect } from 'react';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';

interface PlayHeadProps {
  /** 現在の再生時間（秒） */
  currentTime: number;
  /** 1秒あたりのピクセル数 */
  pixelsPerSecond: number;
}

/**
 * 再生ヘッド（ドラッグ可能）コンポーネント
 */
export function PlayHead({ currentTime, pixelsPerSecond }: PlayHeadProps) {
  const { setCurrentTime } = useTimelineStore();
  const { startDrag, endDrag, isDragging, dragType } = useUIStore();

  const position = currentTime * pixelsPerSecond;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    startDrag('playhead');
  };

  useEffect(() => {
    if (!isDragging || dragType !== 'playhead') return;

    const handleMouseMove = (e: MouseEvent) => {
      // タイムラインコンテナの位置を取得して時間を計算
      const container = document.querySelector('.timeline-container');
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left + container.scrollLeft;
      const time = Math.max(0, x / pixelsPerSecond);
      setCurrentTime(time);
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
  }, [isDragging, dragType, pixelsPerSecond, setCurrentTime, endDrag]);

  return (
    <div
      className="absolute top-0 bottom-0 z-10 pointer-events-none"
      style={{ left: position }}
    >
      {/* ハンドル */}
      <div
        className="w-4 h-4 -ml-2 bg-accent cursor-grab pointer-events-auto"
        style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}
        onMouseDown={handleMouseDown}
      />
      {/* ライン */}
      <div className="w-px h-full bg-accent" />
    </div>
  );
}
