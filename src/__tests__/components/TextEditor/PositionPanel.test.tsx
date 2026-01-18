import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PositionPanel } from '../../../components/TextEditor/PositionPanel';
import { createDefaultPosition } from '../../../types';
import type { Position } from '../../../types';

describe('PositionPanel', () => {
  const mockOnChange = vi.fn();
  let defaultPosition: Position;

  beforeEach(() => {
    vi.clearAllMocks();
    defaultPosition = createDefaultPosition();
  });

  describe('レンダリング', () => {
    it('位置セクションのタイトルが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByText('位置')).toBeInTheDocument();
    });

    it('X位置スライダーが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByText('X位置')).toBeInTheDocument();
    });

    it('Y位置スライダーが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByText('Y位置')).toBeInTheDocument();
    });

    it('回転スライダーが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByText('回転')).toBeInTheDocument();
    });

    it('スケールスライダーが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByText('スケール')).toBeInTheDocument();
    });

    it('プリセットボタンが表示される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      expect(screen.getByRole('button', { name: '上' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '中央' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '下' })).toBeInTheDocument();
    });
  });

  describe('位置設定', () => {
    it('X位置を変更できる', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const sliders = screen.getAllByRole('slider');
      const xSlider = sliders[0];

      fireEvent.change(xSlider, { target: { value: '25' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        x: 25,
      });
    });

    it('Y位置を変更できる', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const sliders = screen.getAllByRole('slider');
      const ySlider = sliders[1];

      fireEvent.change(ySlider, { target: { value: '75' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        y: 75,
      });
    });
  });

  describe('プリセットボタン', () => {
    it('「上」ボタンをクリックすると上部に配置される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const topButton = screen.getByRole('button', { name: '上' });

      fireEvent.click(topButton);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        x: 50,
        y: 20,
      });
    });

    it('「中央」ボタンをクリックすると中央に配置される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const centerButton = screen.getByRole('button', { name: '中央' });

      fireEvent.click(centerButton);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        x: 50,
        y: 50,
      });
    });

    it('「下」ボタンをクリックすると下部に配置される', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const bottomButton = screen.getByRole('button', { name: '下' });

      fireEvent.click(bottomButton);

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        x: 50,
        y: 80,
      });
    });

    it('選択中のプリセットボタンがハイライトされる', () => {
      const positionAtCenter: Position = {
        ...defaultPosition,
        x: 50,
        y: 50,
      };
      render(<PositionPanel position={positionAtCenter} onChange={mockOnChange} />);
      const centerButton = screen.getByRole('button', { name: '中央' });

      expect(centerButton).toHaveClass('bg-primary/20');
    });
  });

  describe('回転設定', () => {
    it('回転を変更できる', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const sliders = screen.getAllByRole('slider');
      const rotationSlider = sliders[2];

      fireEvent.change(rotationSlider, { target: { value: '45' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        rotation: 45,
      });
    });

    it('回転の表示単位が度(°)である', () => {
      const positionWithRotation: Position = {
        ...defaultPosition,
        rotation: 90,
      };
      render(<PositionPanel position={positionWithRotation} onChange={mockOnChange} />);

      expect(screen.getByText('90°')).toBeInTheDocument();
    });
  });

  describe('スケール設定', () => {
    it('スケールを変更できる', () => {
      render(<PositionPanel position={defaultPosition} onChange={mockOnChange} />);
      const sliders = screen.getAllByRole('slider');
      const scaleSlider = sliders[3];

      // スケールは100をベースに計算される（100% = 1.0）
      fireEvent.change(scaleSlider, { target: { value: '150' } });

      expect(mockOnChange).toHaveBeenCalledWith({
        ...defaultPosition,
        scale: 1.5,
      });
    });

    it('スケールの表示単位がパーセント(%)である', () => {
      const positionWithScale: Position = {
        ...defaultPosition,
        scale: 1.5,
      };
      render(<PositionPanel position={positionWithScale} onChange={mockOnChange} />);

      expect(screen.getByText('150%')).toBeInTheDocument();
    });
  });

  describe('位置のフォーマット', () => {
    it('X位置がパーセント表示される', () => {
      const customPosition: Position = {
        ...defaultPosition,
        x: 30,
      };
      render(<PositionPanel position={customPosition} onChange={mockOnChange} />);

      expect(screen.getByText('30%')).toBeInTheDocument();
    });

    it('Y位置がパーセント表示される', () => {
      const customPosition: Position = {
        ...defaultPosition,
        y: 70,
      };
      render(<PositionPanel position={customPosition} onChange={mockOnChange} />);

      expect(screen.getByText('70%')).toBeInTheDocument();
    });
  });
});
