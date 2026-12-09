"use client";

import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/shadcn/input";
import { Label } from "@/components/ui/shadcn/label";
import { Tooltip } from "@/components/ui/shadcn/tooltip";
import { SelectValue, Select } from "@/components/ui/shadcn/select";
import { SelectItem, SelectTrigger } from "@/components/ui/shadcn/select";
import { SelectContent, SelectGroup } from "@/components/ui/shadcn/select";
import { TooltipContent, TooltipTrigger } from "@/components/ui/shadcn/tooltip";

type NumberFieldProps = {
  max: number;
  min: number;
  value: number;
  label: string;
  disabled?: boolean;
  onChange: (newValue: number) => void;
};

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  options: readonly { value: string; label: string }[];
};

const NumberField = (props: NumberFieldProps) => {
  const { value, max, min, label, disabled, onChange } = props;

  const id = useId();
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <div className="space-y-fluid-1">
      <Label
        htmlFor={id}
        className="pl-fluid-2 text-fluid-sm text-foreground/80"
      >
        {label}
      </Label>

      {disabled ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <span>
                <Input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  disabled
                  min={min}
                  max={max}
                  value={localValue}

                  /* onChange={(e) => setLocalValue(Number(e.target.value))}
                  onBlur={() => onChange(localValue)} */
                  className="text-fluid-sm"
                />
              </span>
            }
          />
          <TooltipContent side={"bottom"}>
            <p>Height adjusts automatically to the aspect ratio</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={localValue}

          onChange={(e) => setLocalValue(Number(e.target.value))}
          onBlur={() => onChange(localValue)}
          className="text-fluid-sm"
        />
      )}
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

      <Select
        items={options}
        id={id}
        value={value}
        onValueChange={(selectedValue) => {
          if (selectedValue) {
            onChange(selectedValue);
          }
        }}
      >
        <SelectTrigger className="w-45">
          <SelectValue placeholder={label} />
        </SelectTrigger>

        <SelectContent className="w-full">
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export { NumberField, SelectField };
