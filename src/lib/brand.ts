import { statSync } from "node:fs";
import { join } from "node:path";

function findLogo(folder: "brand" | "clients", name: string) {
  for (const extension of ["svg", "png", "webp", "jpg", "jpeg"]) {
    const filename = `${name}.${extension}`;
    if (
      statSync(join(process.cwd(), "public", folder, filename), {
        throwIfNoEntry: false,
      })?.isFile()
    ) {
      return `/${folder}/${filename}`;
    }
  }
  return null;
}

export function findBrandLogo() {
  return findLogo("brand", "logo");
}

export function findClientLogo(slug: string) {
  return findLogo("clients", slug);
}
