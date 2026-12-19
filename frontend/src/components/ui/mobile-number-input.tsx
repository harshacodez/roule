import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { NumberKeyboard } from "@/components/ui/number-keyboard";
import { useIsMobile } from "@/hooks/useIsMobile";
import { cn } from "@/lib/utils";

interface MobileNumberInputProps {
  id?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  min?: number;
  max?: number;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function MobileNumberInput({
  id,
  value,
  onChange,
  min,
  max,
  className,
  disabled,
  placeholder,
}: MobileNumberInputProps) {
  const isMobile = useIsMobile();
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [inputValue, setInputValue] = useState(String(value || ""));
  const [keyboardDisplayValue, setKeyboardDisplayValue] = useState(
    String(value || "")
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Update local state when prop value changes
  useEffect(() => {
    const stringValue = String(value || "");
    setInputValue(stringValue);
    setKeyboardDisplayValue(stringValue);
  }, [value]);

  const handleInputClick = () => {
    if (isMobile) {
      // Prevent mobile keyboard from showing
      if (inputRef.current) {
        inputRef.current.blur();
      }
      // Sync keyboard display value with current input value
      setKeyboardDisplayValue(inputValue);
      setShowKeyboard(true);
    }
  };

  const handleInputFocus = () => {
    if (isMobile) {
      // Prevent mobile keyboard from showing
      if (inputRef.current) {
        inputRef.current.blur();
      }
      // Sync keyboard display value with current input value
      setKeyboardDisplayValue(inputValue);
      setShowKeyboard(true);
    }
  };

  const handleNumberPress = (number: string) => {
    const newValue = keyboardDisplayValue + number;

    // No auto-correction - let user type freely
    setKeyboardDisplayValue(newValue);
    setInputValue(newValue);

    // Create a synthetic event to match the expected interface
    const syntheticEvent = {
      target: { value: newValue },
    } as React.ChangeEvent<HTMLInputElement>;

    onChange(syntheticEvent);
  };

  const handleDelete = () => {
    const newValue = keyboardDisplayValue.slice(0, -1);

    // Update keyboard display immediately for instant feedback
    setKeyboardDisplayValue(newValue);
    setInputValue(newValue);

    const syntheticEvent = {
      target: { value: newValue },
    } as React.ChangeEvent<HTMLInputElement>;

    onChange(syntheticEvent);
  };

  const handleClear = () => {
    // Update keyboard display immediately for instant feedback
    setKeyboardDisplayValue("");
    setInputValue("");

    const syntheticEvent = {
      target: { value: "" },
    } as React.ChangeEvent<HTMLInputElement>;

    onChange(syntheticEvent);
  };

  const handleClose = () => {
    setShowKeyboard(false);
  };

  // Check if current value is within valid range
  const isValueValid = () => {
    if (!keyboardDisplayValue) return false;
    const numericValue = Number(keyboardDisplayValue);
    if (isNaN(numericValue)) return false;

    if (min !== undefined && numericValue < min) return false;
    if (max !== undefined && numericValue > max) return false;

    return true;
  };

  // For desktop, use regular change handler
  const handleRegularChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isMobile) {
      setInputValue(e.target.value);
      onChange(e);
    }
  };

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        id={id}
        type="number"
        min={min}
        max={max}
        value={inputValue}
        onChange={handleRegularChange}
        onClick={handleInputClick}
        onFocus={handleInputFocus}
        className={cn(className, isMobile && "cursor-pointer")}
        disabled={disabled}
        placeholder={placeholder}
        // Prevent mobile keyboard on touch devices
        inputMode={isMobile ? "none" : "numeric"}
        // Additional mobile keyboard prevention
        readOnly={isMobile}
      />

      {isMobile && showKeyboard && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center sm:justify-center p-4">
          <NumberKeyboard
            onNumberPress={handleNumberPress}
            onDelete={handleDelete}
            onClear={handleClear}
            onClose={handleClose}
            className="w-full sm:w-auto"
            currentValue={keyboardDisplayValue}
            min={min}
            max={max}
            isValid={isValueValid()}
          />
        </div>
      )}
    </div>
  );
}
