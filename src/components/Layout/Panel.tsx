/**
 * Panel コンポーネント
 * タブ付きの右サイドパネルコンテナを提供します
 *
 * タブ:
 * - テキスト（text-editor）
 * - アニメーション（animation）
 * - スタイル（style）
 */

import type { ReactNode } from 'react';
import { useUIStore, type PanelType } from '../../stores/uiStore';
import { ChevronRightIcon } from '../icons';

/**
 * PanelコンポーネントのProps
 */
export interface PanelProps {
  /** パネルコンテンツ */
  children: ReactNode;
}

/**
 * タブボタンのProps
 */
interface TabButtonProps {
  /** アクティブ状態 */
  active: boolean;
  /** クリックハンドラ */
  onClick: () => void;
  /** タブのラベル */
  children: ReactNode;
}

/**
 * タブボタンコンポーネント
 */
function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      type="button"
      className={`
        px-3 py-1.5 text-sm font-medium rounded-md transition-colors
        ${
          active
            ? 'bg-primary text-white'
            : 'text-text-muted hover:text-text-primary hover:bg-surface'
        }
      `}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/**
 * 簡易Buttonコンポーネント（プレースホルダー）
 * アイコンボタン用の小さなバリアント
 */
interface IconButtonProps {
  onClick: () => void;
  children: ReactNode;
  'aria-label'?: string;
}

function IconButton({ onClick, children, 'aria-label': ariaLabel }: IconButtonProps) {
  return (
    <button
      type="button"
      className="h-7 w-7 inline-flex items-center justify-center rounded-md text-text-muted hover:text-text-primary hover:bg-surface transition-colors"
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

/**
 * タブ設定
 */
const TABS: { id: PanelType; label: string }[] = [
  { id: 'text-editor', label: 'テキスト' },
  { id: 'animation', label: 'アニメーション' },
  { id: 'style', label: 'スタイル' },
];

/**
 * タブ付きの右サイドパネルコンテナ
 *
 * @example
 * ```tsx
 * <Panel>
 *   {activePanel === 'text-editor' && <TextEditor />}
 *   {activePanel === 'animation' && <AnimationPanel />}
 *   {activePanel === 'style' && <StylePanel />}
 * </Panel>
 * ```
 */
export function Panel({ children }: PanelProps) {
  const activePanel = useUIStore((state) => state.activePanel);
  const setActivePanel = useUIStore((state) => state.setActivePanel);
  const togglePanelCollapsed = useUIStore((state) => state.togglePanelCollapsed);

  return (
    <div className="h-full flex flex-col bg-surface">
      {/* タブヘッダー */}
      <div className="h-10 flex items-center border-b border-border px-2 gap-1">
        {TABS.map((tab) => (
          <TabButton
            key={tab.id}
            active={activePanel === tab.id}
            onClick={() => setActivePanel(tab.id)}
          >
            {tab.label}
          </TabButton>
        ))}
        <div className="flex-1" />
        <IconButton onClick={togglePanelCollapsed} aria-label="パネルを閉じる">
          <ChevronRightIcon size={16} />
        </IconButton>
      </div>

      {/* コンテンツ */}
      <div className="flex-1 overflow-auto p-4">{children}</div>
    </div>
  );
}
