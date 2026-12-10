import { useGLTF } from "@react-three/drei/core/Gltf";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Box3, Mesh, SkinnedMesh, Texture, Vector3, type Group } from "three";

const modelPath = "/models/hand.glb";
const mounts = new WeakMap<Group, number>();

function releaseModel(scene: Group) {
  const meshes: Mesh[] = [];
  scene.traverse((object) => {
    if (object instanceof Mesh) meshes.push(object);
  });
  const geometries = new Set(meshes.map((mesh) => mesh.geometry));
  const materials = new Set(meshes.flatMap((mesh) => mesh.material));
  const textures = new Set(
    [...materials].flatMap((material) =>
      Object.values(material).filter((value): value is Texture => value instanceof Texture),
    ),
  );
  const bitmaps = new Set(
    [...textures].map((texture) => texture.image).filter(
      (image): image is ImageBitmap =>
        typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap,
    ),
  );
  const skeletons = new Set(
    meshes.filter((mesh) => mesh instanceof SkinnedMesh).map((mesh) => mesh.skeleton),
  );
  skeletons.forEach((skeleton) => skeleton.dispose());
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
  bitmaps.forEach((bitmap) => bitmap.close());
  useGLTF.clear(modelPath);
}

class HandLoadBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function CenteredHand({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(modelPath, "/draco/", false);
  const fit = useMemo(() => {
    const bounds = new Box3().setFromObject(scene, true);
    const size = bounds.getSize(new Vector3());
    const longestSide = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(longestSide) || longestSide <= 0) return null;

    return {
      offset: bounds.getCenter(new Vector3()).negate(),
      scale: 3 / longestSide,
    };
  }, [scene]);

  useEffect(() => {
    if (fit) onReady();
  }, [fit, onReady]);

  useEffect(() => {
    mounts.set(scene, (mounts.get(scene) ?? 0) + 1);
    return () => {
      mounts.set(scene, (mounts.get(scene) ?? 1) - 1);
      queueMicrotask(() => {
        if (mounts.get(scene) !== 0) return;
        mounts.delete(scene);
        releaseModel(scene);
      });
    };
  }, [scene]);

  if (!fit) return null;
  return (
    <group scale={fit.scale} name="hero-hand">
      <group position={fit.offset}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export default function HandModel({ onReady }: { onReady: () => void }) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    async function check() {
      try {
        const response = await fetch(modelPath, {
          method: "HEAD",
          signal: abort.signal,
        });
        const contentType = response.headers.get("content-type");
        if (
          response.ok &&
          !contentType?.includes("text/html") &&
          !abort.signal.aborted
        ) {
          setAvailable(true);
        }
      } catch {
        // The cube cluster remains visible when the optional model is unreachable.
      }
    }
    void check();
    return () => abort.abort();
  }, []);

  if (!available) return null;
  return (
    <HandLoadBoundary>
      <Suspense fallback={null}>
        <CenteredHand onReady={onReady} />
      </Suspense>
    </HandLoadBoundary>
  );
}
