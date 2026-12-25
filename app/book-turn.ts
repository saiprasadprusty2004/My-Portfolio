import { Group, PerspectiveCamera, Scene, MathUtils } from "three";
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { play } from "./timeline";
import { modestDevice } from "./quality";

// The camera is fixed for a turn. CSS3DRenderer handles its perspective
// and DOM placement. Its object transform flips the local Y axis for CSS.
function projection(face: CSS3DObject) {
  const m = face.matrixWorld.elements.slice();
  for (let i = 4; i < 8; i++) m[i] = -m[i];
  return "translate(-50%,-50%) matrix3d(" + m.join(",") + ")";
}

// CSS3DRenderer keeps the artwork on the same type and fabric as the shelf.
// All the boards and leaves rotate around the book's local spine.
export function prepareVolume(
  layer: HTMLElement,
  spread: HTMLElement,
  source: DOMRect | undefined,
  openness: { current: number },
  slot: HTMLButtonElement | undefined,
  idle = false,
) {
  const closing = !!slot;
  const initial = closing ? openness.current : 0;
  const veil = layer.parentElement!.querySelector<HTMLElement>(".readerVeil")!;
  const bar = layer.parentElement!.querySelector<HTMLElement>(".readerBar")!;
  const view = new CSS3DRenderer();
  const scene = new Scene(),
    book = new Group();
  const w = innerWidth,
    h = innerHeight;
  const distance = Math.max(1450, w * 1.45);
  const camera = new PerspectiveCamera(
    (2 * Math.atan(h / (2 * distance)) * 180) / Math.PI,
    w / h,
    0.1,
    distance * 2,
  );
  camera.position.z = distance;
  view.setSize(w, h);
  scene.add(book);
  // A swipe or search may have selected a book on another shelf. Bring that
  // shelf into view while the reader is still opaque, then measure just once.
  let target = slot?.getBoundingClientRect();
  if (slot && target && (target.top < 80 || target.bottom > h - 6)) {
    if (idle) return;
    slot.scrollIntoView({ block: "center", behavior: "instant" });
    target = slot.getBoundingClientRect();
  }
  if (target && initial >= 0.42) source = target;
  const rect = spread.getBoundingClientRect();
  const single = w <= 900;
  const width = rect.width / (single ? 1 : 2);
  const height = Math.min(rect.height, single ? h * 0.68 : h * 0.86);
  // The printed cover keeps its original proportions while facing the
  // reader. Expand to the two-page layout as the hinge turns away.
  const faceWidth = Math.min(width, height * 0.7);
  const endX = rect.left - w / 2 + (single ? 0 : width),
    endY =
      h / 2 -
      (closing ? MathUtils.clamp(rect.top, 0, h - height) : rect.top) -
      height / 2;
  const startScale = source
    ? MathUtils.clamp(source.height / height, 0.29, 0.62)
    : 0.36;
  const fromX = source
    ? MathUtils.clamp(
        source.left + source.width / 2 - w / 2,
        (faceWidth * startScale - w) / 2,
        (w - faceWidth * startScale) / 2,
      )
    : 0;
  const fromY = source
    ? MathUtils.clamp(h / 2 - source.top - source.height / 2, -h * 0.4, h * 0.4)
    : 0;
  const art = layer
    .querySelector<HTMLElement>(".coverArt")!
    .cloneNode(true) as HTMLElement;
  function leaf(type: string, index: number) {
    const pivot = new Group();
    const panel = type === "coverArt" ? art : document.createElement("div");
    panel.className = type;
    panel.style.setProperty(
      "--binding",
      art.style.getPropertyValue("--binding"),
    );
    const inset = type === "leafPaper" ? 6 : 0;
    panel.style.width = (panel === art ? faceWidth : width - inset) + "px";
    panel.style.height = height - inset * 2 + "px";
    const face = new CSS3DObject(panel);
    if (panel === art) face.scale.x = width / faceWidth;
    face.position.set((width - inset) / 2, 0, index * 2);
    pivot.add(face);
    book.add(pivot);
    return pivot;
  }
  // The right-hand block and back board never move relative to each
  // other. Their shared edge is painted on the same surface.
  const title = leaf("leafPaper", -2);
  (title.children[0] as CSS3DObject).element.classList.add("titlePage");
  const inscription = document.createElement("div");
  inscription.className = "inscription";
  inscription.textContent = art.querySelector("strong")!.textContent;
  (title.children[0] as CSS3DObject).element.append(inscription);
  const modest = modestDevice();
  const pages = modest
    ? [leaf("leafPaper", 1)]
    : [leaf("leafPaper", 0), leaf("leafPaper", 1)];
  const cover = leaf("coverArt", 2);
  // Reuse the actual lettering, colour, tooling and saved marker. The spine
  // is perpendicular to the cover, with its front edge on the hinge.
  const landingScale = target ? target.height / height : startScale;
  const thickness = target ? target.width / landingScale : 0;
  const dockX = target ? target.left + target.width / 2 - w / 2 : fromX;
  const dockY = target ? h / 2 - target.top - target.height / 2 : fromY;
  let spine: CSS3DObject | undefined;
  if (slot && target) {
    const original = slot.querySelector<HTMLElement>(".spine")!;
    const edge = original.cloneNode(true) as HTMLElement;
    const style = getComputedStyle(original);
    for (const name of ["--binding", "--offset", "--tooled"])
      edge.style.setProperty(name, style.getPropertyValue(name));
    edge.style.width = target.width + "px";
    edge.style.height = target.height + "px";
    spine = new CSS3DObject(edge);
    spine.scale.setScalar(1 / landingScale);
    spine.rotation.y = -Math.PI / 2;
    spine.position.z = 4 - thickness / 2;
    book.add(spine);
  }
  // The seal releases a spiral of fine gold dust as the first leaf turns.
  const sparks = Array.from({ length: modest ? 4 : 9 }, (_, i) => {
    const element = document.createElement("span");
    element.className = "sealSpark";

    const spark = new CSS3DObject(element);
    scene.add(spark);
    return spark;
  });
  const { smoothstep, lerp } = MathUtils;
  const duration = closing ? Math.max(0.16, 0.86 * initial) : 1.06;
  const alpha = new Map<HTMLElement, number>();
  const position = (progress: number) => {
    // Reverse from the last drawn pose if Back was pressed mid-turn.
    const t = closing ? initial * (1 - progress) : progress;
    const dock = closing ? 1 - smoothstep(t, 0, Math.min(initial, 0.42)) : 0;
    // Let the illustrated face settle square to the camera before the
    // hinge moves. Anchor the spine rather than rotating around the title.
    const lift = smoothstep(t, 0, 0.32);
    const release = smoothstep(t, 0.41, 0.8);
    const size = lerp(lerp(startScale, 1, lift), landingScale, dock);
    const aspect = lerp(faceWidth / width, 1, smoothstep(t, 0.48, 0.71));
    const angle = closing ? 1 - smoothstep(t, 0, Math.min(initial, 0.31)) : 0;
    const tilt = lerp(
      -0.5 * (1 - lift),
      Math.PI / 2 - Math.atan(dockX / distance),
      angle,
    );
    const center = lerp(
      lerp(fromX, endX + (single ? width / 2 : 0), lift),
      dockX,
      dock,
    );
    if (spine) alpha.set(spine.element, angle > 0 ? 1 : 0);
    book.position.set(
      center +
        (thickness / 2 - 4) * size * Math.sin(tilt) * angle -
        width *
          aspect *
          0.5 *
          size *
          Math.cos(tilt) *
          (single ? 1 : 1 - release),
      lerp(lerp(fromY, endY, lift), dockY, dock) +
        height * 0.065 * Math.sin(dock * Math.PI),
      0,
    );
    if (angle > 0) {
      // Keep the outside corners in frame when returning to an end slot.
      const reach = size * width * aspect * Math.max(0, Math.cos(tilt));
      const edge = size * thickness * Math.sin(tilt);
      const limit = w / 2 - 9;
      book.position.x = MathUtils.clamp(
        book.position.x,
        -limit + edge,
        limit - reach,
      );
    }
    book.scale.set(size * aspect, size, size);
    book.rotation.set(
      0.085 * (1 - lift) * (1 - dock),
      tilt,
      0.035 * (1 - lift) * (1 - dock),
    );
    cover.rotation.y = -Math.PI * smoothstep(t, 0.42, 0.91);
    pages.forEach((page, i) => {
      page.rotation.y =
        -Math.PI * smoothstep(t, 0.49 - 0.044 * i, 0.98 - 0.036 * i);
    });
    const bloom = smoothstep(t, 0.17, 0.95);
    const strength = Math.sin(Math.PI * bloom);
    sparks.forEach((spark, i) => {
      const a = i * 2.39996 + bloom * (i % 2 ? 1.6 : -1.2);
      const distance = 0.12 + (i % 5) * 0.06 + bloom * 0.83;
      spark.position.set(
        book.position.x +
          width *
            book.scale.x *
            (0.44 * (1 - release) + Math.cos(a) * distance),
        book.position.y +
          height * (Math.sin(a) * distance * 0.56 + 0.16 * bloom),
        100 + 65 * Math.sin(a),
      );
      spark.rotation.z = a * 0.35;
      // Avoid a singular matrix at either end of the track.
      spark.scale.setScalar(
        Math.max(0.00001, strength * (0.36 + (i % 4) * 0.21)),
      );
    });
    if (slot) {
      const land = 1 - smoothstep(t, 0, Math.min(initial, 0.065));
      alpha.set(slot, land);
      alpha.set(veil, smoothstep(1 - progress, 0.18, 0.57));
      alpha.set(bar, smoothstep(1 - progress, 0.73, 1));
      alpha.set(layer, (1 - land) * (1 - smoothstep(t, 0.84, 1)));
    } else alpha.set(layer, 1 - smoothstep(t, 0.84, 1));
    // Rasterize the spread during the pause on the front cover. The
    // first visible page turn can then reuse that surface until it lands.
    alpha.set(
      spread,
      Math.max(closing || t < 0.32 ? 0 : 1 / 255, smoothstep(t, 0.74, 0.96)),
    );
    return t;
  };
  const draw = (progress: number) => {
    openness.current = position(progress);
    alpha.forEach((value, el) => (el.style.opacity = String(value)));
    view.render(scene, camera);
  };
  const timing = { duration: duration * 1000, fill: "both" as const };
  const effects: KeyframeEffect[] = [];
  let paperFade: KeyframeEffect | undefined;
  if (
    modest &&
    typeof KeyframeEffect === "function" &&
    typeof Animation === "function"
  ) {
    // Bake the same Three.js poses into compositor tracks. The browser
    // interpolates between them at display refresh, even if layout or
    // a shader compile occupies the main thread.
    // Build the initial DOM tree offscreen. An idle return can attach it
    // directly on tap without another traversal or any intermediate paints.
    position(0);
    view.render(scene, camera);
    const poses = new Map<CSS3DObject, string[]>();
    scene.traverse((node) => {
      if (node instanceof CSS3DObject) poses.set(node, []);
    });
    const fades = new Map<HTMLElement, number[]>();
    alpha.forEach((_, el) => fades.set(el, []));
    const count = Math.ceil(duration * 72);
    for (let i = 0; i <= count; i++) {
      if (i) {
        position(i / count);
        scene.updateMatrixWorld();
      }
      poses.forEach((track, face) => track.push(projection(face)));
      fades.forEach((track, el) => track.push(alpha.get(el)!));
    }
    poses.forEach((transform, face) =>
      effects.push(new KeyframeEffect(face.element, { transform }, timing)),
    );
    fades.forEach((opacity, el) => {
      const fade = new KeyframeEffect(el, { opacity }, timing);
      if (closing || el !== spread) effects.push(fade);
      else paperFade = fade;
    });
  }
  function matches(book: HTMLButtonElement | undefined) {
    if (
      !target ||
      !book ||
      book !== slot ||
      innerWidth !== w ||
      innerHeight !== h
    )
      return false;
    const current = spread.getBoundingClientRect();
    const end = book.getBoundingClientRect();
    return (
      current.top === rect.top &&
      current.left === rect.left &&
      current.width === rect.width &&
      current.height === rect.height &&
      end.top === target.top &&
      end.left === target.left &&
      end.width === target.width &&
      end.height === target.height
    );
  }
  function start(finish: () => void, prime: () => void) {
    layer.append(view.domElement);
    let landingFrame = 0;
    const landed = () => {
      // Present the landed spine before dialog.close() restores focus.
      if (closing) landingFrame = requestAnimationFrame(finish);
      else finish();
    };
    let stop: () => void;
    if (effects.length) {
      openness.current = initial;
      const launch = (effect: KeyframeEffect) => {
        const animation = new Animation(effect, document.timeline);
        animation.play();
        return animation;
      };
      const tracks = effects.map(launch);
      const clock = tracks[0];
      // Don't rasterize a second screen of paper at the same time as the
      // binding. Enrol the spread on the same clock once the cover is up.
      // Render the model's first demand frame behind the opaque cover.
      const paper = !paperFade
        ? 0
        : window.setTimeout(() => {
            const fade = launch(paperFade!);
            if (clock.startTime !== null) fade.startTime = clock.startTime;
            tracks.push(fade);
          }, timing.duration * 0.29);
      const demo = closing
        ? 0
        : window.setTimeout(prime, timing.duration * 0.43);
      clock.onfinish = landed;
      stop = () => {
        window.clearTimeout(paper);
        window.clearTimeout(demo);
        // Escape can reverse the turn between frames.
        if (!closing && openness.current !== 1)
          openness.current = Math.min(
            1,
            Number(clock.currentTime) / timing.duration,
          );
        clock.onfinish = null;
        tracks.forEach((track) => track.cancel());
      };
    } else stop = play(duration, draw, landed);
    return () => {
      cancelAnimationFrame(landingFrame);
      stop();
      view.domElement.remove();
      spread.style.opacity = "";
      layer.style.opacity = "";
      if (slot) {
        slot.style.opacity = "";
        veil.style.opacity = bar.style.opacity = "";
      }
    };
  }
  return { start, matches };
}
