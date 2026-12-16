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
import { hours, keyNames } from "./guides";

export function Loan({ step, choice, choose }: Demo) {
  return (
    <group>
      <Pose
        at={[1.83, 0, -0.1]}
        rot={[0.09, -0.35, 0]}
        tap={() => choose(1 - choice)}
      >
        <Box size={[1.73, 2.92, 0.34]} r={0.22} color={slate} />
        <Box
          size={[1.54, 2.73, 0.09]}
          r={0.14}
          at={[0, 0, 0.177]}
          color={ink}
        />
        <Box size={[0.52, 0.1, 0.04]} at={[0, 1.18, 0.23]} color={slate} />
        <Sign text="Mugu" w={1.3} h={0.35} at={[0, 0.81, 0.26]} />
        <Disc
          at={[0, 0.12, 0.24]}
          radius={0.46}
          color={step === 3 ? mint : purple}
        />
        {step === 3 ? (
          <Check at={[0, 0.12, 0.32]} color={ink} />
        ) : (
          <Sign at={[0, 0.12, 0.31]} text="M" w={0.82} h={0.57} />
        )}
        <Sign
          text={["Ready", "Lent", "Due today", "Returned"][step]}
          w={1.4}
          at={[0, -0.7, 0.26]}
          color={step === 2 ? gold : mint}
        />
      </Pose>
      {[0, 1].map((i) => {
        const lending = i === choice && (step === 1 || step === 2);
        return (
          <Pose
            key={i}
            tap={() => choose(i)}
            at={[
              lending ? 0.5 : -2.25 + i * 1.63,
              lending ? 0.3 : 0,
              lending ? 0.88 : 0,
            ]}
            rot={[0.15, 0.28, lending ? 0.21 : -0.13]}
            scale={lending ? 0.62 : i === choice ? 1 : 0.85}
          >
            {i === 0 ? (
              <>
                <Box size={[1.35, 2.1, 0.29]} color={paper} />
                <Box at={[0, 0.6, 0.15]} size={[1.1, 0.48, 0.07]} color={ink} />
                <Sign text="0.00" color={mint} at={[0, 0.6, 0.2]} w={0.86} />
                {Array.from({ length: 16 }, (_, j) => (
                  <Box
                    key={j}
                    size={[0.21, 0.21, 0.09]}
                    color={j % 4 === 3 ? pink : slate}
                    at={[
                      ((j % 4) - 1.5) * 0.28,
                      0.13 - Math.floor(j / 4) * 0.28,
                      0.17,
                    ]}
                  />
                ))}
              </>
            ) : (
              <>
                <Box size={[1.32, 1.8, 0.39]} color={purple} />
                <Box
                  size={[1.23, 1.65, 0.26]}
                  at={[0.06, 0, 0]}
                  color={paper}
                />
                <Box
                  size={[1.27, 1.75, 0.06]}
                  at={[0.03, 0, 0.2]}
                  color={blue}
                />
                <Sign text="DSA" w={1.04} h={0.46} at={[0.03, 0.19, 0.25]} />
                <Box
                  size={[0.79, 0.06, 0.04]}
                  at={[0, -0.21, 0.23]}
                  color={gold}
                />
              </>
            )}
          </Pose>
        );
      })}
      <Pose at={[0.25, 1.15, 1]} scale={step === 2 ? 1 : 0.001} bob={0.06}>
        <Ball radius={0.29} color={gold} />
        <Sign at={[0, 0, 0.31]} color={ink} text="!" w={0.32} h={0.43} />
      </Pose>
    </group>
  );
}
export function Market({ step, choice, choose }: Demo) {
  return (
    <group>
      <Pose
        at={[1.94, -0.28, 0]}
        rot={[0.14, -0.34, 0]}
        tap={() => choose(1 - choice)}
      >
        <Ring
          radius={0.48}
          w={0.07}
          arc={Math.PI}
          color={gold}
          at={[0, 0.8, 0]}
        />
        <Box
          size={[1.8, 1.77, 0.93]}
          color={step === 3 ? "#168872" : purple}
          r={0.14}
        />
        <Sign text="NOIR" w={1.34} h={0.39} at={[0, 0.21, 0.49]} />
        {step === 3 ? (
          <Check at={[0, -0.3, 0.5]} />
        ) : (
          <Sign at={[0, -0.3, 0.5]} text={step ? "1 item" : "Empty"} w={1.4} />
        )}
      </Pose>
      {[0, 1].map((i) => {
        const inBag = i === choice && step > 0;
        return (
          <Pose
            key={i}
            at={
              inBag
                ? [1.93, step === 1 ? 1.04 : 0.75, 0]
                : [-2.04 + i * 2.02, 0, 0]
            }
            scale={inBag ? (step === 1 ? 0.5 : 0.22) : i === choice ? 1 : 0.74}
            rot={[0.13, inBag ? Math.PI * 2 : 0.4, -0.14]}
            speed={4}
            tap={() => choose(i)}
          >
            {i === 0 ? (
              <>
                <Ring
                  radius={0.73}
                  w={0.1}
                  arc={Math.PI}
                  at={[0, 0.27, 0]}
                  color={gold}
                />
                {[-1, 1].map((j) => (
                  <group
                    key={j}
                    position={[j * 0.74, -0.23, 0]}
                    rotation-z={-j * 0.18}
                  >
                    <Box size={[0.46, 1, 0.82]} color={paper} r={0.23} />
                    <Box
                      at={[-j * 0.21, 0, 0]}
                      size={[0.18, 0.81, 0.7]}
                      r={0.09}
                      color={ink}
                    />
                  </group>
                ))}
              </>
            ) : (
              <>
                <Box size={[0.71, 2.56, 0.19]} color={purple} />
                <Box size={[1.33, 1.37, 0.31]} color={paper} r={0.27} />
                <Box
                  size={[1.2, 1.24, 0.2]}
                  at={[0, 0, 0.14]}
                  color={ink}
                  r={0.24}
                />
                <Ring
                  radius={0.42}
                  w={0.06}
                  at={[0, 0, 0.25]}
                  color={mint}
                  arc={4.9}
                />
                <Sign text="10:10" w={0.67} h={0.25} at={[0, 0, 0.26]} />
              </>
            )}
            {!inBag && (
              <Sign
                text={i ? "₹2,499" : "₹3,499"}
                w={1.38}
                at={[0, i ? -1.57 : -1.19, 0]}
              />
            )}
          </Pose>
        );
      })}
    </group>
  );
}
export function Tasks({ step, choice, choose }: Demo) {
  const colors = [pink, cyan, purple, gold];
  const x = (i: number) => (i % 2 ? 1.26 : -1.26),
    y = (i: number) => (i < 2 ? 0.72 : -0.72);
  return (
    <group rotation={[0.13, -0.1, 0]}>
      {["Do now", "Schedule", "Delegate", "Drop"].map((label, i) => (
        <Pose
          key={label}
          at={[x(i), y(i), i === choice ? 0.11 : 0]}
          tap={() => choose(i)}
        >
          <Box
            size={[2.4, 1.32, 0.23]}
            color={i === choice ? "#393863" : ink}
          />
          <Box
            size={[0.07, 0.92, 0.05]}
            at={[-1.02, 0, 0.13]}
            color={colors[i]}
            lit
          />
          <Sign
            text={label}
            at={[0, 0.32, 0.14]}
            w={1.88}
            h={0.32}
            color={colors[i]}
          />
        </Pose>
      ))}
      <Pose
        at={step > 1 ? [x(choice), y(choice) - 0.24, 0.44] : [0, 0, 0.74]}
        scale={step === 1 ? 1.28 : 1}
        rot={[0, 0, step < 2 ? -0.14 : 0]}
        tap={() => choose((choice + 1) % 4)}
      >
        <Box size={[1.9, 0.58, 0.12]} color={paper} />
        <Sign
          text={
            step === 3
              ? ["Now", "Fri 10:00", "Assigned", "Dropped"][choice]
              : "Prepare slides"
          }
          w={1.69}
          h={0.29}
          at={[0, 0, 0.075]}
          color={ink}
        />
      </Pose>
    </group>
  );
}
export function Calendar({ step, choice, choose }: Demo) {
  return (
    <group rotation={[0.2, -0.26, 0]}>
      <Box size={[4.9, 2.88, 0.23]} color={slate} r={0.18} />
      {[-1.55, -0.8, 0, 0.8, 1.55].map((x) => (
        <Ring
          key={x}
          at={[x, 1.36, 0.13]}
          rot={[0, turn, 0]}
          radius={0.22}
          w={0.045}
          color={purple}
        />
      ))}
      {hours.map((h, i) => (
        <Pose key={h} at={[0, 0.73 - 0.83 * i, 0.16]} tap={() => choose(i)}>
          <Box size={[4.56, 0.73, 0.12]} color={i === choice ? blue : ink} />
          <Sign text={h + ":00"} at={[-1.65, 0, 0.08]} w={1.04} h={0.32} />
          <Sign text="+" h={0.34} at={[1.8, 0, 0.08]} w={0.5} />
        </Pose>
      ))}
      <Pose
        at={[
          step < 2 ? 0.14 : 0.52,
          step < 2 ? 0 : 0.73 - 0.83 * choice,
          step < 2 ? 0.95 : 0.34,
        ]}
        rot={[0, 0, step < 2 ? -0.16 : 0]}
        scale={step < 2 ? 1.13 : 1}
        tap={() => choose((choice + 1) % 3)}
      >
        <Box size={[2.78, 0.58, 0.16]} color={step === 3 ? mint : paper} />
        <Sign
          text={
            ["Write report", "Focus · 1 h", "Write report", "Done · 1 h"][step]
          }
          color={ink}
          w={2.53}
          h={0.32}
          at={[0, 0, 0.1]}
        />
      </Pose>
    </group>
  );
}
export function Sentiment({ step, choice, choose }: Demo) {
  const color = choice ? pink : mint;
  return (
    <group>
      <Pose
        at={[-1.73, 0, 0]}
        rot={[0.13, 0.28, 0]}
        tap={() => choose(1 - choice)}
      >
        <Box size={[2.55, 2.14, 0.25]} color={slate} r={0.22} />
        <Sign text="Audio review" w={2.14} at={[0, 0.65, 0.15]} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Sign
            key={i}
            text="★"
            w={0.44}
            h={0.49}
            color={i < (choice ? 1 : 5) ? gold : ink}
            at={[(i - 2) * 0.44, 0.12, 0.15]}
          />
        ))}
        <Sign
          text={choice ? "Muddy" : "Clear"}
          w={1.8}
          h={0.43}
          at={[0, -0.46, 0.15]}
          color={step ? color : paper}
        />
      </Pose>
      <group position={[1.48, -0.88, 0]} rotation={[0.19, -0.18, 0]}>
        {["MLP", "CNN", "LSTM"].map((model, i) => {
          const height =
            step < 2
              ? 0.32 + 0.16 * i
              : choice
                ? [1.39, 1.8, 1.55][i]
                : [1.74, 1.47, 1.92][i];
          return (
            <Pose
              key={model}
              at={[(i - 1) * 0.94, 0, 0]}
              tap={() => choose(1 - choice)}
            >
              <Box size={[0.91, 0.13, 0.87]} color={slate} />
              <Pose at={[0, height / 2, 0]} stretch={height} speed={4 + i}>
                <Box
                  size={[0.62, 1, 0.61]}
                  color={step >= 2 ? color : purple}
                />
              </Pose>
              <Sign w={0.88} text={model} h={0.27} at={[0, -0.28, 0.52]} />
            </Pose>
          );
        })}
      </group>
    </group>
  );
}
export function Call({ step, choice, choose }: Demo) {
  return (
    <group>
      {[0, 1].map((i) => (
        <Pose
          key={i}
          at={[(i - 0.5) * 4.14, 0, 0]}
          rot={[0.12, i ? -0.34 : 0.34, i ? -0.11 : 0.11]}
          tap={() => choose(i)}
        >
          <Box size={[1.45, 2.68, 0.28]} color={slate} r={0.23} />
          <Box
            size={[1.31, 2.5, 0.15]}
            color={ink}
            at={[0, 0, 0.13]}
            r={0.16}
          />
          <Sign w={1.1} text={i ? "Alex" : "You"} at={[0, 0.86, 0.23]} />
          <Disc radius={0.4} at={[0, 0.1, 0.23]} color={i ? purple : blue} />
          <Sign w={0.76} text={i ? "A" : "S"} h={0.51} at={[0, 0.1, 0.3]} />
          <Pose rot={[0, 0, step === 3 ? 0.1 : 0.86]} at={[0, -0.77, 0.31]}>
            <Box size={[0.65, 0.13, 0.12]} color={step === 3 ? pink : mint} />
            {[-1, 1].map((j) => (
              <Box
                key={j}
                size={[0.18, 0.2, 0.15]}
                color={step === 3 ? pink : mint}
                at={[j * 0.26, -0.06, 0]}
              />
            ))}
          </Pose>
        </Pose>
      ))}
      <Pose scale={step === 1 ? 1 : 0.001} bob={0.08}>
        <Ring radius={0.73} />
        <Ring radius={0.48} color={purple} />
        <Ball radius={0.2} color={cyan} />
      </Pose>
      {Array.from({ length: 11 }, (_, i) => (
        <Pose
          key={i}
          bob={step === 2 && !choice ? 0.18 * Math.sin(i * 2) : 0}
          at={[(i - 5) * 0.2, 0, 0]}
          scale={step === 2 ? 1 : 0.001}
        >
          <Box
            size={[0.11, choice ? 0.16 : 0.37 + ((i * 7) % 5) * 0.28, 0.12]}
            color={choice ? gold : cyan}
            lit
          />
        </Pose>
      ))}
    </group>
  );
}
export function Chat({ step, choice, choose }: Demo) {
  return (
    <group>
      {[0, 1].map((i) => (
        <Pose
          key={i}
          at={[i ? 0.47 : -0.47, i ? -0.23 : 0.85, i ? 0.42 : 0]}
          scale={i && step === 0 ? 0.01 : 1}
          rot={[0, i ? -0.21 : 0.21, 0]}
          tap={() => choose(1 - choice)}
        >
          <Box size={[4.51, 0.93, 0.46]} color={i ? purple : slate} r={0.23} />
          <Box
            size={[0.42, 0.39, 0.24]}
            at={[i ? 1.83 : -1.83, -0.36, 0]}
            rot={[0, 0, 0.64]}
            color={i ? purple : slate}
          />
          {i === 1 && step === 1 ? (
            [0, 1, 2].map((j) => (
              <Pose
                key={j}
                at={[(j - 1) * 0.32, 0, 0.26]}
                bob={0.17 * Math.cos(j * 2)}
              >
                <Ball radius={0.081} color={paper} lit />
              </Pose>
            ))
          ) : (
            <Sign
              w={4.1}
              h={0.41}
              at={[0, 0, 0.25]}
              text={
                i
                  ? choice
                    ? "It failed again."
                    : "It went great!"
                  : "How was the launch?"
              }
            />
          )}
        </Pose>
      ))}
      <Pose scale={step === 3 ? 1 : 0.001} at={[1.4, -1.22, 0.3]}>
        <Sign
          text={choice ? "Mugu · Frustrated" : "Mugu · Happy"}
          color={choice ? pink : mint}
          w={2.92}
          h={0.34}
        />
      </Pose>
    </group>
  );
}
export function Portfolio({ step, choice, choose }: Demo) {
  return (
    <group rotation={[0.54, -0.32, -0.07]}>
      <Box size={[5.48, 2.63, 0.34]} color={slate} r={0.2} />
      {Array.from({ length: 15 }, (_, i) => {
        const active = i > 5 && i < 9,
          selected = i === 6 + choice;
        const c = [cyan, gold, mint][i - 6];
        return (
          <Pose
            key={i}
            at={[
              ((i % 5) - 2) * 1.02,
              (1 - Math.floor(i / 5)) * 0.82,
              selected && step === 1 ? 0.22 : 0.42,
            ]}
            tap={active ? () => choose(i - 6) : undefined}
          >
            <Box
              size={[0.92, 0.72, 0.42]}
              color={selected && step > 1 ? c : active ? purple : ink}
              r={0.12}
            />
            {active && (
              <Sign
                text={
                  step >= 2 && selected
                    ? keyNames[choice]
                    : ["E", "Q", "Y"][i - 6]
                }
                color={step >= 2 && selected ? ink : paper}
                w={0.81}
                h={0.36}
                at={[0, 0, 0.23]}
              />
            )}
          </Pose>
        );
      })}
    </group>
  );
}
