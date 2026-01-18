import { forwardRef, useImperativeHandle, useRef, useCallback } from 'react';
import { animationEngine } from '../../animations/engine';
import type { TextElement, RenderState } from '../../types';

/**
 * RenderCanvasの外部インターフェース
 */
export interface RenderCanvasRef {
  /** 指定時間のフレームをレンダリングしてImageDataを返す */
  renderFrame: (time: number) => ImageData | null;
  /** 内部のCanvasエレメントを取得 */
  getCanvas: () => HTMLCanvasElement | null;
}

/**
 * RenderCanvasのプロパティ
 */
export interface RenderCanvasProps {
  /** 出力幅（px） */
  width: number;
  /** 出力高さ（px） */
  height: number;
  /** 背景色 */
  backgroundColor?: string;
  /** レンダリングするテキスト要素のリスト */
  elements: TextElement[];
}

/**
 * テキスト要素を描画
 */
function renderTextElement(
  ctx: CanvasRenderingContext2D,
  element: TextElement,
  state: RenderState,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { style, animation } = element;

  ctx.save();

  // 位置計算（パーセントからピクセルに変換）
  // stateのx,yはオフセットとして加算
  const baseX = (element.position.x / 100) * canvasWidth;
  const baseY = (element.position.y / 100) * canvasHeight;
  const x = baseX + (state.x || 0);
  const y = baseY + (state.y || 0);

  // 透明度
  ctx.globalAlpha = state.opacity;

  // 変形（原点を中心に）
  ctx.translate(x, y);
  ctx.rotate((state.rotation * Math.PI) / 180);
  ctx.scale(state.scale, state.scale);

  // フォント設定
  ctx.font = `${style.fontWeight} ${style.fontSize}px ${style.fontFamily}`;
  ctx.textAlign = (style.textAlign || 'center') as CanvasTextAlign;
  ctx.textBaseline = 'middle';

  // タイプライター効果の場合、表示テキストを計算
  let displayText = state.text;
  if (animation.enter.type === 'typewriter') {
    // engine側で計算済みのstateからtextを使用
    displayText = state.text;
  }

  // グローエフェクト
  if (state.glowIntensity && state.glowIntensity > 0) {
    ctx.shadowBlur = state.glowIntensity;
    ctx.shadowColor = state.glowColor || style.color;
  } else if (style.shadowBlur && style.shadowBlur > 0) {
    // 通常の影
    ctx.shadowBlur = style.shadowBlur;
    ctx.shadowColor = style.shadowColor || 'rgba(0,0,0,0.5)';
    ctx.shadowOffsetX = style.shadowOffsetX || 0;
    ctx.shadowOffsetY = style.shadowOffsetY || 0;
  }

  // 縁取り
  if (style.strokeWidth && style.strokeWidth > 0) {
    ctx.strokeStyle = style.strokeColor || '#000000';
    ctx.lineWidth = style.strokeWidth * 2;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeText(displayText, 0, 0);
  }

  // テキスト本体
  ctx.fillStyle = state.color || style.color;
  ctx.fillText(displayText, 0, 0);

  ctx.restore();
}

/**
 * オフスクリーンレンダリング用Canvasコンポーネント
 * エクスポート時のフレーム単位レンダリングに使用
 *
 * 特徴:
 * - DOMにレンダリングしない（非表示Canvas）
 * - 正確な出力解像度でレンダリング
 * - renderFrame()メソッドでオンデマンドレンダリング
 * - ImageDataを返すことでFFmpegエンコードに対応
 */
export const RenderCanvas = forwardRef<RenderCanvasRef, RenderCanvasProps>(
  function RenderCanvas(
    { width, height, backgroundColor = '#000000', elements },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // Canvas要素を遅延生成（オフスクリーン）
    const getOrCreateCanvas = useCallback((): HTMLCanvasElement => {
      if (!canvasRef.current) {
        // オフスクリーンCanvas生成
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvasRef.current = canvas;
      } else {
        // サイズが変更された場合は更新
        if (canvasRef.current.width !== width || canvasRef.current.height !== height) {
          canvasRef.current.width = width;
          canvasRef.current.height = height;
        }
      }
      return canvasRef.current;
    }, [width, height]);

    /**
     * 指定時間のフレームをレンダリング
     */
    const renderFrame = useCallback(
      (time: number): ImageData | null => {
        const canvas = getOrCreateCanvas();
        const ctx = canvas.getContext('2d', {
          // 高品質レンダリング設定
          alpha: false,
          desynchronized: true,
        });

        if (!ctx) {
          return null;
        }

        // 高品質レンダリング設定
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // 背景クリア
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, width, height);

        // 要素を描画順（startTime順）でソート
        const sortedElements = [...elements].sort(
          (a, b) => a.startTime - b.startTime
        );

        // 各テキスト要素を描画
        for (const element of sortedElements) {
          const state = animationEngine.calculateState(element, time);
          if (state.visible) {
            renderTextElement(ctx, element, state, width, height);
          }
        }

        // ImageDataを返す
        return ctx.getImageData(0, 0, width, height);
      },
      [getOrCreateCanvas, backgroundColor, width, height, elements]
    );

    /**
     * 内部Canvasを取得
     */
    const getCanvas = useCallback((): HTMLCanvasElement | null => {
      return canvasRef.current;
    }, []);

    // refを通じてメソッドを公開
    useImperativeHandle(
      ref,
      () => ({
        renderFrame,
        getCanvas,
      }),
      [renderFrame, getCanvas]
    );

    // DOMに何もレンダリングしない
    return null;
  }
);
