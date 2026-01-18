/**
 * 散乱（Scatter）アニメーション
 * 文字がバラバラに散らばる効果
 */

import type { TransitionEffect } from '../types';

/**
 * シード値から擬似乱数を生成（再現可能）
 */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

/**
 * 文字ごとのオフセット情報を生成
 * 注: 実際の文字数は描画時に決定されるため、
 * 最大文字数を想定して生成し、描画側で使用する
 */
function generateCharOffsets(
  progress: number,
  distance: number,
  rotationRange: number,
  fadeOut: boolean,
  seed: number,
  maxChars: number = 50
): Array<{ x: number; y: number; rotation: number; opacity: number }> {
  const random = seededRandom(seed);
  const offsets: Array<{ x: number; y: number; rotation: number; opacity: number }> = [];

  for (let i = 0; i < maxChars; i++) {
    // 各文字の飛散方向（ランダム）
    const angle = random() * Math.PI * 2;
    const force = distance * (0.5 + random() * 0.5);

    // 位置オフセット
    const x = Math.cos(angle) * force * progress;
    const y = Math.sin(angle) * force * progress;

    // 回転
    const rotationDir = random() > 0.5 ? 1 : -1;
    const rotation = rotationDir * rotationRange * progress * (0.5 + random() * 0.5);

    // 透明度（後半でフェードアウト）
    let opacity = 1;
    if (fadeOut) {
      const fadeStart = 0.3;
      if (progress > fadeStart) {
        opacity = 1 - (progress - fadeStart) / (1 - fadeStart);
      }
    }

    offsets.push({
      x,
      y,
      rotation,
      opacity: Math.max(0, opacity),
    });
  }

  return offsets;
}

export const scatterEffect: TransitionEffect = {
  template: {
    type: 'scatter',
    name: '散乱',
    description: '文字がバラバラに散らばる。崩壊や混乱を表現',
    category: 'exit',
    defaultDuration: 0.8,
    defaultEasing: 'easeOutExpo',
    paramSchema: [
      {
        key: 'distance',
        name: '飛散距離',
        type: 'number',
        default: 200,
        min: 50,
        max: 500,
        step: 25,
      },
      {
        key: 'rotationRange',
        name: '回転範囲',
        type: 'number',
        default: 180,
        min: 0,
        max: 360,
        step: 15,
      },
      {
        key: 'fadeOut',
        name: 'フェードアウト',
        type: 'boolean',
        default: true,
      },
    ],
    defaultParams: {
      distance: 200,
      rotationRange: 180,
      fadeOut: true,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;
    const distance = (params.distance as number) ?? 200;
    const rotationRange = (params.rotationRange as number) ?? 180;
    const fadeOut = (params.fadeOut as boolean) ?? true;

    // シード値は固定（同じアニメーションで同じパターンになるように）
    const seed = 54321;

    const charOffsets = generateCharOffsets(
      p,
      distance,
      rotationRange,
      fadeOut,
      seed
    );

    return {
      charOffsets,
      opacity: 1, // 個別の文字で透明度を制御
    };
  },
};
