import type { InputHTMLAttributes } from "react";
import { useId } from "react";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Checkbox({ label, id, ...props }: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : generatedId);
  return (
    <label htmlFor={checkboxId} className="inline-flex items-center gap-2 text-sm text-gray-700">
      <input
        id={checkboxId}
        type="checkbox"
        className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
        {...props}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
}
