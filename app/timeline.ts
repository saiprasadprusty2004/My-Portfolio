import { CubicInterpolant } from "three/src/math/interpolants/CubicInterpolant.js";
import { LinearInterpolant } from "three/src/math/interpolants/LinearInterpolant.js";
import { smoothstep } from "three/src/math/MathUtils.js";
import { modestDevice } from "./quality";

// All short timelines share one display callback. Keep fractional time on
// displays faster than 144 Hz, and never catch up after a background tab.
type Tick = (seconds: number) => void;
const active = new Set<Tick>();
let frame = 0,
  previous = 0,
  due = 0;
const interval = 1000 / 144;
function draw(now: number) {
  frame = 0;
  if (document.hidden) return;
  if (now >= due - 0.6) {
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    due = (previous && now - due < interval ? due : now) + interval;
    previous = now;
    active.forEach((fn) => fn(dt));
  }
  if (active.size && !frame) frame = requestAnimationFrame(draw);
}
function resume() {
  previous = due = 0;
  if (!document.hidden && active.size && !frame)
    frame = requestAnimationFrame(draw);
}
export function onFrame(fn: Tick) {
  active.add(fn);
  if (active.size === 1) {
    document.addEventListener("visibilitychange", resume);
    resume();
  }
  return () => {
    active.delete(fn);
    if (!active.size) {
      cancelAnimationFrame(frame);
      frame = 0;
      document.removeEventListener("visibilitychange", resume);
    }
  };
}

let ambientResume = 0;
export function pauseAmbient(ms: number) {
  ambientResume = Math.max(ambientResume, performance.now() + ms);
}

// Distant stars move only a few pixels per second. Batch their SVG writes
// independently so book, scroll and input frames retain the full budget.
export function onAmbientFrame(fn: Tick) {
  const period = 1 / (modestDevice() ? 24 : 48);
  let due = 0,
    elapsed = 0;
  return onFrame((dt) => {
    if (performance.now() < ambientResume) return;
    elapsed += dt;
    due -= dt;
    if (due > 0.0006) return;
    due = Math.max(0, due + period);
    fn(elapsed);
    elapsed = 0;
  });
}

export function curve(times: number[], values: number[], linear = false) {
  const Interpolator = linear ? LinearInterpolant : CubicInterpolant;
  const track = new Interpolator(
    Float32Array.from(times),
    Float32Array.from(values),
    1,
  );
  return (t: number) => track.evaluate(t)[0];
}

const progress = curve([0, 1], [0, 1], true);
export function play(
  seconds: number,
  update: (progress: number) => void,
  done?: () => void,
  start = 0,
) {
  let elapsed = start * seconds;
  update(start);
  const stop = onFrame((dt) => {
    elapsed += dt;
    const p = progress(elapsed / seconds);
    update(p);
    if (p === 1) {
      stop();
      done?.();
    }
  });
  return stop;
}
export const ease = (t: number) => smoothstep(t, 0, 1);
