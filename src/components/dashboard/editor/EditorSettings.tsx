"use client";

import type { Widget } from "@/types";
import { Trash2 } from "lucide-react";
import { RATIO_OPTIONS } from "./editor-constants";
import { selectSelectedId } from "./useEditorStore";
import { Button } from "@/components/ui/shadcn/button";
import { Ratio, RESOLUTIONS } from "./editor-constants";
import { NumberField, SelectField } from "./EditorFields";
import { MIN_WIDGET_H, MIN_WIDGET_W } from "./editor-constants";
import { selectDeleteWidget, selectRatio } from "./useEditorStore";
import { selectUpdateWidget, useEditorStore } from "./useEditorStore";
import { selectSelectedWidget, selectUpdateRatio } from "./useEditorStore";

const OverlaySettings = () => {
  const ratio = useEditorStore(selectRatio);
  const setRatio = useEditorStore(selectUpdateRatio);

  return (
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
  );
};

const DeleteWidgetButton = ({ onDelete }: { onDelete: () => void }) => (
  <Button
    type="button"
    variant="ghost"
    size="icon-sm"
    onClick={onDelete}
    aria-label="Delete widget"
    className="text-red-500 hover:text-red-600"
  >
    <Trash2 aria-hidden="true" />
  </Button>
);

const WidgetPositionFields = () => {
  const selectedWidget = useEditorStore(selectSelectedWidget);
  const ratio = useEditorStore(selectRatio);
  const size = RESOLUTIONS[ratio];
  const updateWidget = useEditorStore(selectUpdateWidget);

  return selectedWidget ? (
    <>
      <NumberField
        label="X"
        value={selectedWidget.x}
        min={0}
        max={size.width - selectedWidget.w}
        onChange={(value) => updateWidget(selectedWidget.id, { x: value })}
      />
      <NumberField
        label="Y"
        value={selectedWidget.y}
        min={0}
        max={size.height - selectedWidget.h}
        onChange={(value) => updateWidget(selectedWidget.id, { y: value })}
      />
    </>
  ) : undefined;
};

const WidgetSizeFields = () => {
  const selectedWidget = useEditorStore(selectSelectedWidget);
  const ratio = useEditorStore(selectRatio);
  const size = RESOLUTIONS[ratio];
  const updateWidget = useEditorStore(selectUpdateWidget);

  return selectedWidget ? (
    <>
      <NumberField
        label="Width"
        value={selectedWidget.w}
        min={MIN_WIDGET_W}
        max={size.width - selectedWidget.x}
        onChange={(value) => updateWidget(selectedWidget.id, { w: value })}
      />
      <NumberField
        label="Height"
        value={selectedWidget.h}
        min={MIN_WIDGET_H}
        max={size.height - selectedWidget.y}
        onChange={(value) => updateWidget(selectedWidget.id, { h: value })}
      />
    </>
  ) : undefined;
};

const WidgetSettings = () => {
  const deleteWidget = useEditorStore(selectDeleteWidget);
  const selectedId = useEditorStore(selectSelectedId) as string;

  return (
    <section className="space-y-fluid-4 border-t pt-fluid-5">
      <div className="flex items-center justify-between">
        <h3 className="text-fluid-xs font-medium text-muted-foreground">
          WIDGET SETTINGS
        </h3>

        <DeleteWidgetButton onDelete={() => deleteWidget(selectedId)} />
      </div>

      <div className="grid grid-cols-2 gap-fluid-4 md:grid-cols-1">
        <WidgetPositionFields />
        <WidgetSizeFields />
      </div>
    </section>
  );
};

type EditorSettingsProps = { settingsId: string };

const EditorSettings = ({ settingsId }: EditorSettingsProps) => (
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
      <OverlaySettings />

      <WidgetSettings />
    </div>
  </aside>
);
export { EditorSettings };
