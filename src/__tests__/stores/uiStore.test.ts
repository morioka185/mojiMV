import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { useUIStore } from '../../stores/uiStore';
import type {
  ModalType,
  PanelType,
  ConfirmDialogConfig,
  DragType,
  Notification,
} from '../../stores/uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    // 各テスト前にストアをリセット
    useUIStore.getState().reset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('初期状態', () => {
    it('正しい初期状態を持つ', () => {
      const state = useUIStore.getState();

      expect(state.activeModal).toBe('none');
      expect(state.confirmDialog).toBeNull();
      expect(state.activePanel).toBe('text-editor');
      expect(state.isPanelCollapsed).toBe(false);
      expect(state.isTimelineCollapsed).toBe(false);
      expect(state.timelineHeight).toBe(200);
      expect(state.isDragging).toBe(false);
      expect(state.dragType).toBeNull();
      expect(state.dragElementId).toBeNull();
      expect(state.isSnapEnabled).toBe(true);
      expect(state.snapInterval).toBe(0.1);
      expect(state.notifications).toEqual([]);
      expect(state.isLoading).toBe(false);
      expect(state.loadingMessage).toBe('');
    });
  });

  describe('モーダル操作', () => {
    describe('openModal', () => {
      it('モーダルを開くことができる', () => {
        const { openModal } = useUIStore.getState();

        openModal('lyrics-import');

        expect(useUIStore.getState().activeModal).toBe('lyrics-import');
      });

      it('異なるモーダルタイプを開くことができる', () => {
        const { openModal } = useUIStore.getState();
        const modalTypes: ModalType[] = [
          'lyrics-import',
          'export',
          'settings',
          'project-save',
          'project-load',
          'confirm',
        ];

        modalTypes.forEach((modalType) => {
          openModal(modalType);
          expect(useUIStore.getState().activeModal).toBe(modalType);
        });
      });
    });

    describe('closeModal', () => {
      it('モーダルを閉じることができる', () => {
        const { openModal, closeModal } = useUIStore.getState();

        openModal('export');
        closeModal();

        expect(useUIStore.getState().activeModal).toBe('none');
      });
    });
  });

  describe('確認ダイアログ', () => {
    const mockConfig: ConfirmDialogConfig = {
      title: 'テスト確認',
      message: 'この操作を実行しますか？',
      confirmText: '確認',
      cancelText: 'キャンセル',
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
      variant: 'danger',
    };

    describe('showConfirmDialog', () => {
      it('確認ダイアログを表示できる', () => {
        const { showConfirmDialog } = useUIStore.getState();

        showConfirmDialog(mockConfig);

        const state = useUIStore.getState();
        expect(state.activeModal).toBe('confirm');
        expect(state.confirmDialog).toEqual(mockConfig);
      });

      it('必須フィールドのみで確認ダイアログを表示できる', () => {
        const { showConfirmDialog } = useUIStore.getState();
        const minimalConfig: ConfirmDialogConfig = {
          title: 'タイトル',
          message: 'メッセージ',
          onConfirm: vi.fn(),
        };

        showConfirmDialog(minimalConfig);

        const state = useUIStore.getState();
        expect(state.confirmDialog).toEqual(minimalConfig);
      });
    });

    describe('closeConfirmDialog', () => {
      it('確認ダイアログを閉じることができる', () => {
        const { showConfirmDialog, closeConfirmDialog } = useUIStore.getState();

        showConfirmDialog(mockConfig);
        closeConfirmDialog();

        const state = useUIStore.getState();
        expect(state.activeModal).toBe('none');
        expect(state.confirmDialog).toBeNull();
      });
    });

    describe('onConfirm/onCancel コールバック', () => {
      it('onConfirmが呼び出し可能である', () => {
        const onConfirm = vi.fn();
        const { showConfirmDialog } = useUIStore.getState();

        showConfirmDialog({
          title: 'テスト',
          message: 'テストメッセージ',
          onConfirm,
        });

        const state = useUIStore.getState();
        state.confirmDialog?.onConfirm();

        expect(onConfirm).toHaveBeenCalledTimes(1);
      });

      it('onCancelが呼び出し可能である', () => {
        const onCancel = vi.fn();
        const { showConfirmDialog } = useUIStore.getState();

        showConfirmDialog({
          title: 'テスト',
          message: 'テストメッセージ',
          onConfirm: vi.fn(),
          onCancel,
        });

        const state = useUIStore.getState();
        state.confirmDialog?.onCancel?.();

        expect(onCancel).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('パネル操作', () => {
    describe('setActivePanel', () => {
      it('アクティブパネルを設定できる', () => {
        const { setActivePanel } = useUIStore.getState();

        setActivePanel('animation');

        expect(useUIStore.getState().activePanel).toBe('animation');
      });

      it('異なるパネルタイプを設定できる', () => {
        const { setActivePanel } = useUIStore.getState();
        const panelTypes: PanelType[] = ['text-editor', 'animation', 'style'];

        panelTypes.forEach((panelType) => {
          setActivePanel(panelType);
          expect(useUIStore.getState().activePanel).toBe(panelType);
        });
      });
    });

    describe('togglePanelCollapsed', () => {
      it('パネルの折りたたみ状態をトグルできる', () => {
        const { togglePanelCollapsed } = useUIStore.getState();

        expect(useUIStore.getState().isPanelCollapsed).toBe(false);

        togglePanelCollapsed();
        expect(useUIStore.getState().isPanelCollapsed).toBe(true);

        togglePanelCollapsed();
        expect(useUIStore.getState().isPanelCollapsed).toBe(false);
      });
    });

    describe('setPanelCollapsed', () => {
      it('パネルの折りたたみ状態を直接設定できる', () => {
        const { setPanelCollapsed } = useUIStore.getState();

        setPanelCollapsed(true);
        expect(useUIStore.getState().isPanelCollapsed).toBe(true);

        setPanelCollapsed(false);
        expect(useUIStore.getState().isPanelCollapsed).toBe(false);
      });
    });
  });

  describe('タイムライン操作', () => {
    describe('toggleTimelineCollapsed', () => {
      it('タイムラインの折りたたみ状態をトグルできる', () => {
        const { toggleTimelineCollapsed } = useUIStore.getState();

        expect(useUIStore.getState().isTimelineCollapsed).toBe(false);

        toggleTimelineCollapsed();
        expect(useUIStore.getState().isTimelineCollapsed).toBe(true);

        toggleTimelineCollapsed();
        expect(useUIStore.getState().isTimelineCollapsed).toBe(false);
      });
    });

    describe('setTimelineHeight', () => {
      it('タイムラインの高さを設定できる', () => {
        const { setTimelineHeight } = useUIStore.getState();

        setTimelineHeight(300);

        expect(useUIStore.getState().timelineHeight).toBe(300);
      });

      it('最小値より小さい値は最小値に制限される', () => {
        const { setTimelineHeight } = useUIStore.getState();

        setTimelineHeight(50);

        expect(useUIStore.getState().timelineHeight).toBe(100); // MIN_TIMELINE_HEIGHT
      });

      it('最大値より大きい値は最大値に制限される', () => {
        const { setTimelineHeight } = useUIStore.getState();

        setTimelineHeight(1000);

        expect(useUIStore.getState().timelineHeight).toBe(500); // MAX_TIMELINE_HEIGHT
      });

      it('境界値で正しく動作する', () => {
        const { setTimelineHeight } = useUIStore.getState();

        setTimelineHeight(100);
        expect(useUIStore.getState().timelineHeight).toBe(100);

        setTimelineHeight(500);
        expect(useUIStore.getState().timelineHeight).toBe(500);
      });
    });
  });

  describe('ドラッグ状態管理', () => {
    describe('startDrag', () => {
      it('ドラッグを開始できる', () => {
        const { startDrag } = useUIStore.getState();

        startDrag('element', 'element-1');

        const state = useUIStore.getState();
        expect(state.isDragging).toBe(true);
        expect(state.dragType).toBe('element');
        expect(state.dragElementId).toBe('element-1');
      });

      it('elementIdなしでドラッグを開始できる', () => {
        const { startDrag } = useUIStore.getState();

        startDrag('playhead');

        const state = useUIStore.getState();
        expect(state.isDragging).toBe(true);
        expect(state.dragType).toBe('playhead');
        expect(state.dragElementId).toBeNull();
      });

      it('異なるドラッグタイプを設定できる', () => {
        const { startDrag } = useUIStore.getState();
        const dragTypes: DragType[] = ['element', 'playhead', 'resize-start', 'resize-end'];

        dragTypes.forEach((dragType) => {
          startDrag(dragType);
          expect(useUIStore.getState().dragType).toBe(dragType);
        });
      });
    });

    describe('endDrag', () => {
      it('ドラッグを終了できる', () => {
        const { startDrag, endDrag } = useUIStore.getState();

        startDrag('element', 'element-1');
        endDrag();

        const state = useUIStore.getState();
        expect(state.isDragging).toBe(false);
        expect(state.dragType).toBeNull();
        expect(state.dragElementId).toBeNull();
      });
    });
  });

  describe('スナップ設定', () => {
    describe('toggleSnap', () => {
      it('スナップをトグルできる', () => {
        const { toggleSnap } = useUIStore.getState();

        expect(useUIStore.getState().isSnapEnabled).toBe(true);

        toggleSnap();
        expect(useUIStore.getState().isSnapEnabled).toBe(false);

        toggleSnap();
        expect(useUIStore.getState().isSnapEnabled).toBe(true);
      });
    });

    describe('setSnapInterval', () => {
      it('スナップ間隔を設定できる', () => {
        const { setSnapInterval } = useUIStore.getState();

        setSnapInterval(0.5);

        expect(useUIStore.getState().snapInterval).toBe(0.5);
      });

      it('0以下の値は無視される', () => {
        const { setSnapInterval } = useUIStore.getState();

        setSnapInterval(0);
        expect(useUIStore.getState().snapInterval).toBe(0.1); // 初期値のまま

        setSnapInterval(-1);
        expect(useUIStore.getState().snapInterval).toBe(0.1); // 初期値のまま
      });

      it('正の値を設定できる', () => {
        const { setSnapInterval } = useUIStore.getState();

        setSnapInterval(0.25);
        expect(useUIStore.getState().snapInterval).toBe(0.25);

        setSnapInterval(1);
        expect(useUIStore.getState().snapInterval).toBe(1);
      });
    });
  });

  describe('通知の追加・削除', () => {
    describe('addNotification', () => {
      it('通知を追加できる', () => {
        const { addNotification } = useUIStore.getState();

        addNotification({
          type: 'info',
          message: 'テスト通知',
        });

        const state = useUIStore.getState();
        expect(state.notifications).toHaveLength(1);
        expect(state.notifications[0].type).toBe('info');
        expect(state.notifications[0].message).toBe('テスト通知');
        expect(state.notifications[0].id).toBeDefined();
      });

      it('複数の通知を追加できる', () => {
        const { addNotification } = useUIStore.getState();

        addNotification({ type: 'info', message: '通知1' });
        addNotification({ type: 'success', message: '通知2' });
        addNotification({ type: 'warning', message: '通知3' });
        addNotification({ type: 'error', message: '通知4' });

        const state = useUIStore.getState();
        expect(state.notifications).toHaveLength(4);
      });

      it('各通知タイプを追加できる', () => {
        const { addNotification } = useUIStore.getState();
        const types: Notification['type'][] = ['info', 'success', 'warning', 'error'];

        types.forEach((type) => {
          addNotification({ type, message: `${type}メッセージ` });
        });

        const state = useUIStore.getState();
        expect(state.notifications.map((n) => n.type)).toEqual(types);
      });

      it('durationを指定して通知を追加できる', () => {
        const { addNotification } = useUIStore.getState();

        addNotification({
          type: 'success',
          message: '成功！',
          duration: 3000,
        });

        const state = useUIStore.getState();
        expect(state.notifications[0].duration).toBe(3000);
      });

      it('durationが指定されている場合、指定時間後に自動削除される', () => {
        const { addNotification } = useUIStore.getState();

        addNotification({
          type: 'success',
          message: '自動消去テスト',
          duration: 5000,
        });

        expect(useUIStore.getState().notifications).toHaveLength(1);

        // 時間を進める
        vi.advanceTimersByTime(5000);

        expect(useUIStore.getState().notifications).toHaveLength(0);
      });

      it('durationが未指定の場合、自動削除されない', () => {
        const { addNotification } = useUIStore.getState();

        addNotification({
          type: 'info',
          message: '永続通知',
        });

        expect(useUIStore.getState().notifications).toHaveLength(1);

        // 時間を大きく進める
        vi.advanceTimersByTime(60000);

        expect(useUIStore.getState().notifications).toHaveLength(1);
      });
    });

    describe('removeNotification', () => {
      it('通知を削除できる', () => {
        const { addNotification, removeNotification } = useUIStore.getState();

        addNotification({ type: 'info', message: '通知1' });
        const notificationId = useUIStore.getState().notifications[0].id;

        removeNotification(notificationId);

        expect(useUIStore.getState().notifications).toHaveLength(0);
      });

      it('存在しないIDを指定しても安全に処理される', () => {
        const { addNotification, removeNotification } = useUIStore.getState();

        addNotification({ type: 'info', message: '通知1' });

        removeNotification('non-existent-id');

        expect(useUIStore.getState().notifications).toHaveLength(1);
      });

      it('特定の通知のみ削除できる', () => {
        const { addNotification, removeNotification } = useUIStore.getState();

        addNotification({ type: 'info', message: '通知1' });
        addNotification({ type: 'success', message: '通知2' });
        addNotification({ type: 'warning', message: '通知3' });

        const state = useUIStore.getState();
        const secondId = state.notifications[1].id;

        removeNotification(secondId);

        const updatedState = useUIStore.getState();
        expect(updatedState.notifications).toHaveLength(2);
        expect(updatedState.notifications[0].message).toBe('通知1');
        expect(updatedState.notifications[1].message).toBe('通知3');
      });
    });

    describe('clearNotifications', () => {
      it('すべての通知を削除できる', () => {
        const { addNotification, clearNotifications } = useUIStore.getState();

        addNotification({ type: 'info', message: '通知1' });
        addNotification({ type: 'success', message: '通知2' });
        addNotification({ type: 'warning', message: '通知3' });

        clearNotifications();

        expect(useUIStore.getState().notifications).toHaveLength(0);
      });

      it('空の状態でもエラーにならない', () => {
        const { clearNotifications } = useUIStore.getState();

        expect(() => clearNotifications()).not.toThrow();
        expect(useUIStore.getState().notifications).toHaveLength(0);
      });
    });
  });

  describe('ローディング状態', () => {
    describe('setLoading', () => {
      it('ローディング状態をtrueに設定できる', () => {
        const { setLoading } = useUIStore.getState();

        setLoading(true);

        const state = useUIStore.getState();
        expect(state.isLoading).toBe(true);
        expect(state.loadingMessage).toBe('');
      });

      it('ローディング状態をメッセージ付きで設定できる', () => {
        const { setLoading } = useUIStore.getState();

        setLoading(true, 'エクスポート中...');

        const state = useUIStore.getState();
        expect(state.isLoading).toBe(true);
        expect(state.loadingMessage).toBe('エクスポート中...');
      });

      it('ローディング状態をfalseに設定できる', () => {
        const { setLoading } = useUIStore.getState();

        setLoading(true, 'エクスポート中...');
        setLoading(false);

        const state = useUIStore.getState();
        expect(state.isLoading).toBe(false);
        expect(state.loadingMessage).toBe('');
      });

      it('ローディング終了時にメッセージを指定した場合も処理される', () => {
        const { setLoading } = useUIStore.getState();

        setLoading(true, '処理中...');
        setLoading(false, '完了');

        const state = useUIStore.getState();
        expect(state.isLoading).toBe(false);
        expect(state.loadingMessage).toBe('完了');
      });
    });
  });

  describe('リセット機能', () => {
    it('すべての状態を初期値にリセットできる', () => {
      const store = useUIStore.getState();

      // 各状態を変更
      store.openModal('export');
      store.setActivePanel('animation');
      store.setPanelCollapsed(true);
      store.toggleTimelineCollapsed();
      store.setTimelineHeight(400);
      store.startDrag('element', 'elem-1');
      store.toggleSnap();
      store.setSnapInterval(0.5);
      store.addNotification({ type: 'info', message: 'テスト' });
      store.setLoading(true, '処理中');

      // リセット
      store.reset();

      const state = useUIStore.getState();
      expect(state.activeModal).toBe('none');
      expect(state.confirmDialog).toBeNull();
      expect(state.activePanel).toBe('text-editor');
      expect(state.isPanelCollapsed).toBe(false);
      expect(state.isTimelineCollapsed).toBe(false);
      expect(state.timelineHeight).toBe(200);
      expect(state.isDragging).toBe(false);
      expect(state.dragType).toBeNull();
      expect(state.dragElementId).toBeNull();
      expect(state.isSnapEnabled).toBe(true);
      expect(state.snapInterval).toBe(0.1);
      expect(state.notifications).toEqual([]);
      expect(state.isLoading).toBe(false);
      expect(state.loadingMessage).toBe('');
    });
  });

  describe('セレクタ', () => {
    it('selectActiveModalが正しく動作する', async () => {
      const { selectActiveModal } = await import('../../stores/uiStore');
      useUIStore.getState().openModal('settings');

      const state = useUIStore.getState();
      expect(selectActiveModal(state)).toBe('settings');
    });

    it('selectIsDraggingが正しく動作する', async () => {
      const { selectIsDragging } = await import('../../stores/uiStore');
      useUIStore.getState().startDrag('playhead');

      const state = useUIStore.getState();
      expect(selectIsDragging(state)).toBe(true);
    });

    it('selectNotificationsが正しく動作する', async () => {
      const { selectNotifications } = await import('../../stores/uiStore');
      useUIStore.getState().addNotification({ type: 'info', message: 'テスト' });

      const state = useUIStore.getState();
      const notifications = selectNotifications(state);
      expect(notifications).toHaveLength(1);
      expect(notifications[0].message).toBe('テスト');
    });
  });
});
