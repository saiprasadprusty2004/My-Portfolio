import { useEffect, useRef } from "react";
import { onAmbientFrame } from "./timeline";
import { useLightTheme } from "./ThemeToggle";
import { smoothstep } from "three/src/math/MathUtils.js";

const charts = [
  [
    [-3, 9],
    [4, 5],
    [10, 7],
    [13, 4],
    [19, 10],
    [25, 8],
    [27, 3],
    [33, 5],
  ],
  [
    [41, 12],
    [44, 7],
    [49, 6],
    [52, 2],
    [57, 8],
    [62, 4],
    [69, 7],
  ],
  [
    [74, 4],
    [79, 7],
    [83, 3],
    [89, 9],
    [93, 4],
    [96, 6],
    [102, 2],
  ],
  [
    [-1, 94],
    [6, 92],
    [11, 97],
    [17, 93],
    [22, 97],
    [30, 95],
  ],
  [
    [38, 98],
    [45, 94],
    [50, 97],
    [57, 92],
    [64, 95],
    [66, 98],
  ],
  [
    [72, 96],
    [77, 92],
    [82, 96],
    [85, 92],
    [90, 95],
    [97, 93],
    [102, 97],
  ],
  [
    [3, 22],
    [5, 29],
    [2, 41],
    [4, 53],
    [2, 63],
    [5, 67],
    [2, 80],
  ],
  [
    [97, 19],
    [95, 32],
    [98, 38],
    [95, 47],
    [97, 53],
    [95, 65],
    [98, 76],
  ],
];
export default function Constellations({ live }: { live: boolean }) {
  const chart = useRef<HTMLDivElement>(null);
  const light = useLightTheme();
  useEffect(() => {
    if (!live || !light) return;
    const jewels = chart.current!.querySelectorAll<HTMLElement>("i");
    let age = 0;
    return onAmbientFrame((delta) => {
      age += delta;
      jewels.forEach((star, i) => {
        const t = smoothstep(Math.sin(age * 1.7 + i * 2.4), -0.5, 1);
        star.style.opacity = String(0.35 + 0.65 * t);
        star.style.scale = String(0.7 + 0.5 * t);
      });
    });
  }, [live, light]);
  if (!light) return null;
  return (
    <div ref={chart} className="readerStars" aria-hidden="true">
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {charts.map((points, k) => (
          <polyline
            key={k}
            fill="none"
            stroke="currentColor"
            strokeWidth=".8"
            strokeOpacity=".43"
            vectorEffect="non-scaling-stroke"
            points={points.map((p) => p.join(",")).join(" ")}
          />
        ))}
      </svg>
      {charts
        .flat()
        .map(([x, y], i) =>
          i % 3 === 2 ? (
            <i key={i} style={{ left: x + "%", top: y + "%" }}></i>
          ) : (
            <b key={i} style={{ left: x + "%", top: y + "%" }} />
          ),
        )}
    </div>
  );
}
