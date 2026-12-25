import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Box, Disc, Pose, Ring, Sign, Trail, type Demo, type Vec } from "./kit";
import { GoldThread } from "./GoldDust";
import { useLightTheme } from "./ThemeToggle";

const amber = "#ffce76";
const ivory = "#ffefbe";
const bronze = "#a66231";
const sleep = "#524558";
const laptop: Vec = [-1.58, 0.49, 0.38];
const external: Vec = [1.68, 0.66, 0.55];
const arch: Vec = [0.05, 1.94, 0.62];
const cable: Vec[] = [
  [-0.26, -0.75, 0.34],
  [0.04, -0.71, 0.33],
  [0.13, -0.49, 0.14],
  [0.4, -0.46, 0.04],
];

// The space bar takes the place of five keys in the bottom row.
const keys = Array.from({ length: 36 }, (_, i) => ({
  x: ((i % 9) - 4) * 0.26,
  y: (1.5 - Math.floor(i / 9)) * 0.26,
  width: i === 31 ? 5.4 : 1,
})).filter((_, i) => i < 29 || i === 31 || i > 33);
const typing = [11, 15, 23, 29, 5, 20, 13, 25];
const flash = new T.Color("#fff9db");

function KeyBed({ active, builtIn }: { active: boolean; builtIn?: boolean }) {
  const caps = useRef<T.InstancedMesh>(null);
  const clock = useRef(0);
  const geometry = useMemo(
    () => new RoundedBoxGeometry(0.221, 0.224, 0.086, 1, 0.027),
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const stamp = useMemo(() => {
    const matrix = new T.Matrix4();
    const colors = keys.map(
      (key, i) =>
        new T.Color(
          !active
            ? sleep
            : key.width > 1 || i === 0
              ? amber
              : builtIn
                ? ivory
                : "#a9eddd",
        ),
    );
    return (index: number, press: number) => {
      const { x, y, width } = keys[index];
      matrix.makeScale(width, 1, 1).setPosition(x, y, 0.109 - press * 0.047);
      caps.current!.setMatrixAt(index, matrix);
      caps.current!.setColorAt(index, press > 0.23 ? flash : colors[index]);
    };
  }, [active, builtIn]);
  useLayoutEffect(() => {
    clock.current = 0;
    keys.forEach((_, i) => stamp(i, 0));
    caps.current!.instanceMatrix.needsUpdate = true;
    caps.current!.instanceColor!.needsUpdate = true;
  }, [stamp]);
  // One draw call per keyboard. Only the current and previous keys move.
  useFrame((_, dt) => {
    if (!active) return;
    const prev = Math.floor(clock.current);
    clock.current = (clock.current + Math.min(dt, 0.05) * 3.9) % typing.length;
    const next = Math.floor(clock.current);
    if (prev !== next) stamp(typing[prev], 0);
    stamp(typing[next], Math.sin((clock.current - next) * Math.PI));
    caps.current!.instanceMatrix.needsUpdate = true;
    caps.current!.instanceColor!.needsUpdate = true;
  });
  return (
    <group>
      <Box size={[2.68, 1.31, 0.14]} color={builtIn ? "#493351" : "#194951"} />
      <Box
        size={[2.43, 1.08, 0.05]}
        at={[0, 0, 0.05]}
        r={0.03}
        color="#1a1022"
        lit
      />
      <instancedMesh ref={caps} args={[geometry, undefined, keys.length]}>
        <meshStandardMaterial roughness={0.6} metalness={0.14} />
      </instancedMesh>
    </group>
  );
}

// The letter travels along the same quadratic curve as the dust. Preserve
// its current position on a manual step change, including mid-flight.
function Seal({ away }: { away: boolean }) {
  const seal = useRef<T.Group>(null);
  const travel = useRef(0);
  useFrame((_, delta) => {
    const t = (travel.current = T.MathUtils.damp(
      travel.current,
      away ? 1 : 0,
      4.6,
      Math.min(delta, 0.05),
    ));
    const a = 1 - t;
    const p = seal.current!.position;
    for (let i = 0; i < 3; i++)
      p.setComponent(
        i,
        a * a * laptop[i] + 2 * a * t * arch[i] + t * t * external[i],
      );
    seal.current!.rotation.y = 2 * Math.PI * t;
    seal.current!.scale.setScalar(1 + 0.2 * Math.sin(Math.PI * t));
  });
  return (
    <group ref={seal} position={laptop}>
      <Disc radius={0.49} color={bronze} />
      <Disc at={[0, 0, 0.06]} radius={0.455} color="#702443" h={0.055} />
      <Ring at={[0, 0, 0.1]} radius={0.39} color={amber} w={0.013} />
      <Sign text="K" at={[0, 0, 0.12]} w={0.57} h={0.72} color={ivory} />
    </group>
  );
}

export default function KeyDock({ step, choice, choose }: Demo) {
  const light = useLightTheme();
  const blocked = step === 2;
  const connected = step === 1 || blocked || (step === 3 && choice === 1);
  const thread = light ? "#a25d19" : "#ffcf75";
  return (
    <group>
      <Pose at={[-1.58, 0.49, 0]} tap={() => choose(1)}>
        <Box size={[2.7, 1.78, 0.13]} color="#533650" />
        <Box at={[0, 0, 0.07]} size={[2.39, 1.47, 0.04]} color="#16142b" lit />
        <Ring at={[0, 0, 0.11]} radius={0.61} w={0.009} color={bronze} />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.9, 0, 0.12]}>
            <Box
              size={[0.135, 0.135, 0.02]}
              rot={[0, 0, Math.PI / 4]}
              color={amber}
              lit
            />
            <Box size={[0.018, 0.55, 0.02]} color={bronze} lit />
          </group>
        ))}
        <Pose at={[0, 0, 0.15]} scale={blocked ? 1 : 0.001}>
          <Ring at={[0, 0.095, 0]} radius={0.19} color={amber} w={0.035} />
          <Box size={[0.55, 0.41, 0.075]} at={[0, -0.14, 0.04]} color={amber} />
          <Disc
            radius={0.056}
            h={0.01}
            at={[0, -0.1, 0.09]}
            color="#391733"
            lit
          />
          <Box
            size={[0.05, 0.13, 0.01]}
            at={[0, -0.18, 0.09]}
            color="#391733"
            lit
          />
        </Pose>
        <group position={[0, -1.34, 0.48]} rotation={[-0.82, 0, 0]}>
          <KeyBed active={!blocked} builtIn />
        </group>
      </Pose>
      <Pose
        at={connected ? [1.68, -0.63, 0.35] : [1.84, -0.84, 0]}
        scale={connected ? 1 : 0.79}
        rot={[-0.5, -0.09, connected ? 0.07 : -0.13]}
        bob={connected ? 0.035 : 0}
        tap={() => choose(0)}
      >
        <KeyBed active={connected} />
      </Pose>
      <Trail
        points={cable}
        color={thread}
        width={0.029}
        duration={0.32}
        show={connected}
      />
      {connected && (
        <GoldThread start={laptop} bend={arch} end={external} rate={1.45} />
      )}
      {step === 3 && (
        <GoldThread start={external} bend={arch} end={laptop} rate={1.45} />
      )}
      <Seal away={blocked} />
    </group>
  );
}
