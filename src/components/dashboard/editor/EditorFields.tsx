"use client";

import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/shadcn/input";
import { Label } from "@/components/ui/shadcn/label";
import { Tooltip } from "@/components/ui/shadcn/tooltip";
import { SelectValue, Select } from "@/components/ui/shadcn/select";
import { SelectItem, SelectTrigger } from "@/components/ui/shadcn/select";
import { SelectContent, SelectGroup } from "@/components/ui/shadcn/select";
import { TooltipContent, TooltipTrigger } from "@/components/ui/shadcn/tooltip";

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  options: readonly { value: string; label: string }[];
};

type NumberFieldProps = {
  value: number;
  max: number;
  min: number;
  label: string;
  onChange: (newValue: number) => void;
};

const NumberField = (props: NumberFieldProps) => {
  const { value, max, min, label, onChange } = props;

  const id = useId();
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);
  const disabled = label === "Height";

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

                  onChange={(e) => setLocalValue(Number(e.target.value))}
                  onBlur={() => onChange(localValue)}
                  className="text-fluid-sm"
                />
              </span>
            }
          />
          <TooltipContent side={"bottom"}>
            {!disabled ? undefined : (
              <p>Height adjusts automatically to the aspect ratio</p>
            )}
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
        onValueChange={(selectedValue) =>
          selectedValue && onChange(selectedValue)
        }
      >
        <SelectTrigger className="w-45">
          <SelectValue placeholder={label} />
        </SelectTrigger>

        <SelectContent className="w-full">
          <SelectGroup>
            {options.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export { NumberField, SelectField };
