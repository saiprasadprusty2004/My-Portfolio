"use client";
import { ChibiScene, type ChibiSceneApi } from "@chibi3d/runtime";
import { memo, useRef, useEffect, useMemo, useState } from "react";
import { createKeyboardScene, resolveKeyboardAsset } from "./scene";
import { skills, notes, shortcuts } from "./data";
import { createKeyInput, isTypingTarget } from "./input";
import { useKeyboardSounds } from "./use-keyboard-sounds";
function Board({
  pick,
  onReady,
  fail,
}: {
  pick: (i: number) => void;
  onReady: (value: boolean) => void;
  fail: () => void;
}) {
  const api = useRef<ChibiSceneApi>(null);
  const [ready, set] = useState(false);
  const scene = useMemo(() => {
    const s = createKeyboardScene(
      skills.map((name, i) => ({
        name,
        label: name,
        shortcut: "Key" + shortcuts[i],
        shortDescription: notes[i],
        color: "#303553",
        icon: "/icons/" + i + ".svg",
      })),
    );
    const d = s.document;
    d.nodes[s.boardId].visible = true;
    d.camera.position = [-5.4, 9.65, 10.6];
    d.camera.target = [0, 0, 0];
    d.camera.fov = 36;
    Object.assign(d.environment, {
      preset: null,
      shadows: false,
      softShadows: false,
      exposure: 1.08,
    });
    for (const m of Object.values(d.materials)) {
      if (m.name.startsWith("Logo"))
        Object.assign(m, { emissive: "#242433", emissiveIntensity: 0.45 });
    }
    return s;
  }, []);
  useEffect(() => {
    if (!ready) return;

    const board = document.querySelector(".board")!;
    let frame = 0;
    let previous = 0;
    const progress = () => Math.max(0, Math.min(scrollY / innerHeight, 1.8));
    let position = progress();
    let target = position;
    let offscreen = false;
    const draw = (time: number) => {
      frame = 0;
      if (offscreen) return;
      // Use elapsed time so the damping feels consistent across refresh rates.
      const elapsed = previous ? Math.min(34, time - previous) : 16;
      previous = time;
      position += (target - position) * (1 - Math.exp(-elapsed / 92));
      const settled = Math.abs(target - position) < 0.0008;
      if (settled) position = target;
      // Round the direction change near About rather than snapping between
      // two different angular velocities at exactly one viewport.
      const blend = Math.max(0, Math.min(1, (position - 0.84) / 0.32));
      const excess = position >= 1.16 ? position - 1 : 0.16 * blend * blend;
      const turn = position - excess;
      const align = excess / 0.8;
      api.current?.setNodeTransform(scene.spinId, {
        rotation: [
          0.035 + 0.37 * turn + 0.3 * align,
          -0.075 + 0.21 * turn - 0.61 * align,
          0.04 * (1 - turn),
        ],
      });
      if (!settled) frame = requestAnimationFrame(draw);
      else previous = 0;
    };
    const move = () => {
      target = progress();
      if (!offscreen && !frame && target !== position)
        frame = requestAnimationFrame(draw);
    };
    // Stop sending transform updates while the runtime is asleep. Resume
    // directly at the new scroll position after jumping between sections.
    const observer = new IntersectionObserver(
      ([entry]) => {
        offscreen = !entry.isIntersecting;
        previous = 0;
        if (offscreen) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else {
          position = target = progress();
          if (!frame) frame = requestAnimationFrame(draw);
        }
      },
      { rootMargin: "64px 0px" },
    );
    observer.observe(board);
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", move);
      window.removeEventListener("resize", move);
    };
  }, [ready, scene]);
  const input = useMemo(
    () => createKeyInput(scene.keys, scene.columns),
    [scene],
  );
  const sound = useKeyboardSounds();
  useEffect(() => {
    if (!ready) return;
    const unsub = input.subscribe((key, down) => {
      api.current?.transitionNodeTo(
        key.nodeId,
        down ? key.pressedStateId : "base",
        { duration: down ? 0.055 : 0.09 },
      );
      api.current?.setMaterial(key.materialId, {
        emissive: "#a496ff",
        emissiveIntensity: down ? 0.55 : 0,
      });
      if (down) pick(scene.keys.indexOf(key));
      sound(down);
    });
    const down = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        isTypingTarget(e.target) ||
        scrollY > innerHeight * 2
      )
        return;
      const key = input.shortcuts.get(e.code);
      if (key) input.press(e.code, key.nodeId);
    };
    const up = (e: KeyboardEvent) => input.release(e.code);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", input.releaseAll);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", input.releaseAll);
      input.releaseAll();
      unsub();
    };
  }, [ready, scene, input, pick, sound]);
  return (
    <>
      <ChibiScene
        document={scene.document}
        resolveAsset={resolveKeyboardAsset}
        api={api}
        style={{ width: "100%", height: "100%" }}
        dpr={[1, 1.35]}
        pauseWhenOffscreen
        transparent
        orbit={false}
        orthographic
        pointerTargets={scene.pointerTargets}
        onPointerEvent={(e) => {
          const source = "pointer:" + e.pointerId;
          if (e.type === "pointerDown") input.press(source, e.nodeId);
          if (
            e.type === "pointerUp" ||
            e.type === "pointerCancel" ||
            e.type === "hoverExit"
          )
            input.release(source);
        }}
        onLoad={() => {
          set(true);
          onReady(true);
        }}
        onError={fail}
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
