import { create } from "zustand";
import type { Widget } from "@/types";
import {
  clampWidget,
  getHeight,
} from "@/components/dashboard/editor/editor-helpers";
import type { Ratio } from "@/components/dashboard/editor/editor-constants";
import { RESOLUTIONS } from "@/components/dashboard/editor/editor-constants";
import type { WidgetType } from "@/components/dashboard/editor/editor-constants";
import type { WidgetRegistryItem } from "@/components/dashboard/editor/editor-constants";

type EditorState = {
  // state
  widgets: Widget[];
  selectedId: string | null;
  ratio: Ratio;
  hasUnsavedChanges: boolean;
  initialWidgets: Widget[];

  // actions
  addWidget: (
    type: WidgetType,
    item: WidgetRegistryItem,
    x?: number,
    y?: number,
  ) => void;
  updateWidget: (id: string, values: Partial<Widget>) => void;
  deleteWidget: (id: string) => void;
  selectWidget: (id: string | null) => void;
  updateRatio: (ratio: Ratio) => void;
  // restore db state
  resetEditor: (widgets: Widget[], ratio: Ratio) => void;
};

const useEditorStore = create<EditorState>((set) => ({
  // initial state
  widgets: [],
  selectedId: null,
  ratio: "16/9",
  hasUnsavedChanges: false,
  initialWidgets: [],

  // Add widget
  addWidget: (type: WidgetType, item: WidgetRegistryItem, x = 200, y = 200) =>
    set((state) => {
      const w = item.defaultSize.w;
      const h = getHeight(w, item.defaultSize["aspect-ratio"]);

      const widget: Widget = clampWidget(
        { id: crypto.randomUUID(), widget_type: type, x, y, w, h },
        RESOLUTIONS[state.ratio],
      );

      return {
        widgets: [...state.widgets, widget],
        selectedId: widget.id,
        hasUnsavedChanges: true,
      };
    }),

  // Update widget
  updateWidget: (id, values) =>
    set((state) => {
      const currentWidget = state.widgets.find((w) => w.id === id);

      if (!currentWidget) return state;

      const updatedWidget = clampWidget(
        { ...currentWidget, ...values },
        RESOLUTIONS[state.ratio],
      );

      const hasChanged = Object.keys(values).some(
        (key) =>
          currentWidget[key as keyof Widget] !==
          updatedWidget[key as keyof Widget],
      );

      if (!hasChanged) return state;

      return {
        widgets: state.widgets.map((widget) =>
          widget.id === id ? updatedWidget : widget,
        ),
        hasUnsavedChanges: true,
      };
    }),

  // Delete widget
  deleteWidget: (id) =>
    set((state) => {
      if (!state.widgets.some((w) => w.id === id)) return state;

      return {
        widgets: state.widgets.filter((w) => w.id !== id),
        selectedId: state.selectedId === id ? null : state.selectedId,
        hasUnsavedChanges: true,
      };
    }),

  // Select widget (UI state)
  selectWidget: (id) =>
    set((state) => (state.selectedId === id ? state : { selectedId: id })),

  // Update canvas ratio
  updateRatio: (ratio) =>
    set((state) => {
      if (state.ratio === ratio) return state;

      const canvasSize = RESOLUTIONS[ratio];

      return {
        ratio,
        widgets: state.widgets.map((widget) => clampWidget(widget, canvasSize)),
        hasUnsavedChanges: true,
      };
    }),

  // restore db state
  resetEditor: (widgets, ratio) =>
    set({
      widgets,
      initialWidgets: widgets,
      selectedId: null,
      ratio,
      hasUnsavedChanges: false,
    }),
}));

// State selectors
const selectWidgets = (s: EditorState) => s.widgets;
const selectSelectedId = (s: EditorState) => s.selectedId;
const selectRatio = (s: EditorState) => s.ratio;
const selectHasUnsavedChanges = (s: EditorState) => s.hasUnsavedChanges;
const selectinitialwidgets = (s: EditorState) => s.initialWidgets;

// Derived selectors
const selectSelectedWidget = (s: EditorState) =>
  s.widgets.find((w) => w.id === s.selectedId) ?? null;

// Action selectors
const selectAddWidget = (s: EditorState) => s.addWidget;
const selectUpdateWidget = (s: EditorState) => s.updateWidget;
const selectDeleteWidget = (s: EditorState) => s.deleteWidget;
const selectSelectWidget = (s: EditorState) => s.selectWidget;
const selectUpdateRatio = (s: EditorState) => s.updateRatio;
const selectResetEditor = (s: EditorState) => s.resetEditor;

export { useEditorStore };
export { selectResetEditor, selectinitialwidgets };
export { selectUpdateRatio, selectRatio };
export { selectAddWidget, selectDeleteWidget, selectUpdateWidget };
export { selectSelectedId, selectHasUnsavedChanges };
export { selectWidgets, selectSelectWidget, selectSelectedWidget };
