const icons = require("react-icons/si"),
  render = require("react-dom/server").renderToStaticMarkup,
  React = require("react"),
  fs = require("fs");
const keyprints = {};
const {
  shortcuts: letters,
  skills,
  keyRows,
  keyOrder,
  columns,
} = require("./app/data.ts");
const { FaTheaterMasks } = require("react-icons/fa");
if (
  skills.length !== letters.length ||
  new Set(letters).size !== skills.length ||
  keyRows.some((row) => row.length !== columns) ||
  skills.some((_, i) => !keyOrder.includes(i))
)
  throw Error("Keyboard labels and grid must match");
function Llama({ size, style }) {
  return React.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 32 32",
      style,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2.3,
      strokeLinejoin: "round",
      strokeLinecap: "round",
    },
    React.createElement("path", {
      d: "M8 28 7 15Q3 11 5 2L12 10Q16 8 20 10L27 2Q29 11 25 15L24 28M11 17h.1M21 17h.1M15 22h2l-1 1.5zM13 25q3 3 6 0M9 29h14",
    }),
  );
}
fs.mkdirSync("public/icons", { recursive: true });
"Python Typescript React Nodedotjs Docker Neovim Javascript Cplusplus Fastapi Postgresql Redis Git Linux Gnubash Mongodb Apachekafka Kubernetes Terraform Html5 Css3 Express Numpy Pandas Githubactions Rust Llama Playwright Llvm"
  .split(" ")
  .forEach((name, i) => {
    const Icon =
      { Llama, Playwright: FaTheaterMasks, Css3: icons.SiCss3 || icons.SiCss }[
        name
      ] || icons["Si" + name];
    if (!Icon) throw new Error("Missing key legend for " + name);
    const side = [1, 6, 19].includes(i)
      ? 78
      : [2, 4, 9, 12, 20, 25, 27].includes(i)
        ? 96
        : 88;
    const inset = (160 - side) / 2;
    const symbol = render(React.createElement(Icon, { size: side }));
    // Local to one cap. There is no row or column offset in the artwork.
    keyprints[skills[i]] =
      `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">` +
      `<text x="24" y="36" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="20">${letters[i]}</text>` +
      `<g transform="translate(${inset} ${inset + (i === 25 ? 1.5 : 0)})">${symbol}</g></svg>`;
    fs.writeFileSync(
      "public/icons/" + i + ".svg",
      render(
        React.createElement(Icon, {
          size: 256,
          style: {
            color: [
              "#ffda67",
              "#98cfff",
              "#6feaff",
              "#91ffb2",
              "#8bcaff",
              "#72ffba",
              "#ffe770",
              "#96baff",
              "#69ffdc",
              "#b0daff",
              "#ff777d",
              "#ff956c",
            ][i % 12],
          },
        }),
      ),
    );
  });

if (Object.keys(keyprints).length !== skills.length)
  throw Error("Expected one print per skill");
fs.writeFileSync(
  "app/keyprints.json",
  JSON.stringify(keyprints, null, 2) + "\n",
);
