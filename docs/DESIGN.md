# mojiPV - 文字MV作成ツール 設計書

## 1. 概要

### 1.1 プロジェクト概要
日本語の文字MVに特化したWebベース動画作成ツール。音楽に合わせてテキストアニメーションを配置し、MP4として出力できる。

### 1.2 ターゲットユーザー
- ボカロP・音楽クリエイター
- 歌詞動画・リリックビデオ制作者
- 動画編集初心者

### 1.3 主要機能
- 音声ファイル読み込み・波形表示
- **歌詞ファイル読み込み・自動配置**
- テキストのタイムライン配置
- 豊富なアニメーションテンプレート
- リアルタイムプレビュー
- MP4エクスポート

---

## 2. 技術スタック

### 2.1 フロントエンド
| 技術 | 用途 | 選定理由 |
|------|------|----------|
| React 18 | UI構築 | コンポーネントベース、エコシステム |
| TypeScript | 型安全性 | 大規模開発での保守性 |
| Vite | ビルドツール | 高速HMR、モダンな開発体験 |
| Tailwind CSS | スタイリング | ユーティリティファースト、高速開発 |

### 2.2 コア機能
| 技術 | 用途 | 選定理由 |
|------|------|----------|
| Web Audio API | 音声処理・波形解析 | ブラウザ標準、高精度 |
| Canvas API | アニメーション描画 | 軽量、十分な表現力 |
| FFmpeg.wasm | MP4エンコード | ブラウザ内完結、サーバー不要 |

### 2.3 状態管理
| 技術 | 用途 | 選定理由 |
|------|------|----------|
| Zustand | グローバル状態管理 | 軽量、TypeScript親和性 |

---

## 3. アーキテクチャ

### 3.1 ディレクトリ構造
```
src/
├── components/
│   ├── Layout/
│   │   ├── Header.tsx           # ツールバー
│   │   ├── MainLayout.tsx       # メインレイアウト
│   │   └── Panel.tsx            # パネルラッパー
│   ├── Timeline/
│   │   ├── Timeline.tsx         # タイムラインコンテナ
│   │   ├── Waveform.tsx         # 波形表示
│   │   ├── TextTrack.tsx        # テキストトラック
│   │   ├── PlayHead.tsx         # 再生ヘッド
│   │   └── TimeRuler.tsx        # 時間ルーラー
│   ├── Canvas/
│   │   ├── PreviewCanvas.tsx    # プレビュー描画
│   │   └── RenderCanvas.tsx     # 出力用レンダリング
│   ├── TextEditor/
│   │   ├── TextEditor.tsx       # テキスト編集パネル
│   │   ├── StylePanel.tsx       # スタイル設定
│   │   └── FontSelector.tsx     # フォント選択
│   ├── AnimationPanel/
│   │   ├── AnimationPanel.tsx   # アニメーション設定
│   │   ├── TemplateSelector.tsx # テンプレート選択
│   │   └── ParameterEditor.tsx  # パラメーター編集
│   └── ExportPanel/
│       ├── ExportPanel.tsx      # 出力設定
│       └── ProgressBar.tsx      # 進捗表示
├── animations/
│   ├── engine.ts                # アニメーションエンジン
│   ├── easing.ts                # イージング関数
│   └── templates/
│       ├── typing.ts            # タイピング系
│       ├── movement.ts          # 動き系
│       └── effects.ts           # エフェクト系
├── stores/
│   ├── projectStore.ts          # プロジェクト状態
│   ├── timelineStore.ts         # タイムライン状態
│   └── uiStore.ts               # UI状態
├── hooks/
│   ├── useAudio.ts              # 音声処理
│   ├── useAnimation.ts          # アニメーション
│   ├── useExport.ts             # エクスポート
│   └── useProject.ts            # プロジェクト管理
├── types/
│   └── index.ts                 # 型定義
├── utils/
│   ├── time.ts                  # 時間変換
│   ├── color.ts                 # 色処理
│   └── file.ts                  # ファイル処理
├── App.tsx
├── main.tsx
└── index.css
```

### 3.2 データフロー図
```
┌─────────────────────────────────────────────────────────────┐
│                        ユーザー入力                          │
│  (音声ファイル、テキスト入力、アニメーション設定)              │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Zustand Store                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │ projectStore │ │timelineStore │ │   uiStore    │        │
│  │  - elements  │ │ - currentTime│ │ - selectedId │        │
│  │  - audio     │ │ - isPlaying  │ │ - panelState │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Reactコンポーネント                        │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐           │
│  │  Timeline  │  │   Canvas   │  │   Editor   │           │
│  │  Component │  │  Component │  │  Component │           │
│  └────────────┘  └────────────┘  └────────────┘           │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 アニメーションエンジン                        │
│  時間 → 各要素の状態計算 → Canvas描画                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. 型定義

### 4.1 プロジェクト
```typescript
interface Project {
  id: string;
  name: string;
  width: number;           // 動画幅 (例: 1920)
  height: number;          // 動画高さ (例: 1080)
  fps: number;             // フレームレート (例: 30)
  duration: number;        // 総時間（秒）
  backgroundColor: string; // 背景色
  audioFile?: AudioFile;
  elements: TextElement[];
}

interface AudioFile {
  id: string;
  name: string;
  url: string;             // ObjectURL or base64
  duration: number;
  waveformData: number[];  // 波形データ（正規化済み）
}
```

### 4.2 テキスト要素
```typescript
interface TextElement {
  id: string;
  text: string;
  startTime: number;       // 開始時間（秒）
  endTime: number;         // 終了時間（秒）
  style: TextStyle;
  position: Position;
  animation: AnimationConfig;
}

interface TextStyle {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  letterSpacing?: number;
  lineHeight?: number;
}

interface Position {
  x: number;               // 0-100 (%)
  y: number;               // 0-100 (%)
  anchorX: number;         // 0-1 (アンカーポイント)
  anchorY: number;
  rotation?: number;       // 度
  scale?: number;
}
```

### 4.3 アニメーション
```typescript
interface AnimationConfig {
  enter: AnimationEffect;  // 入場アニメーション
  exit?: AnimationEffect;  // 退場アニメーション
  during?: AnimationEffect[];  // 途中アニメーション
}

interface AnimationEffect {
  type: AnimationType;
  duration: number;        // 秒
  delay?: number;          // 開始遅延（秒）
  easing: EasingType;
  params: Record<string, number | string>;
}

type AnimationType =
  // タイピング系
  | 'typewriter'           // 一文字ずつ表示
  | 'fade-in-chars'        // 一文字ずつフェード
  | 'instant'              // 即座に表示
  // 動き系
  | 'fade-in'
  | 'fade-out'
  | 'slide-in'
  | 'slide-out'
  | 'scale-in'
  | 'scale-out'
  | 'bounce-in'
  | 'rotate-in'
  // エフェクト系
  | 'glow'
  | 'shake'
  | 'wave'
  | 'color-change';

type EasingType =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'ease-in-quad'
  | 'ease-out-quad'
  | 'ease-in-cubic'
  | 'ease-out-cubic'
  | 'ease-in-back'
  | 'ease-out-back'
  | 'ease-out-bounce';
```

---

## 5. 歌詞読み込み機能

### 5.1 対応フォーマット

#### プレーンテキスト (.txt)
最もシンプルな形式。1行1フレーズとして扱う。
```
夜空に浮かぶ星を見上げて
君のことを思い出す
あの日の約束を胸に
歩き続ける
```

#### LRC形式 (.lrc)
カラオケで広く使われるタイムスタンプ付き歌詞形式。
```
[ti:曲名]
[ar:アーティスト名]
[00:12.34]夜空に浮かぶ星を見上げて
[00:18.56]君のことを思い出す
[00:24.78]あの日の約束を胸に
[00:31.00]歩き続ける
```

#### SRT形式 (.srt)
動画字幕の標準形式。開始・終了時間が明確。
```
1
00:00:12,340 --> 00:00:18,560
夜空に浮かぶ星を見上げて

2
00:00:18,560 --> 00:00:24,780
君のことを思い出す
```

#### 拡張LRC形式 (Enhanced LRC)
単語・文字単位のタイムスタンプに対応。
```
[00:12.34]<00:12.34>夜<00:12.50>空<00:12.70>に<00:12.90>浮<00:13.10>かぶ
```

### 5.2 型定義

```typescript
// 歌詞ファイルの種類
type LyricsFileType = 'txt' | 'lrc' | 'srt' | 'enhanced-lrc';

// パース済み歌詞行
interface LyricsLine {
  text: string;
  startTime?: number;      // 秒（LRC/SRTの場合）
  endTime?: number;        // 秒（SRTの場合のみ必須）
  words?: LyricsWord[];    // 拡張LRCの場合
}

// 単語レベルのタイミング（拡張LRC用）
interface LyricsWord {
  text: string;
  startTime: number;
  endTime?: number;
}

// 歌詞インポート結果
interface LyricsImportResult {
  type: LyricsFileType;
  metadata?: {
    title?: string;
    artist?: string;
    album?: string;
  };
  lines: LyricsLine[];
}

// インポート設定
interface LyricsImportOptions {
  // タイムスタンプがない場合の配置方法
  placementMode: 'auto-distribute' | 'manual' | 'beat-sync';

  // 自動配置時の設定
  autoDistribute?: {
    startTime: number;       // 開始時間
    endTime: number;         // 終了時間
    gap: number;             // 行間の間隔（秒）
    lineDuration: number;    // 各行の表示時間（秒）
  };

  // デフォルトスタイル適用
  defaultStyle?: Partial<TextStyle>;

  // デフォルトアニメーション適用
  defaultAnimation?: Partial<AnimationConfig>;

  // 位置設定
  defaultPosition?: {
    x: number;
    y: number;
    alignment: 'left' | 'center' | 'right';
  };
}
```

### 5.3 パーサー実装

```typescript
// utils/lyricsParser.ts

export function parseLyrics(
  content: string,
  fileType: LyricsFileType
): LyricsImportResult {
  switch (fileType) {
    case 'txt':
      return parsePlainText(content);
    case 'lrc':
      return parseLRC(content);
    case 'srt':
      return parseSRT(content);
    case 'enhanced-lrc':
      return parseEnhancedLRC(content);
  }
}

// LRCパーサー
function parseLRC(content: string): LyricsImportResult {
  const lines = content.split('\n');
  const result: LyricsLine[] = [];
  const metadata: Record<string, string> = {};

  // タイムスタンプ正規表現: [mm:ss.xx] または [mm:ss:xx]
  const timeRegex = /\[(\d{2}):(\d{2})[.:](\d{2,3})\]/g;
  const metaRegex = /\[(\w+):(.+)\]/;

  for (const line of lines) {
    // メタデータチェック
    const metaMatch = line.match(metaRegex);
    if (metaMatch && !line.match(timeRegex)) {
      metadata[metaMatch[1]] = metaMatch[2].trim();
      continue;
    }

    // タイムスタンプ付き歌詞
    const timestamps: number[] = [];
    let text = line;
    let match;

    while ((match = timeRegex.exec(line)) !== null) {
      const minutes = parseInt(match[1]);
      const seconds = parseInt(match[2]);
      const ms = parseInt(match[3].padEnd(3, '0'));
      timestamps.push(minutes * 60 + seconds + ms / 1000);
      text = text.replace(match[0], '');
    }

    text = text.trim();
    if (text && timestamps.length > 0) {
      for (const time of timestamps) {
        result.push({ text, startTime: time });
      }
    }
  }

  // startTimeでソート
  result.sort((a, b) => (a.startTime || 0) - (b.startTime || 0));

  return {
    type: 'lrc',
    metadata: {
      title: metadata.ti,
      artist: metadata.ar,
      album: metadata.al
    },
    lines: result
  };
}

// SRTパーサー
function parseSRT(content: string): LyricsImportResult {
  const blocks = content.trim().split(/\n\n+/);
  const result: LyricsLine[] = [];

  // SRT時間形式: 00:00:12,340
  const timeRegex = /(\d{2}):(\d{2}):(\d{2}),(\d{3})/;

  for (const block of blocks) {
    const lines = block.split('\n');
    if (lines.length < 3) continue;

    const timeLine = lines[1];
    const [startStr, endStr] = timeLine.split(' --> ');

    const parseTime = (str: string): number => {
      const match = str.match(timeRegex);
      if (!match) return 0;
      return (
        parseInt(match[1]) * 3600 +
        parseInt(match[2]) * 60 +
        parseInt(match[3]) +
        parseInt(match[4]) / 1000
      );
    };

    result.push({
      text: lines.slice(2).join('\n'),
      startTime: parseTime(startStr),
      endTime: parseTime(endStr)
    });
  }

  return { type: 'srt', lines: result };
}
```

### 5.4 インポートフロー

```
┌─────────────────────────────────────────────────────────────┐
│                    歌詞ファイル選択                          │
│            (.txt / .lrc / .srt をサポート)                  │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    ファイル種類判定                          │
│              (拡張子 or 内容から自動検出)                    │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      パース処理                              │
│              (各形式に応じたパーサーを実行)                   │
└─────────────────────────┬───────────────────────────────────┘
                          ▼
                    ┌─────┴─────┐
                    ▼           ▼
        ┌───────────────┐  ┌───────────────┐
        │ タイムスタンプ  │  │ タイムスタンプ  │
        │     あり       │  │    なし        │
        └───────┬───────┘  └───────┬───────┘
                ▼                   ▼
        ┌───────────────┐  ┌───────────────────────┐
        │  自動配置     │  │    配置方法選択        │
        │ (時間情報使用) │  │ ┌─────────────────┐   │
        └───────┬───────┘  │ │ 均等配置        │   │
                │          │ │ 手動配置        │   │
                │          │ │ ビート同期      │   │
                │          │ └─────────────────┘   │
                │          └───────────┬───────────┘
                ▼                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   インポート設定ダイアログ                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ プレビュー                                           │   │
│  │ ┌─────────────────────────────────────────────────┐ │   │
│  │ │ 00:12.34  夜空に浮かぶ星を見上げて              │ │   │
│  │ │ 00:18.56  君のことを思い出す                    │ │   │
│  │ │ 00:24.78  あの日の約束を胸に                    │ │   │
│  │ └─────────────────────────────────────────────────┘ │   │
│  │                                                      │   │
│  │ デフォルトスタイル: [フォント▼] [サイズ] [色■]       │   │
│  │ デフォルト位置:     [中央▼] Y: [50]%                 │   │
│  │ デフォルトアニメ:   [タイプライター▼]                 │   │
│  │                                                      │   │
│  │           [キャンセル]  [インポート]                  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                TextElement[] として追加                      │
│            (タイムラインに一括配置)                          │
└─────────────────────────────────────────────────────────────┘
```

### 5.5 UIコンポーネント

```typescript
// components/LyricsImport/LyricsImportDialog.tsx
interface LyricsImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (elements: TextElement[]) => void;
}

// components/LyricsImport/LyricsPreview.tsx
interface LyricsPreviewProps {
  lyrics: LyricsLine[];
  options: LyricsImportOptions;
}

// components/LyricsImport/PlacementSettings.tsx
interface PlacementSettingsProps {
  hasTimestamps: boolean;
  audioDuration: number;
  options: LyricsImportOptions;
  onChange: (options: LyricsImportOptions) => void;
}
```

### 5.6 ディレクトリ構造の追加

```
src/
├── components/
│   ├── LyricsImport/
│   │   ├── LyricsImportDialog.tsx   # インポートダイアログ
│   │   ├── LyricsPreview.tsx        # プレビュー表示
│   │   ├── PlacementSettings.tsx    # 配置設定
│   │   └── index.ts
├── utils/
│   ├── lyricsParser.ts              # パーサー実装
│   └── lyricsToElements.ts          # TextElement変換
```

### 5.7 変換ロジック

```typescript
// utils/lyricsToElements.ts

export function lyricsToElements(
  lyrics: LyricsImportResult,
  options: LyricsImportOptions,
  audioDuration: number
): TextElement[] {
  const elements: TextElement[] = [];
  const { lines } = lyrics;

  // タイムスタンプがある場合
  if (lines[0]?.startTime !== undefined) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const nextLine = lines[i + 1];

      // 終了時間の決定
      const endTime = line.endTime
        ?? nextLine?.startTime
        ?? (line.startTime! + 3); // デフォルト3秒

      elements.push(createTextElement({
        text: line.text,
        startTime: line.startTime!,
        endTime,
        style: options.defaultStyle,
        animation: options.defaultAnimation,
        position: options.defaultPosition
      }));
    }
  }
  // タイムスタンプがない場合（均等配置）
  else if (options.placementMode === 'auto-distribute') {
    const { startTime, endTime, gap, lineDuration } = options.autoDistribute!;
    const totalTime = endTime - startTime;
    const timePerLine = totalTime / lines.length;

    lines.forEach((line, index) => {
      const lineStart = startTime + (index * timePerLine);
      elements.push(createTextElement({
        text: line.text,
        startTime: lineStart,
        endTime: lineStart + lineDuration,
        style: options.defaultStyle,
        animation: options.defaultAnimation,
        position: options.defaultPosition
      }));
    });
  }

  return elements;
}
```

---

## 6. コンポーネント詳細

### 6.1 Timeline コンポーネント

#### 機能
- 波形表示
- テキスト要素の配置・編集
- 再生ヘッド操作
- ズーム・スクロール

#### Props/State
```typescript
// timelineStore
interface TimelineState {
  currentTime: number;     // 現在の再生位置
  isPlaying: boolean;
  zoom: number;            // 1-10 (ズームレベル)
  scrollX: number;         // スクロール位置
}
```

#### イベント
- `onTimeChange`: 時間変更時
- `onElementSelect`: 要素選択時
- `onElementMove`: 要素移動時
- `onElementResize`: 要素リサイズ時

### 6.2 PreviewCanvas コンポーネント

#### 機能
- リアルタイムプレビュー表示
- アニメーション再生
- 選択要素のハイライト

#### レンダリングフロー
1. `currentTime` の変更を監視
2. 表示すべき要素をフィルタリング
3. 各要素のアニメーション状態を計算
4. Canvas に描画

#### パフォーマンス最適化
- `requestAnimationFrame` による描画
- 変更のない要素のキャッシュ
- 表示範囲外の要素スキップ

### 6.3 AnimationEngine

#### 責務
- 時間に基づくアニメーション状態計算
- テンプレートの適用
- イージング関数の適用

#### API
```typescript
class AnimationEngine {
  // 指定時間での要素の描画状態を計算
  calculateState(
    element: TextElement,
    currentTime: number
  ): RenderState;

  // Canvas に描画
  render(
    ctx: CanvasRenderingContext2D,
    element: TextElement,
    state: RenderState
  ): void;
}

interface RenderState {
  visible: boolean;
  text: string;            // 表示する文字列（タイピングで変化）
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  // 追加エフェクト
  glowIntensity?: number;
  shadowOffset?: { x: number; y: number };
}
```

---

## 6. アニメーションテンプレート詳細

### 6.1 タイピング系

#### typewriter（タイプライター）
```typescript
{
  type: 'typewriter',
  params: {
    charDelay: 0.05,       // 文字間隔（秒）
    cursor: true,          // カーソル表示
    cursorChar: '|',
    cursorBlink: true
  }
}
```

#### fade-in-chars（文字単位フェード）
```typescript
{
  type: 'fade-in-chars',
  params: {
    charDelay: 0.03,
    charDuration: 0.2,
    direction: 'left-to-right' | 'right-to-left' | 'center-out'
  }
}
```

### 6.2 動き系

#### slide-in（スライドイン）
```typescript
{
  type: 'slide-in',
  params: {
    direction: 'left' | 'right' | 'top' | 'bottom',
    distance: 100          // ピクセル
  }
}
```

#### bounce-in（バウンスイン）
```typescript
{
  type: 'bounce-in',
  params: {
    scale: 1.5,            // 最大スケール
    bounces: 2             // バウンス回数
  }
}
```

### 6.3 エフェクト系

#### glow（発光）
```typescript
{
  type: 'glow',
  params: {
    color: '#ffffff',
    intensity: 20,         // blur半径
    pulse: true,           // 脈動
    pulseSpeed: 1          // 脈動速度
  }
}
```

#### shake（揺れ）
```typescript
{
  type: 'shake',
  params: {
    intensity: 5,          // 揺れ幅（ピクセル）
    speed: 20              // 揺れ速度
  }
}
```

---

## 7. UI/UXデザイン

### 7.1 レイアウト
```
┌─────────────────────────────────────────────────────────────┐
│  [ロゴ]  [ファイル▼] [編集▼]  ──────  [▶再生] [⏹停止]  [出力]  │
├───────────────────────────────┬─────────────────────────────┤
│                               │                             │
│                               │   ┌─────────────────────┐   │
│      プレビューキャンバス       │   │  テキスト編集        │   │
│         (16:9)                │   │  ────────────        │   │
│                               │   │  フォント: [選択]     │   │
│                               │   │  サイズ:  [48] px    │   │
│    ┌─────────────────┐       │   │  色:     [■選択]     │   │
│    │  サンプルテキスト  │       │   └─────────────────────┘   │
│    └─────────────────┘       │                             │
│                               │   ┌─────────────────────┐   │
│                               │   │  アニメーション       │   │
│                               │   │  ────────────        │   │
│                               │   │  入場: [タイプライター▼]│   │
│                               │   │  退場: [フェードアウト▼]│   │
├───────────────────────────────┴─────────────────────────────┤
│  00:00                    00:30                      01:00  │
│  ├────────────────────────┼────────────────────────┼────── │
│  ▓▓▓▓░░▓▓░░░░▓▓▓░░░░░░░▓▓▓░░░░░░░▓▓░░░░░░░░▓▓▓▓░░░ (波形)  │
│  ┌──────────┐      ┌─────────────┐        ┌──────┐         │
│  │テキスト1  │      │  テキスト2   │        │テキスト3│        │
│  └──────────┘      └─────────────┘        └──────┘         │
│  △ 再生ヘッド                                               │
└─────────────────────────────────────────────────────────────┘
```

### 7.2 カラーパレット
```
Primary:     #6366f1 (Indigo)
Secondary:   #8b5cf6 (Violet)
Background:  #0f0f23 (Dark Navy)
Surface:     #1a1a2e (Dark Surface)
Border:      #2d2d44 (Border)
Text:        #e2e2e2 (Light Gray)
TextMuted:   #888888 (Muted)
Accent:      #22d3ee (Cyan)
Success:     #22c55e (Green)
Warning:     #f59e0b (Amber)
Error:       #ef4444 (Red)
```

### 7.3 操作フロー
1. **音声読み込み**: ドラッグ&ドロップ or ファイル選択
2. **テキスト追加**: タイムライン上でダブルクリック or ボタン
3. **配置調整**: ドラッグで開始/終了時間変更
4. **スタイル設定**: 右パネルで編集
5. **アニメーション設定**: テンプレート選択 + パラメータ調整
6. **プレビュー**: スペースキーで再生/停止
7. **出力**: 設定確認 → レンダリング → ダウンロード

---

## 8. エクスポート機能

### 8.1 処理フロー
```
1. 出力設定確認
   - 解像度選択 (1920x1080 / 1280x720)
   - フレームレート (30fps / 60fps)
   - 品質設定

2. フレーム生成
   ┌─────────────────────────────────────┐
   │  for each frame (0 to totalFrames) │
   │    → Canvas描画                     │
   │    → フレームデータ取得              │
   │    → バッファに追加                  │
   └─────────────────────────────────────┘

3. FFmpeg.wasmエンコード
   - 画像シーケンス → MP4
   - 音声合成
   - 出力

4. ダウンロード
   - Blobとして取得
   - ダウンロードリンク生成
```

### 8.2 FFmpeg コマンド
```bash
ffmpeg -framerate 30 -i frame_%d.png \
       -i audio.mp3 \
       -c:v libx264 -pix_fmt yuv420p \
       -c:a aac -shortest \
       output.mp4
```

### 8.3 メモリ管理
- 大量フレームのメモリ使用に注意
- チャンク単位での処理
- 進捗表示とキャンセル機能

---

## 9. 開発フェーズ

### Phase 1: 基盤構築（MVP）
- [ ] プロジェクト初期化
- [ ] 基本レイアウト
- [ ] 音声読み込み・波形表示
- [ ] **歌詞ファイル読み込み（.txt / .lrc / .srt）**
- [ ] テキスト追加・編集
- [ ] 基本アニメーション（3種）
- [ ] プレビュー再生

### Phase 2: アニメーション拡張
- [ ] アニメーションテンプレート追加
- [ ] パラメーター調整UI
- [ ] イージング選択
- [ ] 複数アニメーション組み合わせ

### Phase 3: 出力機能
- [ ] FFmpeg.wasm統合
- [ ] MP4エクスポート
- [ ] 進捗表示
- [ ] 解像度・品質設定

### Phase 4: 品質向上
- [ ] プロジェクト保存/読込
- [ ] Undo/Redo
- [ ] キーボードショートカット
- [ ] パフォーマンス最適化

---

## 10. 技術的考慮事項

### 10.1 パフォーマンス
- **Canvas最適化**: `willReadFrequently`, レイヤー分離
- **Re-render制御**: `useMemo`, `useCallback`, `React.memo`
- **波形データ**: ダウンサンプリング、WebWorkerで処理

### 10.2 ブラウザ対応
- Chrome/Edge（推奨）
- Firefox
- Safari（FFmpeg.wasmの制限あり）

### 10.3 制限事項
- フォント: システムフォント + Web Safe Fonts
- 音声: MP3/WAV/OGG（コーデック依存）
- 出力: ブラウザのメモリ制限

---

## 11. 将来の拡張案

- 画像/動画の背景設定
- エフェクトレイヤー（パーティクル等）
- テンプレートギャラリー
- クラウド保存
- 共同編集
- AI歌詞同期

---

## 付録

### A. 使用ライブラリ
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.4.0",
    "@ffmpeg/ffmpeg": "^0.12.0",
    "@ffmpeg/util": "^0.12.0",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^5.0.0",
    "@types/react": "^18.2.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

### B. キーボードショートカット
| キー | 機能 |
|------|------|
| Space | 再生/停止 |
| ← / → | 1秒移動 |
| Shift + ← / → | 0.1秒移動 |
| Delete | 選択要素削除 |
| Ctrl + Z | 元に戻す |
| Ctrl + Y | やり直し |
| Ctrl + S | 保存 |
| Ctrl + E | エクスポート |
| Ctrl + L | 歌詞インポート |
| Ctrl + O | 音声ファイルを開く |

### C. 参考リソース
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [FFmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)
- [Zustand](https://github.com/pmndrs/zustand)
