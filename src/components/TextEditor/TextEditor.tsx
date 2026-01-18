import { useProjectStore } from '../../stores/projectStore';
import { useTimelineStore } from '../../stores/timelineStore';
import { createDefaultTextElement } from '../../types';
import { Button, Input } from '../common';
import { PlusIcon, TrashIcon } from '../icons';
import { PositionPanel } from './PositionPanel';

export function TextEditor() {
  const { project, updateElement, addElement, removeElement } = useProjectStore();
  const { selectedElementId, selectElement } = useTimelineStore();

  const selectedElement = project?.elements.find((e) => e.id === selectedElementId);

  const handleAddElement = () => {
    const newElement = createDefaultTextElement({
      text: '新しいテキスト',
      startTime: 0,
      endTime: 3,
    });
    addElement(newElement);
    selectElement(newElement.id);
  };

  const handleTextChange = (text: string) => {
    if (!selectedElement) return;
    updateElement(selectedElement.id, { text });
  };

  const handleTimeChange = (startTime: number, endTime: number) => {
    if (!selectedElement) return;
    updateElement(selectedElement.id, { startTime, endTime });
  };

  const handleDelete = () => {
    if (!selectedElement) return;
    removeElement(selectedElement.id);
    selectElement(null);
  };

  if (!selectedElement) {
    return (
      <div className="p-4">
        <p className="text-text-muted text-center mb-4">
          テキスト要素を選択するか、新しく追加してください
        </p>
        <Button variant="primary" className="w-full" onClick={handleAddElement}>
          <PlusIcon className="mr-2" /> テキストを追加
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* テキスト入力 */}
      <div>
        <label className="block text-sm text-text-muted mb-1">テキスト</label>
        <textarea
          value={selectedElement.text}
          onChange={(e) => handleTextChange(e.target.value)}
          className="w-full h-24 p-2 rounded border border-border bg-background text-text-primary resize-none"
          placeholder="テキストを入力"
        />
      </div>

      {/* 時間設定 */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="開始時間 (秒)"
          type="number"
          value={selectedElement.startTime}
          onChange={(e) =>
            handleTimeChange(Number(e.target.value), selectedElement.endTime)
          }
          min={0}
          step={0.1}
        />
        <Input
          label="終了時間 (秒)"
          type="number"
          value={selectedElement.endTime}
          onChange={(e) =>
            handleTimeChange(selectedElement.startTime, Number(e.target.value))
          }
          min={selectedElement.startTime + 0.1}
          step={0.1}
        />
      </div>

      {/* 位置設定 */}
      <PositionPanel
        position={selectedElement.position}
        onChange={(position) => updateElement(selectedElement.id, { position })}
      />

      {/* 削除ボタン */}
      <Button variant="danger" className="w-full" onClick={handleDelete}>
        <TrashIcon className="mr-2" /> 削除
      </Button>
    </div>
  );
}
