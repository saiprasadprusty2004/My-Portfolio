// Original engravings for the faces of the instruments. Paint once at
// texture resolution. Only the Three.js meshes and uniforms move per frame.
import { CanvasTexture, SRGBColorSpace } from "three";
type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
export function print(w: number, h: number, paint: (pen: Pen) => void) {
  const sheet = document.createElement("canvas");
  sheet.width = w;
  sheet.height = h;
  const pen = sheet.getContext("2d")!;
  pen.lineJoin = pen.lineCap = "round";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  paint(pen);
  const texture = new CanvasTexture(sheet);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function gradient(c: Pen, endX: number, endY: number, colors: string[]) {
  const g = c.createLinearGradient(0, 0, endX, endY);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
const brass = [
  "#9d5724",
  "#ffefab",
  "#bb702b",
  "#ffd87e",
  "#ab5d1f",
  "#fff2ad",
];
function ring(c: Pen, x: number, y: number, r: number, fill = false) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  if (fill) c.fill();
  c.stroke();
}
function line(c: Pen, path: string, fill = false) {
  const p = new Path2D(path);
  if (fill) c.fill(p);
  c.stroke(p);
}
function repeat(c: Pen, count: number, fn: (i: number) => void) {
  c.save();
  for (let i = 0; i < count; i++) {
    fn(i);
    c.rotate(tau / count);
  }
  c.restore();
}

function sun(c: Pen) {
  c.save();
  c.translate(192, 279);
  c.fillStyle = c.strokeStyle = "#e2ac60";
  c.lineWidth = 3;
  repeat(c, 32, (i) =>
    line(
      c,
      i % 2
        ? "M-4 -77 Q-14 -97 0 -120 Q-4 -99 5 -77Z"
        : "M-4 -77 L0 -141 L4 -77Z",
      true,
    ),
  );
  ring(c, 0, 0, 75, true);
  c.strokeStyle = "#663915";
  c.lineWidth = 3;
  ring(c, 0, 0, 69);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    line(
      c,
      "M10 -11 Q26 -33 49 -10 Q28 -24 10 -11 M12 -4 Q28 -18 42 -5 Q29 6 12 -4 M42 -5 L49 -9",
    );
    ring(c, 27, -6, 5, true);
    c.restore();
  }
  line(
    c,
    "M7 -16 Q-3 -8 -6 13 Q-3 17 8 14 M-17 33 Q0 45 17 33 M-20 32 Q0 27 20 32",
  );
  c.restore();
}
function hourglass(c: Pen) {
  c.save();
  c.translate(192, 278);
  c.fillStyle = c.strokeStyle = "#edc77e";
  c.lineWidth = 5;
  line(
    c,
    "M-69 -105 C-69 -32 -9 -21 -7 0 C-9 22 -69 35 -69 106 H69 C69 35 9 22 7 0 C9 -21 69 -32 69 -105Z",
  );
  line(
    c,
    "M-60 -72 Q0 -54 60 -72 Q51 -45 0 -4 Q-46 -42 -60 -72Z M-61 100 L0 52 L61 100Z",
    true,
  );
  c.lineWidth = 2;
  line(c, "M0 -10 V60");
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, sign);
    c.fillRect(-94, 108, 188, 12);
    c.fillRect(-85, 124, 170, 7);
    c.fillRect(-87, -106, 7, 212);
    ring(c, -84, 0, 8, true);
    c.restore();
  }
  c.restore();
}
function key(c: Pen) {
  c.save();
  c.translate(192, 334);
  repeat(c, 32, (i) => {
    c.lineWidth = 1.5;
    line(c, i % 2 ? "M0 -85 V-118" : "M0 -90 V-133");
  });
  c.strokeStyle = "#6b3815";
  c.lineWidth = 17;
  for (let i = 0; i < 2; i++) {
    line(c, "M0 -9 V111 M0 103 H-37 V88 M-18 87 V104 M0 11 H-13 H14");
    for (const [x, y] of [
      [0, -71],
      [-28, -38],
      [28, -38],
    ])
      ring(c, x, y, 26);
    c.strokeStyle = "#e7b457";
    c.lineWidth = 10;
  }
  c.restore();
}
export function illustratedCard(
  kind: 0 | 1 | 2,
  heading: string,
  subtitle: string,
) {
  return print(384, 508, (c) => {
    const palette = [
      ["#0b1919", "#144644", "#092421"],
      ["#20132f", "#513061", "#21142d"],
      ["#efd5a9", "#fff7e0", "#edd3aa"],
    ][kind];
    c.fillStyle = gradient(c, 245, 495, palette);
    c.beginPath();
    c.roundRect(1, 1, 382, 506, 24);
    c.fill();
    const foil = gradient(c, 352, 367, brass);
    c.strokeStyle = c.fillStyle = foil;
    for (const pad of [4, 13, 20]) {
      c.lineWidth = pad === 4 ? 7 : 2;
      c.beginPath();
      c.roundRect(pad, pad, 384 - pad * 2, 508 - pad * 2, 20);
      c.stroke();
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        c.save();
        c.translate(sx < 0 ? 384 : 0, sy < 0 ? 508 : 0);
        c.scale(sx, sy);
        line(
          c,
          "M17 115Q18 47 67 44 Q96 47 76 61 Q54 69 61 38 M115 17 Q47 18 44 67 Q47 96 61 76 Q69 54 38 61 M23 24 L52 53",
        );
        line(
          c,
          "M33 33Q66 15 61 28 Q53 38 33 33 M33 33 Q15 66 28 61 Q38 53 33 33",
          true,
        );
        c.restore();
      }
    c.fillStyle = kind === 2 ? "#412129" : "#fff0c8";
    c.font = "bold " + (kind === 2 ? 36 : 43) + "px Georgia";
    c.fillText(heading, 192, 82, 259);
    c.font = kind === 2 ? "bold 49px Georgia" : "italic 31px Georgia";
    c.fillText(subtitle, 192, kind === 2 ? 163 : 445, 316);
    c.fillStyle = foil;
    line(c, "M104 119 H280 M192 111 L201 119 L192 127 L183 119 Z", true);
    if (kind === 0) sun(c);
    else if (kind === 1) hourglass(c);
    else key(c);
  });
}

export function astrolabe() {
  return print(768, 768, (c) => {
    const foil = c.createLinearGradient(-343, -260, 362, 250);
    brass.forEach((color, i) =>
      foil.addColorStop(i / (brass.length - 1), color),
    );
    c.strokeStyle = c.fillStyle = foil;
    c.translate(384, 384);
    for (const r of [369, 360, 327, 320, 284, 279, 143, 129]) {
      c.lineWidth = [369, 327, 284, 143].includes(r) ? 6 : 2;
      ring(c, 0, 0, r);
    }
    c.lineWidth = 2.5;
    repeat(c, 144, (i) => line(c, i % 6 ? "M0 -280 V-271" : "M0 -280 V-244"));
    repeat(c, 48, (i) => {
      line(
        c,
        "M-22 -343 Q-8 -369 0 -343 Q8 -317 22 -343 Q8 -369 0 -343 Q-8 -317 -22 -343Z",
        true,
      );
      line(c, i % 4 ? "M0 -145 V-177" : "M-5 -145 L0 -228 L5 -145Z", true);
    });
    repeat(c, 8, (i) => {
      if (i % 2 === 0) {
        line(c, "M0 -199 L0 -308 M-13 -310 L0 -374 L13 -310 L0 -278Z", true);
        ring(c, 0, -322, 21);
        ring(c, 0, -322, 11, true);
      } else ring(c, 0, -257, 6, true);
    });
  });
}
