import type { Widget } from "@/types";
import { WIDGETS } from "./editor-constants";

type Size = { width: number; height: number };

// calculate height based on width and aspect ratio

const getHeight = (w: number, ratio: string): number => {
  const [rw, rh] = ratio.split("/").map(Number);
  return (w * rh) / rw;
};

// keep value in range min-max
const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

// keep widget x, y, w, h in canvas boundaries
const clampWidget = (widget: Widget, size: Size): Widget => {
  const defaultSize = WIDGETS[widget.widget_type].defaultSize;
  const minWidth = defaultSize.w;
  const widgetRatio = defaultSize["aspect-ratio"];

  const w = clamp(widget.w, minWidth, size.width);
  const h = Math.min(getHeight(w, widgetRatio), size.height);
  const x = clamp(widget.x, 0, size.width - w);
  const y = clamp(widget.y, 0, size.height - h);

  return { ...widget, w, h, x, y };
};

export { clamp, clampWidget, getHeight };
