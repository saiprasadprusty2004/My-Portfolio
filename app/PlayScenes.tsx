import { Emblem } from "./Gilding";
import { Plate } from "./Illumination";
import { GoldThread } from "./GoldDust";
import { useRef, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { Vector3 } from "three";
import {
  Box,
  Sign,
  PageLabel,
  Ball,
  Disc,
  Pose,
  Trail,
  turn,
  cyan,
  purple,
  mint,
  pink,
  gold,
  ink,
  paper,
  blue,
  slate,
  type Demo,
  type Vec,
} from "./kit";
import { cards } from "./guides";
export function Cube({ step, choice, choose }: Demo) {
  return (
    <group rotation={[0.43, -0.61, 0.03]} scale={0.85}>
      {step > 0 && step < 3 && (
        <group position-y={(1 - choice) * 0.78}>
          <GoldThread
            start={[-1.47, 0, -0.32]}
            bend={[0, 0.03, 3.65]}
            end={[1.49, 0, -0.46]}
            rate={step === 1 ? 1.33 : -1.33}
          />
        </group>
      )}
      {[0, 1, 2].map((row) => (
        <Pose
          key={row}
          at={[0, (1 - row) * 0.78, 0]}
          rot={[0, step === 1 && choice === row ? turn : 0, 0]}
          speed={4.2}
          tap={() => choose(row)}
        >
          {[-1, 0, 1].flatMap((x) =>
            [-1, 0, 1].map((z) => (
              <group key={x + ":" + z} position={[x * 0.78, 0, z * 0.78]}>
                <Box size={[0.766, 0.766, 0.766]} color="#27182a" />
                {z === 1 && (
                  <Emblem size={0.51} at={[0, 0, 0.417]} symbol="star" />
                )}
                {x === 1 && (
                  <group rotation-y={turn}>
                    <Emblem
                      size={0.51}
                      at={[0, 0, 0.417]}
                      symbol="crescent"
                      dark
                    />
                  </group>
                )}
                {row === 0 && (
                  <group rotation-x={-turn}>
                    <Emblem size={0.51} at={[0, 0, 0.417]} symbol="leaf" dark />
                  </group>
                )}
                {z === 1 && (
                  <Box
                    size={[0.67, 0.67, 0.035]}
                    at={[0, 0, 0.39]}
                    color={purple}
                    lit
                  />
                )}
                {x === 1 && (
                  <Box
                    size={[0.035, 0.67, 0.67]}
                    at={[0.39, 0, 0]}
                    color={cyan}
                    lit
                  />
                )}
                {x === -1 && (
                  <group rotation-y={-turn}>
                    <Box
                      size={[0.67, 0.67, 0.035]}
                      at={[0, 0, 0.39]}
                      color="#9a344f"
                      lit
                    />
                    <Emblem size={0.51} at={[0, 0, 0.417]} symbol="crown" />
                  </group>
                )}
                {z === -1 && (
                  <Box
                    size={[0.67, 0.67, 0.035]}
                    at={[0, 0, -0.39]}
                    color={gold}
                    lit
                  />
                )}
                {row === 0 && (
                  <Box
                    size={[0.67, 0.035, 0.67]}
                    at={[0, 0.39, 0]}
                    color={mint}
                    lit
                  />
                )}
              </group>
            )),
          )}
        </Pose>
      ))}
    </group>
  );
}
export function Flashcards({ step, choice, advance }: Demo) {
  const active = cards[(choice + (step === 3 ? 1 : 0)) % 3];
  return (
    <group rotation={[0.09, -0.13, 0]}>
      {[-1, 1].map((i) => (
        <Box
          key={i}
          size={[4.44, 2.36, 0.11]}
          at={[0, 0, i === 1 ? -0.3 : -0.49]}
          rot={[0, 0, i * 0.13]}
          color={i === 1 ? purple : blue}
        />
      ))}
      <Pose
        at={[0, step === 2 ? 0.12 : 0, step === 2 ? 0.63 : 0.28]}
        rot={[
          0,
          [0, Math.PI, Math.PI, Math.PI * 2][step],
          step === 2 ? 0.1 : 0,
        ]}
        speed={5.6}
        tap={advance}
      >
        <Box
          size={[4.48, 2.4, 0.12]}
          color={step === 2 ? mint : paper}
          r={0.16}
        />
        {[0, 1].map((side) => (
          <group key={side} rotation-y={side * Math.PI}>
            <Plate
              design="border"
              w={4.47}
              h={2.39}
              at={[0, 0, 0.068]}
              bronze
            />
            <Pose at={[1.15, 0.57, 0.08]} rot={[0, 0, (step + side) * 0.83]}>
              <Plate design="rosette" w={0.38} bronze />
            </Pose>
            <Emblem
              dark
              size={0.42}
              at={[-1.15, 0.57, 0.08]}
              symbol={side ? "key" : "compass"}
            />
            <Sign
              text={side ? "ANSWER" : "QUESTION"}
              w={2.3}
              h={0.28}
              color="#74361c"
              at={[0, 0.57, 0.07]}
            />
            <Sign
              text={active[side]}
              w={3.94}
              h={side ? 0.46 : 0.78}
              color={ink}
              at={[0, 0.02, 0.07]}
            />
            <Sign
              text={
                side ? (step === 2 ? "Remembered" : "Review") : "Tap to flip"
              }
              w={2.82}
              h={0.29}
              color={slate}
              at={[0, -0.61, 0.07]}
            />
          </group>
        ))}
      </Pose>
    </group>
  );
}
export function Comic({ step, choice, choose }: Demo) {
  return (
    <group rotation={[0.09, 0, 0]}>
      {[0, 1, 2].map((i) => (
        <Pose
          key={i}
          at={[(i - 1) * 2.05, 0, i === 1 ? -0.15 : 0.08]}
          rot={[0, (1 - i) * 0.29, 0]}
          tap={() => choose(1 - choice)}
        >
          <Box size={[2.07, 2.77, 0.13]} color={paper} />
          <Box
            size={[1.88, 2.58, 0.08]}
            color={
              choice
                ? ["#385aa3", "#bd694e", ink][i]
                : ["#37429a", "#6345a4", "#28265f"][i]
            }
            at={[0, 0, 0.09]}
          />
          <Pose
            scale={step > i ? 1 : 0.001}
            at={[0, -0.05, 0.16]}
            rot={[step > i ? 0 : -turn, 0, 0]}
            speed={4.6}
          >
            <Plate design="hills" w={1.73} h={2.32} at={[0, 0, 0.01]} />
            <Ball
              radius={0.31}
              color={choice && i === 2 ? paper : gold}
              at={[0.45, 0.6 - i * 0.11, 0.09]}
              lit
            />
            {!choice && i === 2 && (
              <Emblem symbol="crescent" size={0.55} at={[-0.38, 0.65, 0.075]} />
            )}
            <Box
              size={[1.8, 0.18, 0.74]}
              at={[0, -0.89, 0.14]}
              color={choice ? "#256253" : "#e88982"}
            />
            {choice ? (
              [-1, 0, 1].map((j) => (
                <group key={j} position={[j * 0.49, -0.3, 0.23]}>
                  <Box size={[0.1, 0.94, 0.09]} color={ink} />
                  <mesh position-y={j === -1 ? 0.36 : 0.08}>
                    <coneGeometry args={[0.39, j === -1 ? 1.5 : 1.08, 6]} />
                    <meshStandardMaterial color={j === 1 ? mint : "#27a895"} />
                  </mesh>
                </group>
              ))
            ) : (
              <group
                position={[-0.32 + i * 0.29, -0.38, 0.36]}
                rotation-y={-0.35}
              >
                <Box size={[0.9, 0.41, 0.5]} color={paper} />
                <Box
                  size={[0.44, 0.12, 0.06]}
                  at={[0.13, 0.04, 0.26]}
                  color={ink}
                />
                <Box
                  size={[0.04, 0.47, 0.04]}
                  at={[-0.16, 0.38, 0]}
                  color={slate}
                />
                <Ball radius={0.087} at={[-0.16, 0.66, 0]} color={pink} lit />
                {[-1, 1].map((j) => (
                  <Pose
                    key={j}
                    at={[j * 0.31, -0.25, 0.19]}
                    rot={[0, 0, -step * 1.83]}
                  >
                    <Disc radius={0.2} h={0.22} color={ink} />
                    <Emblem symbol="compass" at={[0, 0, 0.12]} size={0.35} />
                  </Pose>
                ))}
              </group>
            )}
          </Pose>
          <Sign
            text={"0" + (i + 1)}
            at={[-0.65, 1.03, 0.17]}
            w={0.41}
            h={0.24}
          />
        </Pose>
      ))}
    </group>
  );
}
export function Whiteboard({ step, choice, draw }: Demo) {
  const [stroke, setStroke] = useState<Vec[]>([]);
  const pen = useRef<number | null>(null);
  const drawing = stroke.length > 1;
  function point(e: ThreeEvent<PointerEvent>): Vec {
    const local = e.object.worldToLocal(new Vector3().copy(e.point));
    return [
      Math.max(-1.22, Math.min(1.22, local.x)),
      Math.max(-0.88, Math.min(0.88, local.y)),
      0,
    ];
  }
  function end(e: ThreeEvent<PointerEvent>) {
    if (e.pointerId !== pen.current) return;
    pen.current = null;
    draw(3);
    (e.target as Element).releasePointerCapture(e.pointerId);
  }
  return (
    <group>
      {[0, 1].map((i) => (
        <group
          key={i}
          position={[(i - 0.5) * 3.43, 0, 0]}
          rotation-y={i ? -0.13 : 0.13}
        >
          <Box size={[2.75, 2.16, 0.19]} color={slate} />
          <Box size={[2.58, 2, 0.11]} color={paper} at={[0, 0, 0.09]} />
          <Plate design="border" w={2.57} h={1.99} at={[0, 0, 0.15]} bronze />
          <group position-z={0.18}>
            {drawing ? (
              <Trail
                points={stroke}
                color={choice ? "#a42f47" : "#513065"}
                width={0.039}
                duration={0.05}
                show={step >= 1}
              />
            ) : (
              step >= (i ? 3 : 1) && (
                <Plate
                  design={choice ? "heart" : "mountain"}
                  w={choice ? 1.72 : 2.03}
                  h={1.8}
                  reveal
                />
              )
            )}
          </group>
          <PageLabel
            text={i ? "Mugu" : "Sai"}
            w={1.54}
            h={0.33}
            at={[0, -1.33, 0]}
          />
          {!i && (
            <mesh
              position-z={0.24}
              onPointerDown={(e) => {
                e.stopPropagation();
                pen.current = e.pointerId;
                draw(1);
                (e.target as Element).setPointerCapture(e.pointerId);
                setStroke([point(e)]);
              }}
              onPointerMove={(e) => {
                if (pen.current !== e.pointerId) return;
                const p = point(e);
                setStroke((old) => {
                  const last = old.at(-1);
                  if (
                    !last ||
                    old.length >= 120 ||
                    Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.045
                  )
                    return old;
                  return [...old, p];
                });
              }}
              onPointerUp={end}
              onPointerCancel={end}
            >
              <planeGeometry args={[2.58, 2]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )}
        </group>
      ))}
      {step >= 2 && (
        <GoldThread
          start={[-1.83, 1.02, -0.09]}
          bend={[0, 1.98, -0.09]}
          end={[1.83, 1.02, -0.09]}
        />
      )}
      <Pose
        at={[0, 0, 0.26]}
        scale={step >= 2 || (drawing && step === 1) ? 1 : 0.001}
        bob={0.07}
      >
        <Pose rot={[0, 0, step === 2 ? -1.57 : -0.69]}>
          <Emblem symbol="nib" size={0.8} />
        </Pose>
      </Pose>
    </group>
  );
}
