import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { useSceneStore } from "@/store/sceneStore";
import type { Quality } from "@/lib/capabilities";
import { getScenePillar } from "@/content/services";
import { Bokeh } from "./Bokeh";
import { radialTextureCanvas } from "./effectTextures";
import { FocalGlow } from "./FocalGlow";
import { HeroAnchor } from "./HeroAnchor";
import { IconCluster } from "./IconCluster";
import { LightRays } from "./LightRays";
import { ProcessGrid } from "./ProcessGrid";

const HandModel = lazy(() => import("./HandModel"));

export function HeroScene({
  quality,
  stage,
  hasHand,
}: {
  quality: Quality;
  stage: number;
  hasHand: boolean;
}) {
  const icons = useSceneStore((state) => state.target.iconSet);
  const capability = useSceneStore((state) =>
    Boolean(getScenePillar(state.sectionId)),
  );
  const radial = useMemo(() => radialTextureCanvas(), []);
  const [handReady, setHandReady] = useState(false);
  const high = quality === "high";
  const rays = high ? (stage >= 2 ? 16 : 28) : (stage >= 2 ? 8 : 12);
  const cubes = high ? (stage >= 4 ? 6 : 10) : (stage >= 4 ? 4 : 6);
  const showHand = useCallback(() => setHandReady(true), []);

  return (
    <>
      <ProcessGrid />
      <HeroAnchor>
        {high && stage < 3 && <Bokeh canvas={radial} />}
        <LightRays key={rays} count={rays} />
        <FocalGlow canvas={radial} />
        <group visible={!capability}>
          {hasHand && (
            <Suspense fallback={null}>
              <HandModel onReady={showHand} />
            </Suspense>
          )}
        </group>
        {(!handReady || capability) && (
          <IconCluster count={cubes} high={high} iconSet={icons} />
        )}
      </HeroAnchor>
    </>
  );
}
