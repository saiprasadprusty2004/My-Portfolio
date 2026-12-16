"use client";
import { Component, useEffect, useRef, type ReactNode } from "react";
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
  Calendar,
  Sentiment,
  Call,
  Chat,
  Portfolio,
} from "./AppScenes";
import { Cube, Comic, Flashcards, Whiteboard } from "./PlayScenes";

type Props = Demo & {
  scene: Scene;
  visible: boolean;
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
  calendar: Calendar,
  chat: Chat,
  search: Search,
  portfolio: Portfolio,
} satisfies Record<Scene, React.ComponentType<Demo>>;

function Stage({ scene, take, onReady, ...demo }: Props) {
  const root = useRef<Group>(null),
    age = useRef(0);
  const Model = worlds[scene];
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
    const enter = Math.exp(-age.current * 7);
    const still = scene === "whiteboard";
    const size = Math.min(viewport.width / 6.95, viewport.height / 3.56);
    g.scale.setScalar(size * (1 - 0.19 * enter));
    g.rotation.x = MathUtils.damp(
      g.rotation.x,
      still ? 0 : -pointer.y * 0.09,
      5,
      delta,
    );
    g.rotation.y = MathUtils.damp(
      g.rotation.y,
      still ? 0 : pointer.x * 0.2 + Math.sin(age.current * 0.75) * 0.065,
      5,
      delta,
    );
    g.rotation.z = -0.07 * enter;
    g.position.y =
      size * (still ? 0 : 0.036 * Math.sin(age.current * 1.26) - enter * 0.23);
  });
  return (
    <group ref={root}>
      <Model key={scene === "whiteboard" ? take : scene} {...demo} />
    </group>
  );
}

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
export default function Flow({
  fail,
  active,
  ...props
}: Props & { fail: () => void; active: boolean }) {
  return (
    <div className="world" aria-hidden="true">
      <Boundary fail={fail}>
        <Canvas
          orthographic
          camera={{ position: [0, 0, 10], zoom: 70, near: 0.1, far: 40 }}
          dpr={[1, 1.4]}
          gl={{ antialias: true, alpha: true }}
          frameloop={props.visible ? "always" : "never"}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener("webglcontextlost", fail, {
              once: true,
            })
          }
        >
          <hemisphereLight args={["#f5f4ff", "#9583ff", 1.55]} />
          <directionalLight
            position={[-3, 5, 6]}
            intensity={2.1}
            color="#edf5ff"
          />
          <directionalLight
            position={[4, 1, -3]}
            intensity={3.6}
            color="#be9bff"
          />
          {active && <Stage key={props.scene} {...props} />}
        </Canvas>
      </Boundary>
    </div>
  );
}
