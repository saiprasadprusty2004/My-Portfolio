import { onFrame } from "./timeline";
import * as T from "three";
import { makeGlass } from "./glass";
import { rankPortal } from "./medal";
import { accretion } from "./accretion";
import { modestDevice, framePressure } from "./quality";

export function startMagic(
  canvas: HTMLCanvasElement,
  finish: () => void,
  skipIntro: boolean,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(
    (2 * Math.atan(1 / 6) * 180) / Math.PI,
    1,
    0.1,
    20,
  );
  camera.position.z = 6;
  let seed = 46;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const field = accretion();
  const { group, uniforms } = field;
  scene.add(group);
  let glass = skipIntro ? null : makeGlass(innerWidth / innerHeight, random);
  if (glass) scene.add(glass);
  const board = document.querySelector<HTMLElement>(".board")!;
  const skills = document.getElementById("Skills")!;
  const contact = document.getElementById("Contact")!;
  const slot = document.getElementById("valorant")!;
  let badge: ReturnType<typeof rankPortal> | undefined;
  const modest = modestDevice();
  const overloaded = framePressure();
  let quality = modest ? 0.7 : 1,
    w = 0,
    h = 0,
    ratio = 1,
    time = 0,
    fracture = 0,
    armed = skipIntro,
    closed = false,
    cleared = false;
  let active = true,
    dirty = true,
    tilt = 0,
    impulse = 0,
    energy = 0,
    scroll = window.scrollY;
  const pointer = new T.Vector2(),
    target = new T.Vector2();
  let anchorX = 0,
    anchorY = 0,
    radius = 1,
    scale = 1,
    atEnd = false;
  let stop: (() => void) | undefined;
  const schedule = () => {
    if (!stop && !closed) stop = onFrame(tick);
  };
  function sleep() {
    stop?.();
    stop = undefined;
  }
  function measure() {
    const rect = board.getBoundingClientRect();
    const end = contact.getBoundingClientRect();
    const gem = slot.getBoundingClientRect();
    atEnd = end.top < h + 80;
    // Keep the slow, fine contact particles at display density even when
    // the intro has reduced the resolution of its full-screen effects.
    resolution(
      atEnd
        ? Math.max(
            1,
            Math.min(
              devicePixelRatio,
              3,
              Math.sqrt((modest ? 2100000 : 3650000) / (w * h)),
            ),
          )
        : Math.min(
            devicePixelRatio,
            1.3 * quality,
            Math.sqrt(1050000 / (w * h)) * quality,
          ),
    );
    const showRank = gem.bottom > -48 && gem.top < h + 48;
    if (showRank && !badge) {
      badge = rankPortal(slot);
      scene.add(badge.group);
    }
    if (badge) {
      badge.group.visible = showRank;
      badge.group.position.set(
        (gem.x * 2 + gem.width - w) / h,
        1 - (gem.y * 2 + gem.height) / h,
        0,
      );
      badge.measure(gem, h, ratio);
    }
    active = (rect.bottom > -100 && rect.top < h + 100) || atEnd;
    const box = atEnd ? end : rect;
    anchorX = ((box.x + box.width * 0.5 - w * 0.5) * 2) / h;
    anchorY =
      1 - ((box.y + box.height * (atEnd && w <= 740 ? 0.535 : 0.5)) * 2) / h;
    radius =
      (atEnd ? Math.min(w * 0.94, 860) : Math.min(box.width * 0.76, h * 0.76)) /
      h;
    scale = atEnd ? (box.height * 0.82) / (radius * h) : w <= 740 ? 0.83 : 0.92;
    // The keyboard's canvas overhangs its grid column. Fade the dust at
    // the text edge instead, especially when the Skills buttons wrap.
    const copyEdge = skills.getBoundingClientRect().right;
    const gutter = T.MathUtils.smoothstep(scroll, 0, h * 0.7);
    uniforms.clearZone.value.set(
      matchMedia("(max-width: 740px)").matches
        ? -1.25
        : T.MathUtils.lerp(
            (rect.left * 2) / w - 1.1,
            (copyEdge * 2) / w - 1,
            gutter,
          ),
      anchorY,
      Math.min(rect.height / h, radius * 1.18),
    );
    uniforms.footer.value = atEnd ? 1 : 0;
    field.light.visible = !atEnd;
    uniforms.pixel.value = atEnd
      ? ratio
      : ratio * T.MathUtils.clamp((radius * h) / 486, 0.79, 1.12);
    field.dust.setDrawRange(
      0,
      Math.round(
        (atEnd ? Math.max(0.78, quality) : quality) *
          (atEnd
            ? radius * h * 22
            : T.MathUtils.clamp(radius * h * 58, 11000, 36000)),
      ),
    );
    dirty = false;
  }
  function resolution(next: number) {
    ratio = next;

    const width = Math.round(w * ratio),
      height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    uniforms.bufferSize.value.set(width, height);
  }
  function resize() {
    w = canvas.clientWidth || innerWidth;
    h = canvas.clientHeight || innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
    schedule();
  }
  function clearGlass() {
    if (!glass) return;
    scene.remove(glass);
    glass.geometry.dispose();
    glass.material.dispose();
    glass = null;
  }
  function tick(dt: number) {
    if (dirty) measure();
    if (!glass && !active && !badge?.group.visible) {
      if (!cleared) renderer.clear();
      cleared = true;
      sleep();
      return;
    }
    cleared = false;
    if (glass && armed) {
      fracture += dt / 1.15;
      glass.material.uniforms.time.value = fracture;
      if (fracture >= 0.96) {
        clearGlass();
        finish();
      }
    }
    if (!glass && quality > 0.58 && overloaded(dt)) {
      quality = Math.max(0.58, quality * 0.82);
      dirty = true;
    }
    const day = document.documentElement.dataset.theme === "light" ? 1 : 0;
    if (badge?.group.visible) {
      badge.update(dt, day);
    }
    // Warm both particle and light shaders while the opening canvas is hidden.
    group.visible = active && (!glass || !armed);
    if (group.visible) {
      time += dt;
      pointer.lerp(target, 1 - Math.exp(-dt * 4.5));
      tilt = T.MathUtils.damp(tilt, impulse, 13, dt);
      impulse *= Math.exp(-dt * 5);
      uniforms.power.value = T.MathUtils.damp(
        uniforms.power.value,
        energy,
        18,
        dt,
      );
      energy *= Math.exp(-dt * 3);
      if (atEnd) {
        group.position.set(anchorX, anchorY, 0);
        group.rotation.set(0, 0, 0);
      } else {
        group.position.set(
          anchorX + pointer.x * Math.min(radius * 0.05, 0.035),
          anchorY + pointer.y * Math.min(radius * 0.043, 0.04),
          0,
        );
        group.rotation.set(
          0.09 * pointer.y,
          0.12 * pointer.x,
          tilt + pointer.y * 0.052,
        );
      }
      group.scale.set(radius, radius * scale, 1);
      uniforms.time.value = time;
      uniforms.reveal.value = skipIntro
        ? 1
        : T.MathUtils.smoothstep(time, 0, 0.49);
      uniforms.day.value = day;
    }
    renderer.render(scene, camera);
    if (
      glass &&
      armed &&
      canvas.dataset.phase === "opening" &&
      document.documentElement.dataset.pane
    ) {
      delete document.documentElement.dataset.pane;
    }
    if (glass ? !armed : !active && !badge?.group.visible) sleep();
  }
  function onScroll() {
    impulse = T.MathUtils.clamp(
      impulse + (scroll - window.scrollY) * 0.00026,
      -0.11,
      0.11,
    );
    scroll = window.scrollY;
    dirty = true;
    schedule();
  }
  function aim(e: PointerEvent) {
    target.set((e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
  }
  function center() {
    target.set(0, 0);
  }
  function pulse() {
    energy = 1;
    schedule();
  }
  const observer = new ResizeObserver(() => {
    dirty = true;
    schedule();
  });
  observer.observe(document.body);
  observer.observe(board);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", aim, { passive: true });
  document.addEventListener("pointerleave", center);
  window.addEventListener("skillpulse", pulse);
  resize();
  // Compile and draw the intact pane before the reveal clock starts.
  if (glass) tick(0);
  return {
    skip() {
      clearGlass();
      finish();
      schedule();
    },
    reveal() {
      if (armed) return;
      armed = true;

      schedule();
    },
    dispose() {
      closed = true;
      sleep();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", aim);
      document.removeEventListener("pointerleave", center);
      window.removeEventListener("skillpulse", pulse);
      clearGlass();
      field.dispose();
      badge?.dispose();
      renderer.dispose();
    },
  };
}
