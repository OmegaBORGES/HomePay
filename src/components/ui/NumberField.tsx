import { useId } from "react";
import { Field, TextInput } from "./form-controls.tsx";

type NumberFieldProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
};

export function NumberField({ label, value, onChange, min = 0, max, step = 1, prefix, suffix, hint }: NumberFieldProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="flex items-center gap-2">
        {prefix ? <span className="text-sm text-stone-500">{prefix}</span> : null}
        <TextInput
          id={id}
          type="number"
          inputMode="decimal"
          value={Number.isFinite(value) ? value : ""}
          min={min}
          max={max}
          step={step}
          onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
          className="tabular"
        />
        {suffix ? <span className="whitespace-nowrap text-sm text-stone-500">{suffix}</span> : null}
      </div>
    </Field>
  );
}
