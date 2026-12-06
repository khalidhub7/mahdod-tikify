"use client";

import { toast } from "sonner";
import { Toolbar } from "./Toolbar";
import { getHeight } from "./editor-helpers";
import { EditorCanvas } from "./EditorCanvas";
import type { Widget, Overlay } from "@/types";
import { WidgetLibrary } from "./WidgetLibrary";
import { EditorSettings } from "./EditorSettings";
import { selectResetEditor } from "./useEditorStore";
import { createClient } from "@/lib/supabase/client";
import { selectSelectedWidget } from "./useEditorStore";
import { RESOLUTIONS, WIDGETS } from "./editor-constants";
import { useEffect, useId, useState, useRef } from "react";
import type { Ratio, WidgetType } from "./editor-constants";
import { selectWidgets, useEditorStore } from "./useEditorStore";
import { selectinitialwidgets, selectRatio } from "./useEditorStore";
import { selectAddWidget, selectDeleteWidget } from "./useEditorStore";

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
  const selectedWidget = useEditorStore(selectSelectedWidget);
  const lastDbWidgets = useEditorStore(selectinitialwidgets);
  const widgets = useEditorStore(selectWidgets);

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
      toast.loading("Saving changes...", { id: "save-editor" });

      const supabase = createClient();
      const initialMap = new Map(
        lastDbWidgets.map((w): [string, Widget] => [w.id, w]),
      );
      const currentMap = new Map(
        widgets.map((w): [string, Widget] => [w.id, w]),
      );

      // Deleted
      const removed: Array<string> = lastDbWidgets
        .filter((w) => !currentMap.has(w.id))
        .map((w) => w.id);

      // Inserted
      const inserted: Array<Widget> = widgets.filter(
        (w) => !initialMap.has(w.id),
      );

      // Updated
      const updated: Array<Widget> = widgets.filter((w) => {
        const initial = initialMap.get(w.id);

        if (!initial) return false;

        return (
          initial.x !== w.x ||
          initial.y !== w.y ||
          initial.w !== w.w ||
          initial.h !== w.h
        );
      });

      const { error } = await supabase.rpc("save_editor", {
        p_overlay_id: overlay.id,
        p_ratio: ratio,
        p_inserted: inserted,
        p_updated: updated,
        p_deleted: removed,
      });
      if (error) throw error;

      // mark as saved
      resetEditor(widgets, ratio);

      toast.success("Changes saved successfully!", { id: "save-editor" });
    } catch {
      toast.error("Failed to save changes.", { id: "save-editor" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (scale === null) return;

    const type = event.dataTransfer.getData("application/widget") as WidgetType;

    if (!type || !WIDGETS[type]) return;

    const Widgetregistry = WIDGETS[type];

    // the rect is scaled, so convert screen pixels back to logical pixels
    const bounds = event.currentTarget.getBoundingClientRect();

    const h = getHeight(
      Widgetregistry.defaultSize.w,
      Widgetregistry.defaultSize["aspect-ratio"],
    );

    const x =
      (event.clientX - bounds.left) / scale - Widgetregistry.defaultSize.w / 2;
    const y = (event.clientY - bounds.top) / scale - h / 2;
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
  /* useEffect(() => {
    if (!hasUnsavedChanges) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]); */

  return (
    // dvh keeps the editor inside the visible viewport on mobile browsers
    <div
      className={`
        flex flex-col
        rounded-xl overflow-hidden m-fluid-2
        min-h-[calc(100dvh-4rem)]
        border bg-background shadow-md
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
