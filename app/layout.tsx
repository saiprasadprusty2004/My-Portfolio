import "@fontsource/dm-serif-display/latin-400.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import "./interactions.css";
import "./themes.css";
export const metadata = {
  metadataBase: new URL("https://sai-prasad-prusty-portfolio.vercel.app"),
  title: "Sai Prasad Prusty | Software Engineer",
  description:
    "Full-stack software, AI automation and distributed systems by Sai Prasad Prusty, Information Technology student at Manipal Institute of Technology.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions can add classes to html and body before React attaches.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          id="first-pane"
          dangerouslySetInnerHTML={{
            __html: `if ((!location.hash || location.hash === "#Home") && window.WebGL2RenderingContext && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
              const root=document.documentElement;
              root.dataset.pane="waiting";
              setTimeout(()=>{delete root.dataset.pane},3000);
            }`,
          }}
        />
        <script
          id="theme"
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("sp:theme")==="light")document.documentElement.dataset.theme="light"}catch{}',
          }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
