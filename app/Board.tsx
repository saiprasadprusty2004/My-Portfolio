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
        color: [
          "#355498",
          "#413e92",
          "#145591",
          "#282b63",
          "#195789",
          "#4f3b99",
          "#333469",
          "#394391",
          "#206985",
          "#393c85",
          "#653996",
          "#373780",
        ][i % 12],
        icon: "/icons/" + i + ".svg",
      })),
    );
    const d = s.document;
    d.nodes[s.boardId].visible = true;
    d.camera.position = [-5.6, 10, 10];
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

    let frame = 0;
    let previous = 0;
    const progress = () => Math.max(0, Math.min(scrollY / innerHeight, 1.8));
    let position = progress();
    let target = position;
    const draw = (time: number) => {
      frame = 0;
      // Use elapsed time so the damping feels consistent across refresh rates.
      const elapsed = previous ? Math.min(70, time - previous) : 16;
      previous = time;
      position += (target - position) * (1 - Math.exp(-elapsed / 92));
      const settled = Math.abs(target - position) < 0.0008;
      if (settled) position = target;
      const turn = Math.min(position, 1);
      const align = Math.max(0, position - 1) / 0.8;
      api.current?.setNodeTransform(scene.spinId, {
        rotation: [
          0.08 + 0.39 * turn + 0.26 * align,
          -0.08 + 0.38 * turn - 0.8 * align,
          0.04 * (1 - turn),
        ],
      });
      if (!settled) frame = requestAnimationFrame(draw);
      else previous = 0;
    };
    const move = () => {
      target = progress();
      if (!frame && target !== position) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    return () => {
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
        emissive: "#69bfff",
        emissiveIntensity: down ? 0.42 : 0,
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
        dpr={[0.75, 1.25]}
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
      {!ready && <span className="loading">Loading keyboard</span>}
    </>
  );
}

export default memo(Board);
