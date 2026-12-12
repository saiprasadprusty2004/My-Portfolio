import { createKeyWell } from "./key-well";
import {
  createDocument,
  createMaterial,
  newId,
  type ChibiDocument,
  type ChibiMaterial,
  type ChibiNode,
  type Vec3,
} from "@chibi3d/runtime/schema";

export type KeyboardSkill = {
  name: string;
  label: string;
  shortDescription: string;
  color: string;
  keyboardColor?: string;
  icon: string;
  shortcut?: string;
};

export type KeyboardKey = {
  skill: KeyboardSkill;
  nodeId: string;
  motionId: string;
  materialId: string;
  pressedStateId: string;
};

export type KeyboardScene = {
  document: ChibiDocument;
  keys: KeyboardKey[];
  boardId: string;
  spinId: string;
  revealId: string;
  pointerTargets: string[];
  columns: number;
};

// Geometry contract of assets/keyboard/keycaps.glb, in key-width units.
const KIT = {
  pitch: 1.04468,
  keyY: 1.21117,
  keyHeight: 0.7629,
  logoY: 0.13985,
  keyTop: 0.13102987408638,
  cutX: 3.189,
  cutZ: 2.053,
  halfW: 3.67448,
  halfD: 2.57744,
};

export const KEYBOARD_MODEL_URL = "/assets/keyboard/keycaps.glb";

export function createKeyboardScene(
  skills: readonly KeyboardSkill[],
  columns = 6,
): KeyboardScene {
  if (!skills.length || skills.length > 96)
    throw new RangeError("Choose between 1 and 96 keyboard skills");
  if (!Number.isInteger(columns) || columns < 1 || columns > 12)
    throw new RangeError("Keyboard columns must be between 1 and 12");
  if (new Set(skills.map((s) => s.name)).size !== skills.length)
    throw new Error("Keyboard skill names must be unique");
  const cols = Math.min(columns, skills.length);
  const rows = Math.ceil(skills.length / cols);
  const doc = createDocument("Portfolio skills");
  doc.root = [];
  doc.nodes = {};
  doc.materials = {};
  doc.environment = {
    ...doc.environment,
    preset: "product",
    shadows: true,
    softShadows: true,
    exposure: 0.84,
    toneMapping: "linear",
    ao: false,
    bloom: false,
  };
  doc.camera = {
    position: [-9, 9.6, 9],
    target: [0, 0.6, 0],
    fov: 36,
    parallax: 0,
  };
  doc.editor.grid = false;
  const assetId = newId("as");
  doc.assets[assetId] = {
    id: assetId,
    kind: "glb",
    name: "keycaps.glb",
    hash: "0101f5f6f7ac426e0cca9bdbc1c96a752b06b03d9d24d3553209a44b028f3b8e",
    size: 204284,
  };

  const add = (node: ChibiNode, parent?: string) => {
    doc.nodes[node.id] = node;
    (parent ? doc.nodes[parent].children : doc.root).push(node.id);
    return node.id;
  };
  const transform = (position: Vec3 = [0, 0, 0], scale: Vec3 = [1, 1, 1]) => ({
    position,
    rotation: [0, 0, 0] as Vec3,
    scale,
  });
  const group = (
    name: string,
    parent?: string,
    position?: Vec3,
    scale?: Vec3,
  ) =>
    add(
      {
        id: newId("nd"),
        name,
        type: "group",
        visible: true,
        transform: transform(position, scale),
        children: [],
      },
      parent,
    );
  const material = (name: string, patch: Partial<ChibiMaterial>) => {
    const id = newId("mt");
    doc.materials[id] = { ...createMaterial(id, name), ...patch };
    return id;
  };
  const model = (
    name: string,
    path: string,
    materialId: string,
    parent: string,
    position?: Vec3,
    scale?: Vec3,
  ) =>
    add(
      {
        id: newId("nd"),
        name,
        type: "model",
        assetId,
        path,
        materialId,
        visible: true,
        castShadow: true,
        receiveShadow: true,
        children: [],
        transform: transform(position, scale),
      },
      parent,
    );
  for (const [name, position, intensity, color] of [
    ["Softbox", [-4, 8, 3], 2.0, "#ebf3ff"],
    ["Violet rim", [5, 2, -5], 2.8, "#bc92ff"],
    ["Ice rim", [-6, 1, -4], 2.5, "#75dfff"],
  ] as const)
    add({
      id: newId("nd"),
      name,
      type: "light",
      visible: true,
      children: [],
      transform: transform([...position]),
      light: { kind: "directional", color, intensity, castShadow: false },
    });

  const boardId = group("Keyboard placement");
  doc.nodes[boardId].visible = false;
  const revealId = group("Keyboard reveal", boardId);
  const spinId = group("Keyboard rotation", revealId);
  const innerX = KIT.cutX + ((cols - 6) * KIT.pitch) / 2;
  const innerZ = KIT.cutZ + ((rows - 4) * KIT.pitch) / 2;
  const span = innerX + innerZ + KIT.halfW - KIT.cutX + KIT.halfD - KIT.cutZ;
  const fit = Math.min(1.2, (KIT.halfW + KIT.halfD) / span);
  // Resting case + keycaps span y=0 through keyY + keyTop. Text and cat are excluded.
  const keyboardCenterY = (KIT.keyY + KIT.keyTop) / 2;
  const layout = group(
    "Keyboard layout",
    spinId,
    [0, -keyboardCenterY * fit, 0],
    [fit, fit, fit],
  );
  const caseMaterial = material("Case", {
    color: "#605dcc",
    transparent: true,
    opacity: 0.78,
    metalness: 0.23,
    roughness: 0.21,
    clearcoat: 1,
    clearcoatRoughness: 0.13,
  });
  const outerX = innerX + KIT.halfW - KIT.cutX;
  const outerZ = innerZ + KIT.halfD - KIT.cutZ;
  const well = createKeyWell(
    outerX,
    outerZ,
    (cols - 1) * KIT.pitch + 1,
    (rows - 1) * KIT.pitch + 1,
  );
  const plateMaterial = material("Recessed switch plate", {
    color: "#1d1b47",
    roughness: 0.82,
  });
  for (const [name, geometry, materialId, x] of [
    ["Case left edge", well.edge, caseMaterial, 0],
    ["Case top rim", well.shelf, caseMaterial, well.shelfCenter],
    ["Case body", well.body, caseMaterial, 0],
    ["Recessed switch plate", well.plate, plateMaterial, 0],
  ] as const) {
    const position: Vec3 = [x, 0, 0];
    const scale: Vec3 = [1, 1, 1];
    add(
      {
        id: newId("nd"),
        name,
        type: "mesh",
        geometry,
        materialId,
        visible: true,
        castShadow: true,
        receiveShadow: true,
        children: [],
        transform: transform(position, scale),
      },
      layout,
    );
  }
  const keys = skills.map((skill, index): KeyboardKey => {
    // separate groups let placement, motion, and presses compose
    const slot = group(`Slot ${skill.name}`, layout, [
      ((index % cols) - (cols - 1) / 2) * KIT.pitch,
      KIT.keyY,
      (Math.floor(index / cols) - (rows - 1) / 2) * KIT.pitch,
    ]);
    const motionId = group(`Motion ${skill.name}`, slot);
    const capColor = skill.keyboardColor ?? skill.color;
    const color = /^#[0-9a-f]{3}$/i.test(capColor)
      ? `#${capColor
          .slice(1)
          .split("")
          .map((c) => c + c)
          .join("")}`
      : capColor;
    const materialId = material(`Key ${skill.name}`, {
      color,
      roughness: 0.23,
      metalness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 0.89,
    });
    const nodeId = model(skill.name, "0", materialId, motionId);
    if (skill.icon) {
      const iconId = newId("as");
      doc.assets[iconId] = {
        id: iconId,
        kind: "texture",
        name: skill.icon,
        hash: `icon-${skill.name}`,
        size: 0,
      };
      const logoMaterial = material(`Logo ${skill.name}`, {
        color: "#ffffff",
        roughness: 0.6,
        transparent: true,
        maps: { map: iconId, normalMap: null, roughnessMap: null },
      });
      add(
        {
          id: newId("nd"),
          name: `Logo ${skill.name}`,
          type: "mesh",
          materialId: logoMaterial,
          geometry: { kind: "plane", params: { width: 0.805, height: 0.805 } },
          transform: {
            ...transform([0, KIT.logoY, 0]),
            rotation: [-Math.PI / 2, 0, 0],
          },
          visible: true,
          castShadow: false,
          receiveShadow: true,
          children: [],
        },
        nodeId,
      );
    }
    const pressedStateId = newId("st");
    doc.states[pressedStateId] = {
      id: pressedStateId,
      nodeId,
      name: "Pressed",
      overrides: {
        [nodeId]: { "transform.position": [0, -KIT.keyHeight * 0.6, 0] },
      },
    };
    return { skill, nodeId, motionId, materialId, pressedStateId };
  });

  return {
    document: doc,
    keys,
    boardId,
    spinId,
    revealId,
    pointerTargets: keys.map((k) => k.nodeId),
    columns: cols,
  };
}
// Combine the rim, softbox reflection and legend in one texture per key.
// This keeps the glass highlights on the existing mesh without extra draw calls.
async function capArtwork(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Failed to load keyboard legend");
  const icon = await response.text();
  const artwork = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="reflection" x1="0" x2=".55" y1="0" y2="1">
        <stop stop-color="#defaff" stop-opacity=".4"/>
        <stop offset=".43" stop-color="#d6ddff" stop-opacity=".10"/>
        <stop offset=".44" stop-color="#7793ff" stop-opacity="0"/>
        <stop offset=".82" stop-color="#7793ff" stop-opacity=".025"/>
        <stop offset="1" stop-color="#baaaff" stop-opacity=".23"/>
      </linearGradient>
      <linearGradient id="edge" x2=".25" y2="1">
        <stop stop-color="#e5ffff" stop-opacity=".78"/>
        <stop offset=".52" stop-color="#95dcff" stop-opacity=".12"/>
        <stop offset="1" stop-color="#d0beff" stop-opacity=".46"/>
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="250" height="250" rx="43" fill="url(#reflection)" stroke="url(#edge)" stroke-width="5"/>
    <g transform="translate(48 48) scale(.625)">${icon}</g>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(artwork);
}

export const resolveKeyboardAsset = async (
  asset: ChibiDocument["assets"][string],
): Promise<string> =>
  asset.name === "keycaps.glb" ? KEYBOARD_MODEL_URL : capArtwork(asset.name);
