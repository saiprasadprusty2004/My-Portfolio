import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  MathUtils,
  type Mesh,
  type PlaneGeometry,
  type MeshBasicMaterial,
} from "three";
import { print } from "./engravings";
import type { Vec } from "./kit";

type Pen = CanvasRenderingContext2D;
function path(c: Pen, d: string, fill = false) {
  const shape = new Path2D(d);
  if (fill) c.fill(shape);
  c.stroke(shape);
}
function mirror(c: Pen, draw: () => void) {
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(200, 0);
    c.scale(sign, 1);
    draw();
    c.restore();
  }
}
function wings(c: Pen) {
  c.lineWidth = 5;
  mirror(c, () => {
    path(
      c,
      "M53 188 Q98 92 191 36 Q176 91 109 164 Q162 124 184 111 Q166 168 105 198 L166 175 Q149 224 94 238 L135 247 Q80 298 52 237",
    );
    path(
      c,
      "M59 196 Q128 116 165 76 M64 207 L158 136 M63 216 L142 193 M64 224 L114 249 M72 211 Q86 184 103 180 Q114 183 93 200 Q82 209 72 211",
      true,
    );
  });
}
function border(c: Pen) {
  c.lineWidth = 3.5;
  mirror(c, () => {
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(0, 200);
      c.scale(1, sign);
      path(
        c,
        "M26 174 H176 V28 M75 181 Q178 166 152 130 Q132 106 121 133 Q119 157 153 144 Q166 136 175 94 M173 162 L160 178 M26 169 Q39 129 92 154 Q64 140 79 127 Q95 119 99 141",
      );
      path(
        c,
        "M105 180 Q151 179 159 156 Q152 188 105 180 M174 84 Q146 98 159 118 Q155 97 174 84 M95 177 L104 169 L113 177 L104 185Z",
        true,
      );
      c.restore();
    }
  });
}
function rosette(c: Pen) {
  c.translate(200, 200);
  c.lineWidth = 3;
  for (let i = 0; i < 40; i++) {
    c.rotate(Math.PI / 20);
    path(
      c,
      i % 5 === 0
        ? "M0 106 L-9 147 L0 191 L9 147Z"
        : "M0 122L-4 155L0 173L4 155Z",
      true,
    );
  }
  for (const r of [112, 118, 176, 186]) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
}
function city(c: Pen) {
  c.lineWidth = 3.6;
  c.fillStyle = "#efd492";
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      c.save();
      c.translate(63 + col * 91, 47 + row * 88);
      path(
        c,
        "M-31 24 V-17 Q-28 -32 0 -39 Q28 -32 31 -17 V24 M-36 25 H36 M-30 31 H30 M0 -37 V-26",
      );
      c.strokeStyle = "#36223b";
      c.lineWidth = 3;
      path(c, "M0 -24 V24 M-26 -4H26");
      c.restore();
    }
  mirror(c, () =>
    path(c, "M180 2V396M170 24V388 M171 361 H66L51 352L36 361H0"),
  );
}
function hills(c: Pen) {
  c.lineWidth = 2;
  c.fillStyle = "#321e497a";
  path(c, "M0 237L59 156L84 191L134 111L238 206L293 157L400 239V341H0Z", true);
  path(c, "M96 173L137 158L147 174L178 158 M258 189L288 182L299 193L323 181");
  c.fillStyle = "#1d183d";
  path(c, "M0 203 Q125 264 262 235 L315 194 L400 224V343H0Z", true);
  for (let i = 0; i < 17; i++) {
    const x = 13 + 23 * i;
    c.beginPath();
    c.arc(x, 22 + ((i * 53) % 105), i % 3 ? 1 : 2, 0, Math.PI * 2);
    c.fillStyle = "#ffebbc";
    c.fill();
  }
  for (let j = 0; j < 3; j++)
    path(c, `M0 ${261 + j * 20} Q178 ${241 + j * 19} 400 ${287 + j * 12}`);
}
function mountain(c: Pen) {
  c.lineWidth = 4;
  c.strokeStyle = "#723f25";
  c.fillStyle = "#e9a73f";
  c.beginPath();
  c.arc(116, 108, 35, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = "#bf7626";
  c.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    c.save();
    c.translate(116, 108);
    c.rotate((i * Math.PI) / 12);
    path(c, "M0 44V58");
    c.restore();
  }
  c.strokeStyle = "#4b295c";
  c.lineWidth = 5;
  c.fillStyle = "#d2b6ab";
  path(
    c,
    "M14 296 L98 161 L129 202 L211 56 L283 180 L320 129 L389 301 Q228 323 14 296Z",
    true,
  );
  c.fillStyle = "#fff3cf";
  path(c, "M129 202L211 56L268 156L219 123L202 156L182 138Z", true);
  c.fillStyle = "#7c576e";
  path(
    c,
    "M211 164L259 210 L283 180 L320 129 L291 210 L327 278 L243 244Z",
    true,
  );
  c.lineWidth = 3;
  path(
    c,
    "M61 263L103 205L131 252L179 182 M180 259L212 199L254 249 M289 92Q303 76 311 99Q321 75 346 81 M267 57Q276 47 289 64Q297 43 318 48",
  );
  c.strokeStyle = "#253d3e";
  c.fillStyle = "#285556";
  for (let j = 0; j < 16; j++) {
    c.save();
    c.translate(25 + j * 23, 294 + 10 * Math.sin(j * 0.8));
    c.scale(0.7, 0.4 + 0.5 * Math.cos(j * 0.57) ** 2);
    path(
      c,
      "M0 0V-116L-17 -69H-9L-26 -34H-13L-31 -9H31L13 -34H26L9 -69H17L0 -116",
      true,
    );
    c.restore();
  }
  path(c, "M77 323Q156 346 296 325 M143 344H237");
}
function heart(c: Pen) {
  c.strokeStyle = "#741b3e";
  c.lineWidth = 6;
  c.fillStyle = "#ae354f";
  path(c, "M200 348C-85 162 98 -32 200 119C302 -32 485 162 200 348Z", true);
  c.lineWidth = 3.6;
  c.strokeStyle = c.fillStyle = "#ffd692";
  mirror(c, () => {
    path(
      c,
      "M0 321 Q-20 194 -86 172 C-167 157 -91 46 -47 119 Q-35 151 -79 133 Q-103 110 -78 106 M0 294C-29 190 -73 247 -68 194 Q-37 177 -37 224",
    );
    path(
      c,
      "M-22 235Q-13 190 -42 157Q8 188 -22 235 M-54 241Q-104 201 -121 183Q-114 230 -54 241 M0 137L-10 169 L0 190L10 169Z",
      true,
    );
  });
}

// Single static texture per relief. The optional wipe is a Three.js UV
// reveal, so the engraving never needs to be painted again while it moves.
const art = { wings, border, rosette, city, hills, mountain, heart };
export function Plate({
  design,
  w,
  h = w,
  at = [0, 0, 0],
  reveal = false,
  bronze = false,
}: {
  design: keyof typeof art;
  w: number;
  h?: number;
  at?: Vec;
  reveal?: boolean;
  bronze?: boolean;
}) {
  const plane = useRef<Mesh<PlaneGeometry, MeshBasicMaterial>>(null);
  const age = useRef(0);
  const map = useMemo(
    () =>
      print(400, 400, (c) => {
        const foil = c.createLinearGradient(28, 50, 345, 330);
        const tones = bronze
          ? ["#6f3510", "#bf7322", "#613015", "#a7571b"]
          : ["#cb8836", "#fff0bd", "#b3772b", "#ffe39d"];
        tones.forEach((color, i) => foil.addColorStop(i / 3, color));
        c.strokeStyle = c.fillStyle = foil;
        art[design](c);
      }),
    [design, bronze],
  );
  useEffect(() => () => map.dispose(), [map]);
  useFrame((_, dt) => {
    if (!reveal || age.current >= 1.15) return;
    const p = MathUtils.smoothstep(
      (age.current += Math.min(dt, 0.05)),
      0,
      1.15,
    );
    plane.current!.material.map!.repeat.x = p;
    plane.current!.scale.x = p;
    plane.current!.position.x = at[0] + (w * (p - 1)) / 2;
  });
  return (
    <mesh ref={plane} position={at}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        transparent
        depthWrite={false}
        map={map}
        toneMapped={false}
      />
    </mesh>
  );
}
