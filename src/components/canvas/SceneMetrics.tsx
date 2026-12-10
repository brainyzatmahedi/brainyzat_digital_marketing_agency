import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

export function SceneMetrics({
  output,
}: {
  output: RefObject<HTMLDivElement | null>;
}) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    let lastUpdate = -Infinity;
    let lastMetrics = "";
    let lastReport = "";
    let lastScene: string | null = null;

    function report(time: number) {
      const scene = useSceneStore.getState();
      const motionPaused = isMotionPaused(scene);
      const { sectionId, progress, current } = scene;
      if (
        !output.current ||
        (!motionPaused && sectionId === lastScene && time - lastUpdate < 100)
      )
        return;
      lastUpdate = time;
      lastScene = sectionId;

      const { calls, triangles } = gl.info.render;
      const { geometries, textures } = gl.info.memory;
      const metrics = `Calls: ${calls} · Triangles: ${triangles.toLocaleString()} · Textures: ${textures} · Geometries: ${geometries}`;
      if (lastMetrics !== metrics) {
        console.info(metrics);
        lastMetrics = metrics;
      }

      const { pose, theme } = current;
      const lines = [
        `Scene: ${sectionId ?? "—"} · Scroll: ${(progress * 100).toFixed(1)}% · Icons: ${current.iconSet}`,
        `Pose: x ${pose.x.toFixed(2)} · y ${pose.y.toFixed(2)} · z ${pose.z.toFixed(2)} · rotY ${pose.rotY.toFixed(2)} · scale ${pose.scale.toFixed(2)}`,
        `Camera Z: ${current.cameraZ.toFixed(2)} · Rays: ${current.raysIntensity.toFixed(2)} · Bokeh: ${current.bokehIntensity.toFixed(2)}`,
        `Theme: ${theme.a} / ${theme.b}`,
        metrics,
      ].join("\n");
      if (lines === lastReport) return;
      output.current.textContent = lines;
      lastReport = lines;
    }

    const unsubscribeFrame = addAfterEffect(report);
    const unsubscribeScroll = useSceneStore.subscribe((state, previous) => {
      if (isMotionPaused(state) && state.progress !== previous.progress)
        report(performance.now());
    });
    return () => {
      unsubscribeFrame();
      unsubscribeScroll();
    };
  }, [gl, output]);

  return null;
}
