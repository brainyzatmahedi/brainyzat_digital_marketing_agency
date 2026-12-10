import type { SceneTarget } from "@/store/sceneStore";

export type IconSet = SceneTarget["iconSet"];

function lineIcon(paths: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 48 48" fill="none" stroke="#eaf8ff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export const icons: Record<IconSet, readonly string[]> = {
  design: [
    lineIcon(
      '<path d="m11 37 6-17 14-8 7 7-8 14-19 4 12-12"/><circle cx="24" cy="24" r="2"/>',
    ),
    lineIcon('<path d="m8 21 16-10 16 10-16 10zm0 7 16 10 16-10"/>'),
    lineIcon(
      '<path d="M18 10h-5a3 3 0 0 0-3 3v5m20-8h5a3 3 0 0 1 3 3v5m0 12v5a3 3 0 0 1-3 3h-5m-12 0h-5a3 3 0 0 1-3-3v-5"/><rect x="17" y="17" width="14" height="14" rx="2"/>',
    ),
    lineIcon('<path d="m17 11 20 13-20 13z"/>'),
    lineIcon(
      '<circle cx="24" cy="24" r="15"/><ellipse cx="24" cy="24" rx="6" ry="15"/><path d="M9 24h30"/>',
    ),
  ],
  tech: [
    lineIcon('<path d="m16 15-9 9 9 9m16-18 9 9-9 9m-5-22-6 26"/>'),
    lineIcon(
      '<rect x="15" y="8" width="18" height="32" rx="4"/><path d="M21 13h6m-5 22h4"/>',
    ),
    lineIcon(
      '<rect x="13" y="13" width="22" height="22" rx="3"/><path d="M20 20h8v8h-8zM19 8v5m10-5v5m-10 22v5m10-5v5M8 19h5m-5 10h5m22-10h5m-5 10h5"/>',
    ),
    lineIcon(
      '<rect x="15" y="14" width="18" height="23" rx="9"/><path d="m19 13-3-4m13 4 3-4M9 19l6 4m-6 8 6-3m18-5 6-4m-6 9 6 3m-19-5 3 3 5-7"/>',
    ),
    lineIcon(
      '<path d="M16 34a7 7 0 1 1 1-14 10 10 0 0 1 19 3 6 6 0 0 1-1 11z"/>',
    ),
  ],
  marketing: [
    lineIcon('<path d="M10 11v26h28M16 29l8-8 5 3 9-11m-7 0h7v7"/>'),
    lineIcon(
      '<path d="M10 21h9l13-8v22l-13-8h-9zm5 6 4 11m18-17 4-3m-4 9 4 3"/>',
    ),
    lineIcon('<circle cx="21" cy="21" r="11"/><path d="m29 29 10 10"/>'),
    lineIcon(
      '<rect x="9" y="13" width="30" height="22" rx="4"/><path d="m10 16 14 11 14-11"/>',
    ),
    lineIcon(
      '<rect x="8" y="12" width="32" height="24" rx="6"/><path d="m21 18 9 6-9 6z"/>',
    ),
  ],
};

const rasterized = new Map<string, Promise<HTMLCanvasElement>>();

function rasterize(svg: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;

  return new Promise<HTMLCanvasElement>((resolve) => {
    const image = new Image();
    image.onload = () => {
      canvas.getContext("2d")?.drawImage(image, 0, 0);
      resolve(canvas);
    };
    image.onerror = () => resolve(canvas);
    image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });
}

export function loadIconCanvases(set: IconSet) {
  return Promise.all(
    icons[set].map((svg) => {
      const previous = rasterized.get(svg);
      if (previous) return previous;
      const next = rasterize(svg);
      rasterized.set(svg, next);
      return next;
    }),
  );
}
