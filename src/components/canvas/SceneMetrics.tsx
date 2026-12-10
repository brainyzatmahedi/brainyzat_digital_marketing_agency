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
    return addAfterEffect((time) => {
      if (!output.current || time - lastUpdate < 250) return;
      lastUpdate = time;
      const { calls, triangles } = gl.info.render;
      output.current.textContent = `Calls: ${calls} · Triangles: ${triangles.toLocaleString()}`;
    });
  }, [gl, output]);

  return null;
}
