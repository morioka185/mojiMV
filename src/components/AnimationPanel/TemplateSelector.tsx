import type { AnimationType } from '../../types';
import type { AnimationTemplate } from '../../animations/effects';
import { Select } from '../common';

interface TemplateSelectorProps {
  value: AnimationType;
  templates: AnimationTemplate[];
  onChange: (template: AnimationTemplate) => void;
}

export function TemplateSelector({ value, templates, onChange }: TemplateSelectorProps) {
  const options = templates.map((t) => ({
    value: t.type,
    label: t.name,
  }));

  const handleChange = (type: string) => {
    const template = templates.find((t) => t.type === type);
    if (template) {
      onChange(template);
    }
  };

  const selectedTemplate = templates.find((t) => t.type === value);

  return (
    <div className="space-y-2">
      <Select value={value} onChange={handleChange} options={options} />
      {selectedTemplate?.description && (
        <p className="text-xs text-text-muted">{selectedTemplate.description}</p>
      )}
    </div>
  );
}
