const icons = require("react-icons/si"),
  render = require("react-dom/server").renderToStaticMarkup,
  React = require("react"),
  fs = require("fs");
fs.mkdirSync("public/icons", { recursive: true });
"Python Typescript React Nodedotjs Docker Neovim Javascript Cplusplus Fastapi Postgresql Redis Git Linux Gnubash Mongodb Apachekafka Kubernetes Terraform Html5 Css3 Express Numpy Pandas Githubactions"
  .split(" ")
  .forEach((name, i) => {
    const Icon = icons["Si" + name] || icons.SiCss;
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
