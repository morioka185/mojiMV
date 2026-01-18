import { useId, useState, useCallback, useEffect } from 'react';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  className?: string;
  unit?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  formatValue,
  disabled,
  className,
  unit = '',
}: SliderProps) {
  const id = useId();
  const inputId = useId();
  const [inputValue, setInputValue] = useState(String(value));
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setInputValue(String(value));
    }
  }, [value, isEditing]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const handleInputBlur = useCallback(() => {
    setIsEditing(false);
    const parsed = parseFloat(inputValue);
    if (!isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
      setInputValue(String(clamped));
    } else {
      setInputValue(String(value));
    }
  }, [inputValue, min, max, onChange, value]);

  const handleInputKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    } else if (e.key === 'Escape') {
      setInputValue(String(value));
      setIsEditing(false);
    }
  }, [value]);

  const handleInputFocus = useCallback(() => {
    setIsEditing(true);
    setInputValue(String(value));
  }, [value]);

  const getDisplayText = (v: number) => (formatValue ? formatValue(v) : `${v}${unit}`);

  return (
    <div className={`flex flex-col gap-1 ${className ?? ''}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-sm">
          {label && (
            <label htmlFor={id} className="text-text-muted">
              {label}
            </label>
          )}
          {showValue && (
            <div className="flex items-center gap-1">
              <input
                id={inputId}
                type="text"
                value={isEditing ? inputValue : String(value)}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                onFocus={handleInputFocus}
                disabled={disabled}
                className="w-14 px-1 py-0.5 text-right text-text-primary bg-transparent
                  border border-transparent rounded
                  hover:border-border focus:border-primary focus:outline-none
                  disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={`${label ?? 'Value'} input`}
              />
              {unit && <span className="text-text-muted">{unit}</span>}
            </div>
          )}
        </div>
      )}
      <input
        id={id}
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={getDisplayText(value)}
        className="w-full h-2 rounded-full bg-border appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-primary
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-moz-range-thumb]:w-4
          [&::-moz-range-thumb]:h-4
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-primary
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:cursor-pointer
          disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </div>
  );
}
