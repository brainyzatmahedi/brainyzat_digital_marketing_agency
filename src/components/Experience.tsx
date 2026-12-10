"use client";

import { useEffect, useRef, useState } from "react";
import {
  effectModes,
  experienceCopy,
  themePresets,
  type EffectsMode,
  type ThemePreset,
} from "@/content/experience";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

const themes = Object.keys(themePresets) as ThemePreset[];
const effects = Object.keys(effectModes) as EffectsMode[];

export function Experience() {
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const theme = useSceneStore((state) => state.themePreset);
  const effect = useSceneStore((state) => state.effectsMode);
  const motionPaused = useSceneStore(isMotionPaused);
  const systemReducedMotion = useSceneStore((state) => state.reducedMotion);
  const setTheme = useSceneStore((state) => state.setThemePreset);
  const setEffect = useSceneStore((state) => state.setEffectsMode);
  const setMotionPaused = useSceneStore((state) => state.setMotionPaused);

  useEffect(() => {
    const popover = panel.current;
    if (!open || !popover) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        "--experience-panel-height",
        `${Math.ceil(popover.getBoundingClientRect().height)}px`,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(popover);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--experience-panel-height");
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        className="experience-button"
        type="button"
        popoverTarget="experience-panel"
        aria-expanded={open}
        aria-controls="experience-panel"
        aria-haspopup="dialog"
      >
        {experienceCopy.title}
      </button>
      <div
        ref={panel}
        id="experience-panel"
        className="experience-popover glass"
        popover="auto"
        role="dialog"
        aria-label={experienceCopy.title}
        onToggle={(event) => {
          const expanded = event.newState === "open";
          setOpen(expanded);
          if (expanded) {
            panel.current
              ?.querySelector<HTMLInputElement>("input:checked")
              ?.focus({ preventScroll: true });
          } else {
            button.current?.focus({ preventScroll: true });
          }
        }}
      >
        <fieldset>
          <legend>{experienceCopy.theme}</legend>
          <div className="experience-segments">
            {themes.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="experience-theme"
                  value={option}
                  checked={theme === option}
                  onChange={() => setTheme(option)}
                />
                <span>{themePresets[option].label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{experienceCopy.effects}</legend>
          <div className="experience-segments">
            {effects.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="experience-effects"
                  value={option}
                  checked={effect === option}
                  onChange={() => setEffect(option)}
                />
                <span>{effectModes[option]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="experience-motion">
          <input
            type="checkbox"
            checked={motionPaused}
            aria-disabled={systemReducedMotion || undefined}
            onChange={(event) => {
              if (!systemReducedMotion) setMotionPaused(event.currentTarget.checked);
            }}
          />
          {experienceCopy.motion}
        </label>
      </div>
    </>
  );
}
