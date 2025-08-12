"use client";

import type React from "react";
import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { Input } from "./input";
import { cn } from "@/lib/utils";
import { Palette, Plus, ChevronLeft, RotateCcw } from "lucide-react";

type Props = {
  disabled?: boolean;
  icon?: React.ReactNode;
  label?: string;
  title?: string;
  stopCloseOnClickSelf?: boolean;
  color: string;
  onChange?: (color: string, skipHistoryStack: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  defaultColor?: string;
};

const PREDEFINED_COLORS = [
  "#000000", // Black
  "#374151", // Gray 700
  "#6B7280", // Gray 500
  "#9CA3AF", // Gray 400
  "#D1D5DB", // Gray 300
  "#FFFFFF", // White
  "#DC2626", // Red 600
  "#EA580C", // Orange 600
  "#D97706", // Amber 600
  "#CA8A04", // Yellow 600
  "#65A30D", // Lime 600
  "#16A34A", // Green 600
  "#059669", // Emerald 600
  "#0D9488", // Teal 600
  "#0891B2", // Cyan 600
  "#0284C7", // Sky 600
  "#2563EB", // Blue 600
  "#4F46E5", // Indigo 600
  "#7C3AED", // Violet 600
  "#9333EA", // Purple 600
  "#C026D3", // Fuchsia 600
  "#DB2777", // Pink 600
];

export default function ColorPicker({
  disabled = false,
  stopCloseOnClickSelf: _ = true,
  color,
  onChange,
  icon,
  className,
  defaultColor = `var(--color-editor-fg)`,
  ...rest
}: Props) {
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [open, setOpen] = useState(false);

  const handlePredefinedColorClick = (newColor: string) => {
    onChange?.(newColor, false);
    setOpen(false);
  };

  const handleCustomColorChange = (newColor: string) => {
    onChange?.(newColor, false);
  };

  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onChange?.(e.currentTarget.value, false);
  };

  const handleHexInputBlur = () => {
    setOpen(false);
  };

  const handleDefaultColorClick = () => {
    onChange?.(defaultColor, false);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild disabled={disabled}>
        <Button
          type="button"
          size="icon"
          className={cn("size-8 rounded-sm border-input", className)}
          variant={"outline"}
          {...rest}
        >
          {icon || <Palette className="size-4" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px] p-0">
        {showCustomPicker ? (
          <div className="p-3">
            <div className="mb-2 flex items-center justify-between">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowCustomPicker(false)}
                className="h-7 px-2 text-xs"
                title="back"
              >
                <ChevronLeft className="mr-1 size-4" />
              </Button>
              <span className="rounded-sm bg-muted px-1 py-0.5 text-xs font-medium">
                CUSTOM COLOR
              </span>
            </div>
            <div className="space-y-3">
              <HexColorPicker
                color={color}
                className="w-full!"
                onChange={handleCustomColorChange}
              />
              <div className="flex items-center gap-2">
                <Input
                  maxLength={7}
                  onChange={handleHexInputChange}
                  onBlur={handleHexInputBlur}
                  value={color}
                  className="h-8 text-center font-mono text-xs"
                  placeholder="#000000"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDefaultColorClick}
                  className="h-8 px-2"
                  title="Reset to default"
                >
                  <RotateCcw className="size-3" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-2">
            {/* Default/Auto Color Section */}
            <div className="mb-3 flex items-center justify-between border-b pb-2">
              <span className="text-xs font-medium text-muted-foreground">Default</span>
              <button
                type="button"
                className={cn(
                  "flex h-6 w-12 items-center justify-center rounded border text-[10px] font-bold transition-colors",
                  color.toLowerCase() === defaultColor.toLowerCase()
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-muted/50 text-muted-foreground hover:bg-muted",
                )}
                onClick={handleDefaultColorClick}
                title="Default color"
              >
                AUTO
              </button>
            </div>

            {/* Color Grid */}
            <div className="mb-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground">Colors</div>
              <div className="grid grid-cols-11 gap-1">
                {PREDEFINED_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={cn(
                      "h-6 w-6 rounded border-2 transition-all hover:scale-110 focus:scale-110 focus:ring-1 focus:ring-primary focus:ring-offset-1 focus:outline-none",
                      color.toLowerCase() === c.toLowerCase()
                        ? "border-primary shadow-sm"
                        : "border-transparent hover:border-border",
                    )}
                    style={{ backgroundColor: c }}
                    onClick={() => handlePredefinedColorClick(c)}
                    title={c}
                  />
                ))}
              </div>
            </div>

            {/* Custom Color Button */}
            <div className="border-t pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 w-full text-xs"
                onClick={() => setShowCustomPicker(true)}
              >
                <Plus className="mr-1 h-3 w-3" />
                Custom Color
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
