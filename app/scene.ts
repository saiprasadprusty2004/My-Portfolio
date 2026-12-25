import { woodVertex, woodFragment } from "./maple";
import * as T from "three";
import keycap from "./keycap.json";
import { createKeyWell, caseTrim } from "./key-well";
import { skills, shortcuts, keyOrder, keyRows, columns } from "./data";
import keyprints from "./keyprints.json";
import { createKeyInput, inKeyboardArea, isTypingTarget } from "./input";
import { onFrame } from "./timeline";
import { modestDevice, framePressure } from "./quality";

function surface({ positions, faces }: ReturnType<typeof caseTrim>) {
  const indices: number[] = [];
  for (const face of faces)
    for (let i = 2; i < face.length; i++)
      indices.push(face[0], face[i - 1], face[i]);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// The artwork ships in the versioned keyboard chunk. Each cap samples just
// its own print, independently of the number and arrangement of the keys.
async function loadPrints() {
  const loader = new T.TextureLoader();
  const prints: Record<string, string> = keyprints;
  return Promise.all(
    skills.map(async (skill) => {
      const svg = prints[skill];
      if (!svg) throw new Error("Missing key print for " + skill);
      const texture = await loader.loadAsync(
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
      );
      texture.anisotropy = 4;
      return texture;
    }),
  );
}

// Dimensions are in the GLB's key-width units.
export async function keyboard(
  canvas: HTMLCanvasElement,
  pick: (i: number) => void,
  sound: (down: boolean) => void,
) {
  const prints = await loadPrints();
  // A shared, indexed version of the original mould. No GLB parsing at startup.
  const cap = new T.BufferGeometry();
  const data = new T.InterleavedBuffer(new Int16Array(keycap.vertices), 6);
  cap.setAttribute(
    "position",
    new T.InterleavedBufferAttribute(data, 3, 0, true),
  );
  cap.setAttribute(
    "normal",
    new T.InterleavedBufferAttribute(data, 3, 3, true),
  );
  cap.setIndex(keycap.indices);
  const modest = modestDevice();
  const overloaded = framePressure();
  let quality = 1;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !modest,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 50);
  camera.position.set(-5.4, 9.65, 10.6);
  camera.lookAt(0, 0, 0);
  const pivot = new T.Group(),
    board = new T.Group();
  board.scale.y = 0.62;
  board.position.y = -0.42;
  pivot.add(board);
  scene.add(pivot);
  const maple = (
    tint: number,
    seed: number,
    grain: number,
    print?: T.Texture,
  ) =>
    new T.ShaderMaterial({
      side: T.DoubleSide,
      defines: print ? { PRINTED_KEY: 1 } : {},
      uniforms: {
        ...(print && {
          keyPrint: { value: print },
          ink: {
            value: new T.Color(
              [5, 12, 23].includes(seed) ? 0xfff5dc : 0x26211e,
            ),
          },
        }),
        base: { value: new T.Color(tint) },
        offset: { value: seed * 17.17 },
        weight: { value: grain },
        press: { value: 0 },
      },
      vertexShader: woodVertex,
      fragmentShader: woodFragment,
    });
  const pitch = 1.04468;
  const keysWidth = (columns - 1) * pitch + 1;
  const keysDepth = (keyRows.length - 1) * pitch + 1;
  const outerX = keysWidth / 2 + 0.3783,
    outerZ = keysDepth / 2 + 0.403;
  const well = createKeyWell(outerX, outerZ, keysWidth, keysDepth);
  board.add(
    new T.Mesh(surface(well.shell), maple(0xd59a60, 0, 1.1)),
    new T.Mesh(
      surface(well.plate),
      new T.MeshBasicMaterial({ color: 0x2c211d, side: T.DoubleSide }),
    ),
    new T.Mesh(
      surface(caseTrim(outerX - 0.057, outerZ - 0.057, 0.774, 0.282, 0.014)),
      new T.MeshBasicMaterial({ color: 0x865939, side: T.DoubleSide }),
    ),
    new T.Mesh(
      surface(caseTrim(outerX - 0.005, outerZ - 0.005, 0.12, 0.335, 0.034)),
      new T.MeshBasicMaterial({ color: 0x76432c, side: T.DoubleSide }),
    ),
  );
  // Recessed hardware at the four rounded corners.
  const screw = new T.CylinderGeometry(0.068, 0.063, 0.018, 16);
  const slot = new T.BoxGeometry(0.078, 0.012, 0.014);
  const steel = new T.MeshBasicMaterial({ color: 0x594237 });
  const slit = new T.MeshBasicMaterial({ color: 0xddbb8e });
  for (const x of [0.2 - outerX, outerX - 0.2])
    for (const z of [0.21 - outerZ, outerZ - 0.21]) {
      const fastener = new T.Mesh(screw, steel);
      fastener.position.set(x, 0.774, z);
      const line = new T.Mesh(slot, slit);
      line.position.y = 0.009;
      line.rotation.y = x * z * 0.11;
      fastener.add(line);
      board.add(fastener);
    }
  const accents: Record<number, number> = {
    0: 0xff5c24,
    5: 0x363945,
    6: 0xf5b043,
    11: 0xff6426,
    12: 0x373942,
    14: 0x9abdab,
    18: 0xadd0ba,
    22: 0x889bc4,
    23: 0x343746,
    24: 0xf5b043,
    26: 0xadd0ba,
    27: 0xff6426,
  };
  const keys = skills.map((name, i) => {
    const color =
      accents[i] ?? [0xf5debb, 0xf6e5c8, 0xe6c398, 0xf4dfbd][(i * 7) % 4];
    const slot = keyOrder.indexOf(i);
    const col = slot % columns,
      row = Math.floor(slot / columns);
    const mesh = new T.Mesh(
      cap,
      maple(color, i, i in accents ? 0.32 : 0.87, prints[i]),
    );
    mesh.name = String(i);
    mesh.position.set(
      (col - (columns - 1) / 2) * pitch,
      1.21117,
      (row - (keyRows.length - 1) / 2) * pitch,
    );
    board.add(mesh);
    return {
      nodeId: String(i),
      skill: {
        name,
        shortcut: (/\d/.test(shortcuts[i]) ? "Digit" : "Key") + shortcuts[i],
      },
      mesh,
      pressed: false,
      depth: 0,
      hold: 0,
    };
  });
  const input = createKeyInput(keys, columns);
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  const targets = keys.map((k) => k.mesh);
  const progress = () => T.MathUtils.clamp(scrollY / innerHeight, 0, 1.8);
  let rotation = progress(),
    visible = true,
    painted = false,
    stop: (() => void) | undefined;
  function draw(dt: number) {
    const target = progress();
    rotation = T.MathUtils.damp(rotation, target, 11, dt);
    let moving = Math.abs(target - rotation) > 0.0005;
    const blend = T.MathUtils.clamp((rotation - 0.84) / 0.32, 0, 1);
    const excess = rotation >= 1.16 ? rotation - 1 : 0.16 * blend * blend;
    const turn = rotation - excess;
    pivot.rotation.set(
      0.035 + 0.37 * turn + 0.375 * excess,
      -0.075 + 0.21 * turn - 0.7625 * excess,
      0.04 * (1 - turn),
    );
    for (const k of keys) {
      const dest = k.pressed || k.hold > 0 ? 1 : 0;
      k.hold = Math.max(0, k.hold - dt);
      k.depth = T.MathUtils.damp(k.depth, dest, k.pressed ? 53 : 34, dt);
      if (Math.abs(k.depth - dest) < 0.003) k.depth = dest;
      else moving = true;
      if (!k.pressed && dest === 1) moving = true;
      k.mesh.position.y = 1.21117 - 0.43 * k.depth;
      k.mesh.material.uniforms.press.value = k.depth;
    }
    if (moving && quality > 0.7 && overloaded(dt)) {
      quality = Math.max(0.7, quality * 0.84);
      renderer.setPixelRatio(density(canvas.clientWidth, canvas.clientHeight));
    }
    renderer.render(scene, camera);
    painted = true;
    if (!moving) {
      stop?.();
      stop = undefined;
    }
  }
  function wake() {
    if (visible && !stop) stop = onFrame(draw);
  }
  function density(w: number, h: number) {
    const native = Math.min(modest ? 2 : 3, Math.max(1.25, devicePixelRatio));
    const maxPixels = modest ? 490000 : 1350000;
    return Math.max(
      1,
      Math.min(native, Math.sqrt(maxPixels / (w * h))) * quality,
    );
  }
  let width = 0,
    height = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || (width === w && height === h)) return;
    width = w;
    height = h;
    const span = Math.max(10.1, (7.88 * w) / h);
    camera.left = -span / 2;
    camera.right = span / 2;
    camera.top = (span * h) / w / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setDrawingBufferSize(w, h, density(w, h));
    painted = false;
    wake();
  }
  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      if (
        painted &&
        progress() === rotation &&
        !keys.some((key) => key.depth || key.pressed)
      )
        return;
      rotation = progress();
      wake();
    } else {
      stop?.();
      stop = undefined;
      input.releaseAll();
    }
  });
  resizeObserver.observe(canvas);
  intersection.observe(canvas);
  const unsub = input.subscribe((key, down) => {
    const i = Number(key.nodeId);
    keys[i].pressed = down;
    if (down) keys[i].hold = 0.045;
    if (down) pick(i);
    sound(down);
    wake();
  });
  function keydown(e: KeyboardEvent) {
    if (
      e.repeat ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      isTypingTarget(e.target) ||
      !inKeyboardArea()
    )
      return;
    const key = input.shortcuts.get(e.code);
    if (key) input.press(e.code, key.nodeId);
  }
  function keyup(e: KeyboardEvent) {
    input.release(e.code);
  }
  function press(e: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (e.clientX - box.x)) / box.width - 1,
      1 - (2 * (e.clientY - box.y)) / box.height,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit) return;
    canvas.setPointerCapture(e.pointerId);
    input.press("pointer:" + e.pointerId, hit.object.name);
  }
  function release(e: PointerEvent) {
    input.release("pointer:" + e.pointerId);
  }
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  canvas.addEventListener("pointerdown", press, options);
  canvas.addEventListener("lostpointercapture", release, options);
  window.addEventListener("keyup", keyup, options);
  window.addEventListener("keydown", keydown, options);
  window.addEventListener("blur", input.releaseAll, options);
  window.addEventListener("scroll", wake, options);
  resize();
  draw(0);
  return () => {
    controller.abort();
    unsub();
    stop?.();
    intersection.disconnect();
    resizeObserver.disconnect();
    const dispose = (obj: T.Object3D) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    };
    scene.traverse(dispose);
    for (const print of prints) print.dispose();
    renderer.dispose();
  };
}
