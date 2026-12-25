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
  const modest = modestDevice();
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: modest ? "default" : "high-performance",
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
  const field = accretion(modest);
  const { group, uniforms } = field;
  scene.add(group);
  let glass = skipIntro ? null : makeGlass(innerWidth / innerHeight, random);
  if (glass) scene.add(glass);
  const board = document.querySelector<HTMLElement>(".board")!;
  const skills = document.getElementById("Skills")!;
  const contact = document.getElementById("Contact")!;
  const slot = document.getElementById("valorant")!;
  let badge: ReturnType<typeof rankPortal> | undefined;
  const overloaded = framePressure();
  let particleBudget = modest ? 0.7 : 1,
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
  const reader = document.querySelector<HTMLDialogElement>("dialog.reader");
  const near = new Set<Element>();
  let stop: (() => void) | undefined,
    pending = 0,
    nextPaint = 0;
  const schedule = () => {
    if (!stop && !closed && !reader?.open) stop = onFrame(tick);
  };
  function sleep() {
    stop?.();
    stop = undefined;
    nextPaint = pending = 0;
  }
  function measure() {
    const rect = board.getBoundingClientRect();
    const end = contact.getBoundingClientRect();
    const gem = slot.getBoundingClientRect();
    atEnd = end.top < h + 80;
    const copyEdge =
      w <= 740 || atEnd ? 0 : skills.getBoundingClientRect().right;
    const showRank = gem.bottom > -48 && gem.top < h + 48;
    active = (rect.bottom > -100 && rect.top < h + 100) || atEnd;
    if (glass || atEnd || showRank) resolution(h, 0);
    else if (active) {
      // The keyboard dust fades to zero at the board's vertical edges.
      // Move a fixed-height strip with the board, leaving room for the
      // outermost grains. Scrolling never reallocates the strip.
      const height = Math.min(h, Math.ceil(rect.height) + 12);
      const top = Math.round(rect.top + (rect.height - height) / 2);
      resolution(height, T.MathUtils.clamp(top, 0, h - height));
    }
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
    const gutter = T.MathUtils.smoothstep(scroll, 0, h * 0.7);
    uniforms.clearZone.value.set(
      w <= 740 || atEnd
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
      Math.min(
        field.dust.attributes.position.count,
        Math.round(
          (atEnd ? Math.max(0.78, particleBudget) : particleBudget) *
            (atEnd
              ? radius * h * 22
              : T.MathUtils.clamp(radius * h * 58, 11000, 36000)),
        ),
      ),
    );
    dirty = false;
  }
  function resolution(cssHeight: number, top: number) {
    // Keep sharp edges even under load. Use a small amount of supersampling
    // for fine strands on 1x monitors and native pixels on high-DPI phones.
    const density = Math.max(cssHeight < h ? 1.5 : 1, devicePixelRatio);
    ratio = Math.max(
      1,
      Math.min(
        density,
        4,
        Math.sqrt((modest ? 4500000 : 8500000) / (w * cssHeight)),
      ),
    );
    const width = Math.round(w * ratio),
      height = Math.round(cssHeight * ratio),
      screenHeight = Math.round(h * ratio);
    canvas.style.height = cssHeight === h ? "" : cssHeight + "px";
    canvas.style.transform = top ? "translateY(" + top + "px)" : "";
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    // Retain the full camera projection and the text mask. WebGL measures
    // the viewport from the bottom of the cropped drawing buffer.
    const y = height + Math.round(top * ratio) - screenHeight;
    renderer.setViewport(0, y, width, screenHeight);
    uniforms.viewport.value.set(0, y, width, screenHeight);
  }
  let resizeTimer = 0;
  function resize() {
    w = canvas.clientWidth || innerWidth;
    h = document.documentElement.clientHeight || innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
    schedule();
  }
  // Mobile browser toolbars can resize the viewport on every scroll frame.
  // Keep the buffer stable during that movement. Orientations and width
  // changes still update immediately.
  function queueResize() {
    window.clearTimeout(resizeTimer);
    if (modest && canvas.clientWidth === w && !glass)
      resizeTimer = window.setTimeout(resize, 120);
    else resize();
  }
  function clearGlass() {
    if (!glass) return;
    scene.remove(glass);
    glass.geometry.dispose();
    glass.material.dispose();
    glass = null;
    dirty = true;
  }
  function tick(dt: number) {
    const changed = dirty;
    if (dirty) measure();
    if (!glass && !active && !badge?.visible) {
      if (!cleared) canvas.style.visibility = "hidden";
      cleared = true;
      sleep();
      return;
    }
    if (cleared) canvas.style.visibility = "";
    cleared = false;
    // Preserve every input, scroll, fracture and portal frame. Only the very
    // slow unattended dust needs a lower cadence on touch and small GPUs.
    if (!glass && particleBudget > 0.58 && overloaded(dt)) {
      particleBudget = Math.max(0.58, particleBudget * 0.82);
      dirty = true;
    }
    pending += dt;
    const idle =
      (modest || particleBudget < 0.7) &&
      !glass &&
      !changed &&
      !badge?.moving &&
      energy < 0.04 &&
      uniforms.power.value < 0.04 &&
      time > 0.5;
    if (idle) {
      nextPaint -= dt;
      if (nextPaint > 0.0006) return;
      nextPaint = Math.max(0, nextPaint + 1 / (atEnd || !active ? 30 : 48));
    } else nextPaint = 0;
    dt = pending;
    pending = 0;
    if (glass && armed) {
      fracture += dt / 1.15;
      glass.material.uniforms.time.value = fracture;
      if (fracture >= 0.96) {
        clearGlass();
        finish();
      }
    }
    const day = document.documentElement.dataset.theme === "light" ? 1 : 0;
    if (badge?.visible) {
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
    if (glass && !armed) sleep();
  }
  function onScroll() {
    if (!near.size && !glass) return;
    const current = window.scrollY;
    impulse = T.MathUtils.clamp(
      impulse + (scroll - current) * 0.00026,
      -0.11,
      0.11,
    );
    scroll = current;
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
  function refresh() {
    dirty = true;
    schedule();
  }
  // No layout reads per scroll event through the middle of the page.
  const visibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) near.add(entry.target);
        else near.delete(entry.target);
      }
      scroll = window.scrollY;
      refresh();
    },
    { rootMargin: "160px 0px" },
  );
  for (const element of [board, slot, contact]) visibility.observe(element);
  const modal = new MutationObserver(() => {
    if (reader?.open) sleep();
    else refresh();
  });
  if (reader)
    modal.observe(reader, { attributes: true, attributeFilter: ["open"] });
  const observer = new ResizeObserver(refresh);
  observer.observe(document.body);
  observer.observe(board);
  window.addEventListener("resize", queueResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", aim, { passive: true });
  document.addEventListener("pointerleave", center);
  window.addEventListener("skillpulse", pulse);
  window.addEventListener("themechange", refresh);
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
      visibility.disconnect();
      modal.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", queueResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", aim);
      document.removeEventListener("pointerleave", center);
      window.removeEventListener("skillpulse", pulse);
      window.removeEventListener("themechange", refresh);
      clearGlass();
      canvas.style.height = canvas.style.transform = "";
      field.dispose();
      badge?.dispose();
      renderer.dispose();
    },
  };
}
