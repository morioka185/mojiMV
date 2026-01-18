/**
 * useAudio Hook
 * Web Audio APIを使用した音声処理フック
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { useTimelineStore } from '../stores/timelineStore';
import { useProjectStore } from '../stores/projectStore';
import type { AudioFile } from '../types';
import { generateId } from '../utils/id';

// ============================================================================
// Types
// ============================================================================

export interface UseAudioReturn {
  /** 音声が読み込まれているか */
  isLoaded: boolean;
  /** 再生中か */
  isPlaying: boolean;
  /** 現在の再生位置（秒） */
  currentTime: number;
  /** 音声の長さ（秒） */
  duration: number;

  /** 音声ファイルを読み込む */
  loadAudio: (file: File) => Promise<AudioFile>;
  /** 再生を開始 */
  play: () => void;
  /** 一時停止 */
  pause: () => void;
  /** 停止（先頭に戻る） */
  stop: () => void;
  /** 指定時間にシーク */
  seekTo: (time: number) => void;

  /** 波形データ */
  waveformData: Float32Array | null;

  /** エラーメッセージ */
  error: string | null;
}

// ============================================================================
// Constants
// ============================================================================

/** 波形データのサンプル数 */
const WAVEFORM_SAMPLES = 1000;

// ============================================================================
// Hook Implementation
// ============================================================================

export function useAudio(): UseAudioReturn {
  // Refs for Web Audio API objects
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);

  // Local state
  const [isLoaded, setIsLoaded] = useState(false);
  const [duration, setDuration] = useState(0);
  const [waveformData, setWaveformData] = useState<Float32Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Store state and actions
  const {
    isPlaying,
    currentTime,
    setCurrentTime,
    play: storePlay,
    pause: storePause
  } = useTimelineStore();
  const { setAudioFile } = useProjectStore();

  // ========================================================================
  // AudioContext Initialization
  // ========================================================================

  /**
   * AudioContextを取得（なければ作成）
   * AudioContextはユーザーインタラクション後に初期化する必要がある
   */
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  // ========================================================================
  // Audio File Loading
  // ========================================================================

  /**
   * 音声ファイルを読み込み、波形データを生成する
   */
  const loadAudio = useCallback(async (file: File): Promise<AudioFile> => {
    setError(null);

    try {
      const ctx = getAudioContext();

      // Resume AudioContext if suspended (browsers require user gesture)
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();

      // Decode audio data
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      audioBufferRef.current = audioBuffer;
      setDuration(audioBuffer.duration);

      // Generate waveform data (downsampled)
      const rawData = audioBuffer.getChannelData(0);
      const blockSize = Math.floor(rawData.length / WAVEFORM_SAMPLES);
      const waveform = new Float32Array(WAVEFORM_SAMPLES);

      for (let i = 0; i < WAVEFORM_SAMPLES; i++) {
        let sum = 0;
        const startIndex = i * blockSize;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(rawData[startIndex + j]);
        }
        waveform[i] = sum / blockSize;
      }

      // Normalize waveform data (0-1)
      const max = Math.max(...waveform);
      if (max > 0) {
        for (let i = 0; i < WAVEFORM_SAMPLES; i++) {
          waveform[i] = waveform[i] / max;
        }
      }

      setWaveformData(waveform);
      setIsLoaded(true);

      // Create AudioFile object
      const audioFile: AudioFile = {
        id: generateId(),
        name: file.name,
        url: URL.createObjectURL(file),
        duration: audioBuffer.duration,
        waveformData: waveform,
      };

      // Update project store
      setAudioFile(audioFile);

      return audioFile;
    } catch (e) {
      const message = e instanceof Error ? e.message : '音声ファイルの読み込みに失敗しました';
      setError(message);
      throw new Error(message);
    }
  }, [getAudioContext, setAudioFile]);

  // ========================================================================
  // Playback Controls
  // ========================================================================

  /**
   * 再生を開始
   */
  const play = useCallback(() => {
    if (!audioBufferRef.current || !audioContextRef.current) return;

    const ctx = audioContextRef.current;

    // Resume AudioContext if suspended
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    // Stop existing source if any
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch {
        // Ignore error if already stopped
      }
    }

    // Create new source node
    const source = ctx.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.connect(ctx.destination);

    // Record start time for tracking
    offsetRef.current = currentTime;
    startTimeRef.current = ctx.currentTime;

    // Start playback from current position
    source.start(0, currentTime);
    sourceNodeRef.current = source;

    // Handle playback end
    source.onended = () => {
      if (sourceNodeRef.current === source) {
        storePause();
      }
    };

    storePlay();
  }, [currentTime, storePlay, storePause]);

  /**
   * 一時停止
   */
  const pause = useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch {
        // Ignore error if already stopped
      }
      sourceNodeRef.current = null;
    }
    storePause();
  }, [storePause]);

  /**
   * 停止（先頭に戻る）
   */
  const stop = useCallback(() => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch {
        // Ignore error if already stopped
      }
      sourceNodeRef.current = null;
    }
    setCurrentTime(0);
    storePause();
  }, [setCurrentTime, storePause]);

  /**
   * 指定時間にシーク
   */
  const seekTo = useCallback((time: number) => {
    const wasPlaying = isPlaying;

    // Stop current playback
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch {
        // Ignore error if already stopped
      }
      sourceNodeRef.current = null;
    }

    // Update current time
    setCurrentTime(time);

    // Resume playback if it was playing
    if (wasPlaying && audioBufferRef.current && audioContextRef.current) {
      const ctx = audioContextRef.current;
      const source = ctx.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(ctx.destination);

      offsetRef.current = time;
      startTimeRef.current = ctx.currentTime;

      source.start(0, time);
      sourceNodeRef.current = source;

      source.onended = () => {
        if (sourceNodeRef.current === source) {
          storePause();
        }
      };
    }
  }, [isPlaying, setCurrentTime, storePause]);

  // ========================================================================
  // Time Update Effect
  // ========================================================================

  /**
   * 再生中の時間を更新するエフェクト
   * requestAnimationFrameを使用して滑らかに更新
   */
  useEffect(() => {
    let animationId: number;

    const updateTime = () => {
      if (isPlaying && audioContextRef.current && audioBufferRef.current) {
        const elapsed = audioContextRef.current.currentTime - startTimeRef.current;
        const newTime = offsetRef.current + elapsed;

        if (newTime < audioBufferRef.current.duration) {
          setCurrentTime(newTime);
          animationId = requestAnimationFrame(updateTime);
        } else {
          // Playback reached end
          setCurrentTime(audioBufferRef.current.duration);
          storePause();
        }
      }
    };

    if (isPlaying) {
      animationId = requestAnimationFrame(updateTime);
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, setCurrentTime, storePause]);

  // ========================================================================
  // Cleanup Effect
  // ========================================================================

  /**
   * コンポーネントのアンマウント時にリソースをクリーンアップ
   */
  useEffect(() => {
    return () => {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.stop();
        } catch {
          // Ignore error if already stopped
        }
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // ========================================================================
  // Return Value
  // ========================================================================

  return {
    isLoaded,
    isPlaying,
    currentTime,
    duration,
    loadAudio,
    play,
    pause,
    stop,
    seekTo,
    waveformData,
    error,
  };
}
