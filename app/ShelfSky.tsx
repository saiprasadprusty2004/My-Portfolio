import { useEffect, useId, useRef } from "react";
import { LinearInterpolant } from "three/src/math/interpolants/LinearInterpolant.js";
import { smoothstep } from "three/src/math/MathUtils.js";
import { onAmbientFrame } from "./timeline";
import { useVisible } from "./ui";

// Keep the original paths of the engraved stars. A Three.js track with
// distance as its time axis gives the light a steady speed between stars.
function chart(...points: [number, number][]) {
  const lengths = [0];
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i],
      [a, b] = points[i - 1];
    lengths.push(lengths[i - 1] + Math.hypot(x - a, y - b));
  }
  const total = lengths[lengths.length - 1];
  const track = new LinearInterpolant(
    Float32Array.from(lengths),
    Float32Array.from(points.flat()),
    2,
  );
  return { points, lengths, total, track };
}
// prettier-ignore
const shelves = [
  chart([31,42], [84,21], [121,45], [174,39], [221,55]),
  chart([302,50], [363,19], [392,33], [446,19], [481,46]),
  chart([718,39], [747,24], [786,52], [839,27], [905,46]),
  chart([966,31], [1016,56], [1064,25], [1091,31], [1148,14]),
];
// prettier-ignore
const title = [chart([894,182], [947,134], [1013,165], [1069,103], [1156,150], [1201,126])];
const star = "M0-5.4Q.6-.6 4.3 0Q.6.6 0 5.4Q-.6.6-4.3 0Q-.6-.6 0-5.4Z";

export default function ShelfSky({
  live,
  heading = false,
}: {
  live: boolean;
  heading?: boolean;
}) {
  const node = useRef<HTMLDivElement>(null);
  const visible = useVisible(node);
  const id = useId();
  const charts = heading ? title : shelves;
  const clock = useRef(0);
  useEffect(() => {
    if (!live || !visible) return;
    const lines = Array.from(
      node.current!.querySelectorAll<SVGGElement>(".starPath"),
      (group, i) => {
        const { track, lengths, total } = charts[i];
        const light = group.querySelector<SVGGElement>(".starLight")!;
        const trail = group.querySelector<SVGPolylineElement>(".starTrail")!;
        return (time: number) => {
          const phase = time * 0.38 + i * 2.4;
          group.setAttribute(
            "transform",
            `translate(${4 * Math.sin(phase)} ${2 * Math.cos(phase * 0.83)})`,
          );
          const cycle = (time / (10 + i * 0.54) + i * 0.38 + 0.11) % 1;
          const progress = smoothstep(cycle, 0.04, 0.8);
          const fade =
            smoothstep(cycle, 0, 0.12) * (1 - smoothstep(cycle, 0.74, 0.87));
          const distance = progress * total;
          const [x, y] = track.evaluate(distance);
          let nearest = total;
          for (const at of lengths)
            nearest = Math.min(nearest, Math.abs(distance - at));
          const pulse = 1 - smoothstep(nearest, 0, 20);
          light.setAttribute(
            "transform",
            `translate(${x} ${y}) scale(${0.6 + 0.87 * pulse})`,
          );
          light.style.opacity = String(fade);
          trail.style.strokeDashoffset = String(0.14 - progress);
          trail.style.opacity = String(0.58 * fade);
        };
      },
    );
    return onAmbientFrame((dt) => {
      clock.current += dt;
      for (const trace of lines) trace(clock.current);
    });
  }, [charts, live, visible]);

  return (
    <div
      className={heading ? "librarySky" : "shelfSky"}
      aria-hidden="true"
      ref={node}
    >
      <svg
        viewBox={heading ? "873 82 349 121" : "0 0 1190 66"}
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id={id + "-glow"}>
            <stop stopColor="currentColor" stopOpacity=".66" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g id={id}>
          {charts.map(({ points }, i) => (
            <g className="starPath" key={i}>
              <polyline
                points={points.join(" ")}
                fill="none"
                stroke="currentColor"
                strokeOpacity=".37"
                strokeWidth=".9"
              />
              {points.map(([x, y], j) =>
                j % 3 ? (
                  <circle key={x} cx={x} cy={y} r="1.9" fill="currentColor" />
                ) : (
                  <path
                    key={x}
                    transform={`translate(${x} ${y})`}
                    d={star}
                    fill="currentColor"
                  />
                ),
              )}
              {live && (
                <>
                  <polyline
                    className="starTrail"
                    points={points.join(" ")}
                    fill="none"
                    pathLength="1"
                    strokeDasharray=".14 1"
                    stroke="var(--spark)"
                    opacity="0"
                  />
                  <g className="starLight" opacity="0" color="var(--spark)">
                    <circle r="14" fill={`url(#${id}-glow)`} />
                    <path d={star} fill="currentColor" />
                  </g>
                </>
              )}
            </g>
          ))}
        </g>
      </svg>
      {/* Reuse the same tracks on multi-row shelves without extra animation loops. */}
      {!heading &&
        [1, 2, 3].map((row) => (
          <svg key={row} viewBox="0 0 1190 66" preserveAspectRatio="none">
            <use href={"#" + id} />
          </svg>
        ))}
    </div>
  );
}
