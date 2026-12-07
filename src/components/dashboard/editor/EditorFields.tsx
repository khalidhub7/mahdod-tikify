"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/shadcn/input";
import { Label } from "@/components/ui/shadcn/label";

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  options: readonly { value: string; label: string }[];
};

type NumberFieldProps = {
  initValue: number;
  max: number;
  min: number;
  label: string;
  onChange: (newValue: number) => void;
};

const NumberField = ({
  initValue,
  max,
  min,
  label,
  onChange,
}: NumberFieldProps) => {
  const id = useId();
  const [value, setValue] = useState(initValue);
  const [prevValue, setPrevValue] = useState(initValue);

  if (initValue !== prevValue) {
    setValue(initValue);
    setPrevValue(initValue);
  }

  return (
    <div className="space-y-fluid-1 ">
      <Label
        htmlFor={id}
        className="pl-fluid-2 text-fluid-sm text-foreground/80"
      >
        {label}
      </Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}

        onChange={(event) => setValue(Number(event.target.value))}
        onBlur={(event) => {
          const newValue = Number(event.target.value);
          onChange(newValue);
        }}

        className="text-fluid-sm"
      />
    </div>
  );
};

const SelectField = ({ label, value, options, onChange }: SelectFieldProps) => {
  const id = useId();

  return (
    <div className="space-y-fluid-2">
      <Label htmlFor={id} className="text-fluid-sm">
        {label}
      </Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`
          w-full rounded-md px-fluid-4 py-fluid-3
          border bg-background text-fluid-sm
          `}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export { NumberField, SelectField };
