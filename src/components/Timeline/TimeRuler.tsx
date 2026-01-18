/**
 * タイムルーラーコンポーネント
 * タイムライン上に時間目盛りを表示します。
 */

import { formatTime } from '../../utils/time';

interface TimeRulerProps {
  /** タイムラインの総時間（秒） */
  duration: number;
  /** 1秒あたりのピクセル数 */
  pixelsPerSecond: number;
}

/**
 * 時間目盛りを表示するコンポーネント
 */
export function TimeRuler({ duration, pixelsPerSecond }: TimeRulerProps) {
  // 目盛り間隔を計算（ズームレベルに応じて調整）
  const getInterval = (): number => {
    if (pixelsPerSecond >= 500) return 0.1; // 0.1秒間隔
    if (pixelsPerSecond >= 200) return 0.5; // 0.5秒間隔
    if (pixelsPerSecond >= 100) return 1; // 1秒間隔
    if (pixelsPerSecond >= 50) return 5; // 5秒間隔
    return 10; // 10秒間隔
  };

  const interval = getInterval();
  const marks: number[] = [];
  for (let t = 0; t <= duration; t += interval) {
    marks.push(t);
  }

  return (
    <div className="h-6 relative bg-background border-b border-border">
      {marks.map((time) => (
        <div
          key={time}
          className="absolute top-0 flex flex-col items-center"
          style={{ left: time * pixelsPerSecond }}
        >
          <div className="w-px h-2 bg-text-muted" />
          <span className="text-xs text-text-muted">{formatTime(time)}</span>
        </div>
      ))}
    </div>
  );
}
