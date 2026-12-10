"use client";

import Link from "next/link";
import { useEffect } from "react";
import { services, type Pillar, type ServiceSlug } from "@/content/services";
import { useSceneStore } from "@/store/sceneStore";

export function ServiceList({ pillar }: { pillar: Pillar }) {
  const active = useSceneStore(
    (state) =>
      state.focusedService ?? state.hoveredService ?? state.activeService,
  );

  useEffect(() => {
    return () => {
      const { focusedService } = useSceneStore.getState();
      if (services[pillar].items.some(({ slug }) => slug === focusedService)) {
        useSceneStore.setState({ focusedService: null });
      }
    };
  }, [pillar]);

  function unfocus(slug: ServiceSlug) {
    if (useSceneStore.getState().focusedService === slug) {
      useSceneStore.setState({ focusedService: null });
    }
  }

  return (
    <ul className="service-list" data-reveal="stagger" aria-labelledby={`cap-${pillar}-title`}>
      {services[pillar].items.map(({ slug, title, description }) => (
        <li
          className="service-item"
          data-service={slug}
          data-active={active === slug}
          key={slug}
        >
          <Link
            className="service-link"
            href={`/services/${pillar}#${slug}`}
            prefetch={false}
            aria-current={active === slug ? "true" : undefined}
            onFocus={() => useSceneStore.setState({ focusedService: slug })}
            onBlur={() => unfocus(slug)}
          >
            <span className="service-title">{title}</span>
            <span className="service-description">{description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
