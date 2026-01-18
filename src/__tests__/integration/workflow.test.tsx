/**
 * ワークフロー統合テスト
 * ユーザーの一連の操作フローをテストします
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  resetAllStores,
  setupProjectStore,
  addTestElement,
  addTestElements,
  createMockCanvas2DContext,
} from '../helpers/testUtils.js';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { TextEditor } from '../../components/TextEditor/TextEditor';
import { AnimationPanel } from '../../components/AnimationPanel/AnimationPanel';
import { ExportPanel } from '../../components/ExportPanel/ExportPanel';

// ============================================================================
// Mocks
// ============================================================================

// Canvas API mock
const mockCtx = createMockCanvas2DContext();
HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;

// requestAnimationFrame mock
vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
  return setTimeout(() => cb(Date.now()), 16);
});

vi.stubGlobal('cancelAnimationFrame', (id: number) => {
  clearTimeout(id);
});

// ResizeObserver mock
vi.stubGlobal('ResizeObserver', class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
});

// ============================================================================
// Tests
// ============================================================================

describe('ワークフロー統合テスト', () => {
  beforeEach(() => {
    resetAllStores();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // プロジェクト作成とテキスト要素追加のワークフロー
  // ==========================================================================
  describe('プロジェクト作成とテキスト要素追加', () => {
    it('新規プロジェクトを作成できる', () => {
      // プロジェクトがない状態から開始
      expect(useProjectStore.getState().project).toBeNull();

      // プロジェクトを作成
      useProjectStore.getState().createProject('マイMV');

      // プロジェクトが作成されたことを確認
      const project = useProjectStore.getState().project;
      expect(project).not.toBeNull();
      expect(project?.name).toBe('マイMV');
      expect(project?.elements).toHaveLength(0);
    });

    it('TextEditorからテキスト要素を追加できる', async () => {
      setupProjectStore();
      const user = userEvent.setup();

      render(<TextEditor />);

      // 「テキストを追加」ボタンをクリック
      const addButton = screen.getByRole('button', { name: /テキストを追加/ });
      await user.click(addButton);

      // 要素が追加されたことを確認
      const project = useProjectStore.getState().project;
      expect(project?.elements).toHaveLength(1);
      expect(project?.elements[0].text).toBe('新しいテキスト');
    });

    it('追加した要素が自動的に選択される', async () => {
      setupProjectStore();
      const user = userEvent.setup();

      render(<TextEditor />);

      const addButton = screen.getByRole('button', { name: /テキストを追加/ });
      await user.click(addButton);

      // 要素が選択されたことを確認
      const selectedId = useTimelineStore.getState().selectedElementId;
      const project = useProjectStore.getState().project;
      expect(selectedId).toBe(project?.elements[0].id);
    });

    it('複数のテキスト要素を追加して管理できる', async () => {
      setupProjectStore();

      // 3つの要素を追加（ストアを直接操作）
      for (let i = 0; i < 3; i++) {
        addTestElement({ text: `テキスト${i + 1}` });
      }

      // 3つの要素が追加されたことを確認
      const project = useProjectStore.getState().project;
      expect(project?.elements).toHaveLength(3);
    });
  });

  // ==========================================================================
  // テキスト要素の編集ワークフロー
  // ==========================================================================
  describe('テキスト要素の編集', () => {
    it('選択した要素のテキストを編集できる', async () => {
      setupProjectStore();
      const element = addTestElement({ text: '元のテキスト' });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      // テキストエリアを見つけて編集
      const textarea = screen.getByPlaceholderText('テキストを入力');
      await user.clear(textarea);
      await user.type(textarea, '新しい歌詞');

      // ストアのテキストが更新されたことを確認
      const updatedElement = useProjectStore.getState().getElementById(element.id);
      expect(updatedElement?.text).toBe('新しい歌詞');
    });

    it('開始時間と終了時間を編集できる', async () => {
      setupProjectStore();
      const element = addTestElement({ startTime: 1, endTime: 5 });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      // 開始時間を変更
      const startTimeInput = screen.getByLabelText('開始時間 (秒)');
      await user.clear(startTimeInput);
      await user.type(startTimeInput, '2');

      // 終了時間を変更
      const endTimeInput = screen.getByLabelText('終了時間 (秒)');
      await user.clear(endTimeInput);
      await user.type(endTimeInput, '8');

      // ストアの時間が更新されたことを確認
      const updatedElement = useProjectStore.getState().getElementById(element.id);
      expect(updatedElement?.startTime).toBe(2);
      expect(updatedElement?.endTime).toBe(8);
    });

    it('要素を削除できる', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      // 削除ボタンをクリック
      const deleteButton = screen.getByRole('button', { name: /削除/ });
      await user.click(deleteButton);

      // 要素が削除されたことを確認
      const project = useProjectStore.getState().project;
      expect(project?.elements).toHaveLength(0);

      // 選択が解除されたことを確認
      expect(useTimelineStore.getState().selectedElementId).toBeNull();
    });

    it('プロジェクトがダーティになることを確認', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);

      // 初期状態ではダーティフラグがfalse
      useProjectStore.getState().setDirty(false);
      expect(useProjectStore.getState().isDirty).toBe(false);

      const user = userEvent.setup();
      render(<TextEditor />);

      // テキストを編集
      const textarea = screen.getByPlaceholderText('テキストを入力');
      await user.type(textarea, '追加テキスト');

      // ダーティフラグがtrueになったことを確認
      expect(useProjectStore.getState().isDirty).toBe(true);
    });
  });

  // ==========================================================================
  // アニメーション設定ワークフロー
  // ==========================================================================
  describe('アニメーション設定', () => {
    it('入場アニメーションを変更できる', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<AnimationPanel />);

      // 入場アニメーションのセクションを確認
      expect(screen.getByText('入場')).toBeInTheDocument();

      // getAllByRoleで全てのcomboboxを取得し、最初のもの（入場）を操作
      const selects = screen.getAllByRole('combobox');
      if (selects.length > 0) {
        await user.selectOptions(selects[0], 'typewriter');

        // ストアのアニメーションが更新されたことを確認
        const updatedElement = useProjectStore.getState().getElementById(element.id);
        expect(updatedElement?.animation.enter.type).toBe('typewriter');
      }
    });

    it('退場アニメーションを追加できる', async () => {
      setupProjectStore();
      const element = addTestElement();
      // 退場アニメーションなしの状態から開始
      useProjectStore.getState().updateElement(element.id, {
        animation: {
          ...element.animation,
          exit: undefined,
        },
      });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<AnimationPanel />);

      // 退場セクションの「追加」ボタンをクリック
      const exitSection = screen.getByText('退場').closest('section');
      if (exitSection) {
        const addButton = within(exitSection).getByRole('button', { name: /追加/ });
        await user.click(addButton);

        // 退場アニメーションが追加されたことを確認
        const updatedElement = useProjectStore.getState().getElementById(element.id);
        expect(updatedElement?.animation.exit).toBeDefined();
        expect(updatedElement?.animation.exit?.type).toBe('fade-out');
      }
    });

    it('エフェクトを追加できる', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<AnimationPanel />);

      // エフェクトセクションの「追加」ボタンをクリック
      const effectSection = screen.getByText('エフェクト').closest('section');
      if (effectSection) {
        const addButton = within(effectSection).getByRole('button', { name: /追加/ });
        await user.click(addButton);

        // エフェクトが追加されたことを確認
        const updatedElement = useProjectStore.getState().getElementById(element.id);
        expect(updatedElement?.animation.during).toHaveLength(1);
        expect(updatedElement?.animation.during?.[0].type).toBe('glow');
      }
    });

    it('退場アニメーションを削除できる', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<AnimationPanel />);

      // 退場セクションの「削除」ボタンをクリック
      const deleteButtons = screen.getAllByRole('button', { name: /削除/ });
      // 退場セクションの削除ボタン（最初の削除ボタン）をクリック
      if (deleteButtons.length > 0) {
        await user.click(deleteButtons[0]);

        // 退場アニメーションが削除されたことを確認
        const updatedElement = useProjectStore.getState().getElementById(element.id);
        expect(updatedElement?.animation.exit).toBeUndefined();
      }
    });
  });

  // ==========================================================================
  // タイムライン操作ワークフロー
  // ==========================================================================
  describe('タイムライン操作', () => {
    it('ズームイン/ズームアウトができる', async () => {
      setupProjectStore();

      const initialZoom = useTimelineStore.getState().zoom;

      // ズームをストアから直接テスト
      useTimelineStore.getState().zoomIn();
      expect(useTimelineStore.getState().zoom).toBe(initialZoom + 1);

      useTimelineStore.getState().zoomOut();
      expect(useTimelineStore.getState().zoom).toBe(initialZoom);
    });

    it('再生位置をシークできる', () => {
      setupProjectStore();

      // 初期位置は0
      expect(useTimelineStore.getState().currentTime).toBe(0);

      // 10秒にシーク
      useTimelineStore.getState().seekTo(10);

      // 再生位置が更新されたことを確認
      expect(useTimelineStore.getState().currentTime).toBe(10);
    });

    it('再生/停止を切り替えられる', () => {
      setupProjectStore();

      // 初期状態は停止
      expect(useTimelineStore.getState().isPlaying).toBe(false);

      // 再生開始
      useTimelineStore.getState().play();
      expect(useTimelineStore.getState().isPlaying).toBe(true);

      // 一時停止
      useTimelineStore.getState().pause();
      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('停止すると再生位置が先頭に戻る', () => {
      setupProjectStore();

      // 10秒にシークして再生開始
      useTimelineStore.getState().seekTo(10);
      useTimelineStore.getState().play();

      // 停止
      useTimelineStore.getState().stop();

      // 再生位置が0に戻り、再生が停止していることを確認
      expect(useTimelineStore.getState().currentTime).toBe(0);
      expect(useTimelineStore.getState().isPlaying).toBe(false);
    });

    it('要素を選択できる', () => {
      setupProjectStore();
      const element = addTestElement();

      // 要素を選択
      useTimelineStore.getState().selectElement(element.id);

      // 選択されたことを確認
      expect(useTimelineStore.getState().selectedElementId).toBe(element.id);
      expect(useTimelineStore.getState().selectedElementIds).toContain(element.id);
    });

    it('選択を解除できる', () => {
      setupProjectStore();
      const element = addTestElement();

      // 要素を選択してから解除
      useTimelineStore.getState().selectElement(element.id);
      useTimelineStore.getState().clearSelection();

      // 選択が解除されたことを確認
      expect(useTimelineStore.getState().selectedElementId).toBeNull();
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(0);
    });
  });

  // ==========================================================================
  // エクスポートパネルワークフロー
  // ==========================================================================
  describe('エクスポートパネル', () => {
    it('エクスポート設定を表示できる', () => {
      setupProjectStore();

      render(<ExportPanel />);

      // 設定項目が表示されていることを確認
      expect(screen.getByText('エクスポート設定')).toBeInTheDocument();
      expect(screen.getByLabelText('解像度')).toBeInTheDocument();
      expect(screen.getByLabelText('フレームレート')).toBeInTheDocument();
      expect(screen.getByLabelText('ファイル名')).toBeInTheDocument();
    });

    it('解像度を変更できる', async () => {
      setupProjectStore();
      const user = userEvent.setup();

      render(<ExportPanel />);

      // 解像度セレクトを変更
      const resolutionSelect = screen.getByLabelText('解像度');
      await user.selectOptions(resolutionSelect, '1280x720');

      expect(resolutionSelect).toHaveValue('1280x720');
    });

    it('フレームレートを変更できる', async () => {
      setupProjectStore();
      const user = userEvent.setup();

      render(<ExportPanel />);

      // FPSセレクトを変更
      const fpsSelect = screen.getByLabelText('フレームレート');
      await user.selectOptions(fpsSelect, '60');

      expect(fpsSelect).toHaveValue('60');
    });

    it('ファイル名を変更できる', async () => {
      setupProjectStore({ name: 'デフォルトプロジェクト' });
      const user = userEvent.setup();

      render(<ExportPanel />);

      // ファイル名入力を変更
      const filenameInput = screen.getByLabelText('ファイル名');
      await user.clear(filenameInput);
      await user.type(filenameInput, 'my-music-video');

      expect(filenameInput).toHaveValue('my-music-video');
    });

    it('エクスポートボタンがプロジェクトなしで無効になる', () => {
      // プロジェクトなしの状態
      resetAllStores();

      render(<ExportPanel />);

      // エクスポートボタンが無効になっていることを確認
      const exportButton = screen.getByRole('button', { name: /エクスポート開始/ });
      expect(exportButton).toBeDisabled();
    });

    it('onExportコールバックが正しいパラメータで呼ばれる', async () => {
      setupProjectStore();
      const onExport = vi.fn();
      const user = userEvent.setup();

      render(<ExportPanel onExport={onExport} />);

      // エクスポートボタンをクリック
      const exportButton = screen.getByRole('button', { name: /エクスポート開始/ });
      await user.click(exportButton);

      // コールバックが呼ばれたことを確認
      expect(onExport).toHaveBeenCalledTimes(1);
      expect(onExport).toHaveBeenCalledWith(expect.objectContaining({
        width: 1920,
        height: 1080,
        fps: 30,
      }));
    });

    it('エクスポート中はキャンセルボタンが表示される', () => {
      setupProjectStore();
      const onCancel = vi.fn();

      render(<ExportPanel isExporting={true} onCancel={onCancel} />);

      // キャンセルボタンが表示されていることを確認
      expect(screen.getByRole('button', { name: /キャンセル/ })).toBeInTheDocument();
    });
  });

  // ==========================================================================
  // 複合ワークフロー
  // ==========================================================================
  describe('複合ワークフロー', () => {
    it('プロジェクト作成から要素追加、編集までの一連のフロー', async () => {
      const user = userEvent.setup();

      // 1. プロジェクト作成
      useProjectStore.getState().createProject('統合テストMV');
      expect(useProjectStore.getState().project?.name).toBe('統合テストMV');

      // 2. TextEditorでテキスト要素を追加
      const { rerender } = render(<TextEditor />);
      const addButton = screen.getByRole('button', { name: /テキストを追加/ });
      await user.click(addButton);

      rerender(<TextEditor />);

      // 3. 追加した要素のテキストを編集
      const textarea = screen.getByPlaceholderText('テキストを入力');
      await user.clear(textarea);
      await user.type(textarea, 'サビの歌詞');

      // 4. 時間を設定
      const startTimeInput = screen.getByLabelText('開始時間 (秒)');
      await user.clear(startTimeInput);
      await user.type(startTimeInput, '30');

      const endTimeInput = screen.getByLabelText('終了時間 (秒)');
      await user.clear(endTimeInput);
      await user.type(endTimeInput, '45');

      // 5. 結果を確認
      const project = useProjectStore.getState().project;
      expect(project?.elements).toHaveLength(1);
      expect(project?.elements[0].text).toBe('サビの歌詞');
      expect(project?.elements[0].startTime).toBe(30);
      expect(project?.elements[0].endTime).toBe(45);
    });

    it('要素追加 -> アニメーション設定 -> プレビューのフロー', async () => {
      const user = userEvent.setup();

      // 1. プロジェクトを設定
      setupProjectStore();
      const element = addTestElement({ text: 'アニメーションテスト' });
      useTimelineStore.getState().selectElement(element.id);

      // 2. AnimationPanelでアニメーションを設定
      render(<AnimationPanel />);

      // getAllByRoleで全てのcomboboxを取得し、最初のもの（入場）を操作
      const selects = screen.getAllByRole('combobox');
      if (selects.length > 0) {
        await user.selectOptions(selects[0], 'slide-in');
      }

      // 3. 結果を確認
      const updatedElement = useProjectStore.getState().getElementById(element.id);
      expect(updatedElement?.animation.enter.type).toBe('slide-in');

      // 4. タイムラインで再生位置をシーク
      useTimelineStore.getState().seekTo(element.startTime);
      expect(useTimelineStore.getState().currentTime).toBe(element.startTime);
    });

    it('複数要素の管理と選択切り替え', async () => {
      setupProjectStore();

      // 複数の要素を追加
      const elements = addTestElements(3);

      // 各要素を選択して確認
      for (const element of elements) {
        useTimelineStore.getState().selectElement(element.id);
        expect(useTimelineStore.getState().selectedElementId).toBe(element.id);
      }

      // 複数選択
      useTimelineStore.getState().selectElements(elements.map(e => e.id));
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(3);

      // 選択解除
      useTimelineStore.getState().clearSelection();
      expect(useTimelineStore.getState().selectedElementId).toBeNull();
    });

    it('要素の移動とリサイズ', () => {
      setupProjectStore();
      const element = addTestElement({ startTime: 5, endTime: 10 });

      // 要素を移動
      useProjectStore.getState().moveElement(element.id, 15);
      let updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.startTime).toBe(15);
      expect(updated?.endTime).toBe(20); // 同じ duration を維持

      // 要素をリサイズ
      useProjectStore.getState().resizeElement(element.id, 10, 25);
      updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.startTime).toBe(10);
      expect(updated?.endTime).toBe(25);
    });

    it('要素の複製とソート', () => {
      setupProjectStore();
      const element = addTestElement({ text: 'オリジナル', startTime: 10, endTime: 15 });

      // 要素を複製
      const duplicated = useProjectStore.getState().duplicateElement(element.id);
      expect(duplicated).not.toBeNull();
      expect(duplicated?.text).toBe('オリジナル');
      expect(duplicated?.startTime).toBe(11); // +1秒ずれる

      // 要素がソートされていることを確認
      const project = useProjectStore.getState().project;
      expect(project?.elements[0].startTime).toBe(10);
      expect(project?.elements[1].startTime).toBe(11);
    });
  });
});
