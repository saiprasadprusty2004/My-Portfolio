import { useMemo, useEffect } from "react";
import { print } from "./engravings";
import type { Vec } from "./kit";

// Miniature illuminated motifs in a shared 100-unit drawing space. Kept
// separate from the object faces so clasps, leaves and hands can articulate.
const glyphs = {
  crown:
    "M9 30L24 64L76 64L91 30L67 46L50 17L33 46Z M23 70Q50 64 77 70L75 79Q50 72 25 79Z M50 32L57 47L50 58L43 47Z M15 39L32 59L36 53 M85 39L68 59L64 53",
  crescent:
    "M67 10A42 42 0 1 0 87 77A38 38 0 0 1 67 10Z M35 31Q16 65 51 85 M70 28Q71 47 88 50Q71 53 70 72Q67 52 52 50Q68 47 70 28 M86 16L90 22L86 29L82 22Z",
  owl: "M17 34Q9 21 10 9L34 19Q50 12 66 19L90 9Q89 21 83 34Q94 57 77 78L61 89L50 96L39 89L23 78Q6 57 17 34Z M15 21Q46 23 50 44Q54 23 85 21 M14 45Q34 78 50 44Q66 78 86 45 M44 55L50 66L56 55 M17 52L32 83L43 88 M83 52L68 83L57 88 M32 61L42 74L50 69L58 74L68 61 M40 78L50 85L60 78 M23 39a10 10 0 1 0 20 0a10 10 0 1 0-20 0 M57 39a10 10 0 1 0 20 0a10 10 0 1 0-20 0",
  key: "M43 48A14 14 0 1 1 30 23A14 14 0 1 1 58 23A14 14 0 1 1 45 48 M45 19L56 32L45 45L34 32Z M41 48V93H65V83H58V76H67V68H50V48 M33 56H56 M37 61H53",
  shield:
    "M50 6Q64 18 87 18C87 59 79 80 50 96C21 80 13 59 13 18Q36 18 50 6Z M50 14L80 24Q79 68 50 87Q21 68 20 24Z M50 26L55 44L70 49L55 54L50 73L45 54L30 49L45 44Z",
  compass:
    "M50 7A43 43 0 1 0 50.01 7 M50 15A35 35 0 1 0 50.01 15 M50 0L56 44L100 50L56 56L50 100L44 56L0 50L44 44Z M50 42L58 50L50 58L42 50Z M25 25L39 40M75 25L61 40M25 75L39 60M75 75L61 60",
  quill:
    "M18 92Q32 53 80 13 M25 73Q8 45 39 32L34 45Q53 16 91 6Q91 29 67 43L82 40Q69 68 25 73Z M45 31L41 50M54 54L68 51M61 34L63 21 M45 62L58 59M16 82L24 88L10 98Z",
  letter:
    "M8 20H92V80H8Z M8 20L50 57L92 20M9 80L40 49M91 80L60 49M42 55a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M20 25L50 49L80 25",
  clock:
    "M50 4A46 46 0 1 0 50.01 4 M50 10A40 40 0 1 0 50.01 10 M50 12V21M50 88V79M12 50H21M88 50H79 M50 50L24 30M50 50L77 30M50 50L64 70M45 50a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
  bell: "M12 76Q24 68 23 45Q21 20 50 19Q79 20 77 45Q76 68 88 76Z M15 82H85M42 82Q50 99 58 82 M44 18V14Q50 1 56 14V18 M35 35Q32 42 31 64 M18 14Q3 28 5 44 M82 14Q97 28 95 44",
  vial: "M36 9H64V20H36Z M41 20V42L19 73Q12 89 28 91H72Q88 89 81 73L59 42V20 M28 61Q43 52 54 61T72 61M31 72L26 81H40M46 75L50 67L54 75L50 82Z",
  leaf: "M48 93Q60 49 8 13Q62 12 52 60Q52 36 91 21Q94 73 52 61 M27 24L52 60L79 34 M47 84Q11 73 10 52Q44 53 47 84L28 67 M53 80Q61 67 89 65Q76 88 53 80",
  star: "M50 3L59 38L95 50L59 60L50 97L41 60L5 50L41 38Z M21 21L34 31M79 21L66 31M21 79L34 69M79 79L66 69 M50 30L59 50L50 70L41 50Z",
  lens: "M42 8A34 34 0 1 0 42.01 8 M42 14A28 28 0 1 0 42.01 14 M63 69L72 61L96 86L87 95Z M22 42Q22 25 40 22",
  nib: "M42 9H58L72 50L50 94L28 50Z M50 94V55 M43 48a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M35 18H65M37 24H63",
};
export function Emblem({
  symbol,
  at = [0, 0, 0],
  size = 1,
  dark = false,
}: {
  symbol: keyof typeof glyphs;
  at?: Vec;
  size?: number;
  dark?: boolean;
}) {
  const map = useMemo(
    () =>
      print(320, 320, (c) => {
        c.scale(3.2, 3.2);
        const metal = c.createLinearGradient(10, 5, 84, 90);
        const colors = dark
          ? ["#633821", "#974812", "#392210"]
          : ["#b26929", "#ffe8a8", "#c78a39", "#fff3c7", "#c28227"];
        colors.forEach((color, i) =>
          metal.addColorStop(i / (colors.length - 1), color),
        );
        const outline = new Path2D(glyphs[symbol]);
        c.strokeStyle = dark ? "#ffc865" : "#28120c";
        c.lineWidth = 4.6;
        c.stroke(outline);
        c.strokeStyle = metal;
        c.lineWidth = 2.6;
        c.stroke(outline);
      }),
    [symbol, dark],
  );
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={at}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={map}
        transparent
        depthWrite={false}
        alphaTest={0.09}
        toneMapped={false}
      />
    </mesh>
  );
}
