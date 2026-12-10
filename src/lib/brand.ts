import { statSync } from "node:fs";
import { join } from "node:path";

export function findBrandLogo() {
  for (const filename of ["logo.svg", "logo.png"]) {
    if (
      statSync(join(process.cwd(), "public", "brand", filename), {
        throwIfNoEntry: false,
      })?.isFile()
    ) {
      return `/brand/${filename}`;
    }
  }
  return null;
}
