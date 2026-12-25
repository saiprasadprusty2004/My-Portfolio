import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group, MathUtils } from "three";
import GoldDust from "./GoldDust";
function engraving() {
  const vertices: number[] = [];
  function point(a: number, r: number) {
    vertices.push(r * Math.cos(a), r * Math.sin(a), 0);
  }
  const step = Math.PI / 90;
  for (let i = 0; i < 180; i++) {
    const a = i * step;
    for (const radius of [1, 0.97, 0.82]) {
      point(a, radius);
      point(a + step, radius);
    }
    if (i % 2 === 0) {
      point(a, 0.96);
      point(a, i % 10 === 0 ? 0.84 : 0.92);
    }
    if (i % 15 === 0) {
      point(a, 0.9);
      point(a + step * 60, 0.9);
      point(a, 0.76);
      point(a + step * 45, 0.76);
    }
  }
  return new Float32Array(vertices);
}
const dial = engraving();
export default function SpellLight({
  step,
  take,
  writing,
  kind,
  color,
  light,
}: {
  light: boolean;
  step: number;
  take: number;
  writing: boolean;
  kind: number;
  color: string;
}) {
  const seal = useRef<Group>(null);
  const prev = useRef({ step: -1, take: -1 });
  const pulse = useRef(0);
  useFrame(({ viewport }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (prev.current.step !== step || prev.current.take !== take) {
      prev.current = { step, take };
      pulse.current = 0;
    }
    pulse.current = Math.min(1, pulse.current + dt);
    if (!seal.current) return;
    const flash = Math.sin(pulse.current * Math.PI);
    seal.current.rotation.z +=
      dt * (0.065 + 0.56 * flash) * (kind === 1 ? -1 : 1);
    seal.current.scale.setScalar(viewport.height * (0.455 + 0.04 * flash));
  });
  return (
    <>
      <group ref={seal} position={[0, 0, -3.5]}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[dial, 3]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={color}
            transparent
            opacity={light ? 0.16 : 0.18}
            depthWrite={false}
          />
        </lineSegments>
      </group>
      <GoldDust writing={writing} step={step} take={take} />
    </>
  );
}
