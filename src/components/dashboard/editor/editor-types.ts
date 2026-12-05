import type { Widget } from "@/types";

type WidgetLabel = "Comment Vote";

type Size = { width: number; height: number };

type WidgetItemProps = {
  widget: Widget;
  scale: number;
};

export type { WidgetLabel, Size };
export type { WidgetItemProps };
