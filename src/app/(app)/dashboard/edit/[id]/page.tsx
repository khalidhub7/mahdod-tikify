import { createClient } from "@/lib/supabase/server";
import { Editor } from "@/components/dashboard/editor/Editor";

const metadata = {
  title: "Edit overlay",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

const EditOverlay = async ({ params }: Props) => {
  const { id } = await params;

  const supabase = await createClient();

  // Get overlay
  const { data: overlay, error: overlayError } = await supabase
    .from("overlays")
    .select("id, ratio")
    .eq("id", id)
    .single();

  // Get overlay widgets
  const { data: initialWidgets, error: widgetsError } = await supabase
    .from("widgets")
    .select("id, overlay_id, widget_type, x, y, w, h")
    .eq("overlay_id", id);

  if (overlayError || !overlay) {
    return (
      <div
        className={`
          h-screen flex items-center justify-center
          text-fluid-3xl text-pink-400 font-medium
          `}
      >
        Overlay not found
      </div>
    );
  }

  if (widgetsError || !initialWidgets) {
    return (
      <div
        className={`
          h-screen flex items-center justify-center
          text-fluid-3xl text-pink-400 font-medium
          `}
      >
        Failed to load widgets
      </div>
    );
  }

  return (
    <Editor
      key={overlay.id}
      overlay={overlay}
      initialWidgets={initialWidgets}
    />
  );
};

export { metadata };
export default EditOverlay;
