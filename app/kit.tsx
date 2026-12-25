import Inlay from "./Inlay";
import { useLightTheme } from "./ThemeToggle";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { modestDevice } from "./quality";

// These trims occupy only a few dozen pixels on the handheld book page.
const compact = typeof window !== "undefined" && modestDevice();

export type Vec = [number, number, number];
export type Demo = {
  step: number;
  choice: number;
  choose: (i: number) => void;
  advance: () => void;
  draw: (step: number) => void;
};
export const cyan = "#afdbce",
  purple = "#653b74",
  mint = "#83f1ac",
  pink = "#ff8782",
  gold = "#ecc17c",
  ink = "#211c25",
  paper = "#ffefce",
  blue = "#295b61",
  slate = "#493446";
const zero: Vec = [0, 0, 0];
export const turn = Math.PI / 2;
type PoseProps = {
  at?: Vec;
  rot?: Vec;
  scale?: number;
  stretch?: number;
  bob?: number;
  speed?: number;
  children: ReactNode;
  tap?: () => void;
};
// Damping uses elapsed seconds, keeping the same settling time across refresh rates.
export function Pose({
  at = zero,
  rot = zero,
  scale = 1,
  stretch = 1,
  bob = 0,
  speed = 7,
  children,
  tap,
}: PoseProps) {
  const ref = useRef<T.Group>(null),
    age = useRef(0),
    over = useRef(false);
  const [start] = useState({ at, rot, scale });
  useFrame((_, delta) => {
    const g = ref.current,
      dt = Math.min(0.07, delta);
    if (!g) return;
    age.current += dt;
    const k = 1 - Math.exp(-speed * dt);
    for (let i = 0; i < 3; i++) {
      const axis = axes[i];
      g.position[axis] +=
        (at[i] +
          (i === 1 && bob ? Math.sin(age.current * 1.6) * bob : 0) -
          g.position[axis]) *
        k;
      g.rotation[axis] += (rot[i] - g.rotation[axis]) * k;
    }
    const size = scale * (over.current ? 1.045 : 1);
    g.scale.x = g.scale.z = g.scale.x + (size - g.scale.x) * k;
    g.scale.y += (size * stretch - g.scale.y) * k;
  });
  return (
    <group
      ref={ref}
      position={start.at}
      rotation={start.rot}
      scale={start.scale}
      onClick={
        tap
          ? (e) => {
              e.stopPropagation();
              if (e.delta < 9) tap();
            }
          : undefined
      }
      onPointerOver={
        tap
          ? (e) => {
              e.stopPropagation();
              over.current = e.pointerType !== "touch";
            }
          : undefined
      }
      onPointerOut={
        tap
          ? () => {
              over.current = false;
            }
          : undefined
      }
    >
      {children}
    </group>
  );
}
const axes = ["x", "y", "z"] as const;

type Shape = { at?: Vec; rot?: Vec; color?: string; lit?: boolean };
function Finish({ color = ink, lit }: Shape) {
  return lit ? (
    <meshBasicMaterial color={color} />
  ) : (
    <meshStandardMaterial color={color} metalness={0.09} roughness={0.88} />
  );
}
export function Box({
  size,
  at = zero,
  rot = zero,
  color,
  lit,
  r = 0.07,
}: Shape & { size: Vec; r?: number }) {
  const [x, y, z] = size;
  const geometry = useMemo(
    () =>
      new RoundedBoxGeometry(
        x,
        y,
        z,
        1,
        Math.min(r, x * 0.45, y * 0.45, z * 0.45),
      ),
    [x, y, z, r],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={at} rotation={rot}>
      {!lit && Math.min(x, y) > 0.3 ? (
        <Inlay color={color ?? ink} size={size} />
      ) : (
        <Finish color={color} lit={lit} />
      )}
    </mesh>
  );
}
export function Ball({
  radius,
  at = zero,
  color,
  lit,
}: Shape & { radius: number }) {
  return (
    <mesh position={at}>
      <sphereGeometry args={[radius, compact ? 16 : 24, compact ? 10 : 16]} />
      <Finish color={color} lit={lit} />
    </mesh>
  );
}
export function Disc({
  radius,
  h = 0.1,
  at = zero,
  rot = [turn, 0, 0],
  color,
  lit,
}: Shape & { radius: number; h?: number }) {
  return (
    <mesh position={at} rotation={rot}>
      <cylinderGeometry
        args={[radius, radius, h, compact && radius < 1 ? 32 : 48]}
      />
      {!lit && radius > 0.2 ? (
        <Inlay color={color ?? ink} size={[radius * 2, radius * 2, h]} disc />
      ) : (
        <Finish color={color} lit={lit} />
      )}
    </mesh>
  );
}
export function Ring({
  radius,
  w = 0.025,
  at = zero,
  rot = zero,
  color = cyan,
  arc = Math.PI * 2,
}: Shape & { radius: number; w?: number; arc?: number }) {
  return (
    <mesh position={at} rotation={rot}>
      <torusGeometry
        args={[
          radius,
          w,
          compact ? 5 : 8,
          compact && radius < 1 ? 36 : 56,
          arc,
        ]}
      />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}
// Rasterize only when the lettering changes. Signs live on the models, in depth.
type SignProps = {
  text: string;
  at?: Vec;
  w: number;
  h?: number;
  color?: string;
  rot?: Vec;
};

// Only lettering floating over the page changes ink. Labels on a model
// must keep the contrast of the surface they are attached to.
export function PageLabel({
  dayInk = "#341c30",
  ...props
}: SignProps & { dayInk?: string }) {
  const light = useLightTheme();
  return <Sign {...props} color={light ? dayInk : props.color} />;
}

export function Sign({
  text,
  at = zero,
  w,
  h = 0.29,
  color = paper,
  rot = zero,
}: SignProps) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil((88 * w) / h);
    canvas.height = 88;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "bold 68px Georgia, serif";
    ctx.fillStyle = color;
    if (new T.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.58) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#190e1cac";
      ctx.lineJoin = "round";
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (ctx.lineWidth === 4)
      ctx.strokeText(text, canvas.width / 2, 47, canvas.width - 4);
    ctx.fillText(text, canvas.width / 2, 47, canvas.width - 4);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [text, w, h, color]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={at} rotation={rot}>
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
export function Check({
  at = zero,
  color = mint,
}: {
  at?: Vec;
  color?: string;
}) {
  return (
    <group position={at}>
      <Box
        size={[0.24, 0.08, 0.05]}
        at={[-0.12, -0.04, 0]}
        rot={[0, 0, -0.8]}
        color={color}
        lit
      />
      <Box
        size={[0.44, 0.08, 0.05]}
        at={[0.09, 0.03, 0]}
        rot={[0, 0, 0.82]}
        color={color}
        lit
      />
    </group>
  );
}
export function Trail({
  points,
  color = cyan,
  width = 0.025,
  show = true,
  duration = 0.7,
}: {
  points: Vec[];
  color?: string;
  width?: number;
  show?: boolean;
  duration?: number;
}) {
  // Inline point arrays get a fresh identity on each demo step. Keep the
  // same tube until the actual coordinates change. Each copy has its own
  // draw range because the ink can advance independently.
  const path = JSON.stringify(points);
  const geometry = useMemo(() => {
    const vertices: Vec[] = JSON.parse(path);
    return new T.TubeGeometry(
      new T.CatmullRomCurve3(vertices.map((p) => new T.Vector3(...p))),
      72,
      width,
      6,
      false,
    );
  }, [path, width]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const amount = useRef(0);
  useFrame((_, dt) => {
    if (
      amount.current === (show ? 1 : 0) &&
      geometry.drawRange.count !== Infinity
    )
      return;
    amount.current = T.MathUtils.clamp(
      amount.current + ((show ? 1 : -1) * Math.min(dt, 0.07)) / duration,
      0,
      1,
    );
    geometry.setDrawRange(0, Math.floor(72 * amount.current) * 36);
  });
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial color={color} />
    </mesh>
  );
}
