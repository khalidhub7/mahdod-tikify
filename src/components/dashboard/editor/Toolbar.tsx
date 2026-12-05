"use client";

import { CheckCircle, Layers } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { Tooltip } from "@/components/ui/shadcn/tooltip";
import { selectHasUnsavedChanges, useEditorStore } from "./useEditorStore";
import { TooltipContent, TooltipTrigger } from "@/components/ui/shadcn/tooltip";

type ToolbarProps = {
  overlayId: string;
  isSaving: boolean;
  onSave: () => void;
};

export const Toolbar = ({ overlayId, isSaving, onSave }: ToolbarProps) => {
  const hasUnsavedChanges = useEditorStore(selectHasUnsavedChanges);

  return (
    /* Toolbar */
    <header
      className={`
        flex items-center justify-between
        border-b px-fluid-5 py-fluid-4
        `}
    >
      {/* editor title */}
      <div
        className={`
          flex items-center gap-fluid-4 font-bold text-foreground/80
          `}
      >
        <Layers
          className="size-fluid-icon-lg text-pink-500"
          aria-hidden="true"
        />
        <span className="hidden sm:inline text-fluid-base">Overlay Editor</span>
      </div>

      {/* OverlayId */}
      <span
        className={`
          hidden lg:block text-fluid-xs text-muted-foreground
          `}
      >
        &lt; overlay &gt; <code>{overlayId}</code>
      </span>

      {/* Settings */}
      <div
        className={`
          flex items-center gap-fluid-8
          `}
      >
        {hasUnsavedChanges ? undefined : (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button variant="outline" size={"icon"}>
                  <CheckCircle className="size-4 text-green-500" />
                </Button>
              }
            />
            <TooltipContent>
              <p>All changes saved</p>
            </TooltipContent>
          </Tooltip>
        )}

        {/* SaveButton */}
        <Button
          type="button"
          onClick={onSave}
          disabled={!hasUnsavedChanges || isSaving}
          className="bg-pink-500 text-white hover:bg-pink-600"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </header>
  );
};
