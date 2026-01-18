import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TextEditor } from '../../../components/TextEditor/TextEditor';
import { useProjectStore } from '../../../stores/projectStore';
import { useTimelineStore } from '../../../stores/timelineStore';
import { createDefaultTextElement } from '../../../types';

// モック設定
vi.mock('../../../stores/projectStore');
vi.mock('../../../stores/timelineStore');

describe('TextEditor', () => {
  const mockUpdateElement = vi.fn();
  const mockAddElement = vi.fn();
  const mockRemoveElement = vi.fn();
  const mockSelectElement = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('要素未選択時', () => {
    beforeEach(() => {
      vi.mocked(useProjectStore).mockReturnValue({
        project: { elements: [] },
        updateElement: mockUpdateElement,
        addElement: mockAddElement,
        removeElement: mockRemoveElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: null,
        selectElement: mockSelectElement,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('案内メッセージが表示される', () => {
      render(<TextEditor />);
      expect(
        screen.getByText('テキスト要素を選択するか、新しく追加してください')
      ).toBeInTheDocument();
    });

    it('テキスト追加ボタンが表示される', () => {
      render(<TextEditor />);
      expect(
        screen.getByRole('button', { name: /テキストを追加/ })
      ).toBeInTheDocument();
    });

    it('テキスト追加ボタンをクリックすると要素が追加される', () => {
      render(<TextEditor />);
      const addButton = screen.getByRole('button', { name: /テキストを追加/ });

      fireEvent.click(addButton);

      expect(mockAddElement).toHaveBeenCalledTimes(1);
      expect(mockSelectElement).toHaveBeenCalledTimes(1);
    });
  });

  describe('要素選択時', () => {
    const mockElement = createDefaultTextElement({
      id: 'test-element-1',
      text: 'テストテキスト',
      startTime: 1,
      endTime: 5,
    });

    beforeEach(() => {
      vi.mocked(useProjectStore).mockReturnValue({
        project: { elements: [mockElement] },
        updateElement: mockUpdateElement,
        addElement: mockAddElement,
        removeElement: mockRemoveElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: 'test-element-1',
        selectElement: mockSelectElement,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('テキスト入力欄が表示される', () => {
      render(<TextEditor />);
      // textareaはplaceholderで取得
      const textarea = screen.getByPlaceholderText('テキストを入力');
      expect(textarea).toHaveValue('テストテキスト');
    });

    it('テキストを編集できる', () => {
      render(<TextEditor />);
      const textarea = screen.getByPlaceholderText('テキストを入力');

      fireEvent.change(textarea, { target: { value: '新しいテキスト' } });

      expect(mockUpdateElement).toHaveBeenCalledWith('test-element-1', {
        text: '新しいテキスト',
      });
    });

    it('開始時間を編集できる', () => {
      render(<TextEditor />);
      const startTimeInput = screen.getByLabelText('開始時間 (秒)');

      fireEvent.change(startTimeInput, { target: { value: '2' } });

      expect(mockUpdateElement).toHaveBeenCalledWith('test-element-1', {
        startTime: 2,
        endTime: 5,
      });
    });

    it('終了時間を編集できる', () => {
      render(<TextEditor />);
      const endTimeInput = screen.getByLabelText('終了時間 (秒)');

      fireEvent.change(endTimeInput, { target: { value: '10' } });

      expect(mockUpdateElement).toHaveBeenCalledWith('test-element-1', {
        startTime: 1,
        endTime: 10,
      });
    });

    it('削除ボタンが表示される', () => {
      render(<TextEditor />);
      expect(screen.getByRole('button', { name: /削除/ })).toBeInTheDocument();
    });

    it('削除ボタンをクリックすると要素が削除される', () => {
      render(<TextEditor />);
      const deleteButton = screen.getByRole('button', { name: /削除/ });

      fireEvent.click(deleteButton);

      expect(mockRemoveElement).toHaveBeenCalledWith('test-element-1');
      expect(mockSelectElement).toHaveBeenCalledWith(null);
    });
  });

  describe('プロジェクトがない場合', () => {
    beforeEach(() => {
      vi.mocked(useProjectStore).mockReturnValue({
        project: null,
        updateElement: mockUpdateElement,
        addElement: mockAddElement,
        removeElement: mockRemoveElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: null,
        selectElement: mockSelectElement,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('案内メッセージが表示される', () => {
      render(<TextEditor />);
      expect(
        screen.getByText('テキスト要素を選択するか、新しく追加してください')
      ).toBeInTheDocument();
    });
  });
});
