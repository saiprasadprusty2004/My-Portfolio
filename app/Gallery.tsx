"use client";
import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import { useInView } from "motion/react";
import {
  FiArrowUpRight,
  FiArrowLeft,
  FiMousePointer,
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiPause,
  FiRotateCcw,
} from "react-icons/fi";
import { projects } from "./projects";
import { guides, demoSteps } from "./guides";
import "./demos.css";
import ProjectFinder, { useFavorites, SaveProject } from "./ProjectFinder";
import { Books, Cover, volume } from "./Books";
import Preview from "./Previews";
import { github } from "./data";

const Flow = dynamic(() => import("./Flow"), { ssr: false });

const stageMs = 1750;

export default function Gallery({
  live,
  reduce,
}: {
  live: boolean;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const nearby = useInView(visual, { once: true, margin: "320px 0px" });
  const inFrame = useInView(visual, { amount: 0.4 });
  const [index, select] = useState(0);
  const reader = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const favorites = useFavorites();
  const [choice, setChoice] = useState(0);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState(0);
  const [playback, setPlayback] = useState<"play" | "pause" | "seek">("play");
  const [take, replay] = useState(0);
  const running = playback === "play" && !reduce && stage < 3;
  const project = projects[index];
  const visible = opened && inFrame;
  const interactive = nearby && live && !failed;
  const guide = guides[project.scene];
  function tryOption(i: number) {
    setChoice(i);
    setStage(project.scene === "flashcards" ? 0 : 1);
    setPlayback(project.scene === "flashcards" ? "seek" : "play");
    replay((t) => t + 1);
  }
  function advance() {
    setPlayback("seek");
    if (stage === 3 && project.scene === "flashcards") {
      setChoice((choice + 1) % 3);
      setStage(0);
    } else setStage((stage + 1) % 4);
  }
  const list = projects;
  const clock = useRef({ frame: "", remaining: stageMs });
  const duration = stage === 0 && interactive ? 1050 : stageMs;
  const currentFrame = project.repo + take + "-" + stage;
  useEffect(() => {
    if (clock.current.frame !== currentFrame)
      clock.current = { frame: currentFrame, remaining: duration };
    if (!running || !visible) return;
    const started = performance.now();
    const timer = setTimeout(
      () => setStage(stage + 1),
      clock.current.remaining,
    );
    return () => {
      clearTimeout(timer);
      clock.current.remaining = Math.max(
        0,
        clock.current.remaining - (performance.now() - started),
      );
    };
  }, [stage, visible, running, currentFrame, duration]);
  // Seeking should finish the transition into the chosen frame. Pause freezes it in place.
  useEffect(() => {
    if (playback !== "pause" || reduce) return;
    const animations =
      visual.current
        ?.querySelector(".mini")
        ?.getAnimations({ subtree: true }) ?? [];
    const active = animations.filter(
      (animation) => animation.playState === "running",
    );
    active.forEach((animation) => animation.pause());
    return () => {
      active.forEach((animation) => {
        if (animation.playState === "paused") animation.play();
      });
    };
  }, [playback, reduce]);
  function choose(next: number) {
    setChoice(
      projects[(next + projects.length) % projects.length].scene === "search"
        ? 5
        : 0,
    );
    select((next + projects.length) % projects.length);
    setStage(0);
    setPlayback("play");
    replay((t) => t + 1);
    reader.current?.scrollTo({ top: 0, behavior: "instant" });
  }
  function openBook(i: number) {
    const dialog = reader.current;
    if (!dialog) return;
    const rect = ref.current
      ?.querySelectorAll(".book")
      [i].getBoundingClientRect();
    if (rect) {
      dialog.style.setProperty(
        "--from-x",
        rect.left + rect.width / 2 - window.innerWidth / 2 + "px",
      );
      dialog.style.setProperty(
        "--from-y",
        rect.top + rect.height / 2 - window.innerHeight / 2 + "px",
      );
    }
    choose(i);
    setOpened(true);
    dialog.showModal();
  }
  // Keep vertical scrolling native. Only capture a finger once the user
  // has moved horizontally, and let the first and last previews resist.
  const gesture = useRef<{
    x: number;
    y: number;
    t: number;
    dragging: boolean;
  } | null>(null);
  function releaseSwipe(e: React.PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    gesture.current = null;
    const surface = e.currentTarget;
    surface.style.transform = "";
    delete surface.dataset.drag;
    if (!start?.dragging || e.type !== "pointerup") return;
    const distance = e.clientX - start.x;
    const speed = distance / Math.max(16, e.timeStamp - start.t);
    if (
      Math.abs(distance) < Math.min(78, surface.clientWidth * 0.22) &&
      Math.abs(speed) < 0.48
    )
      return;
    const next = index + (distance > 0 ? -1 : 1);
    if (next >= 0 && next < list.length) choose(next);
  }
  const swipe = {
    onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
      if (
        (interactive && project.scene === "whiteboard") ||
        !e.isPrimary ||
        e.pointerType === "mouse" ||
        (e.target as Element).closest("button")
      )
        return;
      gesture.current = {
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        dragging: false,
      };
    },
    onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!start || !e.isPrimary) return;
      const dx = e.clientX - start.x;
      if (!start.dragging) {
        if (Math.abs(dx) < 8) return;
        if (Math.abs(e.clientY - start.y) > Math.abs(dx)) {
          gesture.current = null;
          return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        start.dragging = true;
      }
      if (reduce) return;
      const edge =
        (index === 0 && dx > 0) || (index === list.length - 1 && dx < 0);
      const shift = Math.tanh(dx / 190) * (edge ? 18 : 55);
      const tilt =
        Math.tanh(dx / Math.max(20, e.timeStamp - start.t)) * (edge ? 3 : 8);
      e.currentTarget.dataset.drag = "true";
      e.currentTarget.style.transform =
        "perspective(800px) translateX(" +
        shift +
        "px) rotateY(" +
        tilt +
        "deg)";
    },
    onPointerUp: releaseSwipe,
    onPointerCancel: releaseSwipe,
    onLostPointerCapture: releaseSwipe,
  };
  return (
    <div ref={ref} className="gallery">
      <div className="galleryBar libraryBar">
        <span>
          <FiMousePointer aria-hidden="true" />
          <span className="mouseGuide">
            Hover to pull a book out. Click to open it.
          </span>
          <span className="touchGuide">Tap a book to open its demo.</span>
        </span>
        <ProjectFinder {...favorites} onChoose={openBook} />
      </div>
      <Books open={openBook} saved={favorites.saved} />
      <dialog
        ref={reader}
        className="reader"
        aria-labelledby="bookTitle"
        onClose={() => setOpened(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) reader.current?.close();
        }}
        onKeyDown={(e) => {
          if (
            interactive &&
            project.scene === "portfolio" &&
            !e.ctrlKey &&
            !e.altKey &&
            !e.metaKey
          ) {
            const skill = ["E", "Q", "Y"].indexOf(e.key.toUpperCase());
            if (skill !== -1 && !e.repeat) tryOption(skill);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            choose(index + (e.key === "ArrowLeft" ? -1 : 1));
          }
        }}
      >
        <div className="spread">
          <div className="galleryBar readerBar">
            <button
              className="backShelf"
              onClick={() => reader.current?.close()}
            >
              <FiArrowLeft />
              Back to shelf
            </button>
            <span aria-live="polite">
              {volume(index)} / {projects.length}
            </span>
            <SaveProject index={index} {...favorites} />
            <button
              aria-label="Previous project"
              onClick={() => choose(index - 1)}
            >
              <FiChevronLeft />
            </button>
            <button aria-label="Next project" onClick={() => choose(index + 1)}>
              <FiChevronRight />
            </button>
          </div>
          <article className="showcase">
            <div className="demoPanel" data-interactive={interactive}>
              <div
                {...swipe}
                ref={visual}
                className={"visual " + project.scene}
                data-visible={visible}
                role="group"
                aria-label={project.title + " example"}
              >
                {interactive ? (
                  <Flow
                    fail={() => setFailed(true)}
                    take={take}
                    scene={project.scene}
                    step={stage}
                    choice={choice}
                    choose={tryOption}
                    advance={advance}
                    draw={(step) => {
                      setStage(step);
                      setPlayback("seek");
                    }}
                    visible={visible && playback !== "pause"}
                  />
                ) : (
                  <Preview
                    key={project.repo + take}
                    scene={project.scene}
                    step={stage}
                  />
                )}
                <div className="sequence">
                  {(interactive
                    ? demoSteps(project.scene, project.stages)
                    : project.stages
                  ).map((label, i) => (
                    <button
                      key={label}
                      aria-pressed={stage === i}
                      className={i <= stage ? "lit" : ""}
                      onClick={() => {
                        setPlayback("seek");
                        setStage(i);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {interactive && (
                  <output className="resultLine" aria-live="polite">
                    {guide.messages(choice)[stage]}
                  </output>
                )}
                <button
                  className="playDemo"
                  data-running={running && visible}
                  onClick={() => {
                    if (stage === 3) {
                      setStage(0);
                      setPlayback("play");
                      replay((t) => t + 1);
                    } else if (reduce) {
                      setStage(stage + 1);
                    } else setPlayback(running ? "pause" : "play");
                  }}
                >
                  {!reduce && stage < 3 && (
                    <i
                      className="stepProgress"
                      key={currentFrame}
                      style={{ animationDuration: duration + "ms" }}
                    />
                  )}
                  <span
                    className="playIcon"
                    key={stage === 3 ? "again" : running ? "pause" : "resume"}
                  >
                    {stage === 3 ? (
                      <FiRotateCcw />
                    ) : running ? (
                      <FiPause />
                    ) : (
                      <FiPlay />
                    )}
                  </span>
                  {stage === 3
                    ? "Replay"
                    : running
                      ? "Pause"
                      : reduce
                        ? "Next step"
                        : stage === 0
                          ? "Play"
                          : "Resume"}
                </button>
              </div>
              <div className="demoControls">
                <p id="instructions">
                  <span aria-hidden="true">✦</span>
                  {interactive
                    ? guide.instruction
                    : "Choose a step above to explore this example."}
                </p>
                {interactive && (
                  <div
                    className="variants"
                    role="group"
                    aria-label={project.title + " inputs"}
                    aria-describedby="instructions"
                  >
                    {guide.options.map((label, i) => (
                      <button
                        key={label}
                        aria-pressed={i === choice}
                        onClick={() => tryOption(i)}
                      >
                        {label}
                      </button>
                    ))}
                    {project.scene === "flashcards" && (
                      <button onClick={advance}>
                        {["Flip", "Review", "Next", "Study"][stage]}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div key={project.repo} className="projectCopy">
              <small>Project {volume(index)}</small>
              <h3 id="bookTitle">{project.title}</h3>
              <p>{project.summary}</p>
              <div className="tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <p className="demoHelp">
                {interactive
                  ? "Try a sample input below the scene or select a step above it. "
                  : ""}
                Use ← and → to turn the page.
              </p>
              <a href={github + "/" + project.repo}>
                View on GitHub <FiArrowUpRight />
              </a>
            </div>
          </article>

          {opened && <Cover index={index} />}
        </div>
      </dialog>
    </div>
  );
}
