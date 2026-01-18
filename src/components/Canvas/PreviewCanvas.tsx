import { useRef, useEffect, useCallback, useState } from 'react';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { animationEngine } from '../../animations/engine';
import type { TextElement, RenderState } from '../../types';

interface PreviewCanvasProps {
  width?: number;
  height?: number;
}

/**
 * 色収差エフェクトでテキストを描画
 */
function renderWithChromaticAberration(
  ctx: CanvasRenderingContext2D,
  text: string,
  offset: number,
  angle: number,
  style: TextElement['style']
): void {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255, 0, 0, 0.6)';
  ctx.fillText(text, -offset * cos, -offset * sin);
  ctx.fillStyle = 'rgba(0, 255, 0, 0.6)';
  ctx.fillText(text, 0, 0);
  ctx.fillStyle = 'rgba(0, 0, 255, 0.6)';
  ctx.fillText(text, offset * cos, offset * sin);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = style.color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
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

  // ブラーエフェクト
  if (state.blur && state.blur > 0) {
    ctx.filter = `blur(${state.blur}px)`;
  }

  // 位置計算（パーセントからピクセルに変換）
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
    displayText = state.text;
  }

  // グローエフェクト
  if (state.glowIntensity && state.glowIntensity > 0) {
    ctx.shadowBlur = state.glowIntensity;
    ctx.shadowColor = state.glowColor || style.color;
  } else if (style.shadowBlur && style.shadowBlur > 0) {
    ctx.shadowBlur = style.shadowBlur;
    ctx.shadowColor = style.shadowColor || 'rgba(0,0,0,0.5)';
    ctx.shadowOffsetX = style.shadowOffsetX || 0;
    ctx.shadowOffsetY = style.shadowOffsetY || 0;
  }

  // シャッターエフェクト（テキストを破片に分割して描画）
  if (state.shatterFragments && state.shatterFragments.length > 0) {
    const fragments = state.shatterFragments;
    const metrics = ctx.measureText(displayText);
    const textWidth = metrics.width;
    const textHeight = style.fontSize * 1.2;
    const gridCols = Math.max(...fragments.map((f) => f.gridX)) + 1;
    const gridRows = Math.max(...fragments.map((f) => f.gridY)) + 1;
    const cellWidth = textWidth / gridCols;
    const cellHeight = textHeight / gridRows;

    for (const frag of fragments) {
      ctx.save();
      const fragX = (frag.gridX - (gridCols - 1) / 2) * cellWidth;
      const fragY = (frag.gridY - (gridRows - 1) / 2) * cellHeight;
      ctx.translate(frag.offsetX, frag.offsetY);
      ctx.translate(fragX, fragY);
      ctx.rotate((frag.rotation * Math.PI) / 180);
      ctx.scale(frag.scale, frag.scale);
      ctx.globalAlpha = state.opacity * frag.opacity;
      ctx.beginPath();
      ctx.rect(-cellWidth / 2 - 2, -cellHeight / 2 - 2, cellWidth + 4, cellHeight + 4);
      ctx.clip();

      if (style.strokeWidth && style.strokeWidth > 0) {
        ctx.strokeStyle = style.strokeColor || '#000000';
        ctx.lineWidth = style.strokeWidth * 2;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.strokeText(displayText, -fragX, -fragY);
      }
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

    // 各種エフェクト描画
    if ((state.splitOffsetX && state.splitOffsetX > 0) || (state.splitOffsetY && state.splitOffsetY > 0)) {
      // 分裂エフェクト
      const offsetX = state.splitOffsetX || 0;
      const offsetY = state.splitOffsetY || 0;
      ctx.save();
      ctx.fillStyle = state.color || style.color;
      ctx.fillText(displayText, offsetX, offsetY);
      ctx.fillText(displayText, -offsetX, -offsetY);
      ctx.restore();
    } else if (state.chromaticOffset && state.chromaticOffset > 0) {
      // 色収差エフェクト
      renderWithChromaticAberration(ctx, displayText, state.chromaticOffset, state.chromaticAngle ?? 0, style);
    } else if (state.charOffsets && state.charOffsets.length > 0) {
      // 文字散乱エフェクト
      const chars = [...displayText];
      const charWidths: number[] = [];
      let totalWidth = 0;
      for (const char of chars) {
        const width = ctx.measureText(char).width;
        charWidths.push(width);
        totalWidth += width;
      }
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

  // グリッチスライス効果
  if (state.glitchIntensity && state.glitchIntensity > 0 && state.glitchSlices) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < state.glitchSlices; i++) {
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
}

/**
 * Canvasプレビューコンポーネント
 * テキストアニメーションをリアルタイムでプレビュー表示する
 */
export function PreviewCanvas({ width = 1920, height = 1080 }: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const { project } = useProjectStore();
  const isPlaying = useTimelineStore((state) => state.isPlaying);
  const currentTime = useTimelineStore((state) => state.currentTime);

  // コンテナサイズに応じてスケーリング
  const [scale, setScale] = useState(1);

  // Canvas描画（currentTimeはストアから直接取得して最新値を使用）
  const render = useCallback((time?: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !project) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 引数で渡された時間、またはストアから最新の時間を取得
    const renderTime = time ?? useTimelineStore.getState().currentTime;

    // 背景クリア
    ctx.fillStyle = project.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // 各テキスト要素を描画
    for (const element of project.elements) {
      const state = animationEngine.calculateState(element, renderTime);
      if (state.visible) {
        renderTextElement(ctx, element, state, width, height);
      }
    }
  }, [project, width, height]);

  // アニメーションループ
  useEffect(() => {
    const animate = (): void => {
      render();
      if (isPlaying) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(animate);
    } else {
      render(); // 停止中も現在のフレームを描画
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, render]);

  // currentTimeが変更されたら再描画（停止中のみ）
  useEffect(() => {
    if (!isPlaying) {
      render(currentTime);
    }
  }, [currentTime, isPlaying, render]);

  // コンテナサイズに応じてスケーリング
  useEffect(() => {
    const updateScale = (): void => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;

      const scaleX = containerWidth / width;
      const scaleY = containerHeight / height;
      setScale(Math.min(scaleX, scaleY, 1));
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [width, height]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center bg-black/50"
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="bg-black"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      />
    </div>
  );
}
