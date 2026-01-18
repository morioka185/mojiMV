/**
 * シャッター（Shatter）アニメーション
 * テキストがガラスのように砕けて散る効果
 */

import type { TransitionEffect } from '../types';
import type { ShatterFragment } from '../../../types';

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
 * 破片情報を生成
 */
function generateFragments(
  progress: number,
  gridCols: number,
  gridRows: number,
  explosionForce: number,
  rotationRange: number,
  gravity: number,
  seed: number
): ShatterFragment[] {
  const random = seededRandom(seed);
  const fragments: ShatterFragment[] = [];

  for (let row = 0; row < gridRows; row++) {
    for (let col = 0; col < gridCols; col++) {
      // 各破片の爆発方向（中心から外側へ）
      const centerCol = (gridCols - 1) / 2;
      const centerRow = (gridRows - 1) / 2;
      const dirX = col - centerCol;
      const dirY = row - centerRow;

      // 距離に応じた基本力 + ランダム性
      const _distance = Math.sqrt(dirX * dirX + dirY * dirY) + 0.5;
      void _distance; // 将来の拡張用に保持
      const angle = Math.atan2(dirY, dirX) + (random() - 0.5) * 0.5;
      const force = explosionForce * (0.7 + random() * 0.6);

      // 時間（progress）に応じた位置計算
      // 放物線運動: x = vx * t, y = vy * t + 0.5 * g * t^2
      const t = progress;
      const vx = Math.cos(angle) * force;
      const vy = Math.sin(angle) * force - random() * force * 0.3;

      const offsetX = vx * t * 10;
      const offsetY = vy * t * 10 + gravity * t * t * 500;

      // 回転
      const rotationDir = random() > 0.5 ? 1 : -1;
      const rotation = rotationDir * rotationRange * t * (0.5 + random());

      // 透明度（後半でフェードアウト）
      const fadeStart = 0.4;
      const opacity = progress < fadeStart ? 1 : 1 - (progress - fadeStart) / (1 - fadeStart);

      // スケール（少し縮小）
      const scale = 1 - progress * 0.3 * random();

      fragments.push({
        offsetX,
        offsetY,
        rotation,
        opacity: Math.max(0, opacity),
        scale: Math.max(0.5, scale),
        gridX: col,
        gridY: row,
      });
    }
  }

  return fragments;
}

export const shatterEffect: TransitionEffect = {
  template: {
    type: 'shatter',
    name: 'シャッター',
    description: 'テキストがガラスのように砕けて散る。破壊や衝撃を表現',
    category: 'exit',
    defaultDuration: 1.0,
    defaultEasing: 'easeOutQuad',
    paramSchema: [
      {
        key: 'gridCols',
        name: '横分割数',
        type: 'number',
        default: 4,
        min: 2,
        max: 8,
        step: 1,
      },
      {
        key: 'gridRows',
        name: '縦分割数',
        type: 'number',
        default: 2,
        min: 1,
        max: 4,
        step: 1,
      },
      {
        key: 'explosionForce',
        name: '爆発力',
        type: 'number',
        default: 15,
        min: 5,
        max: 40,
        step: 5,
      },
      {
        key: 'rotationRange',
        name: '回転範囲',
        type: 'number',
        default: 45,
        min: 0,
        max: 180,
        step: 15,
      },
      {
        key: 'gravity',
        name: '重力',
        type: 'number',
        default: 2,
        min: 0,
        max: 5,
        step: 0.5,
      },
    ],
    defaultParams: {
      gridCols: 4,
      gridRows: 2,
      explosionForce: 15,
      rotationRange: 45,
      gravity: 2,
    },
  },
  calculate: (progress, params, direction) => {
    const p = direction === 'exit' ? progress : 1 - progress;

    const gridCols = (params.gridCols as number) ?? 4;
    const gridRows = (params.gridRows as number) ?? 2;
    const explosionForce = (params.explosionForce as number) ?? 15;
    const rotationRange = (params.rotationRange as number) ?? 45;
    const gravity = (params.gravity as number) ?? 2;

    // シード値は固定（同じアニメーションで同じ破片パターンになるように）
    const seed = 12345;

    const fragments = generateFragments(
      p,
      gridCols,
      gridRows,
      explosionForce,
      rotationRange,
      gravity,
      seed
    );

    return {
      shatterFragments: fragments,
      opacity: 1, // 個別の破片で透明度を制御
    };
  },
};
