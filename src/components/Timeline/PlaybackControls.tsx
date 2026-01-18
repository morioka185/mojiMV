/**
 * 再生コントロールコンポーネント
 * 再生、一時停止、停止、スキップなどの操作UIを提供します
 */

import { useTimelineStore } from '../../stores/timelineStore';
import { useProjectStore } from '../../stores/projectStore';
import { Button } from '../common/Button';
import {
  PlayIcon,
  PauseIcon,
  StopIcon,
  SkipBackIcon,
  SkipForwardIcon,
  SkipToStartIcon,
} from '../icons';
import { formatTime } from '../../utils/time';

/** スキップ秒数 */
const SKIP_SECONDS = 5;

/**
 * 再生コントロールコンポーネント
 */
export function PlaybackControls() {
  const {
    currentTime,
    isPlaying,
    togglePlayPause,
    stop,
    seekBackward,
    seekForward,
    setCurrentTime,
  } = useTimelineStore();

  const { project } = useProjectStore();
  const duration = project?.duration ?? 60;

  return (
    <div className="flex items-center gap-1">
      {/* 先頭に戻る */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setCurrentTime(0)}
        title="先頭に戻る"
        aria-label="先頭に戻る"
      >
        <SkipToStartIcon size={16} />
      </Button>

      {/* 5秒戻る */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => seekBackward(SKIP_SECONDS)}
        title={`${SKIP_SECONDS}秒戻る`}
        aria-label={`${SKIP_SECONDS}秒戻る`}
      >
        <SkipBackIcon size={16} />
      </Button>

      {/* 再生/一時停止 */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={togglePlayPause}
        title={isPlaying ? '一時停止' : '再生'}
        aria-label={isPlaying ? '一時停止' : '再生'}
        className="mx-1"
      >
        {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
      </Button>

      {/* 5秒進む */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => seekForward(SKIP_SECONDS)}
        title={`${SKIP_SECONDS}秒進む`}
        aria-label={`${SKIP_SECONDS}秒進む`}
      >
        <SkipForwardIcon size={16} />
      </Button>

      {/* 停止 */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={stop}
        title="停止"
        aria-label="停止"
      >
        <StopIcon size={16} />
      </Button>

      {/* 時間表示 */}
      <div className="ml-3 text-xs font-mono text-text-muted tabular-nums">
        <span className="text-text-primary">{formatTime(currentTime)}</span>
        <span className="mx-1">/</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
