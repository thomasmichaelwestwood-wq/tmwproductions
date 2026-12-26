// Entry for the 2028 page header. Built into /hero-arc by `npm run build:arc`.
import { createRoot } from "react-dom/client";
import { ArcBackground } from "./ArcBackground";

const look = { speed: 0.6, spacing: 7, dotSize: 7, brightness: 1, hue: 18, archHeight: 0.22 };

const DRIFT_SECONDS = 8;
const SETTLE_SECONDS = 2.5;
const MAX_WAIT_FOR_CONSENT_MS = 10_000;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The cookie message covers the arc on phones, so hold the entrance until it's answered.
// js/analytics.js sets the class and fires the event. If it's ignored, start anyway.
function cookieMessageAnswered() {
  if (!document.documentElement.classList.contains("consent-pending")) return Promise.resolve();
  return new Promise<void>((resolve) => {
    document.addEventListener("tmw:consent-decided", () => resolve(), { once: true });
    window.setTimeout(resolve, MAX_WAIT_FOR_CONSENT_MS);
  });
}

// Rises once, drifts, slows to a stop, then swaps to a still copy so nothing keeps redrawing.
async function startArc(mount: HTMLElement) {
  const { gsap } = await import("gsap");
  if (!reduceMotion) await cookieMessageAnswered();
  const stage = document.createElement("div");
  stage.style.height = "100%";
  mount.append(stage);
  const root = createRoot(stage);
  const state = { speed: look.speed };
  const draw = () => root.render(<ArcBackground {...look} speed={state.speed} />);

  const freeze = () => {
    const live = stage.querySelector("canvas");
    const still = document.createElement("canvas");
    const ctx = still.getContext("2d");
    if (!live || !ctx) return;
    still.width = live.width;
    still.height = live.height;
    ctx.drawImage(live, 0, 0);
    still.style.cssText = "display:block;width:100%;height:100%;object-fit:cover";
    still.style.filter = live.style.filter;
    root.unmount();
    stage.replaceWith(still);
    mount.dataset.state = "settled";
  };

  draw();
  if (reduceMotion) {
    gsap.delayedCall(0.3, freeze);
    return;
  }
  gsap
    .timeline()
    .from(mount, { yPercent: 25, autoAlpha: 0, duration: 1.6, ease: "power3.out" })
    .to(state, { speed: 0, duration: SETTLE_SECONDS, ease: "power1.out", onUpdate: draw }, DRIFT_SECONDS)
    .call(freeze, undefined, ">0.1");
}

const mount = document.getElementById("hero-arc");
if (mount) void startArc(mount);
