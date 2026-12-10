import { useRef, useState } from "react";
import type { Quality } from "@/lib/capabilities";

const recoveryKey = "bz-quality-recovered";
const highStages = [0, 1, 2, 3, 4];
const lowStages = [0, 2, 4];

export function useAdaptiveQuality(quality: Quality, enabled: boolean) {
  const [stage, setStage] = useState(0);
  const recovered = useRef(false);
  const declinedAt = useRef(-Infinity);
  const stages = quality === "high" ? highStages : lowStages;
  const effectiveStage = enabled ? stage : 0;

  function onDecline() {
    const next = stages.find((candidate) => candidate > stage);
    if (next === undefined) return;
    declinedAt.current = performance.now();
    setStage(next);
  }

  function onIncline() {
    if (
      stage === 0 ||
      recovered.current ||
      performance.now() - declinedAt.current < 8000
    ) return;

    try {
      if (sessionStorage.getItem(recoveryKey)) {
        recovered.current = true;
        return;
      }
      sessionStorage.setItem(recoveryKey, "1");
    } catch {
      // The in-memory cap still applies when storage is unavailable.
    }
    recovered.current = true;
    setStage(stages.filter((candidate) => candidate < stage).pop() ?? 0);
  }

  return { stage: effectiveStage, onDecline, onIncline };
}
