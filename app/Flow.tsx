"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import { Group, MathUtils, Mesh } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Position = [number, number, number];
type Demo = { scene: "cube" | "cluster"; step: number; visible: boolean };
const ice = "#66eaff",
  violet = "#9762ff",
  mint = "#65ffcc",
  pink = "#ff688f",
  ink = "#242045";

function Block({
  size,
  at,
  color = ink,
  glow = false,
}: {
  size: Position;
  at: Position;
  color?: string;
  glow?: boolean;
}) {
  const [x, y, z] = size;
  const geometry = useMemo(
    () => new RoundedBoxGeometry(x, y, z, 2, Math.min(x, y, z, 0.34) * 0.22),
    [x, y, z],
  );
  return (
    <mesh position={at} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={glow ? 0.65 : 0.045}
        roughness={0.32}
        metalness={0.26}
      />
    </mesh>
  );
}
function Ring({
  radius,
  y,
  color,
}: {
  radius: number;
  y: number;
  color: string;
}) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y}>
      <torusGeometry args={[radius, 0.014, 6, 72]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function Cube({ step }: { step: number }) {
  const top = useRef<Group>(null);
  useFrame((_, dt) => {
    const layer = top.current!;
    layer.rotation.y = MathUtils.damp(
      layer.rotation.y,
      step === 1 ? Math.PI / 2 : 0,
      5,
      dt,
    );
  });
  return (
    <group rotation={[0.26, -0.65, 0.02]} scale={0.73}>
      {[-1, 0, 1].map((y) => (
        <group ref={y === 1 ? top : undefined} key={y} position-y={y * 0.81}>
          {[-1, 0, 1].flatMap((x) =>
            [-1, 0, 1].map((z) => (
              <group key={x + ":" + z} position={[x * 0.81, 0, z * 0.81]}>
                <Block
                  size={[0.795, 0.795, 0.795]}
                  at={[0, 0, 0]}
                  color="#100e23"
                />
                {z === 1 && (
                  <Block
                    size={[0.68, 0.68, 0.04]}
                    at={[0, 0, 0.4]}
                    color={violet}
                    glow
                  />
                )}
                {x === 1 && (
                  <Block
                    size={[0.04, 0.68, 0.68]}
                    at={[0.4, 0, 0]}
                    color={ice}
                    glow
                  />
                )}
                {y === 1 && (
                  <Block
                    size={[0.68, 0.04, 0.68]}
                    at={[0, 0.4, 0]}
                    color={mint}
                    glow
                  />
                )}
                {x === -1 && (
                  <Block
                    size={[0.04, 0.68, 0.68]}
                    at={[-0.4, 0, 0]}
                    color={pink}
                    glow
                  />
                )}
              </group>
            )),
          )}
        </group>
      ))}
    </group>
  );
}

function ServerRack({ step }: { step: number }) {
  const scanner = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    scanner.current!.position.y = 0.85 * Math.sin(clock.elapsedTime * 3);
  });
  return (
    <group rotation-y={-0.2}>
      {[-1.65, 0, 1.65].map((x, i) => {
        const status =
          i === 1 && step === 1
            ? pink
            : i === 1 && step === 2
              ? "#ffd782"
              : mint;
        return (
          <group key={x} position-x={x}>
            <Ring radius={0.79} color={status} y={-1} />
            {[0, 1, 2, 3].map((j) => (
              <group key={j} position-y={j * 0.45 - 0.63}>
                <Block
                  at={[0, 0, 0]}
                  size={[1.24, 0.38, 1]}
                  color={i === 1 ? "#494383" : ink}
                />
                <Block
                  at={[-0.38, 0, 0.51]}
                  size={[0.18, 0.09, 0.05]}
                  color={status}
                  glow
                />
                <Block
                  at={[0.16, 0, 0.51]}
                  size={[0.52, 0.08, 0.05]}
                  color="#100c2a"
                />
              </group>
            ))}
          </group>
        );
      })}
      <mesh ref={scanner} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.5, 1.3]} />
        <meshBasicMaterial
          color={step === 1 ? pink : ice}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

function Stage({ scene, step }: Pick<Demo, "scene" | "step">) {
  const root = useRef<Group>(null);
  const age = useRef(0);
  useFrame(({ pointer }, delta) => {
    age.current += Math.min(delta, 0.05);
    const group = root.current!;
    const entrance = Math.exp(-age.current * 6);
    group.position.y =
      0.08 + 0.075 * Math.sin(age.current * 1.45) - entrance * 0.55;
    group.rotation.x = MathUtils.damp(
      group.rotation.x,
      0.19 - pointer.y * 0.16,
      4,
      delta,
    );
    group.rotation.y = MathUtils.damp(
      group.rotation.y,
      pointer.x * 0.32 + Math.sin(age.current * 0.76) * 0.12,
      4,
      delta,
    );
    group.rotation.z = entrance * -0.21;
    group.scale.setScalar(1 - entrance * 0.35);
  });
  return (
    <group ref={root}>
      {scene === "cube" ? <Cube step={step} /> : <ServerRack step={step} />}
    </group>
  );
}
export default function Flow({ scene, step, visible }: Demo) {
  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      camera={{ position: [0, 0, 7], fov: 36 }}
      dpr={[1, 1.3]}
    >
      <ambientLight intensity={1} />
      <directionalLight position={[-3, 6, 4]} intensity={2.2} color="#c4daff" />
      <pointLight position={[2, 1, 3]} intensity={20} color="#ad91ff" />
      <pointLight position={[-2, 2, -1]} intensity={18} color="#55ddff" />
      <Stage key={scene} scene={scene} step={step} />
    </Canvas>
  );
}
