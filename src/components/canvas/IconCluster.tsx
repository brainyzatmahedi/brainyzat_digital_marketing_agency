import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { loadIconCanvases, type IconSet } from "@/lib/icons";
import { getScenePillar, services, type ServiceSlug } from "@/content/services";
import { useSceneStore } from "@/store/sceneStore";
import { useCubePicking } from "./useCubePicking";

const sets = ["design", "tech", "marketing"] as const;
const cubeSize = 0.49;
const turn = Math.PI * 2;
const stagger = 0.16;
const flipDuration = 0.44;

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
}: {
  iconSet: IconSet;
  high: boolean;
}) {
  const count = high ? 10 : 6;
  const groups = useRef<Array<Group | null>>([]);
  const cubes = useRef<Array<Mesh | null>>([]);
  const faces = useRef<Array<Mesh | null>>([]);
  const materials = useRef<Array<MeshBasicMaterial | null>>([]);
  const art = useRef(new Map<IconSet, HTMLCanvasElement[]>());
  const active = useRef<IconSet | null>(null);
  const flip = useRef<{ to: IconSet; elapsed: number } | null>(null);
  const fade = useRef(1);
  const time = useRef(0);
  const slots = useRef<Array<ServiceSlug | undefined>>([]);
  const invalidate = useThree((state) => state.invalidate);
  const pick = useCubePicking();

  const glass = useMemo(() => {
    const base = new MeshPhysicalMaterial({
      color: "#998cf5",
      opacity: 0.55,
      transparent: true,
      depthWrite: false,
      roughness: 0.15,
      clearcoat: high ? 1 : 0,
      metalness: 0.16,
      emissive: "#ab8fff",
      emissiveIntensity: 0,
    });
    base.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float heroRim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
         totalEmissiveRadiance += vec3(0.11, 0.055, 0.27) * heroRim;`,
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
    let live = true;
    for (const name of sets) {
      void loadIconCanvases(name).then((canvases) => {
        if (!live) return;
        art.current.set(name, canvases);
        invalidate();
      });
    }
    return () => {
      live = false;
    };
  }, [invalidate]);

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
    const { current, reducedMotion, sectionId, focusedService, activeService } =
      useSceneStore.getState();
    const pillar = getScenePillar(sectionId);
    const prioritized = pillar
      ? services[pillar].items.findIndex(
          ({ slug }) => slug === (focusedService ?? activeService),
        )
      : -1;
    slots.current.length = count;
    const dt = Math.min(delta, 0.05);
    const quiet = sectionId === "blog" || sectionId === "calm";
    const clock = reducedMotion ? 0 : (time.current += dt * (quiet ? 0.12 : 1));

    if (art.current.has(iconSet)) {
      if (reducedMotion || active.current === null) {
        if (reducedMotion && active.current && active.current !== iconSet)
          fade.current = 0;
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
    if (reducedMotion && fade.current < 1) {
      fade.current = Math.min(1, fade.current + dt / 0.12);
      if (fade.current < 1) invalidate();
    } else if (!reducedMotion) {
      fade.current = 1;
    }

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
      material.opacity = fade.current;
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
      material.emissiveIntensity = index === glowingIndex ? 0.95 : 0;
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
