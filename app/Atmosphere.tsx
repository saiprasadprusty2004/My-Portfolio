"use client";
import { useEffect, useRef, useState } from "react";
import { pauseAmbient } from "./timeline";

export default function Atmosphere({
  live,
  ready,
  onSkip,
}: {
  live: boolean;
  ready: boolean;
  onSkip: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"loading" | "opening" | "done">("loading");
  const armed = useRef(false);
  const reveal = useRef<(() => void) | null>(null);
  useEffect(() => {
    const node = backdrop.current;
    if (!live || !node || phase !== "done") return;
    let closed = false,
      dispose: (() => void) | undefined;
    const rest = () => pauseAmbient(125);
    const lost = () => {
      delete node.dataset.ready;
      dispose?.();
      dispose = undefined;
    };
    node.addEventListener("webglcontextlost", lost);
    window.addEventListener("scroll", rest, { passive: true });
    void import("./sky")
      .then(({ createSky }) => {
        if (!closed) {
          dispose = createSky(node);
          node.dataset.ready = "";
        }
      })
      .catch(lost);
    return () => {
      closed = true;
      window.removeEventListener("scroll", rest);
      node.removeEventListener("webglcontextlost", lost);
      dispose?.();
    };
  }, [phase, live]);
  useEffect(() => {
    if (!live) return;
    const node = canvas.current!;
    let closed = false,
      dispose: (() => void) | undefined;
    node.addEventListener("webglcontextlost", onSkip);
    import("./magic")
      .then(({ startMagic }) => {
        if (closed) return;
        const skip =
          !document.documentElement.dataset.pane ||
          (!!location.hash && location.hash !== "#Home") ||
          scrollY > innerHeight * 0.5;
        const finish = () => {
          delete document.documentElement.dataset.pane;
          setPhase("done");
        };
        const sky = startMagic(node, finish, skip);
        dispose = sky.dispose;
        if (skip) {
          finish();
          return;
        }
        reveal.current = () => {
          if (closed) return;
          if (
            !document.documentElement.dataset.pane ||
            scrollY > innerHeight * 0.5
          ) {
            sky.skip();
            return;
          }
          setPhase("opening");
          sky.reveal();
        };
        if (armed.current) reveal.current();
      })
      .catch(() => {
        if (!closed) onSkip();
      });
    return () => {
      closed = true;
      node.removeEventListener("webglcontextlost", onSkip);
      reveal.current = null;
      dispose?.();
    };
  }, [live, onSkip]);
  useEffect(() => {
    if (!live || armed.current) return;
    // Give the keyboard a chance to upload without waiting on a slow asset.
    const timer = setTimeout(
      () => {
        armed.current = true;
        reveal.current?.();
      },
      ready ? 0 : 650,
    );
    return () => clearTimeout(timer);
  }, [ready, live]);
  return live ? (
    <>
      {phase === "done" && (
        <canvas ref={backdrop} className="ambientSky" aria-hidden="true" />
      )}
      <canvas
        ref={canvas}
        className="magic"
        data-phase={phase}
        aria-hidden="true"
      />
    </>
  ) : null;
}
