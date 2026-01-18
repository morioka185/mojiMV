/**
 * ShortcutsHelpModal - ショートカットキー一覧モーダル
 * キーボードショートカットの一覧を表示するモーダルコンポーネント
 */

import { Modal } from '../common';
import { useUIStore } from '../../stores/uiStore';
import {
  SHORTCUTS_BY_CATEGORY,
  CATEGORY_LABELS,
  formatShortcut,
  type ShortcutCategory,
} from '../../config/shortcuts';

// ============================================================================
// Types
// ============================================================================

interface ShortcutRowProps {
  label: string;
  shortcutKey: string;
}

interface ShortcutCategoryProps {
  category: ShortcutCategory;
}

// ============================================================================
// Components
// ============================================================================

/**
 * ショートカット行
 */
function ShortcutRow({ label, shortcutKey }: ShortcutRowProps) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-border/30 last:border-b-0">
      <span className="text-text-secondary text-sm">{label}</span>
      <kbd className="px-2 py-0.5 text-xs font-mono bg-surface-elevated border border-border rounded text-text-primary min-w-[60px] text-center">
        {shortcutKey}
      </kbd>
    </div>
  );
}

/**
 * ショートカットカテゴリセクション
 */
function ShortcutCategory({ category }: ShortcutCategoryProps) {
  const shortcuts = SHORTCUTS_BY_CATEGORY[category];
  const categoryLabel = CATEGORY_LABELS[category];

  // 重複するショートカット（delete/backspaceなど）を除外
  const uniqueShortcuts = shortcuts.filter(
    (s, index, self) =>
      self.findIndex((t) => t.label === s.label) === index
  );

  return (
    <div className="mb-4 last:mb-0">
      <h3 className="text-sm font-semibold text-primary mb-2 pb-1 border-b border-primary/30">
        {categoryLabel}
      </h3>
      <div className="space-y-0">
        {uniqueShortcuts.map((shortcut) => (
          <ShortcutRow
            key={shortcut.id}
            label={shortcut.label}
            shortcutKey={formatShortcut(shortcut)}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * ショートカットヘルプモーダル
 */
export function ShortcutsHelpModal() {
  const activeModal = useUIStore((state) => state.activeModal);
  const closeModal = useUIStore((state) => state.closeModal);

  const isOpen = activeModal === 'shortcuts-help';

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeModal}
      title="Keyboard Shortcuts"
      size="md"
    >
      <div className="p-4 max-h-[60vh] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <ShortcutCategory category="playback" />
            <ShortcutCategory category="edit" />
          </div>
          <div>
            <ShortcutCategory category="timeline" />
            <ShortcutCategory category="ui" />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs text-text-muted text-center">
            Tip: Press <kbd className="px-1.5 py-0.5 text-xs font-mono bg-surface-elevated border border-border rounded">?</kbd> or <kbd className="px-1.5 py-0.5 text-xs font-mono bg-surface-elevated border border-border rounded">F1</kbd> anytime to show this help
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default ShortcutsHelpModal;
