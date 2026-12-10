import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Color,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { loadIconCanvases, type IconSet } from "@/lib/icons";
import { getScenePillar, services, type ServiceSlug } from "@/content/services";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";
import { useCubePicking } from "./useCubePicking";

const cubeSize = 0.49;
const turn = Math.PI * 2;
const stagger = 0.16;
const flipDuration = 0.44;
const cubeColor = new Color("#998cf5");
const highlightColor = new Color("#e5d4ff");

function orbitNoise(value: number, seed: number) {
  const sample = (point: number) => {
    const random = Math.sin(point * 127.1 + seed * 311.7) * 43758.5453;
    return (random - Math.floor(random)) * 2 - 1;
  };
  const base = Math.floor(value);
  const phase = MathUtils.smoothstep(value, base, base + 1);
  return MathUtils.lerp(sample(base), sample(base + 1), phase);
}

export function IconCluster({
  iconSet,
  high,
  count,
}: {
  iconSet: IconSet;
  high: boolean;
  count: number;
}) {
  const groups = useRef<Array<Group | null>>([]);
  const cubes = useRef<Array<Mesh | null>>([]);
  const faces = useRef<Array<Mesh | null>>([]);
  const materials = useRef<Array<MeshBasicMaterial | null>>([]);
  const art = useRef(new Map<IconSet, HTMLCanvasElement[]>());
  const active = useRef<IconSet | null>(null);
  const flip = useRef<{ to: IconSet; elapsed: number } | null>(null);
  const time = useRef(0);
  const slots = useRef<Array<ServiceSlug | undefined>>([]);
  const invalidate = useThree((state) => state.invalidate);
  const pick = useCubePicking();

  const glass = useMemo(() => {
    const surface = {
      color: cubeColor,
      opacity: 0.55,
      transparent: true,
      depthWrite: false,
    };
    const base = high ? new MeshPhysicalMaterial({
      ...surface,
      roughness: 0.15,
      clearcoat: 1,
      metalness: 0.16,
      emissive: "#ab8fff",
      emissiveIntensity: 0,
    }) : new MeshBasicMaterial(surface);
    base.onBeforeCompile = high ? (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float heroRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
         totalEmissiveRadiance += vec3(0.11, 0.055, 0.27) * heroRim;`,
      );
    } : (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 cubeNormal;")
        .replace("#include <project_vertex>", "cubeNormal = normalMatrix * normal;\n#include <project_vertex>");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 cubeNormal;")
        .replace(
          "#include <opaque_fragment>",
          `vec3 n = normalize(cubeNormal);
           float keyLight = max(dot(n, vec3(0.36, 0.48, 0.8)), 0.0);
           float rim = 1.0 - max(n.z, 0.0);
           outgoingLight = outgoingLight * (0.32 + keyLight * 0.5)
             + vec3(0.1, 0.045, 0.23) * rim * rim;
           #include <opaque_fragment>`,
        );
    };
    const materials = Array.from({ length: count }, () => {
      const instance = base.clone();
      instance.onBeforeCompile = base.onBeforeCompile;
      return instance;
    });
    base.dispose();
    return materials;
  }, [count, high]);

  const shared = useMemo(
    () => ({
      box: new RoundedBoxGeometry(cubeSize, cubeSize, cubeSize, 2, 0.085),
      face: new PlaneGeometry(0.43, 0.43),
      textures: new Map<IconSet, CanvasTexture[]>(),
    }),
    [],
  );
  useEffect(
    () => () => glass.forEach((material) => material.dispose()),
    [glass],
  );

  useEffect(() => {
    if (art.current.has(iconSet)) return;
    let live = true;
    void loadIconCanvases(iconSet).then((canvases) => {
      if (!live) return;
      art.current.set(iconSet, canvases);
      invalidate();
    });
    return () => {
      live = false;
    };
  }, [iconSet, invalidate]);

  useEffect(
    () => () => {
      shared.box.dispose();
      shared.face.dispose();
      for (const textures of shared.textures.values()) {
        textures.forEach((texture) => texture.dispose());
      }
      shared.textures.clear();
    },
    [shared],
  );

  useFrame(({ camera, gl }, delta) => {
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { current, sectionId, focusedService, activeService } = scene;
    const pillar = getScenePillar(sectionId);
    const prioritized = pillar
      ? services[pillar].items.findIndex(
          ({ slug }) => slug === (focusedService ?? activeService),
        )
      : -1;
    slots.current.length = count;
    const dt = Math.min(delta, 0.05);
    const quiet = sectionId === "blog" || sectionId === "calm";
    if (!motionPaused) time.current += dt * (quiet ? 0.12 : 1);
    const clock = time.current;

    if (art.current.has(iconSet)) {
      if (motionPaused || active.current === null) {
        active.current = iconSet;
        flip.current = null;
      } else if (iconSet !== active.current && !flip.current) {
        flip.current = { to: iconSet, elapsed: 0 };
      }
    }
    if (flip.current) flip.current.elapsed += dt;
    if (flip.current && flip.current.elapsed >= flipDuration + stagger) {
      active.current = flip.current.to;
      flip.current = null;
    }
    if (active.current) current.iconSet = active.current;

    function mapFor(name: IconSet, index: number) {
      let textures = shared.textures.get(name);
      if (!textures) {
        const canvases = art.current.get(name);
        if (!canvases) return null;
        textures = canvases.map((canvas) => {
          const texture = new CanvasTexture(canvas);
          texture.colorSpace = SRGBColorSpace;
          return texture;
        });
        shared.textures.set(name, textures);
      }
      return textures[index % textures.length];
    }

    for (let i = 0; i < count; i++) {
      slots.current[i] = undefined;
      const cube = groups.current[i];
      const icon = faces.current[i];
      const material = materials.current[i];
      if (!cube || !icon || !material) continue;

      const phase = i / count;
      const angle = phase * turn + 0.18 + clock * 0.12;
      const noise = orbitNoise(clock * 0.45 + 1, i + 1);
      const radius = 1.22 + (i % 2) * 0.15 + noise * 0.11;
      cube.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.86 + noise * 0.1,
        Math.sin(angle + 0.75) * 0.52,
      );
      cube.rotation.set(
        -0.24 + noise * 0.22,
        0.32 * Math.cos(angle) + 0.22,
        Math.sin(angle) * 0.23,
      );

      const transition = flip.current;
      const progress = transition
        ? MathUtils.clamp(
            (transition.elapsed - phase * stagger) / flipDuration,
            0,
            1,
          )
        : 0;
      cube.scale.setScalar(
        (0.9 + (i % 3) * 0.09) * (1 - 0.92 * Math.sin(progress * Math.PI) ** 2),
      );

      if (!active.current) continue;
      const name =
        transition && progress >= 0.5 ? transition.to : current.iconSet;
      const items = services[name].items;
      const itemIndex =
        name === pillar && prioritized >= count && i === count - 1
          ? prioritized
          : i % items.length;
      const map = mapFor(name, itemIndex);
      if (material.map !== map) {
        const hadMap = Boolean(material.map);
        material.map = map;
        if (hadMap !== Boolean(map)) material.needsUpdate = true;
      }
      icon.visible = Boolean(map);
      if (map && name === pillar) slots.current[i] = items[itemIndex].slug;
    }

    const hoveredIndex = pick(
      camera,
      gl.domElement,
      cubes.current,
      slots.current,
    );
    const focusedIndex = focusedService
      ? slots.current.indexOf(focusedService)
      : -1;
    const glowingIndex = focusedIndex >= 0 ? focusedIndex : hoveredIndex;
    glass.forEach((material, index) => {
      if (material instanceof MeshPhysicalMaterial)
        material.emissiveIntensity = index === glowingIndex ? 0.95 : 0;
      else
        material.color.copy(index === glowingIndex ? highlightColor : cubeColor);
    });

    for (const [name, textures] of shared.textures) {
      if (name === active.current || name === flip.current?.to) continue;
      textures.forEach((texture) => texture.dispose());
      shared.textures.delete(name);
    }
  });

  return Array.from({ length: count }, (_, index) => (
    <group
      key={index}
      ref={(node) => {
        groups.current[index] = node;
      }}
    >
      <mesh
        ref={(node) => {
          cubes.current[index] = node;
        }}
        name={`service-cube-${index}`}
        geometry={shared.box}
        material={glass[index]}
        renderOrder={3}
      />
      <mesh
        ref={(node) => {
          faces.current[index] = node;
        }}
        geometry={shared.face}
        position={[0, 0, cubeSize / 2 + 0.004]}
        renderOrder={4}
        visible={false}
      >
        <meshBasicMaterial
          ref={(node) => {
            materials.current[index] = node;
          }}
          transparent
          alphaTest={0.02}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  ));
}
