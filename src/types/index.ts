// ============================================================================
// mojiPV - Type Definitions
// ============================================================================

// ============================================================================
// Animation Types
// ============================================================================

/**
 * アニメーションの種類
 */
export type AnimationType =
  | 'none'
  | 'instant'
  | 'typewriter'
  | 'fade-in-chars'
  | 'fade-in'
  | 'fade-out'
  | 'slide-in'
  | 'slide-out'
  | 'scale-in'
  | 'scale-out'
  | 'bounce-in'
  | 'rotate-in'
  | 'glow'
  | 'shake'
  | 'wave'
  | 'color-change'
  // 心理的圧迫感・情報多層性のための新アニメーション
  | 'depth-zoom'      // 奥から急速に迫る3D的拡大
  | 'glitch'          // デジタルノイズ/グリッチ効果
  | 'blur-in'         // ぼかしからフォーカスイン
  | 'blur-out'        // フォーカスからぼかしへ
  | 'flicker'         // 不規則な点滅/ストロボ
  | 'distort'         // 歪み効果
  | 'pressure'        // じわじわと迫る圧迫感
  | 'scatter'         // 文字が散らばる
  | 'split'           // 文字が分離/崩壊
  | 'chromatic'       // 色収差エフェクト
  | 'shatter';        // テキストが砕けて散る

/**
 * イージングの種類
 */
export type EasingType =
  // 線形
  | 'linear'
  // 汎用エイリアス
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  // Quad (二次)
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  // Cubic (三次)
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  // Quart (四次)
  | 'easeInQuart'
  | 'easeOutQuart'
  | 'easeInOutQuart'
  // Sine (サイン波)
  | 'easeInSine'
  | 'easeOutSine'
  | 'easeInOutSine'
  // Expo (指数)
  | 'easeInExpo'
  | 'easeOutExpo'
  | 'easeInOutExpo'
  // Back (行き過ぎ)
  | 'easeInBack'
  | 'easeOutBack'
  | 'easeInOutBack'
  // Bounce (バウンス)
  | 'easeInBounce'
  | 'easeOutBounce'
  | 'easeInOutBounce'
  // Elastic (弾性)
  | 'easeInElastic'
  | 'easeOutElastic'
  | 'easeInOutElastic';

/**
 * イージング関数の型定義
 * @param t - 0から1の進行度
 * @returns 0から1のイージング適用後の値
 */
export type EasingFunction = (t: number) => number;

/**
 * アニメーションエフェクトの設定
 */
export interface AnimationEffect {
  /** アニメーションの種類 */
  type: AnimationType;
  /** アニメーションの長さ（秒） */
  duration: number;
  /** 開始遅延（秒） */
  delay?: number;
  /** イージング関数 */
  easing: EasingType;
  /** アニメーション固有のパラメータ */
  params: Record<string, number | string | boolean>;
}

/**
 * テキスト要素のアニメーション設定
 */
export interface AnimationConfig {
  /** 出現時のアニメーション */
  enter: AnimationEffect;
  /** 退出時のアニメーション */
  exit?: AnimationEffect;
  /** 表示中のアニメーション（複数指定可能） */
  during?: AnimationEffect[];
}

// ============================================================================
// Text Style & Position Types
// ============================================================================

/**
 * テキストのスタイル設定
 */
export interface TextStyle {
  /** フォントファミリー */
  fontFamily: string;
  /** フォントサイズ（px） */
  fontSize: number;
  /** フォントウェイト (100-900) */
  fontWeight: number;
  /** テキスト色 */
  color: string;
  /** 縁取り色 */
  strokeColor?: string;
  /** 縁取り幅（px） */
  strokeWidth?: number;
  /** 影の色 */
  shadowColor?: string;
  /** 影のぼかし量（px） */
  shadowBlur?: number;
  /** 影のX方向オフセット（px） */
  shadowOffsetX?: number;
  /** 影のY方向オフセット（px） */
  shadowOffsetY?: number;
  /** 文字間隔（px） */
  letterSpacing?: number;
  /** 行の高さ */
  lineHeight?: number;
  /** テキストの配置 */
  textAlign?: 'left' | 'center' | 'right';
}

/**
 * 要素の位置設定
 */
export interface Position {
  /** X座標（0-100、%単位） */
  x: number;
  /** Y座標（0-100、%単位） */
  y: number;
  /** アンカーポイントX（0-1） */
  anchorX: number;
  /** アンカーポイントY（0-1） */
  anchorY: number;
  /** 回転角度（度） */
  rotation?: number;
  /** スケール（1.0が等倍） */
  scale?: number;
}

// ============================================================================
// Text Element Types
// ============================================================================

/**
 * テキスト要素
 */
export interface TextElement {
  /** 要素の一意識別子 */
  id: string;
  /** 表示するテキスト */
  text: string;
  /** 表示開始時間（秒） */
  startTime: number;
  /** 表示終了時間（秒） */
  endTime: number;
  /** トラック番号（0から開始） */
  track: number;
  /** テキストのスタイル */
  style: TextStyle;
  /** 位置設定 */
  position: Position;
  /** アニメーション設定 */
  animation: AnimationConfig;
}

// ============================================================================
// Audio Types
// ============================================================================

/**
 * 音声ファイル情報
 */
export interface AudioFile {
  /** ファイルの一意識別子 */
  id: string;
  /** ファイル名 */
  name: string;
  /** ファイルURL（Object URL or Data URL） */
  url: string;
  /** 音声の長さ（秒） */
  duration: number;
  /** 波形データ */
  waveformData: Float32Array;
}

// ============================================================================
// Project Types
// ============================================================================

/**
 * プロジェクト情報
 */
export interface Project {
  /** プロジェクトの一意識別子 */
  id: string;
  /** プロジェクト名 */
  name: string;
  /** 動画幅（px） */
  width: number;
  /** 動画高さ（px） */
  height: number;
  /** フレームレート */
  fps: number;
  /** 総時間（秒） */
  duration: number;
  /** 背景色 */
  backgroundColor: string;
  /** 音声ファイル */
  audioFile?: AudioFile;
  /** テキスト要素のリスト */
  elements: TextElement[];
  /** 作成日時（Unixタイムスタンプ） */
  createdAt: number;
  /** 更新日時（Unixタイムスタンプ） */
  updatedAt: number;
}

// ============================================================================
// Lyrics Types
// ============================================================================

/**
 * 歌詞ファイルの形式
 */
export type LyricsFileType = 'txt' | 'lrc' | 'srt' | 'enhanced-lrc';

/**
 * 歌詞の単語情報（word-by-wordタイムスタンプ用）
 */
export interface LyricsWord {
  /** 単語のテキスト */
  text: string;
  /** 開始時間（秒） */
  startTime: number;
  /** 終了時間（秒） */
  endTime?: number;
}

/**
 * 歌詞の1行
 */
export interface LyricsLine {
  /** 行のテキスト */
  text: string;
  /** 開始時間（秒） */
  startTime?: number;
  /** 終了時間（秒） */
  endTime?: number;
  /** 単語ごとのタイミング情報 */
  words?: LyricsWord[];
}

/**
 * 歌詞インポート結果
 */
export interface LyricsImportResult {
  /** 検出されたファイル形式 */
  type: LyricsFileType;
  /** メタデータ */
  metadata?: {
    title?: string;
    artist?: string;
    album?: string;
  };
  /** 歌詞行のリスト */
  lines: LyricsLine[];
  /** タイムスタンプを持つかどうか */
  hasTimestamps?: boolean;
}

/**
 * 歌詞インポートオプション
 */
export interface LyricsImportOptions {
  /** 配置モード */
  placementMode: 'auto-distribute' | 'manual' | 'beat-sync';
  /** 自動配置の設定（UI用オブジェクト形式、または lyricsToElements用 boolean） */
  autoDistribute?:
    | {
        /** 開始時間（秒） */
        startTime: number;
        /** 終了時間（秒） */
        endTime: number;
        /** 行間のギャップ（秒） */
        gap: number;
        /** 1行の表示時間（秒） */
        lineDuration: number;
      }
    | boolean;
  /** デフォルトのテキストスタイル */
  defaultStyle?: Partial<TextStyle>;
  /** デフォルトのアニメーション設定 */
  defaultAnimation?: Partial<AnimationConfig>;
  /** デフォルトの位置設定 */
  defaultPosition?: {
    x: number;
    y: number;
    alignment: 'left' | 'center' | 'right';
  };
  /** デフォルトの表示時間（秒）- lyricsToElements用 */
  defaultLineDuration?: number;
  /** 開始時間（秒）- lyricsToElements用 */
  startTime?: number;
  /** 終了時間（秒）- lyricsToElements用 */
  endTime?: number;
  /** X位置（%）- lyricsToElements用 */
  positionX?: number;
  /** Y位置（%）- lyricsToElements用 */
  positionY?: number;
  /** 入場アニメーション設定 - lyricsToElements用 */
  defaultEnterAnimation?: Partial<AnimationConfig>;
  /** 退場アニメーション設定 - lyricsToElements用 */
  defaultExitAnimation?: Partial<AnimationConfig>;
}

// ============================================================================
// Rendering Types
// ============================================================================

/**
 * レンダリング時の要素状態
 */
export interface RenderState {
  /** 表示/非表示 */
  visible: boolean;
  /** 表示するテキスト */
  text: string;
  /** 不透明度（0-1） */
  opacity: number;
  /** X座標 */
  x: number;
  /** Y座標 */
  y: number;
  /** スケール */
  scale: number;
  /** 回転角度（度） */
  rotation: number;
  /** テキスト色（アニメーションで変化する場合） */
  color?: string;
  /** グローの強度 */
  glowIntensity?: number;
  /** グローの色 */
  glowColor?: string;
  // 新エフェクト用プロパティ
  /** ブラー量（px） */
  blur?: number;
  /** 歪み強度 */
  distortAmount?: number;
  /** 歪み周波数 */
  distortFrequency?: number;
  /** 色収差オフセット（px） */
  chromaticOffset?: number;
  /** 色収差角度（度） */
  chromaticAngle?: number;
  /** グリッチ強度 */
  glitchIntensity?: number;
  /** グリッチスライス数 */
  glitchSlices?: number;
  /** 文字分離オフセット（各文字ごとのオフセット配列） */
  charOffsets?: Array<{ x: number; y: number; rotation: number; opacity: number }>;
  /** スケールX（X方向のみの拡大） */
  scaleX?: number;
  /** スケールY（Y方向のみの拡大） */
  scaleY?: number;
  /** 傾斜角度（度） */
  skewX?: number;
  /** 傾斜角度（度） */
  skewY?: number;
  /** 分裂エフェクト: X方向の分離量（px） */
  splitOffsetX?: number;
  /** 分裂エフェクト: Y方向の分離量（px） */
  splitOffsetY?: number;
  /** シャッターエフェクト: 破片情報 */
  shatterFragments?: ShatterFragment[];
}

/**
 * シャッターエフェクトの破片情報
 */
export interface ShatterFragment {
  /** 破片のX方向オフセット（px） */
  offsetX: number;
  /** 破片のY方向オフセット（px） */
  offsetY: number;
  /** 破片の回転角度（度） */
  rotation: number;
  /** 破片の透明度（0-1） */
  opacity: number;
  /** 破片のスケール */
  scale: number;
  /** グリッド位置（列） */
  gridX: number;
  /** グリッド位置（行） */
  gridY: number;
}

/**
 * エクスポートオプション
 */
export interface ExportOptions {
  /** 出力幅（px） */
  width: number;
  /** 出力高さ（px） */
  height: number;
  /** フレームレート */
  fps: number;
  /** 出力形式 */
  format: 'mp4' | 'webm';
  /** 品質設定 */
  quality: 'high' | 'medium' | 'low';
}

/**
 * エクスポート進捗
 */
export interface ExportProgress {
  /** 現在のフェーズ */
  phase: 'idle' | 'preparing' | 'rendering' | 'encoding' | 'complete' | 'error';
  /** 進捗（0-100） */
  progress: number;
  /** 現在のフレーム番号 */
  currentFrame?: number;
  /** 総フレーム数 */
  totalFrames?: number;
  /** エラーメッセージ */
  error?: string;
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * ユニークIDを生成する
 */
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

/**
 * デフォルトのテキストスタイルを生成
 */
export const createDefaultTextStyle = (): TextStyle => ({
  fontFamily: 'Noto Sans JP',
  fontSize: 48,
  fontWeight: 700,
  color: '#ffffff',
  strokeColor: undefined,
  strokeWidth: undefined,
  shadowColor: undefined,
  shadowBlur: undefined,
  shadowOffsetX: undefined,
  shadowOffsetY: undefined,
  letterSpacing: undefined,
  lineHeight: undefined,
  textAlign: 'center',
});

/**
 * デフォルトの位置設定を生成
 */
export const createDefaultPosition = (): Position => ({
  x: 50,
  y: 50,
  anchorX: 0.5,
  anchorY: 0.5,
  rotation: 0,
  scale: 1,
});

/**
 * デフォルトのアニメーション設定を生成
 */
export const createDefaultAnimationConfig = (): AnimationConfig => ({
  enter: {
    type: 'fade-in',
    duration: 0.3,
    delay: 0,
    easing: 'ease-out',
    params: {},
  },
  exit: {
    type: 'fade-out',
    duration: 0.3,
    delay: 0,
    easing: 'ease-in',
    params: {},
  },
  during: [],
});

/**
 * デフォルトのテキスト要素を生成
 */
export const createDefaultTextElement = (
  overrides?: Partial<TextElement>
): TextElement => ({
  id: generateId(),
  text: 'テキスト',
  startTime: 0,
  endTime: 5,
  track: 0,
  style: createDefaultTextStyle(),
  position: createDefaultPosition(),
  animation: createDefaultAnimationConfig(),
  ...overrides,
});

/**
 * デフォルトのプロジェクトを生成
 */
export const createDefaultProject = (
  overrides?: Partial<Project>
): Project => {
  const now = Date.now();
  return {
    id: generateId(),
    name: '新規プロジェクト',
    width: 1920,
    height: 1080,
    fps: 30,
    duration: 60,
    backgroundColor: '#000000',
    audioFile: undefined,
    elements: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
};
