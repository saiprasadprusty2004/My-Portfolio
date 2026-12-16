import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import {
  Box,
  Sign,
  Disc,
  Ring,
  Pose,
  Check,
  Ball,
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
} from "./kit";
import { amounts, targets } from "./guides";

export function Energy({ step, choice, choose }: Demo) {
  return (
    <group rotation={[0.19, -0.32, 0]}>
      {[0, 1].map((i) => {
        const selected = choice === i,
          alert = selected && step >= 2;
        const glow = alert ? (i ? mint : gold) : cyan;
        return (
          <Pose
            key={i}
            at={[(i - 0.5) * 2.6, 0, 0]}
            scale={selected ? 1 : 0.86}
            tap={() => choose(i)}
          >
            <Box
              at={[0, -1.16, 0]}
              size={[2.36, 0.18, 1.66]}
              color={selected ? purple : slate}
            />
            <Box
              at={[0, -0.08, 0]}
              size={[1.93, 2.1, 1.14]}
              color={i ? slate : "#323866"}
            />
            <Box at={[0, 1, 0]} size={[2.06, 0.14, 1.29]} color={glow} />
            <Box at={[0.45, 1.18, 0]} size={[0.64, 0.26, 0.68]} color={ink} />
            {Array.from({ length: 4 }, (_, r) => (
              <group key={r} position-y={0.64 - r * 0.4}>
                {[0, 1, 2, 3].map((c) => (
                  <Pose
                    key={c}
                    at={[(c - 1.5) * 0.44, 0, 0.58]}
                    scale={step > 0 && r !== 1 ? 0.81 : 1}
                    speed={5 + c}
                  >
                    <Box
                      size={[0.27, 0.23, 0.045]}
                      color={step === 0 || r === 1 ? glow : ink}
                      lit
                    />
                  </Pose>
                ))}
                <Box
                  at={[0.98, 0, 0]}
                  size={[0.04, 0.21, 0.73]}
                  color={step === 0 || r === 1 ? glow : ink}
                  lit
                />
              </group>
            ))}
            <Sign
              at={[0, -0.88, 0.6]}
              w={1.62}
              h={0.33}
              text={i ? "Library B" : "Lab A"}
            />
            <Pose at={[0, 0.24, 0.62]} scale={alert ? 1 : 0.001}>
              <Box size={[2.1, 0.39, 0.12]} color={glow} lit />
              <Sign
                at={[0, 0, 0.072]}
                w={1.8}
                text={i ? "12 readers" : "0 people"}
                color={ink}
              />
            </Pose>
          </Pose>
        );
      })}
    </group>
  );
}
export function Support({ step, choice, choose, advance }: Demo) {
  return (
    <group>
      {[0, 1].map((i) => (
        <Pose
          key={i}
          at={[
            -2 + (step > 0 && i === choice ? 0.53 : 0),
            0.57 - i * 1.07,
            0.1,
          ]}
          rot={[0, 0.22, i ? 0.07 : -0.07]}
          tap={() => choose(i)}
          scale={i === choice ? 1 : 0.82}
        >
          <Box size={[1.55, 0.87, 0.18]} color={i === choice ? paper : slate} />
          <Sign
            text={i ? "Sign-in" : "₹499"}
            at={[0, -0.15, 0.1]}
            color={i === choice ? ink : paper}
            w={1.23}
            h={0.33}
          />
          {[-1, 1].map((j) => (
            <Box
              key={j}
              size={[0.75, 0.06, 0.05]}
              at={[j * 0.34, 0.21, 0.11]}
              rot={[0, 0, j * 0.33]}
              color={purple}
            />
          ))}
        </Pose>
      ))}
      <Pose
        bob={0.08}
        at={[0, 0.06, 0.54]}
        rot={[
          0,
          step === 1 ? -0.38 : step >= 2 ? 0.44 : 0,
          step === 1 ? 0.12 : 0,
        ]}
        tap={advance}
      >
        <Box size={[1.5, 1.14, 0.87]} r={0.31} color={paper} />
        <Box
          size={[1.25, 0.78, 0.25]}
          r={0.2}
          at={[0, 0.03, 0.4]}
          color={ink}
        />
        {[-1, 1].map((i) => (
          <Box
            key={i}
            at={[i * 0.26, 0.04, 0.54]}
            size={[0.11, 0.25, 0.06]}
            color={step === 3 ? mint : cyan}
            lit
          />
        ))}
        <Box at={[0, 0.72, 0]} size={[0.06, 0.38, 0.06]} color={slate} />
        <Ball
          at={[0, 0.94, 0]}
          radius={0.125}
          color={step > 0 ? mint : purple}
          lit
        />
        <Ring radius={0.63} at={[0, -0.88, 0]} rot={[1.25, 0, 0]} />
      </Pose>
      <Pose
        at={[2, 0, 0]}
        rot={[0, -0.32, 0]}
        scale={step >= 2 ? 1 : 0.82}
        tap={advance}
      >
        <Disc radius={0.78} h={0.27} color={step === 3 ? mint : purple} />
        <Disc radius={0.66} at={[0, 0, 0.14]} color={ink} />
        {step >= 2 ? (
          <Check at={[0, 0, 0.24]} />
        ) : (
          <Sign
            w={1.1}
            h={0.34}
            at={[0, 0, 0.22]}
            text={choice ? "Reset" : "Approve"}
          />
        )}
        <Sign
          text={step === 3 ? "Case closed" : "Salesforce"}
          at={[0, -1, 0]}
          w={1.7}
        />
      </Pose>
      <Trail
        points={[
          [0.55, 0.32, 0],
          [1, 0.46, 0],
          [1.54, 0.13, 0],
        ]}
        show={step >= 2}
        color={mint}
      />
    </group>
  );
}
export function Ledger({ step, choice, choose }: Demo) {
  const value = amounts[choice],
    sent = step > 1;
  return (
    <group>
      {[0, 1].map((i) => (
        <group key={i} position-x={i ? 2 : -2}>
          <Pose
            rot={[0.15, i ? -0.26 : 0.26, 0]}
            at={[0, 0.12, 0]}
            tap={() => choose((choice + 1) % 3)}
          >
            <Box size={[1.94, 1.4, 0.19]} color={i ? purple : blue} r={0.12} />
            <Sign at={[0, 0.4, 0.106]} w={1.46} text={i ? "Mugu" : "Savings"} />
            <Sign
              at={[0, -0.04, 0.106]}
              w={1.64}
              h={0.45}
              text={
                "₹" +
                (
                  (i ? 1000 : 8000) + (sent ? (i ? 1 : -1) * value : 0)
                ).toLocaleString("en-IN")
              }
            />
            <Box
              size={[0.45, 0.16, 0.035]}
              at={[-0.5, -0.44, 0.1]}
              color={gold}
            />
          </Pose>
          <Pose at={[0, -0.99, 0]} scale={sent ? 1 : 0.001}>
            <Sign
              text={(i ? "+" : "−") + "₹" + value}
              w={1.6}
              h={0.35}
              color={i ? mint : pink}
            />
          </Pose>
        </group>
      ))}
      <Trail
        points={[
          [-2, 0.63, -0.4],
          [0, 1.25, -0.4],
          [2, 0.63, -0.4],
        ]}
        show={step > 0}
      />
      <Pose
        at={[[0, -0.74, 0.74, 0][step], [0, 0.91, 0.91, 0][step], 0.78]}
        scale={step === 1 || step === 2 ? 0.74 : 1}
        rot={[
          0.1,
          [0.32, Math.PI * 2, Math.PI * 4, Math.PI * 4 + 0.32][step],
          0,
        ]}
        speed={4.2}
        tap={() => choose((choice + 1) % 3)}
      >
        <Disc radius={0.68} color={gold} h={0.2} />
        <Ring radius={0.55} at={[0, 0, 0.11]} color="#fff1ac" />
        <Sign
          text={"₹" + value}
          w={1}
          h={0.37}
          at={[0, 0, 0.14]}
          color="#482409"
        />
      </Pose>
    </group>
  );
}
export function Cluster({ step, choice, choose }: Demo) {
  const scanner = useRef<Group>(null);
  useFrame((_, dt) => {
    if (scanner.current) scanner.current.rotation.y += dt * 1.7;
  });
  return (
    <group rotation={[0.18, -0.19, 0]}>
      {[0, 1, 2].map((i) => {
        const selected = i === choice;
        const color =
          selected && step === 1 ? pink : selected && step === 2 ? gold : mint;
        return (
          <Pose
            key={i}
            at={[(i - 1) * 1.92, 0, 0]}
            tap={() => choose(i)}
            scale={selected ? 1.04 : 0.92}
          >
            <Ring
              radius={0.85}
              at={[0, -1.03, 0]}
              rot={[turn, 0, 0]}
              color={color}
            />
            {[0, 1, 2, 3].map((j) => (
              <Pose
                key={j}
                at={[
                  0,
                  j * 0.46 - 0.72,
                  selected && step === 1 ? 0.23 * (j % 2) : 0,
                ]}
              >
                <Box
                  size={[1.43, 0.405, 1.03]}
                  color={selected ? slate : ink}
                />
                <Disc radius={0.077} color={color} lit at={[-0.46, 0, 0.52]} />
                <Box
                  size={[0.65, 0.088, 0.06]}
                  at={[0.15, 0, 0.52]}
                  color={ink}
                />
              </Pose>
            ))}
            <Sign
              text={"0" + (i + 1)}
              at={[0, 1.29, 0.14]}
              color={color}
              h={0.36}
              w={0.7}
            />
            {selected && (
              <group ref={scanner}>
                <Ball radius={0.09} at={[0.87, -1.02, 0]} color={color} lit />
              </group>
            )}
            <Pose scale={selected && step === 2 ? 1 : 0.001} at={[0, 0, 0.64]}>
              <Ring radius={0.53} color={gold} w={0.04} />
            </Pose>
          </Pose>
        );
      })}
    </group>
  );
}
export function Access({ step, choice, choose, advance }: Demo) {
  const ok = step === 3 && !choice;
  return (
    <group>
      <Pose
        at={[step === 1 ? -0.74 : -1.46, 0, 0.4]}
        rot={[0, 0.33, step === 1 ? 0.04 : -0.14]}
        tap={() => choose(1 - choice)}
      >
        <Box size={[1.84, 2.4, 0.17]} color={paper} r={0.14} />
        <Box size={[0.62, 0.1, 0.07]} color={ink} at={[0, 0.94, 0.1]} />
        <Disc radius={0.33} color={purple} at={[0, 0.41, 0.09]} />
        <Box size={[0.95, 0.31, 0.13]} at={[0, 0.02, 0.07]} color={purple} />
        <Sign
          w={1.38}
          h={0.32}
          at={[0, -0.38, 0.11]}
          text={choice ? "Guest" : "Analyst"}
          color={ink}
        />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <Box
            key={i}
            at={[(i - 4) * 0.145, -0.82, 0.08]}
            size={[i % 2 ? 0.04 : 0.09, 0.25, 0.06]}
            color={ink}
          />
        ))}
      </Pose>
      <Pose at={[1.28, -0.31, 0]} rot={[0, -0.38, 0]} tap={advance}>
        <Pose
          at={[ok ? 0.44 : 0, ok ? 1.05 : 0.71, 0]}
          rot={[0, ok ? 1.45 : 0, 0]}
        >
          <Ring radius={0.58} w={0.11} arc={Math.PI} color={ok ? mint : cyan} />
          {[-1, 1].map((i) => (
            <Box
              key={i}
              at={[i * 0.58, -0.28, 0]}
              size={[0.2, 0.6, 0.2]}
              color={cyan}
            />
          ))}
        </Pose>
        <Box
          size={[1.88, 1.43, 0.73]}
          color={ok ? "#269f80" : step === 3 ? pink : purple}
          r={0.19}
        />
        <Disc at={[0, 0.09, 0.38]} radius={0.19} color={ink} />
        <Box size={[0.14, 0.43, 0.08]} at={[0, -0.1, 0.38]} color={ink} />
      </Pose>
      <Pose
        at={[-1.32, step >= 2 ? -1 : 1, 1]}
        scale={step === 1 || step === 2 ? 1 : 0.001}
        speed={3.7}
      >
        <Box size={[2.74, 0.045, 0.025]} color={cyan} lit />
      </Pose>
    </group>
  );
}
export function Search({ step, choice, choose }: Demo) {
  const nums = targets;
  const match = nums.indexOf(targets[choice]);
  const mid = [-1, 3, match < 3 ? 1 : match > 3 ? 5 : 3, match][step];
  return (
    <group>
      {nums.map((n, i) => {
        const selected = i === mid;
        const dim =
          (step === 3 && !selected) ||
          (step === 2 && (match === 3 ? i !== 3 : match < 3 ? i >= 3 : i <= 3));
        return (
          <Pose
            key={n}
            at={[
              (i - 3) * 0.9,
              selected ? 0.17 : dim ? -0.59 : -0.23,
              selected ? 0.34 : 0,
            ]}
            scale={dim ? 0.72 : 1}
            rot={[0.28, 0, 0]}
            tap={() => choose(i)}
          >
            <Box
              size={[0.79, 0.96, 0.86]}
              color={
                selected ? (step === 3 ? mint : purple) : dim ? ink : slate
              }
            />
            <Sign
              at={[0, 0, 0.45]}
              text={String(n)}
              w={0.65}
              h={0.43}
              color={selected && step === 3 ? ink : paper}
            />
          </Pose>
        );
      })}
      <Pose at={[mid === -1 ? 0 : (mid - 3) * 0.9, 1.05, 0.4]} bob={0.05}>
        <Sign
          text={step === 0 ? "Find " + targets[choice] : "▼"}
          w={1.66}
          h={0.42}
          color={cyan}
        />
      </Pose>
    </group>
  );
}
