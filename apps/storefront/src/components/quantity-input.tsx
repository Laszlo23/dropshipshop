"use client";

type QuantityInputProps = {
  value: number;
  min?: number;
  onChange: (value: number) => void;
};

export function QuantityInput({ value, min = 1, onChange }: QuantityInputProps) {
  return (
    <div className="inline-flex items-center rounded border">
      <button
        type="button"
        className="px-3 py-2"
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        -
      </button>
      <span className="min-w-10 text-center text-sm">{value}</span>
      <button type="button" className="px-3 py-2" onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
