import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import {
  Raycaster,
  Vector2,
  type Camera,
  type Intersection,
  type Mesh,
} from "three";
import type { ServiceSlug } from "@/content/services";
import { useSceneStore } from "@/store/sceneStore";

type Point = { x: number; y: number };
type TapStart = Point & { id: number; time: number };

function blocked(target: Element | null) {
  return Boolean(
    target?.closest(
      "a, button, input, select, textarea, summary, dialog, [data-cube-occluder]",
    ),
  );
}

export function useCubePicking() {
  const invalidate = useThree((state) => state.invalidate);
  const input = useRef({
    mouse: null as Point | null,
    tapStart: null as TapStart | null,
    tap: null as Point | null,
    tapped: null as { mesh: Mesh; service: ServiceSlug } | null,
  });
  const scratch = useRef({
    ray: new Raycaster(),
    ndc: new Vector2(),
    cubes: [] as Mesh[],
    hits: [] as Intersection<Mesh>[],
  });

  useEffect(() => {
    const controller = input.current;
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };

    function reset() {
      controller.mouse =
        controller.tapStart =
        controller.tap =
        controller.tapped =
          null;
      invalidate();
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") {
          const start = controller.tapStart;
          if (
            start &&
            Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10
          )
            controller.tapStart = null;
          return;
        }
        controller.mouse = { x: event.clientX, y: event.clientY };
        controller.tapped = null;
        invalidate();
      },
      options,
    );
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (event.pointerType !== "touch") return;
        controller.mouse = null;
        controller.tapped = null;
        controller.tapStart =
          event.isPrimary &&
          !blocked(document.elementFromPoint(event.clientX, event.clientY))
            ? {
                x: event.clientX,
                y: event.clientY,
                id: event.pointerId,
                time: event.timeStamp,
              }
            : null;
        invalidate();
      },
      options,
    );
    window.addEventListener(
      "pointerup",
      (event) => {
        const start = controller.tapStart;
        if (!start || event.pointerId !== start.id) return;
        controller.tapStart = null;
        if (
          event.timeStamp - start.time <= 500 &&
          Math.hypot(event.clientX - start.x, event.clientY - start.y) <= 10
        ) {
          controller.tap = { x: event.clientX, y: event.clientY };
          invalidate();
        }
      },
      options,
    );
    window.addEventListener(
      "pointercancel",
      () => {
        controller.tapStart = null;
      },
      options,
    );
    window.addEventListener(
      "pointerout",
      (event) => {
        if (!event.relatedTarget && event.pointerType !== "touch") reset();
      },
      options,
    );
    window.addEventListener("blur", reset, options);
    window.addEventListener(
      "scroll",
      () => {
        controller.tapStart = controller.tap = controller.tapped = null;
        if (controller.mouse || useSceneStore.getState().hoveredService)
          invalidate();
      },
      options,
    );

    const unsubscribe = useSceneStore.subscribe((state, previous) => {
      if (state.effectsMode === "off" && previous.effectsMode !== "off") {
        controller.mouse =
          controller.tapStart =
          controller.tap =
          controller.tapped =
            null;
        document.documentElement.classList.remove("cube-hover");
      }
      if (state.sectionId !== previous.sectionId) {
        controller.tapStart = controller.tap = controller.tapped = null;
      }
      if (
        state.focusedService !== previous.focusedService ||
        state.activeService !== previous.activeService
      )
        invalidate();
    });

    return () => {
      events.abort();
      unsubscribe();
      document.documentElement.classList.remove("cube-hover");
      if (useSceneStore.getState().hoveredService)
        useSceneStore.setState({ hoveredService: null });
    };
  }, [invalidate]);

  return function pick(
    camera: Camera,
    canvas: HTMLCanvasElement,
    meshes: readonly (Mesh | null)[],
    slots: readonly (ServiceSlug | undefined)[],
  ) {
    const controller = input.current;
    const work = scratch.current;
    const tap = controller.tap;
    controller.tap = null;
    const point = tap ?? controller.mouse;
    let hit: Mesh | undefined;
    let index = -1;

    if (
      point &&
      slots.some(Boolean) &&
      !blocked(document.elementFromPoint(point.x, point.y))
    ) {
      const bounds = canvas.getBoundingClientRect();
      work.ndc.set(
        ((point.x - bounds.left) / bounds.width) * 2 - 1,
        1 - ((point.y - bounds.top) / bounds.height) * 2,
      );
      if (Math.abs(work.ndc.x) <= 1 && Math.abs(work.ndc.y) <= 1) {
        work.cubes.length = 0;
        work.hits.length = 0;
        for (let slot = 0; slot < slots.length; slot++) {
          const mesh = meshes[slot];
          if (!mesh || !slots[slot]) continue;
          mesh.updateWorldMatrix(true, false);
          work.cubes.push(mesh);
        }
        camera.updateWorldMatrix(true, false);
        work.ray.setFromCamera(work.ndc, camera);
        hit = work.ray.intersectObjects(work.cubes, false, work.hits)[0]
          ?.object;
        if (hit) index = meshes.indexOf(hit);
      }
    }

    if (tap) {
      const service = slots[index];
      controller.tapped = hit && service ? { mesh: hit, service } : null;
    } else if (!point && controller.tapped) {
      const tappedIndex = meshes.indexOf(controller.tapped.mesh);
      if (slots[tappedIndex] === controller.tapped.service) index = tappedIndex;
      else controller.tapped = null;
    }

    const hoveredService = slots[index] ?? null;
    const cursor = Boolean(controller.mouse && hoveredService);
    const root = document.documentElement.classList;
    if (root.contains("cube-hover") !== cursor)
      root.toggle("cube-hover", cursor);
    if (useSceneStore.getState().hoveredService !== hoveredService)
      useSceneStore.setState({ hoveredService });
    return index;
  };
}
