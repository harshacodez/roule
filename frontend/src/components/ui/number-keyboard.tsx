import { Button } from "@/components/ui/button";
import { X, Delete } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberKeyboardProps {
  onNumberPress: (number: string) => void;
  onDelete: () => void;
  onClear: () => void;
  onClose: () => void;
  className?: string;
  currentValue: string;
  min?: number;
  max?: number;
  isValid: boolean;
}

export function NumberKeyboard({
  onNumberPress,
  onDelete,
  onClear,
  onClose,
  className,
  currentValue,
  min,
  max,
  isValid,
}: NumberKeyboardProps) {
  const numbers = [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["0"]];

  return (
    <div
      className={cn(
        "bg-background border rounded-lg p-4 shadow-lg",
        "grid gap-2 w-full max-w-xs mx-auto",
        className
      )}
    >
      {/* Header with close button */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-foreground/70">
          Enter Price
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-6 w-6 p-0"
        >
          <X size={14} />
        </Button>
      </div>

      {/* Price Display */}
      <div
        className={cn(
          "border rounded-md p-3 mb-3 text-center transition-colors duration-100",
          isValid || !currentValue
            ? "bg-muted/50"
            : "bg-destructive/10 border-destructive/30"
        )}
      >
        <div
          className={cn(
            "text-2xl font-mono font-bold transition-colors duration-100",
            isValid || !currentValue ? "text-foreground" : "text-destructive"
          )}
        >
          {currentValue || "0"}
        </div>
        {(min !== undefined || max !== undefined) && (
          <div
            className={cn(
              "text-xs mt-1 transition-colors duration-100",
              isValid || !currentValue
                ? "text-muted-foreground"
                : "text-destructive/70"
            )}
          >
            {isValid || !currentValue
              ? `Range: ${min || 0} - ${max || "∞"}`
              : `Must be between ${min || 0} - ${max || "∞"}`}
          </div>
        )}
      </div>

      {/* Number grid */}
      <div className="grid grid-cols-3 gap-2">
        {numbers.flat().map((num, index) => (
          <Button
            key={index}
            variant="outline"
            className={cn(
              "h-12 text-lg font-medium transition-all duration-75",
              "hover:bg-primary hover:text-primary-foreground",
              "active:scale-[0.92] active:bg-primary/90",
              num === "0" && "col-span-2"
            )}
            onClick={() => onNumberPress(num)}
          >
            {num}
          </Button>
        ))}

        {/* Delete button */}
        <Button
          variant="outline"
          className="h-12 transition-all duration-75 hover:bg-destructive hover:text-destructive-foreground active:scale-[0.92]"
          onClick={onDelete}
        >
          <Delete size={18} />
        </Button>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2 mt-2">
        <Button
          variant="outline"
          onClick={onClear}
          className="transition-all duration-75 hover:bg-muted hover:text-foreground active:scale-[0.95]"
        >
          Clear
        </Button>
        <Button
          onClick={onClose}
          className="transition-all duration-75 active:scale-[0.95]"
          disabled={!isValid}
        >
          Done
        </Button>
      </div>
    </div>
  );
}
