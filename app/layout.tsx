import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import "./interactions.css";
export const metadata = {
  title: "Sai Prasad Prusty | Software Engineer",
  description:
    "Full-stack software, AI automation and distributed systems by Sai Prasad Prusty, Information Technology student at Manipal Institute of Technology.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions can add classes to html and body before React attaches.
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
