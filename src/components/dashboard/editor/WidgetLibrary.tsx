"use client";

import { useEditorStore } from "./useEditorStore";
import { selectAddWidget } from "./useEditorStore";
import { WidgetRegistryItem, WIDGETS, WidgetType } from "./editor-constants";

export const WidgetLibrary = () => {
  const addWidget = useEditorStore(selectAddWidget);

  return (
    /* Widget library */
    <aside
      className={`
        overflow-auto p-fluid-4 md:p-fluid-5
        scrollbar-thin scrollbar-thumb-pink-300
        border-b md:border-b-0 md:border-r
        `}
    >
      {/* title */}
      <h2 className="hidden md:block mb-fluid-4 text-fluid-sm font-semibold">
        Widgets
      </h2>

      {/* widgets list */}
      <div className="flex md:flex-col gap-fluid-3">
        {(Object.entries(WIDGETS) as [WidgetType, WidgetRegistryItem][]).map(
          ([type, item]) => {
            const Comp = item.component;
            return (
              <button
                key={item.label}
                type="button"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData("application/widget", type)
                }
                onClick={() => addWidget(type, item)}
                className={`
                  p-fluid-4 text-fluid-sm md:w-full
                  flex items-center gap-fluid-4
                  rounded-lg border
                  
                  hover:border-pink-400 hover:bg-pink-50/50
                  dark:hover:bg-pink-950/20
                  `}
              >
                <Comp />
              </button>
            );
          },
        )}
      </div>
    </aside>
  );
};
