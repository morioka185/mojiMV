import { useCallback } from 'react';
import type { TextElement, RenderState, Project } from '../types';
import { animationEngine } from '../animations/engine';

interface UseCanvasRendererReturn {
  renderFrame: (
    ctx: CanvasRenderingContext2D,
    project: Project,
    currentTime: number
  ) => void;

  renderElement: (
    ctx: CanvasRenderingContext2D,
    element: TextElement,
    state: RenderState,
    canvasWidth: number,
    canvasHeight: number
  ) => void;
}

/**
 * Canvas描画用カスタムフック
 * テキスト要素の描画ロジックを提供する
 */
export function useCanvasRenderer(): UseCanvasRendererReturn {
  /**
   * 単一のテキスト要素を描画
   */
  /**
   * 色収差（Chromatic Aberration）エフェクトでテキストを描画
   */
  const renderWithChromaticAberration = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      text: string,
      offset: number,
      angle: number,
      style: TextElement['style']
    ): void => {
      // 角度をラジアンに変換
      const rad = (angle * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      // 赤チャンネル（負の方向にオフセット）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 0, 0, 0.6)';
      ctx.fillText(text, -offset * cos, -offset * sin);

      // 緑チャンネル（中央）
      ctx.fillStyle = 'rgba(0, 255, 0, 0.6)';
      ctx.fillText(text, 0, 0);

      // 青チャンネル（正の方向にオフセット）
      ctx.fillStyle = 'rgba(0, 0, 255, 0.6)';
      ctx.fillText(text, offset * cos, offset * sin);
      ctx.restore();

      // 元の色で上から描画（視認性確保）
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = style.color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    },
    []
  );

  const renderElement = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      element: TextElement,
      state: RenderState,
      canvasWidth: number,
      canvasHeight: number
    ): void => {
      const { style, animation } = element;

      ctx.save();

      // ブラーエフェクト
      if (state.blur && state.blur > 0) {
        ctx.filter = `blur(${state.blur}px)`;
      }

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

      // スケール（X/Y個別対応）
      const scaleX = state.scaleX ?? state.scale;
      const scaleY = state.scaleY ?? state.scale;
      ctx.scale(scaleX, scaleY);

      // 傾斜（skew）エフェクト
      if (state.skewX || state.skewY) {
        const skewXRad = ((state.skewX || 0) * Math.PI) / 180;
        const skewYRad = ((state.skewY || 0) * Math.PI) / 180;
        ctx.transform(1, Math.tan(skewYRad), Math.tan(skewXRad), 1, 0, 0);
      }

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

      // シャッターエフェクト（テキストを破片に分割して描画）
      if (state.shatterFragments && state.shatterFragments.length > 0) {
        const fragments = state.shatterFragments;

        // テキストのサイズを計測
        const metrics = ctx.measureText(displayText);
        const textWidth = metrics.width;
        const textHeight = style.fontSize * 1.2;

        // グリッドサイズを計算
        const gridCols = Math.max(...fragments.map((f) => f.gridX)) + 1;
        const gridRows = Math.max(...fragments.map((f) => f.gridY)) + 1;
        const cellWidth = textWidth / gridCols;
        const cellHeight = textHeight / gridRows;

        // 各破片を描画
        for (const frag of fragments) {
          ctx.save();

          // 破片の位置を計算
          const fragX = (frag.gridX - (gridCols - 1) / 2) * cellWidth;
          const fragY = (frag.gridY - (gridRows - 1) / 2) * cellHeight;

          // 破片の変形を適用
          ctx.translate(frag.offsetX, frag.offsetY);
          ctx.translate(fragX, fragY);
          ctx.rotate((frag.rotation * Math.PI) / 180);
          ctx.scale(frag.scale, frag.scale);
          ctx.globalAlpha = state.opacity * frag.opacity;

          // クリッピング領域を設定
          ctx.beginPath();
          ctx.rect(
            -cellWidth / 2 - 2,
            -cellHeight / 2 - 2,
            cellWidth + 4,
            cellHeight + 4
          );
          ctx.clip();

          // 縁取り（破片ごとに描画）
          if (style.strokeWidth && style.strokeWidth > 0) {
            ctx.strokeStyle = style.strokeColor || '#000000';
            ctx.lineWidth = style.strokeWidth * 2;
            ctx.lineJoin = 'round';
            ctx.miterLimit = 2;
            ctx.strokeText(displayText, -fragX, -fragY);
          }

          // テキストを描画（破片の位置に合わせてオフセット）
          ctx.fillStyle = state.color || style.color;
          ctx.fillText(displayText, -fragX, -fragY);

          ctx.restore();
        }
      } else {
        // 縁取り（通常描画）
        if (style.strokeWidth && style.strokeWidth > 0) {
          ctx.strokeStyle = style.strokeColor || '#000000';
          ctx.lineWidth = style.strokeWidth * 2;
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;
          ctx.strokeText(displayText, 0, 0);
        }
      }

      // シャッター以外のエフェクト描画
      if (!state.shatterFragments || state.shatterFragments.length === 0) {
        if ((state.splitOffsetX && state.splitOffsetX > 0) || (state.splitOffsetY && state.splitOffsetY > 0)) {
          // 分裂エフェクト（テキストを2つに分けて描画）
          const offsetX = state.splitOffsetX || 0;
          const offsetY = state.splitOffsetY || 0;

          ctx.save();
          ctx.fillStyle = state.color || style.color;
          // 1つ目（+方向）
          ctx.fillText(displayText, offsetX, offsetY);
          // 2つ目（-方向）
          ctx.fillText(displayText, -offsetX, -offsetY);
          ctx.restore();
        } else if (state.chromaticOffset && state.chromaticOffset > 0) {
          // 色収差エフェクト
          const chromaticAngle = state.chromaticAngle ?? 0;
          renderWithChromaticAberration(ctx, displayText, state.chromaticOffset, chromaticAngle, style);
        } else if (state.charOffsets && state.charOffsets.length > 0) {
          // 文字散乱エフェクト（scatter）
          const chars = [...displayText];
          const charWidths: number[] = [];
          let totalWidth = 0;

          // 各文字の幅を計測
          for (const char of chars) {
            const width = ctx.measureText(char).width;
            charWidths.push(width);
            totalWidth += width;
          }

          // 各文字を個別に描画
          let currentX = -totalWidth / 2;
          for (let i = 0; i < chars.length; i++) {
            const charOffset = state.charOffsets[i] || { x: 0, y: 0, rotation: 0, opacity: 1 };

            ctx.save();
            ctx.translate(currentX + charWidths[i] / 2 + charOffset.x, charOffset.y);
            ctx.rotate((charOffset.rotation * Math.PI) / 180);
            ctx.globalAlpha = state.opacity * charOffset.opacity;
            ctx.fillStyle = state.color || style.color;
            ctx.fillText(chars[i], 0, 0);
            ctx.restore();

            currentX += charWidths[i];
          }
        } else {
          // テキスト本体
          ctx.fillStyle = state.color || style.color;
          ctx.fillText(displayText, 0, 0);
        }
      }

      // グリッチスライス効果（追加の視覚的ノイズ）
      // 疑似乱数を使用してエクスポート時の再現性を確保
      if (state.glitchIntensity && state.glitchIntensity > 0 && state.glitchSlices) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        for (let i = 0; i < state.glitchSlices; i++) {
          // シードベースの疑似乱数（state.xをシードとして利用）
          const seed = (state.x || 0) * 12.9898 + i * 78.233;
          const pseudoRandom = Math.sin(seed) * 43758.5453;
          const random = pseudoRandom - Math.floor(pseudoRandom);
          const sliceOffset = (random - 0.5) * state.glitchIntensity * 2;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,0,0,0.3)' : 'rgba(0,255,255,0.3)';
          ctx.fillText(displayText, sliceOffset, 0);
        }
        ctx.restore();
      }

      ctx.restore();
    },
    [renderWithChromaticAberration]
  );

  /**
   * プロジェクト全体のフレームを描画
   */
  const renderFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      project: Project,
      currentTime: number
    ): void => {
      const { width, height, backgroundColor, elements } = project;

      // 背景
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);

      // 要素を描画順（startTime順）でソート
      const sortedElements = [...elements].sort(
        (a, b) => a.startTime - b.startTime
      );

      for (const element of sortedElements) {
        const state = animationEngine.calculateState(element, currentTime);
        if (state.visible) {
          renderElement(ctx, element, state, width, height);
        }
      }
    },
    [renderElement]
  );

  return { renderFrame, renderElement };
}
