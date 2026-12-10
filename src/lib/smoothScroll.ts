import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { registerScrollTrigger } from "./scrollDirector";

export function startSmoothScroll() {
  registerScrollTrigger();
  const lenis = new Lenis({ autoRaf: false });
  const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);

  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    unsubscribe();
    lenis.destroy();
  };
}
