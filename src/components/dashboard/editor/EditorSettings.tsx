"use client";

import { Trash2 } from "lucide-react";
import { getHeight } from "./editor-helpers";
import { selectSelectedId } from "./useEditorStore";
import { Button } from "@/components/ui/shadcn/button";
import { Ratio, RESOLUTIONS } from "./editor-constants";
import { NumberField, SelectField } from "./EditorFields";
import { RATIO_OPTIONS, WIDGETS } from "./editor-constants";
import { selectDeleteWidget, selectRatio } from "./useEditorStore";
import { selectUpdateWidget, useEditorStore } from "./useEditorStore";
import { selectSelectedWidget, selectUpdateRatio } from "./useEditorStore";

const WidgetSettings = () => {
  // zustand
  const ratio = useEditorStore(selectRatio);
  const selectedId = useEditorStore(selectSelectedId);
  const selectedWidget = useEditorStore(selectSelectedWidget);
  const deleteWidget = useEditorStore(selectDeleteWidget);
  const updateWidget = useEditorStore(selectUpdateWidget);

  // derived
  const size = RESOLUTIONS[ratio];

  let minHeight = 0;

  if (selectedWidget) {
    const { w, "aspect-ratio": widgetRatio } =
      WIDGETS[selectedWidget.widget_type].defaultSize;
    minHeight = getHeight(w, widgetRatio);
  }

  return (
    <section className="space-y-fluid-4 border-t pt-fluid-5">
      <div className="flex items-center justify-between">
        <h3 className="text-fluid-xs font-medium text-muted-foreground">
          WIDGET SETTINGS
        </h3>

        {!selectedWidget || !selectedId ? undefined : (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => deleteWidget(selectedId)}
            aria-label="Delete widget"
            className="text-red-500 hover:text-red-600"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-fluid-4 md:grid-cols-1">
        {/* widget position fields */}
        {!selectedWidget || !selectedId ? undefined : (
          <>
            {/* x field */}
            <NumberField
              label="X"
              value={selectedWidget.x}
              min={0}
              max={size.width - selectedWidget.w}
              onChange={(value) => {
                updateWidget(selectedWidget.id, { x: value });
              }}
            />

            {/* y field */}
            <NumberField
              label="Y"
              value={selectedWidget.y}
              min={0}
              max={size.height - selectedWidget.h}
              onChange={(value) => {
                updateWidget(selectedWidget.id, { y: value });
              }}
            />

            {/* width field */}
            <NumberField
              label="Width"
              value={selectedWidget.w}
              min={WIDGETS[selectedWidget.widget_type].defaultSize.w}
              max={size.width - selectedWidget.x}

              onChange={(value) => {
                updateWidget(selectedWidget.id, { w: value });
              }}
            />

            {/* height field */}
            <NumberField
              disabled
              label="Height"
              value={selectedWidget.h}
              min={minHeight}
              max={size.height - selectedWidget.y}

              onChange={(value) => {
                updateWidget(selectedWidget.id, { h: value });
              }}
            />
          </>
        )}
      </div>
    </section>
  );
};

type EditorSettingsProps = { settingsId: string };

const EditorSettings = ({ settingsId }: EditorSettingsProps) => {
  const ratio = useEditorStore(selectRatio);
  const setRatio = useEditorStore(selectUpdateRatio);

  return (
    <aside
      id={settingsId}
      className={`
        md:col-span-2 lg:col-span-1
        overflow-auto border-t p-fluid-5
        md:border-t-0 md:border-l
        `}
    >
      <h2
        className={`
          hidden md:block
          mb-fluid-4 text-fluid-sm font-semibold
          `}
      >
        Settings
      </h2>

      <div className="space-y-fluid-5">
        <section className="space-y-fluid-4">
          <h3
            className={`
              text-fluid-xs font-medium text-muted-foreground
              `}
          >
            OVERLAY SETTINGS
          </h3>

          <div className="grid grid-cols-2 gap-fluid-4 lg:grid-cols-1">
            <SelectField
              label="Aspect ratio"
              value={ratio}
              options={RATIO_OPTIONS}
              onChange={(value) => setRatio(value as Ratio)}
            />
          </div>
        </section>

        <WidgetSettings />
      </div>
    </aside>
  );
};
export { EditorSettings };
