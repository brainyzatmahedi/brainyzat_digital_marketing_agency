import {
  effectModes,
  themePresets,
  type EffectsMode,
  type ThemePreset,
} from "@/content/experience";

const key = "bz-experience";

type StoredExperience = {
  themePreset: ThemePreset;
  effectsMode: EffectsMode;
  motionPaused?: boolean;
};

export function readExperience(): StoredExperience {
  const defaults: StoredExperience = {
    themePreset: "violet",
    effectsMode: "full",
  };

  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    if (typeof stored !== "object" || stored === null) return defaults;

    const { themePreset, effectsMode, motionPaused } = stored as Partial<
      Record<keyof StoredExperience, unknown>
    >;
    return {
      themePreset:
        typeof themePreset === "string" &&
        Object.hasOwn(themePresets, themePreset)
          ? (themePreset as ThemePreset)
          : defaults.themePreset,
      effectsMode:
        typeof effectsMode === "string" &&
        Object.hasOwn(effectModes, effectsMode)
          ? (effectsMode as EffectsMode)
          : defaults.effectsMode,
      motionPaused:
        typeof motionPaused === "boolean" ? motionPaused : undefined,
    };
  } catch {
    return defaults;
  }
}

export function writeExperience(preferences: StoredExperience) {
  try {
    localStorage.setItem(key, JSON.stringify(preferences));
  } catch {
    // The current session still uses its in-memory preferences.
  }
}

export function applyExperienceTheme(preset: ThemePreset) {
  const { a, b } = themePresets[preset];
  const { style } = document.documentElement;
  style.setProperty("--experience-a", a);
  style.setProperty("--experience-b", b);
}

// Set only the initial gradient tint before the document can paint.
export const experienceBootstrap = `try {
  const presets = ${JSON.stringify(themePresets)};
  const preset = JSON.parse(localStorage.getItem(${JSON.stringify(key)}) || "null")?.themePreset;
  if (typeof preset === "string" && Object.hasOwn(presets, preset)) {
    document.documentElement.style.setProperty("--experience-a", presets[preset].a);
    document.documentElement.style.setProperty("--experience-b", presets[preset].b);
  }
} catch {}`;
