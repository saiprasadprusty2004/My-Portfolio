import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as T from "three";
import { Box, Disc, Pose, Ring, Sign, Trail, type Demo, type Vec } from "./kit";
import GoldDust, { PositionGeometry } from "./GoldDust";
import { astrolabe, illustratedCard, print } from "./engravings";
import { useLightTheme } from "./ThemeToggle";

function Etching({
  texture,
  w,
  h,
  at = [0, 0, 0],
}: {
  texture: T.Texture;
  w: number;
  h: number;
  at?: Vec;
}) {
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={at}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        transparent
        depthWrite={false}
        alphaTest={0.01}
        map={texture}
        toneMapped={false}
      />
    </mesh>
  );
}

// Position the texture's nib, rather than the centre of the plume, on the ink.
function Quill({ step, choice }: { step: number; choice: number }) {
  const plume = useLoader(T.TextureLoader, "/shelf/quill.webp");
  const art = useMemo(() => {
    const t = plume.clone();
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }, [plume]);
  const feather = useRef<T.Group>(null);
  const shaft = useRef<T.Group>(null);
  const clock = useRef(0);
  const last = useRef({ step, choice });
  useFrame((_, dt) => {
    if (last.current.step !== step || last.current.choice !== choice) {
      clock.current = 0;
      last.current = { step, choice };
    }
    const t = (clock.current += Math.min(dt, 0.05));
    const p = T.MathUtils.smoothstep(t, 0.28, 1.15);
    const writing = step === 1;
    const tip = feather.current!;
    tip.position.set(
      writing ? -2.58 + p * 3.32 : 0.72 + 0.08 * Math.sin(t * 2),
      writing
        ? -0.99 + 0.055 * Math.sin(p * 22) + 0.12 * Math.sin(p * 6)
        : -0.73 + 0.13 * Math.sin(t * 2),
      0.49,
    );
    shaft.current!.rotation.z =
      -0.51 + 0.045 * Math.sin(2 * t) + (writing ? 0.1 * Math.sin(18 * p) : 0);
  });
  return (
    <group ref={feather}>
      <GoldDust nib step={step} take={choice} />
      <group ref={shaft}>
        <Etching texture={art} w={1.63} h={3.28} at={[0.214, 1.62, 0]} />
      </group>
      <mesh>
        <sphereGeometry args={[0.038, 12, 8]} />
        <meshBasicMaterial color="#fff4b0" />
      </mesh>
    </group>
  );
}
function ScriptLine({
  value,
  y,
  color,
  reveal = false,
}: {
  value: string;
  y: number;
  color: string;
  reveal?: boolean;
}) {
  const stroke = useRef<T.MeshBasicMaterial>(null);
  const ink = useMemo(
    () =>
      print(680, 130, (c) => {
        c.font = "italic 90px Georgia";
        c.fillStyle = color;
        c.textAlign = "left";
        c.fillText(value, 17, 70, 635);
      }),
    [value, color],
  );
  const ref = useRef<T.Group>(null),
    age = useRef(0);
  useEffect(() => () => ink.dispose(), [ink]);
  useFrame((_, delta) => {
    if (!reveal) {
      if (ref.current!.scale.x !== 1) {
        ref.current!.scale.x = 1;
        stroke.current!.map!.repeat.x = 1;
      }
      return;
    }
    if (age.current >= 1.11) return;
    const t = (age.current += Math.min(delta, 0.05));
    const progress = T.MathUtils.smoothstep(t, 0.24, 1.11);
    stroke.current!.map!.repeat.x = progress;
    ref.current!.scale.x = progress;
  });
  return (
    <group ref={ref} position={[-2.69, y, 0.04]}>
      <mesh position-x={1.775}>
        <planeGeometry args={[3.55, 0.68]} />
        <meshBasicMaterial
          transparent
          ref={stroke}
          map={ink}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
function Wax() {
  const stamp = useMemo(() => {
    const path = new T.Shape();
    for (let i = 0; i <= 80; i++) {
      const a = (i * Math.PI) / 40,
        r =
          0.351 +
          0.018 * Math.cos(7 * a) +
          0.012 * Math.sin(5 * a) +
          0.008 * Math.cos(13 * a);
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      if (!i) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    return new T.ExtrudeGeometry(path, {
      depth: 0.042,
      bevelSegments: 4,
      bevelSize: 0.047,
      bevelThickness: 0.028,
    });
  }, []);
  useEffect(() => () => stamp.dispose(), [stamp]);
  return (
    <group position-z={-0.03}>
      <mesh geometry={stamp}>
        <meshStandardMaterial color="#8c1320" roughness={0.31} />
      </mesh>
      <mesh position-z={0.067}>
        <torusGeometry args={[0.315, 0.038, 12, 52]} />
        <meshStandardMaterial color="#a11b1f" roughness={0.24} />
      </mesh>
      <Disc radius={0.286} h={0.02} at={[0, 0, 0.069]} color="#59101c" />
      <Ring radius={0.26} w={0.007} at={[0, 0, 0.086]} color="#c88b4c" />
    </group>
  );
}
export function Rivet({ step, choice, choose }: Demo) {
  const light = useLightTheme();
  const tested = step > 1,
    applied = step === 3;
  const fix = choice ? "*" : "+",
    wrong = choice ? "+" : "−";
  const ink = light ? "#382036" : "#fff1d0";
  const gold = light ? "#844315" : "#ffdf88";
  const red = light ? "#8c3627" : "#ff9984";
  return (
    <group>
      <Pose tap={() => choose(1 - choice)}>
        <ScriptLine
          value={choice ? "multiply(a, b)" : "add(a, b)"}
          y={0.86}
          color={ink}
        />
        {!applied && (
          <ScriptLine value={"return a " + wrong + " b"} y={0.05} color={red} />
        )}
        {step === 1 || step === 2 ? (
          <Trail
            key={"cross" + choice}
            points={[
              [-2.72, -0.09, 0.08],
              [-1.05, 0.126, 0.08],
              [0.29, 0.18, 0.08],
            ]}
            duration={0.27}
            color={red}
            width={0.014}
          />
        ) : null}
        {step > 0 && (
          <ScriptLine
            key={choice}
            value={"return a " + fix + " b"}
            y={applied ? 0.07 : -0.75}
            color={gold}
            reveal={step === 1}
          />
        )}
        {applied && <ScriptLine value="Patch applied" y={-0.8} color={ink} />}
        {step > 0 && (
          <Trail
            key={"ink" + choice}
            points={[
              [-2.52, -1.15, 0.06],
              [-1.62, -1.23, 0.06],
              [-0.19, -1.06, 0.06],
              [0.85, -0.99, 0.06],
            ]}
            color={gold}
            width={0.013}
            duration={1.1}
          />
        )}
      </Pose>
      <Quill step={step} choice={choice} />

      <Pose
        at={[applied ? 1.55 : 2.39, -0.99, 0.38]}
        rot={[0, 0, tested ? 0 : -0.14]}
        scale={applied ? 1.35 : 1}
        tap={() => choose(1 - choice)}
      >
        <Wax />
        <Sign
          text={tested ? "✓" : step ? fix : wrong}
          w={0.4}
          h={0.41}
          at={[0, 0, 0.082]}
          color="#ffe38d"
        />
      </Pose>
    </group>
  );
}

function Card({
  id,
  title,
  legend,
}: {
  id: 0 | 1 | 2;
  title: string;
  legend: string;
}) {
  const art = useMemo(
    () => illustratedCard(id, title, legend),
    [id, title, legend],
  );
  return (
    <>
      <Box size={[2.08, 2.76, 0.074]} r={0.037} color="#986338" />
      <Etching texture={art} w={2.11} h={2.79} at={[0, 0, 0.04]} />
    </>
  );
}
export function Practice({ step, choice, choose }: Demo) {
  const hint = step === 2;
  return (
    <group>
      {(["Two sum", "Rate limiter"] as const).map((name, i) => {
        const active = choice === i && !hint;
        const side = i === 0 ? -1 : 1;
        return (
          <Pose
            key={name}
            tap={() => choose(i)}
            at={[
              side * (hint ? 1.59 : active ? 0.68 : 1.31),
              hint ? 0.1 : 0,
              active ? 0.34 : -0.29,
            ]}
            rot={[
              0.04,
              -side * 0.17,
              -side * (hint ? 0.25 : active ? 0.055 : 0.19),
            ]}
            scale={hint ? 0.95 : active ? 1.08 : 0.85}
          >
            <Card
              id={i === 0 ? 0 : 1}
              title={name}
              legend={
                active
                  ? ["Ready", "Draft saved", "", "Reviewed"][step]
                  : "In queue"
              }
            />
          </Pose>
        );
      })}
      <Pose
        at={[0, hint ? -0.21 : -1.02, 0.7]}
        rot={[0, hint ? 0 : Math.PI, 0]}
        scale={hint ? 0.97 : 0.001}
        speed={5.8}
        tap={() => choose(1 - choice)}
      >
        <Card
          id={2}
          title="Hint 01"
          legend={choice ? "Token bucket" : "Hash map"}
        />
      </Pose>
    </group>
  );
}

function Gear({ step }: { step: number }) {
  const face = useMemo(() => astrolabe(), []);
  const rings = useRef<T.Group>(null);
  const elapsed = useRef(0);
  useFrame((_, dt) => {
    const t = (elapsed.current += Math.min(dt, 0.05));
    rings.current!.rotation.z = T.MathUtils.damp(
      rings.current!.rotation.z,
      (step * Math.PI) / 2 + t * 0.096,
      4.6,
      dt,
    );
  });
  return (
    <group>
      <Disc radius={1.35} color="#1a182d" h={0.1} />
      <Etching texture={face} w={3.14} h={3.14} at={[0, 0, 0.06]} />
      <group ref={rings} position-z={0.105}>
        {[0.28, -0.64].map((angle) => (
          <group key={angle} rotation-z={angle} scale={[1, 0.54, 1]}>
            <Ring radius={1.26} color="#efbc62" w={0.014} />
          </group>
        ))}
      </group>
      <Disc radius={0.492} h={0.12} at={[0, 0, 0.15]} color="#171529" />
      <Ring radius={0.498} color="#ffe7a9" at={[0, 0, 0.22]} w={0.018} />
      <Ring radius={0.085} color="#e9b560" at={[0, 1.55, 0]} w={0.032} />
    </group>
  );
}
function Gem({
  right,
  value,
  step,
}: {
  right: boolean;
  value: string;
  step: number;
}) {
  const d = right ? 1 : -1;
  const beads = useMemo(() => {
    const dots = [];
    for (let i = 0; i < 66; i++) {
      const t = (i * Math.PI * 2) / 66;
      dots.push(d * (1.75 + 0.81 * Math.cos(t)), 0.96 * Math.sin(t), -0.15);
    }
    return Float32Array.from(dots);
  }, [d]);
  return (
    <>
      <points>
        <PositionGeometry points={beads} />
        <pointsMaterial color="#c2924b" size={1.5} />
      </points>
      <Pose
        at={[d * (step === 1 ? 2.21 : 2.49), 0, 0.18]}
        rot={[0, -d * 0.21, 0]}
        bob={0.06}
        scale={step >= 2 ? 0.86 : 1}
      >
        <group scale={[0.85, 1.12, 1]}>
          <Ring radius={0.5} color="#ecb563" w={0.036} />
          <mesh scale={[0.49, 0.49, 0.23]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial
              flatShading
              roughness={0.41}
              metalness={0.28}
              color={right ? "#683379" : "#146050"}
            />
          </mesh>
          <Ring radius={0.414} w={0.012} at={[0, 0, 0.12]} color="#ffdc95" />
          <Ring radius={0.057} w={0.021} at={[0, 0.57, 0]} color="#de9e48" />
        </group>
        <Sign
          text={value}
          w={0.62}
          h={0.53}
          at={[0, 0, 0.25]}
          color="#ffe1a0"
        />
      </Pose>
    </>
  );
}
export function Compiler({ choice, step, choose }: Demo) {
  const symbol = ["×", "mul i32", choice ? "%x" : "42", choice ? "9" : "42"][
    step
  ];
  return (
    <Pose tap={() => choose(1 - choice)}>
      <Gear step={step} />
      <Gem
        step={step}
        right={false}
        value={choice ? (step === 0 ? "x" : "%x") : "6"}
      />
      <Gem step={step} right value={choice ? "1" : "7"} />
      <Pose
        at={[0, 0, 0.28]}
        rot={[0, 0, step === 3 ? 0.05 : 0]}
        scale={step === 3 ? 1.08 : 1}
      >
        <Sign
          text={symbol}
          w={0.86}
          h={step === 1 ? 0.29 : 0.57}
          color="#ffe4a0"
        />
      </Pose>
      <Pose at={[0, 0, 0.29]} scale={step === 3 ? 1 : 0.001}>
        <Ring radius={0.56} color="#ffe4a0" w={0.026} />
      </Pose>
    </Pose>
  );
}
