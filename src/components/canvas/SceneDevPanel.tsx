import { useSearchParams } from "next/navigation";
import { useSceneStore } from "@/store/sceneStore";
import type { IconSet } from "@/lib/icons";

const sets: IconSet[] = ["design", "tech", "marketing"];
const axes = ["x", "y", "z"] as const;
const colors = ["a", "b"] as const;

export function SceneDeveloperControls() {
  const debug = useSearchParams().has("debug");
  return debug && <SceneDevPanel />;
}

function SceneDevPanel() {
  const target = useSceneStore((state) => state.target);
  const setTarget = useSceneStore((state) => state.setTarget);

  return (
    <details className="scene-dev-panel">
      <summary>Dev only · Scene controls</summary>
      <div className="scene-dev-fields">
        <label>
          Rays{" "}
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={target.raysIntensity}
            onChange={(event) =>
              setTarget({ raysIntensity: event.currentTarget.valueAsNumber })
            }
          />
        </label>
        <label>
          Bokeh{" "}
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={target.bokehIntensity}
            onChange={(event) =>
              setTarget({ bokehIntensity: event.currentTarget.valueAsNumber })
            }
          />
        </label>
        <label>
          Icons
          <select
            value={target.iconSet}
            onChange={(event) =>
              setTarget({ iconSet: sets[event.currentTarget.selectedIndex] })
            }
          >
            {sets.map((set) => (
              <option key={set} value={set}>
                {set}
              </option>
            ))}
          </select>
        </label>
        {colors.map((color) => (
          <label key={color}>
            Theme {color.toUpperCase()}
            <input
              type="color"
              value={target.theme[color]}
              onChange={(event) =>
                setTarget({ theme: { [color]: event.currentTarget.value } })
              }
            />
          </label>
        ))}
        {axes.map((axis) => (
          <label key={axis}>
            Pose {axis.toUpperCase()}
            <input
              type="range"
              min="-2"
              max="2"
              step="0.01"
              value={target.pose[axis]}
              onChange={(event) =>
                setTarget({
                  pose: { [axis]: event.currentTarget.valueAsNumber },
                })
              }
            />
          </label>
        ))}
      </div>
    </details>
  );
}
