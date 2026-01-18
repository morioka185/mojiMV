import { formatTime } from '../../utils/time';
import type { LyricsImportResult, LyricsImportOptions } from '../../types';

interface LyricsPreviewProps {
  lyrics: LyricsImportResult;
  options: LyricsImportOptions;
}

/**
 * 歌詞プレビューコンポーネント
 */
export function LyricsPreview({ lyrics }: LyricsPreviewProps) {
  const hasTimestamps = lyrics.hasTimestamps;

  return (
    <div
      className="border border-border rounded p-4 bg-background max-h-60 overflow-auto"
      data-testid="lyrics-preview"
    >
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-text-primary">プレビュー</h3>
        <span className="text-xs text-text-muted">
          {lyrics.lines.length}行 / {lyrics.type.toUpperCase()}形式
          {hasTimestamps ? ' (タイムスタンプあり)' : ' (タイムスタンプなし)'}
        </span>
      </div>

      {lyrics.metadata?.title && (
        <p className="text-sm text-text-muted mb-2">
          タイトル: {lyrics.metadata.title}
          {lyrics.metadata.artist && ` / ${lyrics.metadata.artist}`}
        </p>
      )}

      <div className="space-y-1" data-testid="lyrics-lines">
        {lyrics.lines.map((line, index) => (
          <div key={index} className="flex gap-2 text-sm">
            {line.startTime !== undefined && line.startTime !== null && (
              <span className="text-accent font-mono w-16 flex-shrink-0">
                {formatTime(line.startTime)}
              </span>
            )}
            <span className="text-text-primary">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
