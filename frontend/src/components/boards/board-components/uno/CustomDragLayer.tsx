import { useDragStore } from "@/stores/dragStore";

// CustomDragLayer is no longer needed with native HTML5 drag and drop
// The browser provides its own drag preview
// Keeping this as a placeholder for potential future use
export default function CustomDragLayer() {
  const isDragging = useDragStore((state) => state.isDragging);

  // With native HTML5 drag and drop, the browser handles the drag preview
  // We don't need a custom drag layer
  if (!isDragging) {
    return null;
  }

  return null;
}
