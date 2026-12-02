"use client";

import { Toolbar } from "./Toolbar";
import type { Widget, Overlay } from "@/types";
import { WidgetLibrary } from "./WidgetLibrary";
import { RESOLUTIONS, WIDGETS } from "./editor-constants";
import { EditorSettings } from "./EditorSettings";
import { useEffect, useId, useState, useRef } from "react";
import { EditorCanvas } from "./EditorCanvas";
import {
  selectinitialwidgets,
  selectRatio,
  selectWidgets,
  useEditorStore,
} from "./useEditorStore";
import { selectAddWidget, selectDeleteWidget } from "./useEditorStore";
import {
  selectHasUnsavedChanges,
  selectSelectedWidget,
} from "./useEditorStore";
import type { Ratio, WidgetType } from "./editor-constants";
import { selectResetEditor } from "./useEditorStore";
import { createClient } from "@/lib/supabase/client";

// calculate a scale that fits the canvas inside the available stage
const useFitScale = (width: number, height: number) => {
  const [scale, setScale] = useState<number | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previewContainer = previewContainerRef.current;
    if (!previewContainer) return;

    const observer = new ResizeObserver(([entry]) => {
      const previewWidth = entry.contentRect.width;
      const previewHeight = entry.contentRect.height;

      if (previewWidth === 0 || previewHeight === 0) return;

      /* why the smaller value?
      because the canvas must fit in BOTH directions */
      setScale(Math.min(previewWidth / width, previewHeight / height, 1));
    });

    observer.observe(previewContainer);
    return () => observer.disconnect();
  }, [width, height]);

  return { previewContainerRef, scale };
};

type EditorProps = {
  overlay: Partial<Overlay>;
  initialWidgets: Array<Widget>;
};

const Editor = ({ overlay, initialWidgets }: EditorProps) => {
  // hooks
  const settingsId = useId();

  // states
  const [isSaving, setIsSaving] = useState(false);

  // store
  const hasUnsavedChanges = useEditorStore(selectHasUnsavedChanges);
  const selectedWidget = useEditorStore(selectSelectedWidget);

  // actions
  const addWidget = useEditorStore(selectAddWidget);
  const deleteWidget = useEditorStore(selectDeleteWidget);
  const resetEditor = useEditorStore(selectResetEditor);

  // derived
  const ratio = useEditorStore(selectRatio);
  const canvasSize = RESOLUTIONS[ratio];
  const { previewContainerRef, scale } = useFitScale(
    canvasSize.width,
    canvasSize.height,
  );

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // TODO: send { ratio, widgets } to an API route (validate with zod),
      // then mark as saved only after the request succeeds

      const initialWidgets = useEditorStore(selectinitialwidgets);
      const widgets = useEditorStore(selectWidgets);
      const supabase = createClient();

      widgets.forEach((w) => {
        const exists = initialWidgets.some(initW => initW.id === ww);


      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (scale === null) return;

    const type = JSON.parse(
      event.dataTransfer.getData("application/widget"),
    ) as WidgetType;

    const Widgetregistry = WIDGETS[type];

    // the rect is scaled, so convert screen pixels back to logical pixels
    const bounds = event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - bounds.left) / scale - Widgetregistry.defaultSize.w / 2;
    const y =
      (event.clientY - bounds.top) / scale - Widgetregistry.defaultSize.h / 2;
    addWidget(type, Widgetregistry, x, y);
  };

  // init db state
  useEffect(() => {
    resetEditor(initialWidgets, overlay.ratio as Ratio);
  }, [overlay.id, resetEditor]);

  // delete the selected widget with the Delete or backspace key
  useEffect(() => {
    if (!selectedWidget) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (
        target instanceof HTMLElement &&
        target.closest("input, select, textarea")
      )
        return;

      if (event.key === "Delete" || event.key === "Backspace") {
        deleteWidget(selectedWidget.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedWidget?.id, deleteWidget]);

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  return (
    // dvh keeps the editor inside the visible viewport on mobile browsers
    <div
      className={`
        min-h-[calc(100dvh-4rem)] rounded-xl overflow-hidden
        flex flex-col border bg-background
        `}
    >
      <Toolbar
        overlayId={overlay.id as string}
        isSaving={isSaving}
        onSave={handleSave}
      />

      {/* Editor panels */}
      <div
        className={`
          grid grid-cols-1 flex-1
          md:grid-cols-[2fr_5fr] lg:grid-cols-[1fr_3fr_1fr]
          `}
      >
        <WidgetLibrary />

        <EditorCanvas
          onDrop={handleDrop}
          stageRef={previewContainerRef}
          scale={scale}
        />

        <EditorSettings settingsId={settingsId} />
      </div>
    </div>
  );
};

export { Editor };
