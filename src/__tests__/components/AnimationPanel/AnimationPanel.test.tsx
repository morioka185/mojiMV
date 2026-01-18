import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnimationPanel } from '../../../components/AnimationPanel/AnimationPanel';
import { useProjectStore } from '../../../stores/projectStore';
import { useTimelineStore } from '../../../stores/timelineStore';
import { createDefaultTextElement, createDefaultProject } from '../../../types';

// モックの設定
vi.mock('../../../stores/projectStore', () => ({
  useProjectStore: vi.fn(),
}));

vi.mock('../../../stores/timelineStore', () => ({
  useTimelineStore: vi.fn(),
}));

describe('AnimationPanel', () => {
  const mockUpdateElement = vi.fn();
  const mockElement = createDefaultTextElement({ id: 'test-element-1' });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('要素未選択時', () => {
    it('メッセージが表示される', () => {
      vi.mocked(useProjectStore).mockReturnValue({
        project: createDefaultProject(),
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: null,
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      expect(screen.getByText('テキスト要素を選択してください')).toBeInTheDocument();
    });

    it('要素が存在しない場合もメッセージが表示される', () => {
      vi.mocked(useProjectStore).mockReturnValue({
        project: createDefaultProject(),
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: 'non-existent-id',
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      expect(screen.getByText('テキスト要素を選択してください')).toBeInTheDocument();
    });
  });

  describe('要素選択時', () => {
    beforeEach(() => {
      const project = createDefaultProject();
      project.elements = [mockElement];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: mockElement.id,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('入場セクションが表示される', () => {
      render(<AnimationPanel />);
      expect(screen.getByText('入場')).toBeInTheDocument();
    });

    it('退場セクションが表示される', () => {
      render(<AnimationPanel />);
      expect(screen.getByText('退場')).toBeInTheDocument();
    });

    it('エフェクトセクションが表示される', () => {
      render(<AnimationPanel />);
      expect(screen.getByText('エフェクト')).toBeInTheDocument();
    });
  });

  describe('入場アニメーション変更', () => {
    beforeEach(() => {
      const project = createDefaultProject();
      project.elements = [mockElement];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: mockElement.id,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('入場アニメーションを変更できる', () => {
      render(<AnimationPanel />);

      // アニメーション選択のセレクトを取得（最初のもの）
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBeGreaterThan(0);

      // スライドインを選択
      fireEvent.change(selects[0], { target: { value: 'slide-in' } });

      expect(mockUpdateElement).toHaveBeenCalledWith(mockElement.id, {
        animation: expect.objectContaining({
          enter: expect.objectContaining({
            type: 'slide-in',
          }),
        }),
      });
    });
  });

  describe('退場アニメーション', () => {
    it('退場アニメーションがない場合、追加ボタンが表示される', () => {
      const elementWithoutExit = {
        ...mockElement,
        animation: {
          ...mockElement.animation,
          exit: undefined,
        },
      };
      const project = createDefaultProject();
      project.elements = [elementWithoutExit];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: elementWithoutExit.id,
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      // 「追加」ボタンをクリック
      const addButtons = screen.getAllByRole('button', { name: '追加' });
      const exitAddButton = addButtons[0]; // 退場セクションの追加ボタン
      fireEvent.click(exitAddButton);

      expect(mockUpdateElement).toHaveBeenCalledWith(elementWithoutExit.id, {
        animation: expect.objectContaining({
          exit: expect.objectContaining({
            type: 'fade-out',
          }),
        }),
      });
    });

    it('退場アニメーションを削除できる', () => {
      const project = createDefaultProject();
      project.elements = [mockElement];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: mockElement.id,
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      // 「削除」ボタンをクリック
      const deleteButton = screen.getByRole('button', { name: '削除' });
      fireEvent.click(deleteButton);

      expect(mockUpdateElement).toHaveBeenCalledWith(mockElement.id, {
        animation: expect.objectContaining({
          exit: undefined,
        }),
      });
    });
  });

  describe('エフェクト', () => {
    beforeEach(() => {
      const elementWithoutDuring = {
        ...mockElement,
        animation: {
          ...mockElement.animation,
          during: undefined,
          exit: undefined, // 削除ボタンが一つだけになるように
        },
      };
      const project = createDefaultProject();
      project.elements = [elementWithoutDuring];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: elementWithoutDuring.id,
      } as ReturnType<typeof useTimelineStore>);
    });

    it('エフェクトを追加できる', () => {
      render(<AnimationPanel />);

      // エフェクトセクションの「追加」ボタンをクリック
      const addButtons = screen.getAllByRole('button', { name: '追加' });
      const effectAddButton = addButtons[addButtons.length - 1]; // 最後の追加ボタンがエフェクト用
      fireEvent.click(effectAddButton);

      expect(mockUpdateElement).toHaveBeenCalledWith(mockElement.id, {
        animation: expect.objectContaining({
          during: expect.arrayContaining([
            expect.objectContaining({
              type: 'glow',
            }),
          ]),
        }),
      });
    });

    it('エフェクトを削除できる', () => {
      const elementWithEffect = {
        ...mockElement,
        animation: {
          ...mockElement.animation,
          exit: undefined,
          during: [
            {
              type: 'glow' as const,
              duration: 0,
              easing: 'linear' as const,
              params: { glowColor: '#ffffff', glowIntensity: 10 },
            },
          ],
        },
      };
      const project = createDefaultProject();
      project.elements = [elementWithEffect];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: elementWithEffect.id,
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      // 「削除」ボタンをクリック
      const deleteButton = screen.getByRole('button', { name: '削除' });
      fireEvent.click(deleteButton);

      expect(mockUpdateElement).toHaveBeenCalledWith(elementWithEffect.id, {
        animation: expect.objectContaining({
          during: undefined,
        }),
      });
    });

    it('エフェクトを変更できる', () => {
      const elementWithEffect = {
        ...mockElement,
        animation: {
          ...mockElement.animation,
          exit: undefined,
          during: [
            {
              type: 'glow' as const,
              duration: 0,
              easing: 'linear' as const,
              params: { glowColor: '#ffffff', glowIntensity: 10 },
            },
          ],
        },
      };
      const project = createDefaultProject();
      project.elements = [elementWithEffect];

      vi.mocked(useProjectStore).mockReturnValue({
        project,
        updateElement: mockUpdateElement,
      } as ReturnType<typeof useProjectStore>);

      vi.mocked(useTimelineStore).mockReturnValue({
        selectedElementId: elementWithEffect.id,
      } as ReturnType<typeof useTimelineStore>);

      render(<AnimationPanel />);

      // エフェクトのセレクトボックスを変更
      const selects = screen.getAllByRole('combobox');
      // 最後のセレクトがエフェクト用
      const effectSelect = selects[selects.length - 1];
      fireEvent.change(effectSelect, { target: { value: 'shake' } });

      expect(mockUpdateElement).toHaveBeenCalledWith(elementWithEffect.id, {
        animation: expect.objectContaining({
          during: expect.arrayContaining([
            expect.objectContaining({
              type: 'shake',
            }),
          ]),
        }),
      });
    });
  });
});
