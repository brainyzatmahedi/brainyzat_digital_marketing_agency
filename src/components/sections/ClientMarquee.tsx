"use client";

import Image from "next/image";
import { useState } from "react";
import { homepage } from "@/content/home";

export function ClientMarquee({
  logos,
}: {
  logos: { name: string; src: string | null }[];
}) {
  const [paused, setPaused] = useState(false);
  const { clientsLabel, marquee } = homepage.social;

  return (
    <div className="client-marquee" data-paused={paused} data-reveal="text">
      <div className="client-marquee-window">
        <div className="client-marquee-track">
          {[false, true].map((duplicate) => (
            <ul
              key={String(duplicate)}
              className="client-logo-list"
              data-duplicate={duplicate}
              aria-label={duplicate ? undefined : clientsLabel}
              aria-hidden={duplicate || undefined}
            >
              {logos.map(({ name, src }) => (
                <li className="client-logo" key={name}>
                  {src ? (
                    <Image
                      src={src}
                      alt={duplicate ? "" : name}
                      width={144}
                      height={48}
                      sizes="(prefers-reduced-motion: reduce) 128px, clamp(127px, calc(15vw - 21px), 191px)"
                      unoptimized={src.endsWith(".svg")}
                    />
                  ) : (
                    name
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        className="text-control marquee-control"
        type="button"
        onClick={() => setPaused(!paused)}
      >
        {paused ? marquee.play : marquee.pause}
      </button>
    </div>
  );
}
