"use client";
import { useEffect, useRef, useState } from "react";
import type { startMagic } from "./magic";

// Only load Three after the capability and motion checks. The keyboard may
// finish before or after the glass, so neither scene waits on the other forever.
export default function Atmosphere({
  live,
  ready,
  loading,
  onSkip,
}: {
  live: boolean;
  ready: boolean;
  loading: boolean;
  onSkip: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<ReturnType<typeof startMagic> | null>(null);
  const [phase, setPhase] = useState<"loading" | "opening" | "done">("loading");
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!live || !canvas.current) return;
    const node = canvas.current;
    let canceled = false;
    const finish = () => {
      if (!canceled) setPhase("done");
    };
    const failed = () => {
      controller.current?.dispose();
      controller.current = null;
      node.hidden = true;
      finish();
    };
    node.addEventListener("webglcontextlost", failed);
    // Only guard the import. An in-progress shatter owns its own clock.
    const guard = setTimeout(finish, 4800);
    import("./magic")
      .then(({ startMagic }) => {
        if (canceled) return;
        clearTimeout(guard);
        const skip =
          node.dataset.phase === "done" ||
          (!!location.hash && location.hash !== "#Home");
        controller.current = startMagic(node, finish, skip);
        if (skip) finish();
        setAvailable(true);
      })
      .catch(() => {
        clearTimeout(guard);
        if (!canceled) failed();
      });
    return () => {
      canceled = true;
      clearTimeout(guard);
      node.removeEventListener("webglcontextlost", failed);
      controller.current?.dispose();
      controller.current = null;
    };
  }, [live]);
  useEffect(() => {
    if (!available || phase !== "loading") return;
    // Let the keyboard submit its first draw before breaking the pane.
    // Slow or unavailable assets have a bounded wait.
    let frame = 0;
    function reveal() {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          controller.current?.reveal();
          setPhase("opening");
        });
      });
    }
    const id = setTimeout(reveal, ready ? 80 : 3400);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(frame);
    };
  }, [available, phase, ready]);
  return (
    <>
      {live && (
        <canvas
          ref={canvas}
          className="magic"
          data-phase={phase}
          aria-hidden="true"
        />
      )}
      {(live || loading) && phase !== "done" && (
        <div
          className="boot"
          data-phase={phase}
          data-available={available}
          role="status"
        >
          <div className="sigil">
            <b>
              SP<span>.</span>
            </b>
          </div>
          <span>Loading portfolio</span>
          <i />
          <button onClick={onSkip}>Continue in lightweight mode</button>
        </div>
      )}
    </>
  );
}
