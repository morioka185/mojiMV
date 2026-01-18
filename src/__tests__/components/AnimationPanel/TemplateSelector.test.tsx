import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TemplateSelector } from '../../../components/AnimationPanel/TemplateSelector';
import { getEntranceTemplates } from '../../../animations/effects';
import type { AnimationTemplate } from '../../../animations/effects';

describe('TemplateSelector', () => {
  const mockOnChange = vi.fn();
  let templates: AnimationTemplate[];

  beforeEach(() => {
    vi.clearAllMocks();
    templates = getEntranceTemplates();
  });

  describe('レンダリング', () => {
    it('セレクトボックスが表示される', () => {
      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });

    it('全てのテンプレートがオプションとして表示される', () => {
      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByRole('combobox');
      const options = select.querySelectorAll('option');

      expect(options.length).toBe(templates.length);

      templates.forEach((template) => {
        expect(screen.getByRole('option', { name: template.name })).toBeInTheDocument();
      });
    });

    it('選択されたテンプレートの説明が表示される', () => {
      const fadeInTemplate = templates.find((t) => t.type === 'fade-in');

      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      if (fadeInTemplate?.description) {
        expect(screen.getByText(fadeInTemplate.description)).toBeInTheDocument();
      }
    });

    it('説明がないテンプレートの場合は説明が表示されない', () => {
      const templateWithoutDescription: AnimationTemplate[] = [
        {
          type: 'none',
          name: 'なし',
          description: '',
          category: 'entrance',
          defaultDuration: 0,
          defaultEasing: 'linear',
          paramSchema: [],
          defaultParams: {},
        },
      ];

      render(
        <TemplateSelector
          value="none"
          templates={templateWithoutDescription}
          onChange={mockOnChange}
        />
      );

      // 説明のp要素がないことを確認
      const descriptionElement = screen.queryByRole('paragraph');
      // 空の説明の場合、p要素は存在しない
      expect(descriptionElement).not.toBeInTheDocument();
    });
  });

  describe('テンプレート選択', () => {
    it('テンプレートを変更するとonChangeが呼ばれる', () => {
      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'slide-in' } });

      expect(mockOnChange).toHaveBeenCalledTimes(1);
      const calledTemplate = mockOnChange.mock.calls[0][0] as AnimationTemplate;
      expect(calledTemplate.type).toBe('slide-in');
    });

    it('存在しないテンプレートを選択してもonChangeが呼ばれない', () => {
      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'non-existent-type' } });

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('異なるテンプレートを選択するとテンプレートオブジェクト全体が渡される', () => {
      render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByRole('combobox');
      fireEvent.change(select, { target: { value: 'typewriter' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'typewriter',
          name: 'タイプライター',
          category: 'entrance',
        })
      );
    });
  });

  describe('値の同期', () => {
    it('valueプロパティが正しく反映される', () => {
      render(
        <TemplateSelector
          value="slide-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      const select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('slide-in');
    });

    it('valueを変更すると選択状態が更新される', () => {
      const { rerender } = render(
        <TemplateSelector
          value="fade-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      let select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('fade-in');

      rerender(
        <TemplateSelector
          value="scale-in"
          templates={templates}
          onChange={mockOnChange}
        />
      );

      select = screen.getByRole('combobox') as HTMLSelectElement;
      expect(select.value).toBe('scale-in');
    });
  });
});
