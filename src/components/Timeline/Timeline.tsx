/**
 * タイムラインコンポーネント
 * メインのタイムラインコンテナ。時間軸上でテキスト要素を管理します。
 */

import { useRef } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';
import { Button } from '../common/Button';
import { MinusIcon, PlusIcon } from '../icons';
import { TimeRuler } from './TimeRuler';
import { Waveform } from './Waveform';
import { TextTrack } from './TextTrack';
import { PlayHead } from './PlayHead';
import { PlaybackControls } from './PlaybackControls';
import { createDefaultTextElement } from '../../types';

/**
 * メインのタイムラインコンポーネント
 */
export function Timeline() {
  const { project, addElement } = useProjectStore();
  const {
    currentTime,
    zoom,
    pixelsPerSecond,
    setScrollX,
    setCurrentTime,
    zoomIn,
    zoomOut,
    selectElement,
  } = useTimelineStore();
  const { isSnapEnabled, toggleSnap } = useUIStore();

  /** テキスト要素を現在時刻に追加する */
  const handleAddTextElement = () => {
    const newElement = createDefaultTextElement({
      startTime: currentTime,
      endTime: currentTime + 3, // デフォルトで3秒間表示
    });
    addElement(newElement);
    selectElement(newElement.id);
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const duration = project?.duration ?? 60;
  const totalWidth = duration * pixelsPerSecond;

  return (
    <div className="h-full flex flex-col bg-surface">
      {/* ツールバー */}
      <div className="h-10 flex items-center px-2 gap-4 border-b border-border">
        {/* 再生コントロール */}
        <PlaybackControls />

        {/* 区切り線 */}
        <div className="h-5 w-px bg-border" />

        {/* ズームコントロール */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={zoomOut} title="ズームアウト">
            <MinusIcon size={16} />
          </Button>
          <span className="text-xs text-text-muted w-8 text-center">{zoom}x</span>
          <Button variant="ghost" size="icon-sm" onClick={zoomIn} title="ズームイン">
            <PlusIcon size={16} />
          </Button>
        </div>

        {/* 区切り線 */}
        <div className="h-5 w-px bg-border" />

        {/* スナップトグル */}
        <Button
          variant={isSnapEnabled ? 'secondary' : 'ghost'}
          size="sm"
          onClick={toggleSnap}
          title={isSnapEnabled ? 'スナップ ON' : 'スナップ OFF'}
        >
          <span className="text-xs">
            {isSnapEnabled ? '🧲 スナップ ON' : 'スナップ OFF'}
          </span>
        </Button>

        {/* 区切り線 */}
        <div className="h-5 w-px bg-border" />

        {/* テキスト追加ボタン */}
        <Button
          variant="primary"
          size="sm"
          onClick={handleAddTextElement}
          title="テキストを追加"
        >
          <PlusIcon size={14} />
          <span className="text-xs ml-1">テキスト追加</span>
        </Button>
      </div>

      {/* タイムライン本体 */}
      <div
        ref={containerRef}
        className="timeline-container flex-1 overflow-x-auto overflow-y-auto"
        onScroll={(e) => setScrollX(e.currentTarget.scrollLeft)}
      >
        <div style={{ width: totalWidth, position: 'relative' }}>
          {/* タイムルーラー */}
          <TimeRuler duration={duration} pixelsPerSecond={pixelsPerSecond} />

          {/* 波形 */}
          <Waveform
            waveformData={project?.audioFile?.waveformData ?? null}
            duration={duration}
            currentTime={currentTime}
            pixelsPerSecond={pixelsPerSecond}
            height={60}
            onClick={setCurrentTime}
          />

          {/* テキストトラック */}
          <TextTrack />

          {/* 再生ヘッド */}
          <PlayHead currentTime={currentTime} pixelsPerSecond={pixelsPerSecond} />
        </div>
      </div>
    </div>
  );
}
