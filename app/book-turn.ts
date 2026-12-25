import { Group, PerspectiveCamera, Scene, MathUtils } from "three";
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { play } from "./timeline";
import { modestDevice } from "./quality";

// CSS3DRenderer keeps the artwork on the same type and fabric as the shelf.
// All the boards and leaves rotate around the book's local spine.
export function turnVolume(
  layer: HTMLElement,
  spread: HTMLElement,
  source: DOMRect | undefined,
  finish: () => void,
  openness: { current: number },
  slot?: HTMLButtonElement,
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
    slot.style.opacity = "0";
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
  layer.append(view.domElement);
  let landingFrame = 0;
  const stop = play(
    closing ? Math.max(0.16, 0.86 * initial) : 1.06,
    (progress) => {
      // Reverse from the last drawn pose if Back was pressed mid-turn.
      const t = closing ? initial * (1 - progress) : progress;
      openness.current = t;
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
      if (spine) spine.visible = angle > 0;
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
        spark.scale.setScalar(strength * (0.36 + (i % 4) * 0.21));
      });
      if (slot) {
        const land = 1 - smoothstep(t, 0, Math.min(initial, 0.065));
        slot.style.opacity = String(land);
        veil.style.opacity = String(smoothstep(t / initial, 0.18, 0.57));
        bar.style.opacity = String(smoothstep(t / initial, 0.73, 1));
        layer.style.opacity = String((1 - land) * (1 - smoothstep(t, 0.84, 1)));
      } else if (t >= 0.84)
        layer.style.opacity = String(1 - smoothstep(t, 0.84, 1));
      // Rasterize the spread during the pause on the front cover. The
      // first visible page turn can then reuse that surface until it lands.
      if (closing || t >= 0.32)
        spread.style.opacity = String(
          Math.max(closing ? 0 : 1 / 255, smoothstep(t, 0.74, 0.96)),
        );
      view.render(scene, camera);
    },
    () => {
      // Let the browser present the landed spine before dialog.close()
      // restores focus and synchronously lays out the page underneath.
      if (closing) landingFrame = requestAnimationFrame(finish);
      else finish();
    },
  );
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
