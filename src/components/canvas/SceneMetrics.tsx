import { addAfterEffect, useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";

export function SceneMetrics({
  output,
}: {
  output: RefObject<HTMLDivElement | null>;
}) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    let lastUpdate = -Infinity;
    let lastMetrics = "";
    return addAfterEffect((time) => {
      if (!output.current || time - lastUpdate < 250) return;
      lastUpdate = time;
      const { calls, triangles } = gl.info.render;
      const { textures } = gl.info.memory;
      const metrics = `Calls: ${calls} · Triangles: ${triangles.toLocaleString()} · Textures: ${textures}`;
      if (lastMetrics === metrics) return;
      output.current.textContent = metrics;
      console.info(metrics);
      lastMetrics = metrics;
    });
  }, [gl, output]);

  return null;
}
