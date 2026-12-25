import { Group, PerspectiveCamera, Scene, MathUtils } from "three";
import {
  CSS3DObject,
  CSS3DRenderer,
} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { play } from "./timeline";
import { modestDevice } from "./quality";

// CSS3DRenderer keeps the artwork on the same type and fabric as the shelf.
// All the boards and leaves rotate around the book's local spine.
export function openVolume(
  layer: HTMLElement,
  spread: HTMLElement,
  source: DOMRect | undefined,
  finish: () => void,
) {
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
  const rect = spread.getBoundingClientRect();
  const single = w <= 900;
  const width = rect.width / (single ? 1 : 2);
  const height = Math.min(rect.height, single ? h * 0.68 : h * 0.86);
  // The printed cover keeps its original proportions while facing the
  // reader. Expand to the two-page layout as the hinge turns away.
  const faceWidth = Math.min(width, height * 0.7);
  const endX = rect.left - w / 2 + (single ? 0 : width),
    endY = h / 2 - rect.top - height / 2;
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
  const stop = play(
    1.06,
    (t) => {
      // Let the illustrated face settle square to the camera before the
      // hinge moves. Anchor the spine rather than rotating around the title.
      const lift = smoothstep(t, 0, 0.32);
      const release = smoothstep(t, 0.41, 0.8);
      const size = lerp(startScale, 1, lift);
      const aspect = lerp(faceWidth / width, 1, smoothstep(t, 0.48, 0.71));
      const tilt = -0.5 * (1 - lift);
      const center = lerp(fromX, endX + (single ? width / 2 : 0), lift);
      book.position.set(
        center -
          width *
            aspect *
            0.5 *
            size *
            Math.cos(tilt) *
            (single ? 1 : 1 - release),
        lerp(fromY, endY, lift),
        0,
      );
      book.scale.set(size * aspect, size, size);
      book.rotation.set(0.085 * (1 - lift), tilt, 0.035 * (1 - lift));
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
      if (t >= 0.84) layer.style.opacity = String(1 - smoothstep(t, 0.84, 1));
      // Rasterize the spread during the pause on the front cover. The
      // first visible page turn can then reuse that surface until it lands.
      if (t >= 0.32)
        spread.style.opacity = String(
          Math.max(1 / 255, smoothstep(t, 0.74, 0.96)),
        );
      view.render(scene, camera);
    },
    finish,
  );
  return () => {
    stop();
    view.domElement.remove();
    spread.style.opacity = "";
    layer.style.opacity = "";
  };
}
