// Rebuild the static shelf engravings and star fields with node artwork/constellations.cjs
const fs = require("node:fs");
const svg = (view, content, cl = "") =>
  '<svg class="' +
  cl +
  '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
  view +
  '" fill="none">' +
  content +
  "</svg>";
const star = (x, y, s, c = "#f1e2c7") =>
  `<path fill="${c}" transform="translate(${x} ${y}) scale(${s / 10})" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"/>`;
const corner = svg(
  "60 60",
  `<path d="M1 54V8Q1 1 8 1H54L42 6H22L6 22V42Z" fill="#2c243b" stroke="#baaa8f" stroke-width="1.45"/>
 <path d="M7 38V7H38M12 34V12H34M16 45V28Q27 26 28 16H45" stroke="#c7b192" stroke-width="1.05"/>
 <path d="M4 30 7 24 10 30 7 36ZM30 4 36 7 30 10 24 7Z" fill="#dac19c"/>
 ${star(17, 17, 7)}`,
);

const sigil = svg(
  "245 47",
  `
 <path d="M0 11H79Q99 11 108 29L122.5 44 137 29Q146 11 166 11H245" stroke="#b59f86"/>
 <path d="M16 10H105L122 30 140 10H229" stroke="#8478a8" stroke-width="1"/>
 <path d="M32 12Q75 13 92 21L108 29M213 12Q170 13 153 21L137 29" stroke="#9d8ea7"/>
 <path d="M64 12 68 9 72 12 68 15ZM181 12 177 9 173 12 177 15Z" fill="#e0cda5"/>
 <circle cx="122.5" cy="20" r="18.5" fill="#1b162c" stroke="#d2bd92" stroke-width="1.4"/>
 <circle cx="122.5" cy="20" r="15.7" fill="#312b50" stroke="#918196"/>
 <path d="M122 8A12 12 0 1 0 134 23Q126 26 121 20Q117 14 122 8Z" fill="#eed7a6"/>
 ${star(127.5, 16.8, 5, "#ebe4ff")}${star(98, 12, 5)}${star(147, 12, 5)}${star(122.5, 42, 4)}`,
  "arcSigil",
);

let seed = 968;
const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
function stars(width, height, n) {
  let html = "";
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rand() * width),
      y = Math.floor(rand() * height),
      r = rand();
    html +=
      r > 0.965
        ? star(x, y, 2 + rand() * 2.5, "#cfc7ff")
        : `<circle cx="${x}" cy="${y}" r="${(r * 0.92 + 0.21).toFixed(2)}" opacity="${(rand() * 0.62 + 0.18).toFixed(2)}" fill="#d5d6ff"/>`;
  }
  return html;
}
// Only the distant stars are fixed. ShelfSky draws the nearer constellations.
const sky = svg("1190 433", stars(1190, 100, 179));
const backdrop = svg("1420 900", stars(1420, 900, 128), "arcSky");

for (const [name, svg] of Object.entries({ corner, sigil, sky, backdrop })) {
  fs.writeFileSync(
    "public/shelf/" + name + ".svg",
    svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMin slice" '),
  );
}
