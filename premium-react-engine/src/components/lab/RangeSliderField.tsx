"use client";

interface RangeSliderFieldProps {
  label: string;
  value: number;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  testId?: string;
  onChange: (value: number) => void;
}

export function RangeSliderField({
  label,
  value,
  displayValue,
  min,
  max,
  step,
  testId,
  onChange,
}: RangeSliderFieldProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="flex justify-between text-slate-300">
        <span>{label}</span>
        <span data-testid={testId}>{displayValue}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
