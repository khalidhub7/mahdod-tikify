import type { Widget } from "@/types";

type WidgetLabel = "Comment Vote";

type Size = { width: number; height: number };

type NumberFieldProps = {
  label: string;
  value: number;
  min: number;
  max?: number;
  onChange: (value: number) => void;
};

type SelectFieldProps = {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
};

type WidgetItemProps = {
  widget: Widget;
  scale: number;
};

export type { WidgetLabel, Size };
export type { NumberFieldProps, SelectFieldProps, WidgetItemProps };
