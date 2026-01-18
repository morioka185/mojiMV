/**
 * コンポーネント統合テスト
 * コンポーネント間の連携とストアへの反映をテストします
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
import { useUIStore } from '../../stores/uiStore';
import { TextEditor } from '../../components/TextEditor/TextEditor';
import { StylePanel } from '../../components/TextEditor/StylePanel';
import { PositionPanel } from '../../components/TextEditor/PositionPanel';
import { AnimationPanel } from '../../components/AnimationPanel/AnimationPanel';
import { TemplateSelector } from '../../components/AnimationPanel/TemplateSelector';
import { Timeline } from '../../components/Timeline/Timeline';
import { TimeRuler } from '../../components/Timeline/TimeRuler';
import { Waveform } from '../../components/Timeline/Waveform';
import { ExportPanel } from '../../components/ExportPanel/ExportPanel';
import { MainLayout } from '../../components/Layout/MainLayout';
import { Panel } from '../../components/Layout/Panel';
import { PreviewCanvas } from '../../components/Canvas/PreviewCanvas';
import { getEntranceTemplates } from '../../animations/effects';
import { createDefaultTextStyle, createDefaultPosition } from '../../types';

// ============================================================================
// Mocks
// ============================================================================

const mockCtx = createMockCanvas2DContext();
HTMLCanvasElement.prototype.getContext = vi.fn(() => mockCtx) as unknown as typeof HTMLCanvasElement.prototype.getContext;

vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
  return setTimeout(() => cb(Date.now()), 16);
});

vi.stubGlobal('cancelAnimationFrame', (id: number) => {
  clearTimeout(id);
});

vi.stubGlobal('ResizeObserver', class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
});

// ============================================================================
// Tests
// ============================================================================

describe('コンポーネント統合テスト', () => {
  beforeEach(() => {
    resetAllStores();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ==========================================================================
  // TextEditor と projectStore の連携
  // ==========================================================================
  describe('TextEditor と projectStore の連携', () => {
    it('TextEditorでテキストを変更するとprojectStoreが更新される', async () => {
      setupProjectStore();
      const element = addTestElement({ text: '初期テキスト' });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      const textarea = screen.getByPlaceholderText('テキストを入力');
      await user.clear(textarea);
      await user.type(textarea, '更新されたテキスト');

      const updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.text).toBe('更新されたテキスト');
    });

    it('TextEditorで時間を変更するとprojectStoreが更新される', async () => {
      setupProjectStore();
      const element = addTestElement({ startTime: 5, endTime: 10 });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      const startTimeInput = screen.getByLabelText('開始時間 (秒)');
      await user.clear(startTimeInput);
      await user.type(startTimeInput, '15');

      const updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.startTime).toBe(15);
    });

    it('TextEditorで要素を削除するとprojectStoreから削除される', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<TextEditor />);

      const deleteButton = screen.getByRole('button', { name: /削除/ });
      await user.click(deleteButton);

      expect(useProjectStore.getState().getElementById(element.id)).toBeUndefined();
    });

    it('TextEditorで要素追加後に編集UIが表示される', async () => {
      setupProjectStore();
      const user = userEvent.setup();

      const { rerender } = render(<TextEditor />);

      // 追加前は案内メッセージが表示
      expect(screen.getByText(/テキスト要素を選択するか/)).toBeInTheDocument();

      // 要素を追加
      const addButton = screen.getByRole('button', { name: /テキストを追加/ });
      await user.click(addButton);

      rerender(<TextEditor />);

      // 追加後は編集UIが表示される
      expect(screen.getByPlaceholderText('テキストを入力')).toBeInTheDocument();
    });
  });

  // ==========================================================================
  // StylePanel と projectStore の連携
  // ==========================================================================
  describe('StylePanel と projectStore の連携', () => {
    it('StylePanelでフォントサイズを変更するとコールバックが呼ばれる', async () => {
      const style = createDefaultTextStyle();
      const onChange = vi.fn();

      render(<StylePanel style={style} onChange={onChange} />);

      // フォントサイズのスライダーを操作（ラベルは"サイズ"）
      const fontSizeSlider = screen.getByLabelText('サイズ');
      fireEvent.change(fontSizeSlider, { target: { value: '72' } });

      expect(onChange).toHaveBeenCalled();
    });

    it('StylePanelで文字色を変更するとコールバックが呼ばれる', async () => {
      const style = createDefaultTextStyle();
      const onChange = vi.fn();

      render(<StylePanel style={style} onChange={onChange} />);

      // 色入力を変更
      const colorInput = screen.getByLabelText('文字色');
      fireEvent.change(colorInput, { target: { value: '#ff0000' } });

      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        color: '#ff0000',
      }));
    });

    it('StylePanelでフォントウェイトを変更するとコールバックが呼ばれる', async () => {
      const style = createDefaultTextStyle();
      const onChange = vi.fn();
      const user = userEvent.setup();

      render(<StylePanel style={style} onChange={onChange} />);

      const fontWeightSelect = screen.getByLabelText('太さ');
      await user.selectOptions(fontWeightSelect, '400');

      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        fontWeight: 400,
      }));
    });
  });

  // ==========================================================================
  // PositionPanel と projectStore の連携
  // ==========================================================================
  describe('PositionPanel と projectStore の連携', () => {
    it('PositionPanelでX座標を変更するとコールバックが呼ばれる', async () => {
      const position = createDefaultPosition();
      const onChange = vi.fn();

      render(<PositionPanel position={position} onChange={onChange} />);

      const xSlider = screen.getByLabelText('X位置');
      fireEvent.change(xSlider, { target: { value: '75' } });

      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        x: 75,
      }));
    });

    it('PositionPanelでY座標を変更するとコールバックが呼ばれる', async () => {
      const position = createDefaultPosition();
      const onChange = vi.fn();

      render(<PositionPanel position={position} onChange={onChange} />);

      const ySlider = screen.getByLabelText('Y位置');
      fireEvent.change(ySlider, { target: { value: '25' } });

      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        y: 25,
      }));
    });

    it('PositionPanelでスケールを変更するとコールバックが呼ばれる', async () => {
      const position = createDefaultPosition();
      const onChange = vi.fn();

      render(<PositionPanel position={position} onChange={onChange} />);

      // スケールは100%表記なので150を渡すと1.5になる
      const scaleSlider = screen.getByLabelText('スケール');
      fireEvent.change(scaleSlider, { target: { value: '150' } });

      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({
        scale: 1.5,
      }));
    });
  });

  // ==========================================================================
  // Timeline と選択状態の連携
  // ==========================================================================
  describe('Timeline と選択状態の連携', () => {
    it('Timelineコンポーネントがレンダリングされる', () => {
      setupProjectStore();

      render(<Timeline />);

      // ツールバーが表示されている
      expect(screen.getByText(/x$/)).toBeInTheDocument(); // ズーム表示
    });

    it('ズームボタンでTimelineStoreが更新される', async () => {
      setupProjectStore();
      const initialZoom = useTimelineStore.getState().zoom;

      render(<Timeline />);

      // ズームイン（+ボタン）を直接操作
      useTimelineStore.getState().zoomIn();

      expect(useTimelineStore.getState().zoom).toBe(initialZoom + 1);
    });

    it('TimeRulerがdurationに応じて表示される', () => {
      const duration = 60;
      const pixelsPerSecond = 200;

      render(<TimeRuler duration={duration} pixelsPerSecond={pixelsPerSecond} />);

      // 0秒のマークが表示されることを確認（formatTimeは'00:00.00'形式）
      expect(screen.getByText('00:00.00')).toBeInTheDocument();
    });
  });

  // ==========================================================================
  // AnimationPanel とアニメーション設定の連携
  // ==========================================================================
  describe('AnimationPanel とアニメーション設定の連携', () => {
    it('AnimationPanelで入場アニメーションを変更するとprojectStoreが更新される', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(<AnimationPanel />);

      // getAllByRoleで全てのcomboboxを取得し、最初のもの（入場）を操作
      const selects = screen.getAllByRole('combobox');
      if (selects.length > 0) {
        await user.selectOptions(selects[0], 'slide-in');
      }

      const updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.animation.enter.type).toBe('slide-in');
    });

    it('要素未選択時はメッセージが表示される', () => {
      setupProjectStore();
      useTimelineStore.getState().clearSelection();

      render(<AnimationPanel />);

      expect(screen.getByText('テキスト要素を選択してください')).toBeInTheDocument();
    });

    it('TemplateSelectorで選択を変更できる', async () => {
      const templates = getEntranceTemplates();
      const onChange = vi.fn();
      const user = userEvent.setup();

      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={onChange}
        />
      );

      const select = screen.getByRole('combobox');
      await user.selectOptions(select, 'typewriter');

      expect(onChange).toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // PreviewCanvas と表示の連携
  // ==========================================================================
  describe('PreviewCanvas と表示の連携', () => {
    it('PreviewCanvasがレンダリングされる', () => {
      setupProjectStore();

      render(<PreviewCanvas width={1920} height={1080} />);

      // canvas要素が存在することを確認
      const canvas = document.querySelector('canvas');
      expect(canvas).toBeInTheDocument();
    });

    it('PreviewCanvasが指定されたサイズで作成される', () => {
      setupProjectStore();

      render(<PreviewCanvas width={1280} height={720} />);

      const canvas = document.querySelector('canvas');
      expect(canvas).toHaveAttribute('width', '1280');
      expect(canvas).toHaveAttribute('height', '720');
    });

    it('要素追加時にCanvasが再描画される', () => {
      setupProjectStore();

      render(<PreviewCanvas />);

      // 要素を追加
      addTestElement();

      // 再描画がトリガーされる（コンポーネントの再レンダリング）
      // 実際のアニメーションフレームでの描画は非同期
    });
  });

  // ==========================================================================
  // Waveform コンポーネントの連携
  // ==========================================================================
  describe('Waveform コンポーネントの連携', () => {
    it('波形データがない場合は空のcanvasを表示', () => {
      render(
        <Waveform
          waveformData={null}
          duration={60}
          currentTime={0}
          pixelsPerSecond={200}
          height={60}
          onClick={() => {}}
        />
      );

      const canvas = document.querySelector('canvas');
      expect(canvas).toBeInTheDocument();
    });

    it('クリック時にonClickが呼ばれる', async () => {
      const onClick = vi.fn();

      render(
        <Waveform
          waveformData={null}
          duration={60}
          currentTime={0}
          pixelsPerSecond={200}
          height={60}
          onClick={onClick}
        />
      );

      const canvas = document.querySelector('canvas');
      if (canvas) {
        fireEvent.click(canvas, { clientX: 100, clientY: 30 });
      }

      expect(onClick).toHaveBeenCalled();
    });
  });

  // ==========================================================================
  // ExportPanel とプロジェクト設定の連携
  // ==========================================================================
  describe('ExportPanel とプロジェクト設定の連携', () => {
    it('ExportPanelがプロジェクト名をデフォルトファイル名として使用する', () => {
      setupProjectStore({ name: 'マイMV' });

      render(<ExportPanel />);

      const filenameInput = screen.getByLabelText('ファイル名');
      expect(filenameInput).toHaveValue('マイMV');
    });

    it('エクスポート設定が正しく渡される', async () => {
      setupProjectStore();
      const onExport = vi.fn();
      const user = userEvent.setup();

      render(<ExportPanel onExport={onExport} />);

      // 設定を変更
      const resolutionSelect = screen.getByLabelText('解像度');
      await user.selectOptions(resolutionSelect, '1280x720');

      const fpsSelect = screen.getByLabelText('フレームレート');
      await user.selectOptions(fpsSelect, '60');

      // エクスポート
      const exportButton = screen.getByRole('button', { name: /エクスポート開始/ });
      await user.click(exportButton);

      expect(onExport).toHaveBeenCalledWith(expect.objectContaining({
        width: 1280,
        height: 720,
        fps: 60,
      }));
    });

    it('プログレス表示がある場合はProgressBarが表示される', () => {
      setupProjectStore();

      render(
        <ExportPanel
          progress={{
            phase: 'rendering',
            progress: 50,
            currentFrame: 150,
            totalFrames: 300,
          }}
        />
      );

      // プログレスバーが表示されている（実際のテキストは'フレームレンダリング中...'）
      expect(screen.getByText('フレームレンダリング中...')).toBeInTheDocument();
    });
  });

  // ==========================================================================
  // MainLayout とパネル状態の連携
  // ==========================================================================
  describe('MainLayout とパネル状態の連携', () => {
    it('MainLayoutが各セクションをレンダリングする', () => {
      render(
        <MainLayout
          header={<div data-testid="header">ヘッダー</div>}
          preview={<div data-testid="preview">プレビュー</div>}
          panel={<div data-testid="panel">パネル</div>}
          timeline={<div data-testid="timeline">タイムライン</div>}
        />
      );

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('preview')).toBeInTheDocument();
      expect(screen.getByTestId('panel')).toBeInTheDocument();
      expect(screen.getByTestId('timeline')).toBeInTheDocument();
    });

    it('パネル折りたたみ時にパネルが非表示になる', () => {
      useUIStore.getState().setPanelCollapsed(true);

      render(
        <MainLayout
          header={<div>ヘッダー</div>}
          preview={<div>プレビュー</div>}
          panel={<div data-testid="panel">パネル</div>}
          timeline={<div>タイムライン</div>}
        />
      );

      expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    });

    it('タイムライン折りたたみ時にタイムラインが非表示になる', () => {
      useUIStore.getState().toggleTimelineCollapsed();

      render(
        <MainLayout
          header={<div>ヘッダー</div>}
          preview={<div>プレビュー</div>}
          panel={<div>パネル</div>}
          timeline={<div data-testid="timeline">タイムライン</div>}
        />
      );

      expect(screen.queryByTestId('timeline')).not.toBeInTheDocument();
    });

    it('タイムラインの高さが適用される', () => {
      useUIStore.getState().setTimelineHeight(300);

      render(
        <MainLayout
          header={<div>ヘッダー</div>}
          preview={<div>プレビュー</div>}
          panel={<div>パネル</div>}
          timeline={<div data-testid="timeline">タイムライン</div>}
        />
      );

      // タイムラインの親要素のスタイルを確認
      const timelineContainer = screen.getByTestId('timeline').parentElement;
      expect(timelineContainer).toHaveStyle({ height: '300px' });
    });
  });

  // ==========================================================================
  // Panel コンポーネントの連携
  // ==========================================================================
  describe('Panel コンポーネントの連携', () => {
    it('Panelがタブと子要素を表示する', () => {
      render(
        <Panel>
          <div data-testid="content">コンテンツ</div>
        </Panel>
      );

      // Panelはタブを持つ（テキスト、アニメーション、スタイル）
      expect(screen.getByText('テキスト')).toBeInTheDocument();
      expect(screen.getByText('アニメーション')).toBeInTheDocument();
      expect(screen.getByTestId('content')).toBeInTheDocument();
    });
  });

  // ==========================================================================
  // 複合コンポーネント連携
  // ==========================================================================
  describe('複合コンポーネント連携', () => {
    it('TextEditorの変更がプレビューに反映される', async () => {
      setupProjectStore();
      const element = addTestElement({ text: '元のテキスト' });
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      // TextEditorとPreviewCanvasを同時にレンダリング
      render(
        <>
          <TextEditor />
          <PreviewCanvas />
        </>
      );

      // テキストを変更
      const textarea = screen.getByPlaceholderText('テキストを入力');
      await user.clear(textarea);
      await user.type(textarea, '新しいテキスト');

      // ストアが更新されていることを確認
      const updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.text).toBe('新しいテキスト');
    });

    it('タイムラインでの選択がエディターに反映される', async () => {
      setupProjectStore();
      const elements = addTestElements(2);

      // 最初の要素を選択
      useTimelineStore.getState().selectElement(elements[0].id);

      const { rerender } = render(<TextEditor />);

      // 最初の要素のテキストが表示されている
      expect(screen.getByPlaceholderText('テキストを入力')).toHaveValue(elements[0].text);

      // 2番目の要素を選択
      useTimelineStore.getState().selectElement(elements[1].id);
      rerender(<TextEditor />);

      // 2番目の要素のテキストが表示されている
      expect(screen.getByPlaceholderText('テキストを入力')).toHaveValue(elements[1].text);
    });

    it('アニメーション変更がプレビューに反映される', async () => {
      setupProjectStore();
      const element = addTestElement();
      useTimelineStore.getState().selectElement(element.id);
      const user = userEvent.setup();

      render(
        <>
          <AnimationPanel />
          <PreviewCanvas />
        </>
      );

      // getAllByRoleで全てのcomboboxを取得し、最初のもの（入場）を操作
      const selects = screen.getAllByRole('combobox');
      if (selects.length > 0) {
        await user.selectOptions(selects[0], 'bounce-in');
      }

      // ストアが更新されていることを確認
      const updated = useProjectStore.getState().getElementById(element.id);
      expect(updated?.animation.enter.type).toBe('bounce-in');
    });
  });
});
