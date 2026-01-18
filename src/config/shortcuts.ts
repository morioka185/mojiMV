/**
 * ショートカットキー設定
 * アプリケーション全体で使用するキーボードショートカットを一元管理
 */

// ============================================================================
// Types
// ============================================================================

/** 修飾キーの種類 */
export type ModifierKey = 'cmd' | 'shift' | 'alt';

/** ショートカットのカテゴリ */
export type ShortcutCategory = 'playback' | 'edit' | 'timeline' | 'ui';

/** ショートカット定義 */
export interface ShortcutDefinition {
  /** ショートカットのID */
  id: string;
  /** キー（小文字で指定） */
  key: string;
  /** 修飾キー */
  modifiers?: ModifierKey[];
  /** 日本語ラベル */
  label: string;
  /** 説明 */
  description: string;
  /** カテゴリ */
  category: ShortcutCategory;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * プラットフォームがMacかどうかを判定
 */
export function isMac(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    navigator.platform?.toUpperCase().includes('MAC') ||
    navigator.userAgent?.toUpperCase().includes('MAC') ||
    false
  );
}

/**
 * ショートカットの表示用文字列を生成
 * @example formatShortcut({ key: 'd', modifiers: ['cmd'] }) => "Cmd+D" (Mac) or "Ctrl+D" (Windows)
 */
export function formatShortcut(shortcut: Pick<ShortcutDefinition, 'key' | 'modifiers'>): string {
  const parts: string[] = [];
  const mac = isMac();

  if (shortcut.modifiers?.includes('cmd')) {
    parts.push(mac ? 'Cmd' : 'Ctrl');
  }
  if (shortcut.modifiers?.includes('shift')) {
    parts.push('Shift');
  }
  if (shortcut.modifiers?.includes('alt')) {
    parts.push(mac ? 'Option' : 'Alt');
  }

  // キーの表示名を取得
  const keyDisplay = KEY_DISPLAY_NAMES[shortcut.key] || shortcut.key.toUpperCase();
  parts.push(keyDisplay);

  return parts.join('+');
}

/** キーの表示名マッピング */
const KEY_DISPLAY_NAMES: Record<string, string> = {
  ' ': 'Space',
  space: 'Space',
  arrowleft: '\u2190',
  arrowright: '\u2192',
  arrowup: '\u2191',
  arrowdown: '\u2193',
  escape: 'Esc',
  delete: 'Del',
  backspace: 'Backspace',
  home: 'Home',
  end: 'End',
  enter: 'Enter',
  tab: 'Tab',
  f1: 'F1',
  '/': '?',
};

// ============================================================================
// Shortcut Definitions
// ============================================================================

/** 再生コントロール */
export const PLAYBACK_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'play-pause',
    key: ' ',
    label: '再生/一時停止',
    description: '再生と一時停止を切り替えます',
    category: 'playback',
  },
  {
    id: 'seek-backward',
    key: 'arrowleft',
    label: '1秒戻る',
    description: '再生位置を1秒戻します',
    category: 'playback',
  },
  {
    id: 'seek-forward',
    key: 'arrowright',
    label: '1秒進む',
    description: '再生位置を1秒進めます',
    category: 'playback',
  },
  {
    id: 'seek-backward-fast',
    key: 'arrowleft',
    modifiers: ['shift'],
    label: '5秒戻る',
    description: '再生位置を5秒戻します',
    category: 'playback',
  },
  {
    id: 'seek-forward-fast',
    key: 'arrowright',
    modifiers: ['shift'],
    label: '5秒進む',
    description: '再生位置を5秒進めます',
    category: 'playback',
  },
  {
    id: 'go-to-start',
    key: 'home',
    label: '先頭に移動',
    description: '再生位置を先頭に移動します',
    category: 'playback',
  },
  {
    id: 'go-to-end',
    key: 'end',
    label: '末尾に移動',
    description: '再生位置を末尾に移動します',
    category: 'playback',
  },
  {
    id: 'jkl-backward',
    key: 'j',
    label: '戻る (J)',
    description: '動画編集ソフト風の戻る操作',
    category: 'playback',
  },
  {
    id: 'jkl-pause',
    key: 'k',
    label: '一時停止 (K)',
    description: '動画編集ソフト風の一時停止',
    category: 'playback',
  },
  {
    id: 'jkl-forward',
    key: 'l',
    label: '進む (L)',
    description: '動画編集ソフト風の進む操作',
    category: 'playback',
  },
];

/** 編集操作 */
export const EDIT_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'undo',
    key: 'z',
    modifiers: ['cmd'],
    label: '元に戻す',
    description: '直前の操作を取り消します',
    category: 'edit',
  },
  {
    id: 'redo',
    key: 'z',
    modifiers: ['cmd', 'shift'],
    label: 'やり直し',
    description: '取り消した操作をやり直します',
    category: 'edit',
  },
  {
    id: 'select-all',
    key: 'a',
    modifiers: ['cmd'],
    label: '全選択',
    description: 'すべての要素を選択します',
    category: 'edit',
  },
  {
    id: 'copy',
    key: 'c',
    modifiers: ['cmd'],
    label: 'コピー',
    description: '選択中の要素をコピーします',
    category: 'edit',
  },
  {
    id: 'paste',
    key: 'v',
    modifiers: ['cmd'],
    label: 'ペースト',
    description: 'コピーした要素を貼り付けます',
    category: 'edit',
  },
  {
    id: 'duplicate',
    key: 'd',
    modifiers: ['cmd'],
    label: '複製',
    description: '選択中の要素を複製します',
    category: 'edit',
  },
  {
    id: 'delete',
    key: 'delete',
    label: '削除',
    description: '選択中の要素を削除します',
    category: 'edit',
  },
  {
    id: 'delete-backspace',
    key: 'backspace',
    label: '削除',
    description: '選択中の要素を削除します',
    category: 'edit',
  },
];

/** タイムライン操作 */
export const TIMELINE_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'zoom-in',
    key: '=',
    label: 'ズームイン',
    description: 'タイムラインを拡大します',
    category: 'timeline',
  },
  {
    id: 'zoom-out',
    key: '-',
    label: 'ズームアウト',
    description: 'タイムラインを縮小します',
    category: 'timeline',
  },
  {
    id: 'zoom-reset',
    key: '0',
    label: 'ズームリセット',
    description: 'タイムラインのズームをリセットします',
    category: 'timeline',
  },
  {
    id: 'select-next',
    key: 'tab',
    label: '次の要素を選択',
    description: '次の要素を選択します',
    category: 'timeline',
  },
  {
    id: 'select-previous',
    key: 'tab',
    modifiers: ['shift'],
    label: '前の要素を選択',
    description: '前の要素を選択します',
    category: 'timeline',
  },
];

/** UI操作 */
export const UI_SHORTCUTS: ShortcutDefinition[] = [
  {
    id: 'show-shortcuts-help',
    key: '/',
    modifiers: ['cmd'],
    label: 'ショートカット一覧',
    description: 'ショートカットキーの一覧を表示します',
    category: 'ui',
  },
  {
    id: 'show-shortcuts-help-f1',
    key: 'f1',
    label: 'ショートカット一覧',
    description: 'ショートカットキーの一覧を表示します',
    category: 'ui',
  },
  {
    id: 'open-export',
    key: 'e',
    modifiers: ['cmd'],
    label: 'エクスポート',
    description: 'エクスポートダイアログを開きます',
    category: 'ui',
  },
  {
    id: 'open-lyrics-import',
    key: 'i',
    modifiers: ['cmd'],
    label: '歌詞インポート',
    description: '歌詞インポートダイアログを開きます',
    category: 'ui',
  },
  {
    id: 'close-modal',
    key: 'escape',
    label: '閉じる/選択解除',
    description: 'モーダルを閉じるか選択を解除します',
    category: 'ui',
  },
];

/** すべてのショートカット */
export const ALL_SHORTCUTS: ShortcutDefinition[] = [
  ...PLAYBACK_SHORTCUTS,
  ...EDIT_SHORTCUTS,
  ...TIMELINE_SHORTCUTS,
  ...UI_SHORTCUTS,
];

/** カテゴリ別にグループ化されたショートカット */
export const SHORTCUTS_BY_CATEGORY: Record<ShortcutCategory, ShortcutDefinition[]> = {
  playback: PLAYBACK_SHORTCUTS,
  edit: EDIT_SHORTCUTS,
  timeline: TIMELINE_SHORTCUTS,
  ui: UI_SHORTCUTS,
};

/** カテゴリの日本語ラベル */
export const CATEGORY_LABELS: Record<ShortcutCategory, string> = {
  playback: '再生',
  edit: '編集',
  timeline: 'タイムライン',
  ui: 'UI',
};

/** IDからショートカットを検索 */
export function getShortcutById(id: string): ShortcutDefinition | undefined {
  return ALL_SHORTCUTS.find((s) => s.id === id);
}
