"use client";

import { memo } from "react";
import { Rnd } from "react-rnd";
import { cn } from "@/lib/utils";
import { Monitor } from "lucide-react";
import { Widget } from "@/types";
import { RESOLUTIONS, WIDGETS } from "./editor-constants";
import { selectRatio, selectWidgets } from "./useEditorStore";
import { useEditorStore, selectSelectedId } from "./useEditorStore";
import { selectSelectWidget, selectUpdateWidget } from "./useEditorStore";

import { getHeight } from "./editor-helpers";

type WidgetItemProps = {
  widget: Widget;
  scale: number;
};

const WidgetItem = memo(({ widget, scale }: WidgetItemProps) => {
  const { component: Comp, defaultSize } = WIDGETS[widget.widget_type];

  const selectWidget = useEditorStore(selectSelectWidget);
  const updateWidget = useEditorStore(selectUpdateWidget);
  const selectedId = useEditorStore(selectSelectedId);
  const isSelected = selectedId === widget.id;

  const minWidth = defaultSize.w;
  const minHeight = getHeight(minWidth, defaultSize["aspect-ratio"]);

  const widgetRatio = defaultSize["aspect-ratio"];

  return (
    <Rnd
      scale={scale}
      bounds="parent"
      minWidth={minWidth}
      minHeight={minHeight}

      position={{ x: widget.x, y: widget.y }}
      size={{ width: widget.w, height: widget.h }}

      onDragStart={() => selectWidget(widget.id)}
      onResizeStart={() => selectWidget(widget.id)}
      onDragStop={(_, data) =>
        updateWidget(widget.id, { x: data.x, y: data.y })
      }
      onResizeStop={(_, __, ref, ___, position) => {
        const w = ref.offsetWidth;
        const h = getHeight(w, widgetRatio);

        updateWidget(widget.id, {
          x: position.x,
          y: position.y,
          w,
          h,
        });
      }}

      style={{ touchAction: "none" }}
      className={cn(isSelected && "z-10", "bg-transparent")}
    >
      <div
        className={cn(
          `
          w-full h-full bg-transparent
          rounded-xl p-4 text-3xl
          flex items-center justify-center
          border-2 border-dashed
          pointer-events-none
          `,
          isSelected ? "border-pink-500 bg-pink-500/10" : "border-transparent",
        )}
      >
        <Comp />
      </div>
    </Rnd>
  );
});

WidgetItem.displayName = "WidgetItem";

type DropZoneProps = {
  scale: number;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
};

const DropZone = (props: DropZoneProps) => {
  const { scale, onDrop } = props;

  const selectWidget = useEditorStore(selectSelectWidget);
  const ratio = useEditorStore(selectRatio);
  const size = RESOLUTIONS[ratio];
  const widgets = useEditorStore(selectWidgets);

  return (
    <div
      aria-label="overlay canvas"
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) selectWidget(null);
      }}
      className="absolute top-0 left-0"
      style={{
        background: "transparent",
        width: size.width,
        height: size.height,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      }}
    >
      {widgets.map((widget) => (
        <WidgetItem key={widget.id} widget={widget} scale={scale} />
      ))}
    </div>
  );
};

type CanvasStageProps = {
  stageRef: React.Ref<HTMLDivElement>;
  scale: number | null;
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
};

const CanvasStage = (props: CanvasStageProps) => {
  const { stageRef, scale, onDrop } = props;

  const ratio = useEditorStore(selectRatio);
  const size = RESOLUTIONS[ratio];

  return (
    /* canvas stage */
    <div
      ref={stageRef}
      className={`
        flex flex-1 items-center justify-center
        `}
    >
      {scale !== null && (
        // Outer wrapper (scaled size, reserves preview space)
        <div
          className={`
            preview-bg
            relative shadow-md
            outline-2 outline-dashed outline-pink-400/60
            `}
          style={{
            width: size.width * scale,
            height: size.height * scale,
          }}
        >
          {/* Inner canvas (original size, visually scaled down) */}
          <DropZone scale={scale} onDrop={onDrop} />
        </div>
      )}
    </div>
  );
};

type CanvasToolbarProps = { scale: number | null };

const CanvasToolbar = ({ scale }: CanvasToolbarProps) => {
  const ratio = useEditorStore(selectRatio);
  const size = RESOLUTIONS[ratio];

  return (
    /* canvas resolution and preview scale */
    <div
      className={`
      flex items-center gap-fluid-3 px-fluid-2
      text-fluid-xs text-muted-foreground
      `}
    >
      <Monitor className="size-fluid-icon-md" aria-hidden="true" />

      <span>
        {size.width} × {size.height}
      </span>

      {scale !== null && (
        <span className="text-pink-500">{Math.round(scale * 100)}%</span>
      )}

      <span className="hidden sm:inline">
        · use the same size for the OBS browser source
      </span>
    </div>
  );
};
type EditorCanvasProps = {
  onDrop: (event: React.DragEvent<HTMLDivElement>) => void;
  stageRef: React.Ref<HTMLDivElement>;
  scale: number | null;
};

const EditorCanvas = (props: EditorCanvasProps) => {
  const { onDrop, scale, stageRef } = props;

  return (
    /* EditorCanvas */
    <main
      className={`
        flex flex-col gap-fluid-4 bg-muted/40 p-fluid-5
        `}
    >
      <CanvasToolbar scale={scale} />
      <CanvasStage stageRef={stageRef} scale={scale} onDrop={onDrop} />
    </main>
  );
};

export { EditorCanvas };
