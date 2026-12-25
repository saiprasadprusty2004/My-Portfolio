// Run with node artwork/keycap.mjs after replacing the original GLB.
// Keep smooth normals from the mould and pack only the one mesh the UI uses.
import fs from "node:fs";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptSimplifier as simplify } from "three/examples/jsm/libs/meshopt_simplifier.module.js";
const glb = fs.readFileSync("public/assets/keyboard/keycaps.glb");
const asset = await new GLTFLoader().parseAsync(
  glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.length),
  "",
);
const geometry = asset.scene.getObjectByName("keycap").geometry;
const { position, normal } = geometry.attributes;
await simplify.ready;
const weld = simplify.generatePositionRemap(position.array, 3);
const indices = Uint32Array.from(geometry.index.array, (i) => weld[i]);
const [unique, n] = simplify.compactMesh(indices);
function compact(attribute) {
  const out = new Float32Array(n * 3);
  unique.forEach((index, i) => {
    if (index < n)
      out.set(attribute.array.subarray(i * 3, i * 3 + 3), index * 3);
  });
  return out;
}
const xyz = compact(position),
  normals = compact(normal);
// Bound the geometric error to less than half a pixel at 100px per key.
const [triangles, error] = simplify.simplifyWithAttributes(
  indices,
  xyz,
  3,
  normals,
  3,
  [0.015, 0.015, 0.015],
  null,
  480 * 3,
  0.004,
);
const [remap, count] = simplify.compactMesh(triangles);
const vertices = new Int16Array(count * 6);
remap.forEach((index, i) => {
  if (index >= count) return;
  for (let j = 0; j < 3; j++) {
    vertices[index * 6 + j] = Math.round(xyz[i * 3 + j] * 32767);
    vertices[index * 6 + j + 3] = Math.round(normals[i * 3 + j] * 32767);
  }
});
fs.writeFileSync(
  "app/keycap.json",
  JSON.stringify({
    vertices: Array.from(vertices),
    indices: Array.from(triangles),
  }) + "\n",
);
console.log({ count, triangles: triangles.length / 3, error });
