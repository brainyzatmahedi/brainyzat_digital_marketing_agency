import { useCallback, useMemo, useState } from "react";
import { useSceneStore } from "@/store/sceneStore";
import type { Quality } from "@/lib/capabilities";
import { getScenePillar } from "@/content/services";
import { Bokeh } from "./Bokeh";
import { radialTextureCanvas } from "./effectTextures";
import { FocalGlow } from "./FocalGlow";
import { HandModel } from "./HandModel";
import { HeroAnchor } from "./HeroAnchor";
import { IconCluster } from "./IconCluster";
import { LightRays } from "./LightRays";
import { ProcessGrid } from "./ProcessGrid";

export function HeroScene({ quality }: { quality: Quality }) {
  const icons = useSceneStore((state) => state.target.iconSet);
  const capability = useSceneStore((state) =>
    Boolean(getScenePillar(state.sectionId)),
  );
  const radial = useMemo(() => radialTextureCanvas(), []);
  const [handReady, setHandReady] = useState(false);
  const high = quality === "high";
  const showHand = useCallback(() => setHandReady(true), []);

  return (
    <>
      <ProcessGrid />
      <HeroAnchor>
        {high && <Bokeh canvas={radial} />}
        <LightRays key={quality} count={high ? 28 : 12} />
        <FocalGlow canvas={radial} />
        <group visible={!capability}>
          <HandModel onReady={showHand} />
        </group>
        {(!handReady || capability) && (
          <IconCluster high={high} iconSet={icons} />
        )}
      </HeroAnchor>
    </>
  );
}
