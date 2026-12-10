import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getSceneTarget, isSceneId, type SceneId } from "@/content/sceneMap";
import { getScenePillar, services, type ServiceSlug } from "@/content/services";
import { useSceneStore } from "@/store/sceneStore";

let registered = false;

type ScrollZone<T> = { value: T; trigger: ScrollTrigger };

function zoneAt<T>(zones: readonly ScrollZone<T>[], scroll: number) {
  let next = zones[0]?.value;
  for (const { trigger, value } of zones) {
    if (scroll < trigger.start) break;
    next = value;
    if (scroll < trigger.end) break;
  }
  return next;
}

export function registerScrollTrigger() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export function startScrollDirector() {
  registerScrollTrigger();

  const mobile = window.matchMedia("(width < 768px), (pointer: coarse)");
  const zones: ScrollZone<SceneId>[] = [];
  const serviceZones = new Map<SceneId, ScrollZone<ServiceSlug>[]>();
  let selected: SceneId | undefined;
  let selectedMobile: boolean | undefined;
  let scrollFrame: number | undefined;
  let refreshFrame: number | undefined;
  let maxScroll = 0;
  let ready = false;

  function activate(id: SceneId) {
    if (selected === id && selectedMobile === mobile.matches) return;
    if (selected !== id) {
      useSceneStore.setState({ sectionId: id, hoveredService: null });
    }
    selected = id;
    selectedMobile = mobile.matches;
    useSceneStore.getState().setTarget(getSceneTarget(id, mobile.matches));
  }

  function activateService(activeService: ServiceSlug | null) {
    if (useSceneStore.getState().activeService !== activeService) {
      useSceneStore.setState({ activeService });
    }
  }

  function syncScroll() {
    const scroll = Math.max(0, window.scrollY);
    const progress = maxScroll > 0 ? Math.min(1, scroll / maxScroll) : 0;
    if (useSceneStore.getState().progress !== progress) {
      useSceneStore.setState({ progress });
    }

    // Resolve the final position after a jump, even if several triggers were crossed in one frame.
    const next = zoneAt(zones, scroll) ?? "calm";
    activate(next);
    activateService(zoneAt(serviceZones.get(next) ?? [], scroll) ?? null);
  }

  function scheduleScroll() {
    scrollFrame ??= requestAnimationFrame(() => {
      scrollFrame = undefined;
      syncScroll();
    });
  }

  function onRefresh() {
    maxScroll = ScrollTrigger.maxScroll(window);
    syncScroll();
  }

  function scheduleRefresh() {
    if (!ready || refreshFrame !== undefined) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = undefined;
      ScrollTrigger.refresh();
    });
  }

  function onImageLoad(event: Event) {
    if (event.target instanceof HTMLImageElement) scheduleRefresh();
  }

  const context = gsap.context(() => {
    for (const element of document.querySelectorAll<HTMLElement>(
      "[data-scene]",
    )) {
      const id = element.dataset.scene;
      if (!isSceneId(id)) continue;
      const enter = (trigger: ScrollTrigger) => {
        if (ready && trigger.isActive) activate(id);
      };
      const trigger = ScrollTrigger.create({
        id: `scene:${id}`,
        trigger: element,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: enter,
        onEnterBack: enter,
      });
      zones.push({ value: id, trigger });

      const pillar = getScenePillar(id);
      if (!pillar) continue;
      const rows: ScrollZone<ServiceSlug>[] = [];
      for (const row of element.querySelectorAll<HTMLElement>(
        "[data-service]",
      )) {
        const service = services[pillar].items.find(
          ({ slug }) => slug === row.dataset.service,
        );
        if (!service) continue;
        const enterService = (trigger: ScrollTrigger) => {
          if (ready && trigger.isActive && selected === id)
            activateService(service.slug);
        };
        rows.push({
          value: service.slug,
          trigger: ScrollTrigger.create({
            id: `service:${service.slug}`,
            trigger: row,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: enterService,
            onEnterBack: enterService,
          }),
        });
      }
      serviceZones.set(id, rows);
    }
  });

  ready = true;
  const layoutObserver = new ResizeObserver(scheduleRefresh);
  layoutObserver.observe(document.body);
  ScrollTrigger.addEventListener("refresh", onRefresh);
  window.addEventListener("scroll", scheduleScroll, { passive: true });
  mobile.addEventListener("change", syncScroll);
  document.addEventListener("load", onImageLoad, true);
  document.fonts.addEventListener("loadingdone", scheduleRefresh);
  void document.fonts.ready.then(scheduleRefresh);
  ScrollTrigger.refresh();

  return () => {
    ready = false;
    layoutObserver.disconnect();
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    window.removeEventListener("scroll", scheduleScroll);
    mobile.removeEventListener("change", syncScroll);
    document.removeEventListener("load", onImageLoad, true);
    document.fonts.removeEventListener("loadingdone", scheduleRefresh);
    if (scrollFrame !== undefined) cancelAnimationFrame(scrollFrame);
    if (refreshFrame !== undefined) cancelAnimationFrame(refreshFrame);
    context.revert();
  };
}
