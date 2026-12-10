"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startReveals } from "@/lib/reveal";

export function TextReveals() {
  const pathname = usePathname();
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (main) return startReveals(main);
  }, [pathname]);
  return null;
}
