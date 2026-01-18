/**
 * Header コンポーネント
 * アプリケーションのツールバーを提供します
 *
 * 構成:
 * - 左: ロゴ、ファイルメニュー（開く、保存、歌詞読込）
 * - 中央: 再生コントロール、時間表示
 * - 右: 出力ボタン
 */

import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';
import { formatTime } from '../../utils/time';
import { PlayIcon, PauseIcon, StopIcon } from '../icons';

/**
 * ボタンのバリアント
 */
type ButtonVariant = 'default' | 'ghost' | 'primary';

/**
 * ボタンのサイズ
 */
type ButtonSize = 'default' | 'sm' | 'icon';

/**
 * 簡易Buttonコンポーネント（プレースホルダー）
 * 別エージェントが実装するButtonコンポーネントが完成したら置き換えてください
 */
interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

function Button({
  children,
  variant = 'default',
  size = 'default',
  onClick,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50';

  const variantStyles: Record<ButtonVariant, string> = {
    default: 'bg-surface text-text-primary hover:bg-border',
    ghost: 'text-text-primary hover:bg-surface hover:text-text-primary',
    primary: 'bg-primary text-white hover:bg-primary/90',
  };

  const sizeStyles: Record<ButtonSize, string> = {
    default: 'h-9 px-4 py-2 text-sm',
    sm: 'h-8 px-3 text-xs',
    icon: 'h-9 w-9',
  };

  return (
    <button
      type="button"
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

/**
 * Headerコンポーネント
 *
 * @example
 * ```tsx
 * <Header />
 * ```
 */
export function Header() {
  const project = useProjectStore((state) => state.project);
  const currentTime = useTimelineStore((state) => state.currentTime);
  const isPlaying = useTimelineStore((state) => state.isPlaying);
  const togglePlayPause = useTimelineStore((state) => state.togglePlayPause);
  const stop = useTimelineStore((state) => state.stop);
  const openModal = useUIStore((state) => state.openModal);

  const duration = project?.duration ?? 0;

  return (
    <header className="h-12 bg-surface border-b border-border flex items-center px-4 gap-4">
      {/* 左側 - ロゴとメニュー */}
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold text-primary">mojiPV</h1>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => openModal('project-load')}>
            開く
          </Button>
          <Button variant="ghost" size="sm" onClick={() => openModal('project-save')}>
            保存
          </Button>
          <Button variant="ghost" size="sm" onClick={() => openModal('lyrics-import')}>
            歌詞読込
          </Button>
        </div>
      </div>

      {/* 中央 - 再生コントロール */}
      <div className="flex-1 flex items-center justify-center gap-4">
        <Button variant="ghost" size="icon" onClick={stop} aria-label="停止">
          <StopIcon size={18} />
        </Button>
        <Button
          variant="default"
          size="icon"
          onClick={togglePlayPause}
          aria-label={isPlaying ? '一時停止' : '再生'}
        >
          {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
        </Button>
        <span className="font-mono text-sm text-text-primary min-w-[140px] text-center">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {/* 右側 - 出力ボタン */}
      <div className="flex items-center gap-2">
        <Button variant="primary" onClick={() => openModal('export')}>
          出力
        </Button>
      </div>
    </header>
  );
}
