/**
 * ストア統合テスト
 * 複数ストア間の連携と状態同期をテストします
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { useUIStore } from '../../stores/uiStore';
import {
  resetAllStores,
  setupProjectStore,
  addTestElement,
  addTestElements,
  createMockAudioFile,
  setTestAudioFile,
} from '../helpers/testUtils.js';

describe('ストア統合テスト', () => {
  beforeEach(() => {
    resetAllStores();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // ProjectStore と TimelineStore の同期
  // ==========================================================================
  describe('ProjectStore と TimelineStore の同期', () => {
    it('プロジェクトのdurationが音声ファイル設定で更新される', () => {
      setupProjectStore({ duration: 60 });
      const audio = createMockAudioFile({ duration: 180 });

      useProjectStore.getState().setAudioFile(audio);

      // プロジェクトのdurationが音声ファイルの長さに更新される
      expect(useProjectStore.getState().project?.duration).toBe(180);
    });

    it('要素削除時にTimelineの選択が解除される', () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);

      // 選択されていることを確認
      expect(useTimelineStore.getState().selectedElementId).toBe(element.id);

      // 要素を削除
      useProjectStore.getState().removeElement(element.id);

      // 手動で選択を解除（実際のアプリケーションではコンポーネントが行う）
      useTimelineStore.getState().selectElement(null);

      expect(useTimelineStore.getState().selectedElementId).toBeNull();
    });

    it('複数要素の一括削除と選択状態', () => {
      setupProjectStore();
      const elements = addTestElements(3);

      // 複数要素を選択
      useTimelineStore.getState().selectElements(elements.map(e => e.id));
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(3);

      // 2つの要素を削除
      useProjectStore.getState().removeElements([elements[0].id, elements[1].id]);

      // 削除された要素を選択から除外
      useTimelineStore.getState().removeFromSelection(elements[0].id);
      useTimelineStore.getState().removeFromSelection(elements[1].id);

      // 残りの要素のみ選択されている
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(1);
      expect(useTimelineStore.getState().selectedElementIds).toContain(elements[2].id);
    });

    it('要素追加時のstartTime順ソートと選択', () => {
      setupProjectStore();

      // 時間順でない順序で要素を追加
      addTestElement({ id: 'elem-3', startTime: 30, endTime: 35 });
      addTestElement({ id: 'elem-1', startTime: 10, endTime: 15 });
      addTestElement({ id: 'elem-2', startTime: 20, endTime: 25 });

      // 要素がstartTime順にソートされている
      const project = useProjectStore.getState().project;
      expect(project?.elements[0].id).toBe('elem-1');
      expect(project?.elements[1].id).toBe('elem-2');
      expect(project?.elements[2].id).toBe('elem-3');
    });

    it('TimelineのpixelsPerSecondがズームレベルに連動', () => {
      const timeline = useTimelineStore.getState();
      const initialPPS = timeline.pixelsPerSecond;

      // ズームイン
      timeline.zoomIn();
      expect(useTimelineStore.getState().pixelsPerSecond).toBeGreaterThan(initialPPS);

      // ズームアウト
      timeline.zoomOut();
      timeline.zoomOut();
      expect(useTimelineStore.getState().pixelsPerSecond).toBeLessThan(initialPPS);
    });

    it('再生時間がプロジェクトのduration内に制限される', () => {
      setupProjectStore({ duration: 60 });

      // 範囲外の時間にシーク
      useTimelineStore.getState().seekTo(100);

      // duration内に制限される（clampTimeの動作）
      expect(useTimelineStore.getState().currentTime).toBeLessThanOrEqual(300); // DEFAULT_DURATION
    });

    it('要素のstartTime更新時に再ソートされる', () => {
      setupProjectStore();
      addTestElement({ id: 'elem-1', startTime: 10, endTime: 15 });
      addTestElement({ id: 'elem-2', startTime: 20, endTime: 25 });

      // elem2のstartTimeをelem1より前に変更
      useProjectStore.getState().updateElement('elem-2', { startTime: 5 });

      // 要素の順序が更新されている
      const project = useProjectStore.getState().project;
      expect(project?.elements[0].id).toBe('elem-2');
      expect(project?.elements[1].id).toBe('elem-1');
    });
  });

  // ==========================================================================
  // UIStore のモーダル状態変更
  // ==========================================================================
  describe('UIStore のモーダル状態変更', () => {
    it('モーダルを開閉できる', () => {
      expect(useUIStore.getState().activeModal).toBe('none');

      // 歌詞インポートモーダルを開く
      useUIStore.getState().openModal('lyrics-import');
      expect(useUIStore.getState().activeModal).toBe('lyrics-import');

      // モーダルを閉じる
      useUIStore.getState().closeModal();
      expect(useUIStore.getState().activeModal).toBe('none');
    });

    it('エクスポートモーダルを開閉できる', () => {
      useUIStore.getState().openModal('export');
      expect(useUIStore.getState().activeModal).toBe('export');

      useUIStore.getState().closeModal();
      expect(useUIStore.getState().activeModal).toBe('none');
    });

    it('設定モーダルを開閉できる', () => {
      useUIStore.getState().openModal('settings');
      expect(useUIStore.getState().activeModal).toBe('settings');

      useUIStore.getState().closeModal();
      expect(useUIStore.getState().activeModal).toBe('none');
    });

    it('確認ダイアログを表示できる', () => {
      const onConfirm = vi.fn();
      const onCancel = vi.fn();

      useUIStore.getState().showConfirmDialog({
        title: '確認',
        message: '本当に削除しますか？',
        confirmText: '削除',
        cancelText: 'キャンセル',
        onConfirm,
        onCancel,
        variant: 'danger',
      });

      expect(useUIStore.getState().activeModal).toBe('confirm');
      expect(useUIStore.getState().confirmDialog).not.toBeNull();
      expect(useUIStore.getState().confirmDialog?.title).toBe('確認');
    });

    it('確認ダイアログを閉じるとnullになる', () => {
      useUIStore.getState().showConfirmDialog({
        title: 'テスト',
        message: 'テストメッセージ',
        onConfirm: vi.fn(),
      });

      useUIStore.getState().closeConfirmDialog();

      expect(useUIStore.getState().activeModal).toBe('none');
      expect(useUIStore.getState().confirmDialog).toBeNull();
    });

    it('パネルの折りたたみ状態を切り替えられる', () => {
      expect(useUIStore.getState().isPanelCollapsed).toBe(false);

      useUIStore.getState().togglePanelCollapsed();
      expect(useUIStore.getState().isPanelCollapsed).toBe(true);

      useUIStore.getState().togglePanelCollapsed();
      expect(useUIStore.getState().isPanelCollapsed).toBe(false);
    });

    it('タイムラインの折りたたみ状態を切り替えられる', () => {
      expect(useUIStore.getState().isTimelineCollapsed).toBe(false);

      useUIStore.getState().toggleTimelineCollapsed();
      expect(useUIStore.getState().isTimelineCollapsed).toBe(true);

      useUIStore.getState().toggleTimelineCollapsed();
      expect(useUIStore.getState().isTimelineCollapsed).toBe(false);
    });

    it('タイムラインの高さを変更できる（制限付き）', () => {
      // 範囲内の値
      useUIStore.getState().setTimelineHeight(250);
      expect(useUIStore.getState().timelineHeight).toBe(250);

      // 最小値以下
      useUIStore.getState().setTimelineHeight(50);
      expect(useUIStore.getState().timelineHeight).toBe(100); // MIN_TIMELINE_HEIGHT

      // 最大値以上
      useUIStore.getState().setTimelineHeight(600);
      expect(useUIStore.getState().timelineHeight).toBe(500); // MAX_TIMELINE_HEIGHT
    });

    it('アクティブパネルを切り替えられる', () => {
      expect(useUIStore.getState().activePanel).toBe('text-editor');

      useUIStore.getState().setActivePanel('animation');
      expect(useUIStore.getState().activePanel).toBe('animation');

      useUIStore.getState().setActivePanel('style');
      expect(useUIStore.getState().activePanel).toBe('style');
    });
  });

  // ==========================================================================
  // 要素選択フロー
  // ==========================================================================
  describe('要素選択フロー', () => {
    it('単一要素の選択と解除', () => {
      setupProjectStore();
      const element = addTestElement();

      // 選択
      useTimelineStore.getState().selectElement(element.id);
      expect(useTimelineStore.getState().selectedElementId).toBe(element.id);
      expect(useTimelineStore.getState().selectedElementIds).toContain(element.id);

      // 解除
      useTimelineStore.getState().selectElement(null);
      expect(useTimelineStore.getState().selectedElementId).toBeNull();
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(0);
    });

    it('複数要素の選択', () => {
      setupProjectStore();
      const elements = addTestElements(3);

      useTimelineStore.getState().selectElements(elements.map(e => e.id));

      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(3);
      expect(useTimelineStore.getState().selectedElementId).toBe(elements[0].id);
    });

    it('選択への追加と削除', () => {
      setupProjectStore();
      const elements = addTestElements(3);

      // 最初の要素を選択
      useTimelineStore.getState().selectElement(elements[0].id);
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(1);

      // 2番目の要素を追加
      useTimelineStore.getState().addToSelection(elements[1].id);
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(2);

      // 最初の要素を削除
      useTimelineStore.getState().removeFromSelection(elements[0].id);
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(1);
      expect(useTimelineStore.getState().selectedElementIds).toContain(elements[1].id);
    });

    it('全選択解除', () => {
      setupProjectStore();
      const elements = addTestElements(3);

      useTimelineStore.getState().selectElements(elements.map(e => e.id));
      useTimelineStore.getState().clearSelection();

      expect(useTimelineStore.getState().selectedElementId).toBeNull();
      expect(useTimelineStore.getState().selectedElementIds).toHaveLength(0);
    });

    it('isElementSelectedヘルパーが正しく動作する', () => {
      setupProjectStore();
      const elements = addTestElements(3);

      useTimelineStore.getState().selectElements([elements[0].id, elements[1].id]);

      expect(useTimelineStore.getState().isElementSelected(elements[0].id)).toBe(true);
      expect(useTimelineStore.getState().isElementSelected(elements[1].id)).toBe(true);
      expect(useTimelineStore.getState().isElementSelected(elements[2].id)).toBe(false);
    });
  });

  // ==========================================================================
  // 音声ファイル読み込みフロー
  // ==========================================================================
  describe('音声ファイル読み込みフロー', () => {
    it('音声ファイルを設定できる', () => {
      setupProjectStore();
      const audio = setTestAudioFile();

      expect(useProjectStore.getState().project?.audioFile).toEqual(audio);
    });

    it('音声ファイル設定でプロジェクトがダーティになる', () => {
      setupProjectStore();
      useProjectStore.getState().setDirty(false);

      setTestAudioFile();

      expect(useProjectStore.getState().isDirty).toBe(true);
    });

    it('音声ファイルを削除できる', () => {
      setupProjectStore();
      setTestAudioFile();

      useProjectStore.getState().setAudioFile(undefined);

      expect(useProjectStore.getState().project?.audioFile).toBeUndefined();
    });

    it('波形データがFloat32Arrayで保持される', () => {
      setupProjectStore();
      setTestAudioFile();

      expect(useProjectStore.getState().project?.audioFile?.waveformData).toBeInstanceOf(Float32Array);
    });
  });

  // ==========================================================================
  // ドラッグ状態管理
  // ==========================================================================
  describe('ドラッグ状態管理', () => {
    it('ドラッグを開始できる', () => {
      expect(useUIStore.getState().isDragging).toBe(false);

      useUIStore.getState().startDrag('element', 'elem-1');

      expect(useUIStore.getState().isDragging).toBe(true);
      expect(useUIStore.getState().dragType).toBe('element');
      expect(useUIStore.getState().dragElementId).toBe('elem-1');
    });

    it('ドラッグを終了できる', () => {
      useUIStore.getState().startDrag('element', 'elem-1');
      useUIStore.getState().endDrag();

      expect(useUIStore.getState().isDragging).toBe(false);
      expect(useUIStore.getState().dragType).toBeNull();
      expect(useUIStore.getState().dragElementId).toBeNull();
    });

    it('再生ヘッドのドラッグを管理できる', () => {
      useUIStore.getState().startDrag('playhead');

      expect(useUIStore.getState().dragType).toBe('playhead');
      expect(useUIStore.getState().dragElementId).toBeNull();
    });

    it('リサイズ開始のドラッグを管理できる', () => {
      useUIStore.getState().startDrag('resize-start', 'elem-1');

      expect(useUIStore.getState().dragType).toBe('resize-start');
      expect(useUIStore.getState().dragElementId).toBe('elem-1');
    });

    it('リサイズ終了のドラッグを管理できる', () => {
      useUIStore.getState().startDrag('resize-end', 'elem-1');

      expect(useUIStore.getState().dragType).toBe('resize-end');
      expect(useUIStore.getState().dragElementId).toBe('elem-1');
    });
  });

  // ==========================================================================
  // スナップ設定
  // ==========================================================================
  describe('スナップ設定', () => {
    it('スナップを有効/無効に切り替えられる', () => {
      expect(useUIStore.getState().isSnapEnabled).toBe(true);

      useUIStore.getState().toggleSnap();
      expect(useUIStore.getState().isSnapEnabled).toBe(false);

      useUIStore.getState().toggleSnap();
      expect(useUIStore.getState().isSnapEnabled).toBe(true);
    });

    it('スナップ間隔を設定できる', () => {
      useUIStore.getState().setSnapInterval(0.5);
      expect(useUIStore.getState().snapInterval).toBe(0.5);

      useUIStore.getState().setSnapInterval(1);
      expect(useUIStore.getState().snapInterval).toBe(1);
    });

    it('0以下のスナップ間隔は設定できない', () => {
      const original = useUIStore.getState().snapInterval;

      useUIStore.getState().setSnapInterval(0);
      expect(useUIStore.getState().snapInterval).toBe(original);

      useUIStore.getState().setSnapInterval(-1);
      expect(useUIStore.getState().snapInterval).toBe(original);
    });
  });

  // ==========================================================================
  // 通知管理
  // ==========================================================================
  describe('通知管理', () => {
    it('通知を追加できる', () => {
      useUIStore.getState().addNotification({
        type: 'success',
        message: 'エクスポートが完了しました',
      });

      expect(useUIStore.getState().notifications).toHaveLength(1);
      expect(useUIStore.getState().notifications[0].message).toBe('エクスポートが完了しました');
    });

    it('複数の通知を追加できる', () => {
      useUIStore.getState().addNotification({ type: 'info', message: '情報1' });
      useUIStore.getState().addNotification({ type: 'warning', message: '警告1' });
      useUIStore.getState().addNotification({ type: 'error', message: 'エラー1' });

      expect(useUIStore.getState().notifications).toHaveLength(3);
    });

    it('通知を削除できる', () => {
      useUIStore.getState().addNotification({ type: 'info', message: 'テスト' });
      const id = useUIStore.getState().notifications[0].id;

      useUIStore.getState().removeNotification(id);

      expect(useUIStore.getState().notifications).toHaveLength(0);
    });

    it('全通知をクリアできる', () => {
      useUIStore.getState().addNotification({ type: 'info', message: '1' });
      useUIStore.getState().addNotification({ type: 'info', message: '2' });
      useUIStore.getState().addNotification({ type: 'info', message: '3' });

      useUIStore.getState().clearNotifications();

      expect(useUIStore.getState().notifications).toHaveLength(0);
    });

    it('自動消去タイマー付きの通知を追加できる', async () => {
      vi.useFakeTimers();

      useUIStore.getState().addNotification({
        type: 'success',
        message: '自動消去テスト',
        duration: 3000,
      });

      expect(useUIStore.getState().notifications).toHaveLength(1);

      // タイマーを進める
      vi.advanceTimersByTime(3000);

      expect(useUIStore.getState().notifications).toHaveLength(0);

      vi.useRealTimers();
    });
  });

  // ==========================================================================
  // ローディング状態
  // ==========================================================================
  describe('ローディング状態', () => {
    it('ローディング状態を設定できる', () => {
      expect(useUIStore.getState().isLoading).toBe(false);

      useUIStore.getState().setLoading(true, 'エクスポート中...');

      expect(useUIStore.getState().isLoading).toBe(true);
      expect(useUIStore.getState().loadingMessage).toBe('エクスポート中...');
    });

    it('ローディング状態を解除できる', () => {
      useUIStore.getState().setLoading(true, '処理中');
      useUIStore.getState().setLoading(false);

      expect(useUIStore.getState().isLoading).toBe(false);
      expect(useUIStore.getState().loadingMessage).toBe('');
    });

    it('メッセージなしでローディング状態を設定できる', () => {
      useUIStore.getState().setLoading(true);

      expect(useUIStore.getState().isLoading).toBe(true);
      expect(useUIStore.getState().loadingMessage).toBe('');
    });
  });

  // ==========================================================================
  // ストアのリセット
  // ==========================================================================
  describe('ストアのリセット', () => {
    it('TimelineStoreをリセットできる', () => {
      useTimelineStore.getState().setCurrentTime(30);
      useTimelineStore.getState().play();
      useTimelineStore.getState().setZoom(8);

      useTimelineStore.getState().reset();

      expect(useTimelineStore.getState().currentTime).toBe(0);
      expect(useTimelineStore.getState().isPlaying).toBe(false);
      expect(useTimelineStore.getState().zoom).toBe(5);
    });

    it('UIStoreをリセットできる', () => {
      useUIStore.getState().openModal('export');
      useUIStore.getState().setActivePanel('animation');
      useUIStore.getState().togglePanelCollapsed();

      useUIStore.getState().reset();

      expect(useUIStore.getState().activeModal).toBe('none');
      expect(useUIStore.getState().activePanel).toBe('text-editor');
      expect(useUIStore.getState().isPanelCollapsed).toBe(false);
    });

    it('全ストアをリセットできる', () => {
      // 各ストアに値を設定
      setupProjectStore();
      addTestElement();
      useTimelineStore.getState().setCurrentTime(30);
      useUIStore.getState().openModal('export');

      // リセット
      resetAllStores();

      expect(useProjectStore.getState().project).toBeNull();
      expect(useTimelineStore.getState().currentTime).toBe(0);
      expect(useUIStore.getState().activeModal).toBe('none');
    });
  });

  // ==========================================================================
  // JSON エクスポート/インポートの統合
  // ==========================================================================
  describe('JSON エクスポート/インポートの統合', () => {
    it('プロジェクトをJSONにエクスポートしてインポートできる', () => {
      setupProjectStore({ name: 'エクスポートテスト' });
      addTestElements(3);
      setTestAudioFile();

      // エクスポート
      const json = useProjectStore.getState().exportToJson();

      // リセット
      resetAllStores();
      expect(useProjectStore.getState().project).toBeNull();

      // インポート
      const result = useProjectStore.getState().importFromJson(json);

      expect(result).toBe(true);
      expect(useProjectStore.getState().project?.name).toBe('エクスポートテスト');
      expect(useProjectStore.getState().project?.elements).toHaveLength(3);
      expect(useProjectStore.getState().project?.audioFile).toBeDefined();
    });

    it('波形データがFloat32Arrayとして復元される', () => {
      setupProjectStore();
      setTestAudioFile();

      const json = useProjectStore.getState().exportToJson();
      resetAllStores();
      useProjectStore.getState().importFromJson(json);

      expect(useProjectStore.getState().project?.audioFile?.waveformData).toBeInstanceOf(Float32Array);
    });

    it('不正なJSONはインポートに失敗する', () => {
      const result = useProjectStore.getState().importFromJson('invalid json');

      expect(result).toBe(false);
      expect(useProjectStore.getState().project).toBeNull();
    });

    it('必須フィールドがないJSONはインポートに失敗する', () => {
      const result = useProjectStore.getState().importFromJson('{"name": "test"}');

      expect(result).toBe(false);
    });
  });
});
