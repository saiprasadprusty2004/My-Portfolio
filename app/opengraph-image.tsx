import { ImageResponse } from "next/og";
export default function OG() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 90,
        width: "100%",
        height: "100%",
        background: "linear-gradient(125deg,#080918,#342575)",
        color: "white",
        fontSize: 100,
      }}
    >
      Sai Prasad Prusty
      <div style={{ fontSize: 40, color: "#acbeff" }}>
        Software Engineering · Full Stack · AI
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
