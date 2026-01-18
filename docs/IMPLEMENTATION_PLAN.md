# mojiPV 実装計画書

## 概要

本計画書は、mojiPV（文字MV作成ツール）の実装を効率的に進めるための計画です。
サブエージェントによる並列実装、テスト駆動開発、コードレビューを組み込んでいます。

---

## 実装方針

### 1. 開発原則
- **テスト駆動開発 (TDD)**: 機能実装前にテストを書く
- **コードレビュー**: 各フェーズ完了時にレビューエージェントでチェック
- **型安全性**: TypeScript strict モードで型エラーゼロを維持
- **並列実装**: 依存関係のないタスクはサブエージェントで並列処理

### 2. テスト戦略
| テストレベル | ツール | 対象 |
|-------------|--------|------|
| ユニットテスト | Vitest | ユーティリティ関数、パーサー、状態管理 |
| コンポーネントテスト | Vitest + Testing Library | Reactコンポーネント |
| E2Eテスト | Playwright | 主要ユーザーフロー |

### 3. 品質ゲート
各フェーズ完了時に以下を確認:
- [ ] TypeScript型エラーなし (`tsc --noEmit`)
- [ ] Lintエラーなし (`eslint`)
- [ ] 全テスト通過 (`vitest run`)
- [ ] ビルド成功 (`vite build`)

---

## フェーズ別実装計画

## Phase 0: プロジェクト基盤 (単一実行)

### 0-1. プロジェクト初期化
```
担当: メインエージェント
依存: なし
成果物:
  - Vite + React + TypeScript プロジェクト
  - Tailwind CSS 設定
  - ESLint + Prettier 設定
  - Vitest 設定
  - ディレクトリ構造
```

**タスク詳細:**
```bash
# 1. 依存関係インストール
npm install

# 2. 追加パッケージ
npm install zustand uuid
npm install -D tailwindcss postcss autoprefixer
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
npm install -D eslint @typescript-eslint/eslint-plugin @typescript-eslint/parser
npm install -D prettier eslint-config-prettier

# 3. 設定ファイル作成
npx tailwindcss init -p
```

**ディレクトリ構造:**
```
src/
├── components/
│   ├── Layout/
│   ├── Timeline/
│   ├── Canvas/
│   ├── TextEditor/
│   ├── AnimationPanel/
│   ├── LyricsImport/
│   └── ExportPanel/
├── animations/
│   └── templates/
├── stores/
├── hooks/
├── types/
├── utils/
└── __tests__/
```

---

## Phase 1: 型定義・ユーティリティ (並列実行可能)

### 1-A. 型定義 [Agent: types-agent]
```
担当: サブエージェント A
依存: Phase 0
成果物: src/types/index.ts
テスト: 型チェックのみ
```

### 1-B. ユーティリティ関数 [Agent: utils-agent]
```
担当: サブエージェント B
依存: Phase 0, 1-A(型のみ)
成果物:
  - src/utils/time.ts (時間変換)
  - src/utils/color.ts (色処理)
  - src/utils/file.ts (ファイル処理)
  - src/utils/id.ts (ID生成)
テスト: src/__tests__/utils/*.test.ts
```

### 1-C. 歌詞パーサー [Agent: parser-agent]
```
担当: サブエージェント C
依存: Phase 0, 1-A(型のみ)
成果物:
  - src/utils/lyricsParser.ts
  - src/utils/lyricsToElements.ts
テスト: src/__tests__/utils/lyricsParser.test.ts
```

### 1-D. イージング関数 [Agent: easing-agent]
```
担当: サブエージェント D
依存: Phase 0
成果物: src/animations/easing.ts
テスト: src/__tests__/animations/easing.test.ts
```

**並列実行図:**
```
Phase 0 完了後
     │
     ├──→ [Agent A] 型定義
     │
     ├──→ [Agent B] ユーティリティ関数
     │
     ├──→ [Agent C] 歌詞パーサー
     │
     └──→ [Agent D] イージング関数

     ↓ 全て完了後
Phase 1 レビュー
```

---

## Phase 2: 状態管理 (並列実行可能)

### 2-A. プロジェクトStore [Agent: store-project]
```
担当: サブエージェント A
依存: Phase 1
成果物: src/stores/projectStore.ts
テスト: src/__tests__/stores/projectStore.test.ts
```

**機能:**
- プロジェクト作成/読込/保存
- テキスト要素のCRUD
- 音声ファイル管理
- 歌詞インポート

### 2-B. タイムラインStore [Agent: store-timeline]
```
担当: サブエージェント B
依存: Phase 1
成果物: src/stores/timelineStore.ts
テスト: src/__tests__/stores/timelineStore.test.ts
```

**機能:**
- 再生状態管理 (currentTime, isPlaying)
- ズーム/スクロール
- 選択状態

### 2-C. UIStore [Agent: store-ui]
```
担当: サブエージェント C
依存: Phase 1
成果物: src/stores/uiStore.ts
テスト: src/__tests__/stores/uiStore.test.ts
```

**機能:**
- パネル開閉状態
- モーダル状態
- キーボードショートカット

---

## Phase 3: 基本UIコンポーネント (並列実行可能)

### 3-A. レイアウトコンポーネント [Agent: ui-layout]
```
担当: サブエージェント A
依存: Phase 2
成果物:
  - src/components/Layout/MainLayout.tsx
  - src/components/Layout/Header.tsx
  - src/components/Layout/Panel.tsx
テスト: src/__tests__/components/Layout/*.test.tsx
```

### 3-B. 共通UIコンポーネント [Agent: ui-common]
```
担当: サブエージェント B
依存: Phase 2
成果物:
  - src/components/common/Button.tsx
  - src/components/common/Input.tsx
  - src/components/common/Select.tsx
  - src/components/common/Modal.tsx
  - src/components/common/ColorPicker.tsx
テスト: src/__tests__/components/common/*.test.tsx
```

---

## Phase 4: コア機能コンポーネント (一部並列)

### 4-A. 音声・波形 [Agent: audio-waveform]
```
担当: サブエージェント A
依存: Phase 3
成果物:
  - src/hooks/useAudio.ts
  - src/components/Timeline/Waveform.tsx
テスト:
  - src/__tests__/hooks/useAudio.test.ts
  - src/__tests__/components/Timeline/Waveform.test.tsx
```

### 4-B. タイムライン [Agent: timeline]
```
担当: サブエージェント B
依存: Phase 3, 4-A
成果物:
  - src/components/Timeline/Timeline.tsx
  - src/components/Timeline/TimeRuler.tsx
  - src/components/Timeline/PlayHead.tsx
  - src/components/Timeline/TextTrack.tsx
テスト: src/__tests__/components/Timeline/*.test.tsx
```

### 4-C. 歌詞インポート [Agent: lyrics-import]
```
担当: サブエージェント C
依存: Phase 3, 1-C
成果物:
  - src/components/LyricsImport/LyricsImportDialog.tsx
  - src/components/LyricsImport/LyricsPreview.tsx
  - src/components/LyricsImport/PlacementSettings.tsx
テスト: src/__tests__/components/LyricsImport/*.test.tsx
```

### 4-D. テキストエディタ [Agent: text-editor]
```
担当: サブエージェント D
依存: Phase 3
成果物:
  - src/components/TextEditor/TextEditor.tsx
  - src/components/TextEditor/StylePanel.tsx
  - src/components/TextEditor/FontSelector.tsx
テスト: src/__tests__/components/TextEditor/*.test.tsx
```

**依存関係図:**
```
Phase 3 完了後
     │
     ├──→ [Agent A] 音声・波形 ─┐
     │                         │
     │    ┌────────────────────┘
     │    ▼
     ├──→ [Agent B] タイムライン (4-Aに依存)
     │
     ├──→ [Agent C] 歌詞インポート
     │
     └──→ [Agent D] テキストエディタ
```

---

## Phase 5: アニメーション (並列実行可能)

### 5-A. アニメーションエンジン [Agent: anim-engine]
```
担当: サブエージェント A
依存: Phase 4
成果物: src/animations/engine.ts
テスト: src/__tests__/animations/engine.test.ts
```

### 5-B. アニメーションテンプレート [Agent: anim-templates]
```
担当: サブエージェント B
依存: Phase 5-A
成果物:
  - src/animations/templates/typing.ts
  - src/animations/templates/movement.ts
  - src/animations/templates/effects.ts
テスト: src/__tests__/animations/templates/*.test.ts
```

### 5-C. アニメーションパネル [Agent: anim-panel]
```
担当: サブエージェント C
依存: Phase 5-A
成果物:
  - src/components/AnimationPanel/AnimationPanel.tsx
  - src/components/AnimationPanel/TemplateSelector.tsx
  - src/components/AnimationPanel/ParameterEditor.tsx
テスト: src/__tests__/components/AnimationPanel/*.test.tsx
```

---

## Phase 6: Canvasプレビュー (順次実行)

### 6-A. プレビューCanvas [Agent: canvas-preview]
```
担当: サブエージェント A
依存: Phase 5
成果物:
  - src/components/Canvas/PreviewCanvas.tsx
  - src/hooks/useCanvasRenderer.ts
テスト: src/__tests__/components/Canvas/PreviewCanvas.test.tsx
```

---

## Phase 7: エクスポート機能 (順次実行)

### 7-A. FFmpeg統合 [Agent: export-ffmpeg]
```
担当: サブエージェント A
依存: Phase 6
成果物:
  - src/hooks/useExport.ts
  - src/components/ExportPanel/ExportPanel.tsx
  - src/components/ExportPanel/ProgressBar.tsx
  - src/components/Canvas/RenderCanvas.tsx
テスト: src/__tests__/hooks/useExport.test.ts
```

---

## Phase 8: 統合・最終調整 (単一実行)

### 8-A. アプリ統合
```
担当: メインエージェント
依存: Phase 7
成果物:
  - src/App.tsx (全コンポーネント統合)
  - src/hooks/useKeyboardShortcuts.ts
```

### 8-B. E2Eテスト
```
担当: メインエージェント
依存: Phase 8-A
成果物: e2e/*.spec.ts
```

---

## サブエージェント仕様

### 各エージェントの責務

```typescript
// エージェント起動テンプレート
interface AgentTask {
  name: string;           // エージェント名
  type: 'general-purpose' | 'Explore';
  dependencies: string[]; // 依存タスク
  inputs: string[];       // 入力ファイル/型定義
  outputs: string[];      // 出力ファイル
  tests: string[];        // テストファイル
  reviewChecklist: string[]; // レビュー項目
}
```

### エージェント起動例

```
# Phase 1 並列実行
Task(subagent_type='general-purpose', prompt='型定義を実装...')
Task(subagent_type='general-purpose', prompt='ユーティリティ関数を実装...')
Task(subagent_type='general-purpose', prompt='歌詞パーサーを実装...')
Task(subagent_type='general-purpose', prompt='イージング関数を実装...')

# 全完了後にレビュー
Task(subagent_type='general-purpose', prompt='Phase 1のコードレビュー...')
```

---

## レビューチェックリスト

### コードレビュー項目

#### 全般
- [ ] TypeScript型エラーがないこと
- [ ] ESLint警告がないこと
- [ ] 不要なconsole.logがないこと
- [ ] 適切なエラーハンドリング
- [ ] コメントが適切（過不足なし）

#### React コンポーネント
- [ ] 適切なメモ化 (useMemo, useCallback, React.memo)
- [ ] 副作用の適切な管理 (useEffect の依存配列)
- [ ] アクセシビリティ対応 (aria属性)
- [ ] イベントハンドラーの命名規則 (handle*)

#### テスト
- [ ] 正常系テストがあること
- [ ] 異常系/エッジケーステストがあること
- [ ] モックが適切に使われていること
- [ ] テストカバレッジ80%以上

#### パフォーマンス
- [ ] 不要な再レンダリングがないこと
- [ ] 大きなオブジェクトのメモ化
- [ ] イベントリスナーの適切なクリーンアップ

---

## テストファイル構造

```
src/
├── __tests__/
│   ├── utils/
│   │   ├── time.test.ts
│   │   ├── color.test.ts
│   │   ├── file.test.ts
│   │   └── lyricsParser.test.ts
│   ├── animations/
│   │   ├── easing.test.ts
│   │   ├── engine.test.ts
│   │   └── templates/
│   │       ├── typing.test.ts
│   │       ├── movement.test.ts
│   │       └── effects.test.ts
│   ├── stores/
│   │   ├── projectStore.test.ts
│   │   ├── timelineStore.test.ts
│   │   └── uiStore.test.ts
│   ├── hooks/
│   │   ├── useAudio.test.ts
│   │   └── useExport.test.ts
│   └── components/
│       ├── Layout/
│       ├── Timeline/
│       ├── Canvas/
│       ├── TextEditor/
│       ├── AnimationPanel/
│       ├── LyricsImport/
│       └── ExportPanel/
└── e2e/
    ├── audio-import.spec.ts
    ├── lyrics-import.spec.ts
    ├── text-editing.spec.ts
    ├── animation.spec.ts
    └── export.spec.ts
```

---

## 実行スケジュール

```
Phase 0 ──────────────────────────────────────────────→ 完了
         │
Phase 1  ├─ [A] 型定義 ─────────────────┐
         ├─ [B] ユーティリティ ──────────┤
         ├─ [C] 歌詞パーサー ────────────┼──→ レビュー
         └─ [D] イージング ─────────────┘
                                         │
Phase 2  ├─ [A] projectStore ───────────┐
         ├─ [B] timelineStore ──────────┼──→ レビュー
         └─ [C] uiStore ────────────────┘
                                         │
Phase 3  ├─ [A] レイアウト ─────────────┐
         └─ [B] 共通UI ─────────────────┼──→ レビュー
                                         │
Phase 4  ├─ [A] 音声・波形 ─────────────┐
         ├─ [B] タイムライン ───────────┤
         ├─ [C] 歌詞インポート ─────────┼──→ レビュー
         └─ [D] テキストエディタ ───────┘
                                         │
Phase 5  ├─ [A] アニメエンジン ─────────┐
         ├─ [B] テンプレート ───────────┼──→ レビュー
         └─ [C] アニメパネル ───────────┘
                                         │
Phase 6  └─ [A] プレビューCanvas ───────→ レビュー
                                         │
Phase 7  └─ [A] エクスポート ───────────→ レビュー
                                         │
Phase 8  └─ 統合・E2Eテスト ────────────→ 最終レビュー
```

---

## コマンドリファレンス

### 開発コマンド
```bash
# 開発サーバー起動
npm run dev

# 型チェック
npm run typecheck    # tsc --noEmit

# Lint
npm run lint         # eslint src/
npm run lint:fix     # eslint src/ --fix

# テスト
npm run test         # vitest
npm run test:run     # vitest run (CI用)
npm run test:coverage # vitest run --coverage

# ビルド
npm run build        # vite build
npm run preview      # vite preview
```

### 品質チェック (各Phase完了時)
```bash
npm run typecheck && npm run lint && npm run test:run && npm run build
```

---

## 注意事項

1. **依存関係の厳守**: 各Phaseの依存関係を必ず守る
2. **テストファースト**: 実装前にテストを書く
3. **レビュー必須**: Phase完了後は必ずレビューを実施
4. **型安全性**: `any`型の使用は原則禁止
5. **エラーハンドリング**: ユーザー操作には必ずフィードバックを返す
