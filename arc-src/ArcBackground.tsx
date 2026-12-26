import { useSyncExternalStore } from "react";
import { PredictiveArcCanvas } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(onChange: () => void) {
  motionQuery.addEventListener("change", onChange);
  return () => motionQuery.removeEventListener("change", onChange);
}

type Props = { speed?: number; spacing?: number; dotSize?: number; archHeight?: number; brightness?: number; hue?: number };

export function ArcBackground({ speed = 1, ...rest }: Props) {
  // The component has no reduced-motion handling, so hold it still ourselves.
  const reduceMotion = useSyncExternalStore(subscribe, () => motionQuery.matches);
  return <PredictiveArcCanvas {...rest} speed={reduceMotion ? 0 : speed} />;
}
