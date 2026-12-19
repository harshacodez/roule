import { useDragStore } from "@/stores/dragStore";

interface DragBackdropProps {
  isCardSelected?: boolean;
}

export default function DragBackdrop({
  isCardSelected = false,
}: DragBackdropProps) {
  const isDragging = useDragStore((state) => state.isDragging);

  // Show backdrop when dragging or when a card is selected on mobile
  if (!isDragging && !isCardSelected) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.15)",
        zIndex: 50, // Below the drag layer but above everything else
        pointerEvents: "none", // Allow drag events to pass through
      }}
    />
  );
}
