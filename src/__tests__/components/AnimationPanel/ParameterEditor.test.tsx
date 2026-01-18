import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ParameterEditor } from '../../../components/AnimationPanel/ParameterEditor';
import { ANIMATION_TEMPLATES, createEffectFromTemplate } from '../../../animations/effects';
import type { AnimationEffect } from '../../../types';

describe('ParameterEditor', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('時間・イージング設定', () => {
    it('durationが0より大きい場合、時間スライダーが表示される', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('時間')).toBeInTheDocument();
    });

    it('durationが0の場合、時間スライダーが表示されない', () => {
      const template = ANIMATION_TEMPLATES.glow;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.queryByText('時間')).not.toBeInTheDocument();
    });

    it('時間を変更するとonChangeが呼ばれる', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      // 時間スライダーを取得（最初のスライダー）
      const sliders = screen.getAllByRole('slider');
      const timeSlider = sliders[0];
      fireEvent.change(timeSlider, { target: { value: '1.5' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          duration: 1.5,
        })
      );
    });

    it('イージングを変更するとonChangeが呼ばれる', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('イージング')).toBeInTheDocument();

      const easingSelect = screen.getByLabelText('イージング');
      fireEvent.change(easingSelect, { target: { value: 'ease-in-out' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          easing: 'ease-in-out',
        })
      );
    });
  });

  describe('遅延設定', () => {
    it('入場アニメーションで遅延スライダーが表示される', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('遅延')).toBeInTheDocument();
    });

    it('退場アニメーションでは遅延スライダーが表示されない', () => {
      const template = ANIMATION_TEMPLATES['fade-out'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.queryByText('遅延')).not.toBeInTheDocument();
    });

    it('エフェクトでは遅延スライダーが表示されない', () => {
      const template = ANIMATION_TEMPLATES.glow;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.queryByText('遅延')).not.toBeInTheDocument();
    });

    it('遅延を変更するとonChangeが呼ばれる', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      // 遅延スライダーを取得（2番目のスライダー）
      const sliders = screen.getAllByRole('slider');
      const delaySlider = sliders[1]; // 2番目が遅延スライダー
      fireEvent.change(delaySlider, { target: { value: '0.5' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          delay: 0.5,
        })
      );
    });
  });

  describe('数値パラメータ（Slider）', () => {
    it('数値パラメータがスライダーで表示される', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('距離')).toBeInTheDocument();
    });

    it('数値パラメータを変更するとparamsが更新される', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      // 距離スライダーを取得
      const sliders = screen.getAllByRole('slider');
      const distanceSlider = sliders[sliders.length - 1]; // 最後のスライダーが距離
      fireEvent.change(distanceSlider, { target: { value: '200' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            distance: 200,
          }),
        })
      );
    });
  });

  describe('ブーリアンパラメータ（Checkbox）', () => {
    it('ブーリアンパラメータがチェックボックスで表示される', () => {
      const template = ANIMATION_TEMPLATES.typewriter;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('カーソル表示')).toBeInTheDocument();
      expect(screen.getByRole('checkbox')).toBeInTheDocument();
    });

    it('チェックボックスを変更するとparamsが更新される', () => {
      const template = ANIMATION_TEMPLATES.typewriter;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            cursor: true,
          }),
        })
      );
    });
  });

  describe('セレクトパラメータ', () => {
    it('セレクトパラメータがセレクトボックスで表示される', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByLabelText('方向')).toBeInTheDocument();
    });

    it('セレクトを変更するとparamsが更新される', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      const directionSelect = screen.getByLabelText('方向');
      fireEvent.change(directionSelect, { target: { value: 'top' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            direction: 'top',
          }),
        })
      );
    });
  });

  describe('色パラメータ（ColorPicker）', () => {
    it('色パラメータがカラーピッカーで表示される', () => {
      const template = ANIMATION_TEMPLATES.glow;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      expect(screen.getByText('グローの色')).toBeInTheDocument();
    });

    it('カラーピッカーを変更するとparamsが更新される', () => {
      const template = ANIMATION_TEMPLATES.glow;
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      const colorInput = screen.getByLabelText('グローの色');
      fireEvent.change(colorInput, { target: { value: '#ff0000' } });

      expect(mockOnChange).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            glowColor: '#ff0000',
          }),
        })
      );
    });
  });

  describe('パラメータなしのテンプレート', () => {
    it('パラメータがない場合はカスタムパラメータが表示されない', () => {
      const template = ANIMATION_TEMPLATES['fade-in'];
      const effect = createEffectFromTemplate(template);

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      // fade-inにはパラメータがないので、時間・イージング・遅延以外は表示されない
      // スライダーは時間と遅延の2つのみ
      const sliders = screen.getAllByRole('slider');
      expect(sliders.length).toBe(2); // 時間と遅延
    });
  });

  describe('デフォルト値の使用', () => {
    it('paramsに値がない場合はデフォルト値が使用される', () => {
      const template = ANIMATION_TEMPLATES['slide-in'];
      const effect: AnimationEffect = {
        type: 'slide-in',
        duration: 0.5,
        easing: 'ease-out',
        params: {}, // 空のparams
      };

      render(
        <ParameterEditor
          effect={effect}
          template={template}
          onChange={mockOnChange}
        />
      );

      // デフォルト値が表示されることを確認
      const directionSelect = screen.getByLabelText('方向') as HTMLSelectElement;
      expect(directionSelect.value).toBe('left'); // デフォルト値
    });
  });
});
