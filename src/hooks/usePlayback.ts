/**
 * usePlayback Hook
 * 再生ループを管理し、タイムラインの時間を更新します
 * 音声の有無に関わらず動作します
 */

import { useEffect, useRef } from 'react';
import { useTimelineStore } from '../stores/timelineStore';
import { useProjectStore } from '../stores/projectStore';

/**
 * 再生ループを管理するフック
 * isPlayingがtrueの間、currentTimeを更新し続けます
 */
export function usePlayback() {
  const isPlaying = useTimelineStore((state) => state.isPlaying);
  const setCurrentTime = useTimelineStore((state) => state.setCurrentTime);
  const pause = useTimelineStore((state) => state.pause);

  const project = useProjectStore((state) => state.project);
  const duration = project?.duration ?? 60;
  const hasAudio = !!project?.audioFile;

  // 再生開始時のタイムスタンプと開始時間を保持
  const startTimestampRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    // 音声がロードされている場合はuseAudioが時間更新を担当するためスキップ
    if (hasAudio) {
      return;
    }

    let animationId: number;

    const updateTime = (timestamp: number) => {
      if (!startTimestampRef.current) {
        // 再生開始時のタイムスタンプと現在時間を記録
        startTimestampRef.current = timestamp;
        startTimeRef.current = useTimelineStore.getState().currentTime;
      }

      // 経過時間を計算（ミリ秒→秒）
      const elapsed = (timestamp - startTimestampRef.current) / 1000;
      const newTime = startTimeRef.current + elapsed;

      if (newTime >= duration) {
        // 終端に達したら停止
        setCurrentTime(duration);
        pause();
      } else {
        setCurrentTime(newTime);
        animationId = requestAnimationFrame(updateTime);
      }
    };

    if (isPlaying) {
      startTimestampRef.current = 0;
      animationId = requestAnimationFrame(updateTime);
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, hasAudio, duration, setCurrentTime, pause]);
}
