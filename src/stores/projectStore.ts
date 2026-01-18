/**
 * プロジェクト状態管理ストア
 * Zustandを使用してプロジェクトの状態を管理します
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Project, TextElement, AudioFile } from '../types';
import { createDefaultProject, createDefaultTextElement } from '../types';
import { generateId } from '../utils/id';

// ============================================================================
// State Types
// ============================================================================

export interface ProjectState {
  project: Project | null;
  isDirty: boolean;
}

// ============================================================================
// Action Types
// ============================================================================

export interface ProjectActions {
  // プロジェクト管理
  createProject: (name?: string) => void;
  loadProject: (project: Project) => void;
  updateProject: (updates: Partial<Project>) => void;
  clearProject: () => void;

  // 音声ファイル
  setAudioFile: (audio: AudioFile | undefined) => void;

  // テキスト要素のCRUD
  addElement: (element: TextElement) => void;
  updateElement: (id: string, updates: Partial<TextElement>) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => TextElement | null;

  // 複数要素操作
  addElements: (elements: TextElement[]) => void;
  removeElements: (ids: string[]) => void;
  clearElements: () => void;

  // 要素の順序変更
  moveElement: (id: string, newStartTime: number) => void;
  resizeElement: (id: string, startTime: number, endTime: number) => void;

  // 要素取得ヘルパー
  getElementById: (id: string) => TextElement | undefined;
  getElementsByTimeRange: (start: number, end: number) => TextElement[];

  // ダーティフラグ
  setDirty: (dirty: boolean) => void;

  // JSON変換
  exportToJson: () => string;
  importFromJson: (json: string) => boolean;
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 要素をstartTime順にソートする
 */
const sortElementsByStartTime = (elements: TextElement[]): TextElement[] => {
  return [...elements].sort((a, b) => a.startTime - b.startTime);
};

/**
 * 指定した時間範囲で重ならない空きトラックを見つける
 */
const findAvailableTrack = (
  elements: TextElement[],
  startTime: number,
  endTime: number,
  excludeId?: string
): number => {
  let track = 0;
  while (true) {
    const hasOverlap = elements.some(
      (el) =>
        el.id !== excludeId &&
        el.track === track &&
        el.startTime < endTime &&
        el.endTime > startTime
    );
    if (!hasOverlap) return track;
    track++;
  }
};

/**
 * AudioFileをJSON用にシリアライズ可能な形式に変換
 * Float32ArrayはJSON.stringifyでシリアライズできないため、通常の配列に変換
 */
const serializeAudioFile = (
  audioFile: AudioFile | undefined
): (Omit<AudioFile, 'waveformData'> & { waveformData: number[] }) | undefined => {
  if (!audioFile) return undefined;
  return {
    ...audioFile,
    waveformData: Array.from(audioFile.waveformData),
  };
};

/**
 * シリアライズされたAudioFileを元の形式に復元
 */
const deserializeAudioFile = (
  audioFile: (Omit<AudioFile, 'waveformData'> & { waveformData: number[] }) | undefined
): AudioFile | undefined => {
  if (!audioFile) return undefined;
  return {
    ...audioFile,
    waveformData: new Float32Array(audioFile.waveformData),
  };
};

// ============================================================================
// Store
// ============================================================================

export const useProjectStore = create<ProjectState & ProjectActions>()(
  subscribeWithSelector((set, get) => ({
    // 初期状態
    project: null,
    isDirty: false,

    // プロジェクト管理
    createProject: (name?: string) => {
      const project = createDefaultProject(name ? { name } : undefined);
      set({ project, isDirty: false });
    },

    loadProject: (project: Project) => {
      set({ project, isDirty: false });
    },

    updateProject: (updates: Partial<Project>) => {
      const { project } = get();
      if (!project) return;

      set({
        project: {
          ...project,
          ...updates,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    clearProject: () => {
      set({ project: null, isDirty: false });
    },

    // 音声ファイル
    setAudioFile: (audio: AudioFile | undefined) => {
      const { project } = get();
      if (!project) return;

      set({
        project: {
          ...project,
          audioFile: audio,
          // 音声ファイルがあればdurationを合わせる
          duration: audio ? audio.duration : project.duration,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    // テキスト要素のCRUD
    addElement: (element: TextElement) => {
      const { project } = get();
      if (!project) return;

      // IDが存在しない場合は自動生成
      // trackが未指定の場合は自動で空きトラックを割り当て
      const track =
        element.track !== undefined
          ? element.track
          : findAvailableTrack(project.elements, element.startTime, element.endTime);

      const elementWithId: TextElement = {
        ...element,
        id: element.id || generateId(),
        track,
      };

      const newElements = sortElementsByStartTime([...project.elements, elementWithId]);

      set({
        project: {
          ...project,
          elements: newElements,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    updateElement: (id: string, updates: Partial<TextElement>) => {
      const { project } = get();
      if (!project) return;

      const elementIndex = project.elements.findIndex((el) => el.id === id);
      if (elementIndex === -1) return;

      const updatedElements = project.elements.map((el) =>
        el.id === id ? { ...el, ...updates } : el
      );

      // startTimeが更新された場合はソートし直す
      const sortedElements =
        'startTime' in updates
          ? sortElementsByStartTime(updatedElements)
          : updatedElements;

      set({
        project: {
          ...project,
          elements: sortedElements,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    removeElement: (id: string) => {
      const { project } = get();
      if (!project) return;

      set({
        project: {
          ...project,
          elements: project.elements.filter((el) => el.id !== id),
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    duplicateElement: (id: string) => {
      const { project } = get();
      if (!project) return null;

      const element = project.elements.find((el) => el.id === id);
      if (!element) return null;

      const duplicated = createDefaultTextElement({
        ...element,
        id: generateId(),
        // 複製した要素を少しずらす
        startTime: element.startTime + 1,
        endTime: element.endTime + 1,
      });

      const newElements = sortElementsByStartTime([...project.elements, duplicated]);

      set({
        project: {
          ...project,
          elements: newElements,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });

      return duplicated;
    },

    // 複数要素操作
    addElements: (elements: TextElement[]) => {
      const { project } = get();
      if (!project) return;

      // IDとtrackが存在しない要素には自動生成/割り当て
      // 追加する要素間でも重複しないよう、順次処理
      const existingElements = [...project.elements];
      const elementsWithIds: TextElement[] = [];

      for (const element of elements) {
        const track =
          element.track !== undefined
            ? element.track
            : findAvailableTrack(
                [...existingElements, ...elementsWithIds],
                element.startTime,
                element.endTime
              );

        const newElement: TextElement = {
          ...element,
          id: element.id || generateId(),
          track,
        };
        elementsWithIds.push(newElement);
      }

      const newElements = sortElementsByStartTime([...project.elements, ...elementsWithIds]);

      set({
        project: {
          ...project,
          elements: newElements,
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    removeElements: (ids: string[]) => {
      const { project } = get();
      if (!project) return;

      const idSet = new Set(ids);

      set({
        project: {
          ...project,
          elements: project.elements.filter((el) => !idSet.has(el.id)),
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    clearElements: () => {
      const { project } = get();
      if (!project) return;

      set({
        project: {
          ...project,
          elements: [],
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    // 要素の順序変更
    moveElement: (id: string, newStartTime: number) => {
      const { project } = get();
      if (!project) return;

      const element = project.elements.find((el) => el.id === id);
      if (!element) return;

      const duration = element.endTime - element.startTime;
      const newEndTime = newStartTime + duration;

      const updatedElements = project.elements.map((el) =>
        el.id === id ? { ...el, startTime: newStartTime, endTime: newEndTime } : el
      );

      set({
        project: {
          ...project,
          elements: sortElementsByStartTime(updatedElements),
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    resizeElement: (id: string, startTime: number, endTime: number) => {
      const { project } = get();
      if (!project) return;

      const element = project.elements.find((el) => el.id === id);
      if (!element) return;

      // endTimeがstartTime以下にならないように保証
      const validEndTime = Math.max(endTime, startTime + 0.1);

      const updatedElements = project.elements.map((el) =>
        el.id === id ? { ...el, startTime, endTime: validEndTime } : el
      );

      set({
        project: {
          ...project,
          elements: sortElementsByStartTime(updatedElements),
          updatedAt: Date.now(),
        },
        isDirty: true,
      });
    },

    // 要素取得ヘルパー
    getElementById: (id: string) => {
      const { project } = get();
      if (!project) return undefined;
      return project.elements.find((el) => el.id === id);
    },

    getElementsByTimeRange: (start: number, end: number) => {
      const { project } = get();
      if (!project) return [];

      return project.elements.filter(
        (el) =>
          // 要素の時間範囲が指定範囲と重なる場合
          el.startTime < end && el.endTime > start
      );
    },

    // ダーティフラグ
    setDirty: (dirty: boolean) => {
      set({ isDirty: dirty });
    },

    // JSON変換
    exportToJson: () => {
      const { project } = get();
      if (!project) return '{}';

      // Float32Arrayをシリアライズ可能な形式に変換
      const serializedProject = {
        ...project,
        audioFile: serializeAudioFile(project.audioFile),
      };

      return JSON.stringify(serializedProject, null, 2);
    },

    importFromJson: (json: string) => {
      try {
        const parsed = JSON.parse(json) as {
          id?: string;
          name?: string;
          width?: number;
          height?: number;
          fps?: number;
          duration?: number;
          backgroundColor?: string;
          audioFile?: Omit<AudioFile, 'waveformData'> & { waveformData: number[] };
          elements?: TextElement[];
          createdAt?: number;
          updatedAt?: number;
        };

        // 必須フィールドの検証
        if (
          typeof parsed.id !== 'string' ||
          typeof parsed.name !== 'string' ||
          !Array.isArray(parsed.elements)
        ) {
          return false;
        }

        // AudioFileをデシリアライズ
        const project: Project = {
          id: parsed.id,
          name: parsed.name,
          width: parsed.width ?? 1920,
          height: parsed.height ?? 1080,
          fps: parsed.fps ?? 30,
          duration: parsed.duration ?? 60,
          backgroundColor: parsed.backgroundColor ?? '#000000',
          audioFile: deserializeAudioFile(parsed.audioFile),
          elements: parsed.elements,
          createdAt: parsed.createdAt ?? Date.now(),
          updatedAt: Date.now(),
        };

        set({ project, isDirty: false });
        return true;
      } catch {
        return false;
      }
    },
  }))
);

// ============================================================================
// Selectors
// ============================================================================

export const selectProject = (state: ProjectState): Project | null => state.project;
export const selectElements = (state: ProjectState): TextElement[] =>
  state.project?.elements ?? [];
export const selectAudioFile = (state: ProjectState): AudioFile | undefined =>
  state.project?.audioFile;
export const selectDuration = (state: ProjectState): number =>
  state.project?.duration ?? 0;
export const selectIsDirty = (state: ProjectState): boolean => state.isDirty;
