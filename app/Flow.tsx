"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group, Vector3, Quaternion, Mesh } from "three";
function Model({ id, step }: { id: number; step: number }) {
  const group = useRef<Group>(null),
    dot = useRef<Mesh>(null);
  const pts = (
    id === 0
      ? [
          [-2, 0, 0],
          [-0.8, 0.85, 0],
          [0.7, 0, 0],
          [2, 0, 0],
          [-0.8, -0.85, 0],
        ]
      : id === 1
        ? [
            [-2, 0.45, 0],
            [-0.7, -0.35, 0.6],
            [0.7, 0.5, -0.4],
            [2, -0.3, 0],
          ]
        : [
            [-1.55, 0, 0],
            [0, 0, 0.45],
            [1.55, 0, 0],
          ]
  ).map((p) => new Vector3(...p));
  useFrame(({ clock, pointer, camera }, delta) => {
    const t = clock.elapsedTime,
      g = group.current!;
    g.rotation.y = Math.sin(t * 0.65) * 0.24 + pointer.x * 0.4;
    g.rotation.x = 0.23 - pointer.y * 0.24;
    const depth = 6.85 + pointer.y * 0.15;
    camera.position.z +=
      (depth - camera.position.z) * (1 - Math.exp(-delta * 8));
    const n = t % (pts.length - 1),
      k = Math.floor(n);
    dot.current!.position.lerpVectors(pts[k], pts[k + 1], n - k);
  });
  return (
    <group ref={group}>
      {pts.slice(1).map((p, i) => {
        const v = p.clone().sub(pts[i]);
        return (
          <mesh
            key={i}
            position={p.clone().add(pts[i]).multiplyScalar(0.5)}
            quaternion={new Quaternion().setFromUnitVectors(
              new Vector3(0, 1, 0),
              v.clone().normalize(),
            )}
          >
            <cylinderGeometry args={[0.026, 0.026, v.length()]} />
            <meshBasicMaterial color="#858aff" />
          </mesh>
        );
      })}
      {pts.map((p, i) => (
        <group position={p} key={i}>
          {Array.from({ length: id === 2 ? 4 : 1 }, (_, j) => (
            <mesh key={j} position-y={id === 2 ? j * 0.37 - 0.55 : 0}>
              {id === 0 ? (
                <icosahedronGeometry args={[0.46, 1]} />
              ) : id === 1 ? (
                <cylinderGeometry args={[0.44, 0.44, 0.85, 32]} />
              ) : (
                <boxGeometry args={[1, 0.31, 0.85]} />
              )}
              <meshStandardMaterial
                color="#6250ef"
                metalness={0.45}
                roughness={0.22}
                emissive={
                  id === 2 && i === 1 && step > 0 && step < 3
                    ? "#ff3344"
                    : step === i || (step === 3 && id === 2)
                      ? "#117770"
                      : "#15094c"
                }
              />
            </mesh>
          ))}
          <mesh rotation-x={Math.PI / 2} position-y={id === 2 ? -0.8 : -0.56}>
            <torusGeometry args={[0.62, 0.016, 8, 56]} />
            <meshBasicMaterial color="#92cfff" />
          </mesh>
        </group>
      ))}
      <mesh ref={dot}>
        <sphereGeometry args={[0.105]} />
        <meshBasicMaterial color="white" />
      </mesh>
    </group>
  );
}
export default function Flow({
  visible,
  ...props
}: {
  id: number;
  step: number;
  visible: boolean;
}) {
  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      dpr={[1, 1.25]}
      camera={{ fov: 36 }}
    >
      <ambientLight intensity={1.2} />
      <pointLight position={[2, 3, 3]} intensity={48} color="#87dfff" />
      <directionalLight position={[-3, 2, 1]} intensity={3} color="#ff90ff" />
      <Model {...props} />
    </Canvas>
  );
}
