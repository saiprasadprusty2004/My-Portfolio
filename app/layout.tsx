import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./style.css";
export const metadata = {
  title: "Sai Prasad Prusty | Software Engineer",
  description:
    "Full-stack software, AI automation and distributed systems by Sai Prasad Prusty, Information Technology student at Manipal Institute of Technology.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
