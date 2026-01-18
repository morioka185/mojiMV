/**
 * MainLayout コンポーネント
 * アプリケーションの3ペイン構成のメインレイアウトを提供します
 *
 * 構成:
 * - 上: ヘッダー（固定高さ）
 * - 中央左: プレビューキャンバス
 * - 中央右: 右サイドパネル（折りたたみ可能）
 * - 下: タイムライン（高さ可変、折りたたみ可能）
 */

import type { ReactNode } from 'react';
import { useUIStore } from '../../stores/uiStore';

/**
 * MainLayoutコンポーネントのProps
 */
export interface MainLayoutProps {
  /** ヘッダーコンテンツ */
  header: ReactNode;
  /** プレビューキャンバスコンテンツ */
  preview: ReactNode;
  /** 右サイドパネルコンテンツ */
  panel: ReactNode;
  /** タイムラインコンテンツ */
  timeline: ReactNode;
}

/**
 * 3ペイン構成のメインレイアウトコンポーネント
 *
 * @example
 * ```tsx
 * <MainLayout
 *   header={<Header />}
 *   preview={<PreviewCanvas />}
 *   panel={<Panel><TextEditor /></Panel>}
 *   timeline={<Timeline />}
 * />
 * ```
 */
export function MainLayout({ header, preview, panel, timeline }: MainLayoutProps) {
  const isPanelCollapsed = useUIStore((state) => state.isPanelCollapsed);
  const isTimelineCollapsed = useUIStore((state) => state.isTimelineCollapsed);
  const timelineHeight = useUIStore((state) => state.timelineHeight);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* ヘッダー */}
      <header className="h-12 flex-shrink-0">{header}</header>

      {/* メインエリア */}
      <div className="flex-1 flex overflow-hidden">
        {/* プレビュー */}
        <main className="flex-1 min-w-0">{preview}</main>

        {/* 右パネル */}
        {!isPanelCollapsed && (
          <aside className="w-80 flex-shrink-0 border-l border-border">{panel}</aside>
        )}
      </div>

      {/* タイムライン */}
      {!isTimelineCollapsed && (
        <div
          className="flex-shrink-0 border-t border-border"
          style={{ height: timelineHeight }}
        >
          {timeline}
        </div>
      )}
    </div>
  );
}
