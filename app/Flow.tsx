"use client";
import {
  Component,
  memo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { framePressure, modestDevice } from "./quality";
import { Canvas, useFrame } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import type { Scene } from "./projects";
import type { Demo } from "./kit";
import {
  Energy,
  Support,
  Ledger,
  Cluster,
  Access,
  Search,
} from "./SystemScenes";
import {
  Loan,
  Market,
  Tasks,
  Sentiment,
  Call,
  Chat,
  Portfolio,
} from "./AppScenes";
import { useLightTheme } from "./ThemeToggle";
import SpellLight from "./SpellLight";
import { Rivet, Practice, Compiler } from "./DeveloperScenes";
import { Cube, Comic, Flashcards, Whiteboard } from "./PlayScenes";

type Props = Demo & {
  scene: Scene;
  take: number;
  onReady: (scene: Scene) => void;
};
const worlds = {
  energy: Energy,
  loan: Loan,
  support: Support,
  comic: Comic,
  market: Market,
  tasks: Tasks,
  cube: Cube,
  sentiment: Sentiment,
  whiteboard: Whiteboard,
  ledger: Ledger,
  cluster: Cluster,
  access: Access,
  flashcards: Flashcards,
  call: Call,
  rivet: Rivet,
  practice: Practice,
  llvm: Compiler,
  chat: Chat,
  search: Search,
  portfolio: Portfolio,
} satisfies Record<Scene, React.ComponentType<Demo>>;

function RenderBudget() {
  const [overloaded] = useState(framePressure);
  useFrame(({ viewport, setDpr }, delta) => {
    if (viewport.dpr > 0.85 && overloaded(delta))
      setDpr(Math.max(0.85, viewport.dpr * 0.82));
  });
  return null;
}

// Visibility belongs to the frame loop. Pausing or closing the reader
// should leave the model's geometry, lettering and materials untouched.
const Stage = memo(function Stage({ scene, take, onReady, ...demo }: Props) {
  const root = useRef<Group>(null),
    age = useRef(0);
  const Model = worlds[scene];
  const light = useLightTheme();
  const kind = Object.keys(worlds).indexOf(scene) % 3;
  const firstFrame = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(firstFrame.current);
      firstFrame.current = 0;
    },
    [],
  );
  useFrame(({ pointer, viewport }, dt) => {
    const g = root.current;
    if (!g) return;
    // Start the step timer only after this scene has submitted a frame.
    if (!firstFrame.current)
      firstFrame.current = requestAnimationFrame(() => onReady(scene));
    const delta = Math.min(dt, 0.04);
    age.current += delta;
    const enter = Math.exp(-age.current * 5.5);
    const still = scene === "whiteboard";
    const size = Math.min(viewport.width / 6.95, viewport.height / 3.56);
    g.scale.setScalar(size * (1 - 0.48 * enter));
    g.rotation.x = MathUtils.damp(
      g.rotation.x,
      still ? 0 : -pointer.y * 0.09,
      5,
      delta,
    );
    g.rotation.y = MathUtils.damp(
      g.rotation.y,
      still
        ? 0
        : pointer.x * 0.2 +
            Math.sin(age.current * 0.75) * 0.065 +
            (kind - 1) * enter * 1.35,
      5,
      delta,
    );
    g.rotation.z = (kind === 1 ? 0.28 : -0.19) * enter;
    g.position.y =
      size * (still ? 0 : 0.036 * Math.sin(age.current * 1.26) - enter * 0.23);
  });
  return (
    <>
      <SpellLight
        writing={scene === "rivet"}
        step={demo.step}
        take={take}
        kind={kind}
        light={light}
        color={light ? "#884624" : "#ffcf84"}
      />
      <group ref={root}>
        <Model key={scene === "whiteboard" ? take : scene} {...demo} />
      </group>
    </>
  );
});

class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default memo(function Flow({
  fail,
  active,
  visible,
  ...props
}: Props & { fail: () => void; active: boolean; visible: boolean }) {
  const modest = modestDevice();
  return (
    <div className="world" aria-hidden="true">
      <Boundary fail={fail}>
        <Canvas
          orthographic
          camera={{ position: [0, 0, 10], zoom: 70, near: 0.1, far: 40 }}
          dpr={Math.min(devicePixelRatio, modest ? 1 : 1.5)}
          gl={{ antialias: !modest, alpha: true }}
          frameloop={visible ? "always" : active ? "demand" : "never"}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener("webglcontextlost", fail, {
              once: true,
            })
          }
        >
          <RenderBudget />
          <hemisphereLight args={["#fff1df", "#b496a7", 1.45]} />
          <directionalLight
            position={[-3, 5, 6]}
            intensity={2.1}
            color="#fff2d7"
          />
          <directionalLight
            position={[4, 1, -3]}
            intensity={3.6}
            color="#ffdcaa"
          />
          {active && <Stage key={props.scene} {...props} />}
        </Canvas>
      </Boundary>
    </div>
  );
});
