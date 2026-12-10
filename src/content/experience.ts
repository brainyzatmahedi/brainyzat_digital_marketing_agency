export const themePresets = {
  violet: { label: "Violet", a: "#6d4bff", b: "#9a65ff" },
  ocean: { label: "Ocean", a: "#1464ff", b: "#22d3c5" },
  aurora: { label: "Aurora", a: "#a641e8", b: "#52f6a4" },
} as const;

export const effectModes = {
  full: "Full",
  lite: "Lite",
  off: "Off",
} as const;

export type ThemePreset = keyof typeof themePresets;
export type EffectsMode = keyof typeof effectModes;

export const experienceCopy = {
  title: "Experience",
  theme: "Color theme",
  effects: "Effects",
  motion: "Pause motion",
};

export const themeBlend = 0.35;
