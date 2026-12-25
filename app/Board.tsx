"use client";
import { memo, useRef, useEffect, useState } from "react";
import { keyboard } from "./scene";
import { skills } from "./data";
import { useKeyboardSounds } from "./use-keyboard-sounds";

function Board({
  pick,
  fail,
  onReady,
}: {
  onReady: (v: boolean) => void;
  pick: (i: number) => void;
  fail: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, set] = useState(false);
  const sound = useKeyboardSounds();
  useEffect(() => {
    const node = canvas.current!;
    let disposed = false;
    let stop: (() => void) | undefined;
    node.addEventListener("webglcontextlost", fail);
    keyboard(node, pick, sound)
      .then((cleanup) => {
        if (disposed) cleanup();
        else {
          stop = cleanup;
          set(true);
          onReady(true);
        }
      })
      .catch(() => {
        if (!disposed) fail();
      });
    return () => {
      disposed = true;
      stop?.();
      node.removeEventListener("webglcontextlost", fail);
    };
  }, [pick, fail, sound, onReady]);
  return (
    <>
      <canvas
        ref={canvas}
        style={{ width: "100%", height: "100%" }}
        aria-label="Interactive skills keyboard"
      />
      {!ready && (
        <div className="keyGhost" aria-label="Loading keyboard">
          {skills.map((s) => (
            <i key={s} />
          ))}
        </div>
      )}
    </>
  );
}
export default memo(Board);
