"use client";

import {
  Button,
  ColorArea,
  ColorField,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorThumb,
  Dialog,
  DialogTrigger,
  Input,
  Label,
  Popover,
  SliderTrack,
  parseColor,
} from "react-aria-components";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorPicker({ color, onChange, className = "" }: ColorPickerProps) {
  let parsedColor;
  try {
    parsedColor = parseColor(color || "#16A34A").toFormat("hsb");
  } catch {
    parsedColor = parseColor("#16A34A").toFormat("hsb");
  }

  return (
    <AriaColorPicker
      value={parsedColor}
      onChange={(next) => onChange(next.toString("hex"))}
    >
      <DialogTrigger>
        <Button
          aria-label="Seleccionar color"
          className={cn(
            "w-9 h-9 rounded-lg border border-outline-variant/20 cursor-pointer overflow-hidden p-0.5 transition-[transform,border-color] duration-200 ease-spring active:scale-[0.96] outline-none data-focus-visible:ring-2 data-focus-visible:ring-primary/40 hit-padding",
            className
          )}
        >
          <ColorSwatch className="w-full h-full rounded-md" />
        </Button>
        <Popover
          placement="bottom start"
          className="z-50 shadow-xl rounded-xl border border-outline-variant/20 bg-surface p-3 outline-none"
        >
          <Dialog className="flex flex-col gap-3 outline-none w-52">
            <ColorArea
              colorSpace="hsb"
              xChannel="saturation"
              yChannel="brightness"
              className="w-full h-40 rounded-lg relative cursor-crosshair"
            >
              <ColorThumb className="w-4 h-4 rounded-full border-2 border-white shadow-md data-focus-visible:ring-2 data-focus-visible:ring-ring" />
            </ColorArea>

            <ColorSlider colorSpace="hsb" channel="hue" className="w-full">
              <SliderTrack className="h-3 w-full rounded-full relative cursor-pointer">
                <ColorThumb className="w-4 h-4 top-1/2 rounded-full border-2 border-white shadow-md data-focus-visible:ring-2 data-focus-visible:ring-ring" />
              </SliderTrack>
            </ColorSlider>

            <ColorField className="flex items-center gap-2">
              <Label className="text-xs font-semibold text-on-surface-variant uppercase select-none">
                Hex
              </Label>
              <Input className="flex-1 w-full bg-on-surface/5 border border-outline-variant/20 rounded-md px-2 py-1 text-sm text-on-surface font-mono outline-none data-focus-visible:ring-2 data-focus-visible:ring-ring" />
            </ColorField>
          </Dialog>
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  );
}
