export type Quality = "low" | "high";

export type Capabilities = {
  webgl2: boolean;
  reducedMotion: boolean;
  coarsePointer: boolean;
  hardwareConcurrency: number;
  deviceMemory?: number;
  quality: Quality;
};

type DeviceNavigator = Navigator & { deviceMemory?: number };

export function supportsWebGL2() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function detectCapabilities(
  webgl2: boolean,
  reducedMotion: boolean,
  coarsePointer: boolean,
): Capabilities {
  const { hardwareConcurrency, deviceMemory } = navigator as DeviceNavigator;
  const quality: Quality =
    !webgl2 ||
    coarsePointer ||
    (hardwareConcurrency > 0 && hardwareConcurrency < 6) ||
    (deviceMemory !== undefined && deviceMemory < 4)
      ? "low"
      : "high";

  return {
    webgl2,
    reducedMotion,
    coarsePointer,
    hardwareConcurrency,
    deviceMemory,
    quality,
  };
}
