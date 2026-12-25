"use client";
import dynamic from "next/dynamic";
import {
  memo,
  useCallback,
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
} from "react";
import { useVisible } from "./ui";
import { afterScrolling, modestDevice } from "./quality";
import { play, ease } from "./timeline";
import { Matrix4 } from "three/src/math/Matrix4.js";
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
import { projects, type Scene } from "./projects";
import { guides, demoSteps } from "./guides";
import "./demos.css";
import "./reader.css";
import Constellations from "./Constellations";
import ShelfSky from "./ShelfSky";
import ThemeToggle from "./ThemeToggle";
import ProjectFinder, { useFavorites, SaveProject } from "./ProjectFinder";
import { BookMark, Books, Cover, volume } from "./Books";
const Preview = dynamic(() => import("./Previews"), { ssr: false });
let turn: typeof import("./book-turn") | undefined;
const loadTurn = async () => (turn ??= await import("./book-turn"));
import { github } from "./data";

const loadFlow = () => import("./Flow");
const Flow = dynamic(loadFlow, { ssr: false });

const stageMs = 1750;

function Gallery({ live, reduce }: { live: boolean; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const nearby = useVisible(ref, "620px 0px", 0, true);
  const approaching = useVisible(ref, "1600px 0px");
  const inFrame = useVisible(visual, "0px", 0.4);
  const [index, select] = useState(0);
  const reader = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<
    "shelf" | "turning" | "reading" | "closing"
  >("shelf");
  const closing = phase === "closing";
  const openness = useRef(0);
  const [started, setStarted] = useState(false);
  const [prepared, setPrepared] = useState(false);
  const [warm, setWarm] = useState(false);
  const [primed, setPrimed] = useState(false);
  const [rendered, setRendered] = useState<Scene | null>(null);
  const opened = phase !== "shelf";
  const reading = phase === "reading" || (opened && reduce);
  const favorites = useFavorites();
  const [choice, setChoice] = useState(0);
  const [failed, setFailed] = useState(false);
  const [stage, setStage] = useState(0);
  const [playback, setPlayback] = useState<"play" | "pause" | "seek">("play");
  const [take, replay] = useState(0);
  const running = playback === "play" && live && !failed && stage < 3;
  const project = projects[index];
  const interactive = live && !failed;
  const ready =
    !interactive || ((reading || closing) && rendered === project.scene);
  const visible = reading && inFrame && ready;

  // On touch devices the hidden layout and first shader compilation used to
  // compete with the scroll into the library and the first page turn.
  useEffect(() => {
    if (!approaching || !interactive || opened || started || warm) return;
    let cancelled = false;
    let cancelWarm: (() => void) | undefined;
    function prepare() {
      setPrepared(true);
      for (const src of [
        "/shelf/binding.webp",
        "/shelf/hide.webp",
        "/shelf/filigree.svg",
        "/shelf/sigil.svg",
        "/shelf/paper.webp",
        "/shelf/quill.webp",
      ]) {
        const image = new Image();
        image.src = src;
        void image.decode().catch(() => {});
      }
      void loadTurn().catch(() => {});
      void loadFlow()
        .then(() => {
          if (!cancelled && modestDevice())
            cancelWarm = afterScrolling(() => setWarm(true));
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    }
    const cancel = modestDevice() ? afterScrolling(prepare) : undefined;
    if (!cancel) prepare();
    return () => {
      cancelled = true;
      cancel?.();
      cancelWarm?.();
    };
  }, [approaching, interactive, opened, started, warm]);
  // Keep the first, pre-rendered model on demand until the page lands.
  // All later books already share its WebGL context.
  const warming =
    (warm && !started && index === 0) || (phase === "turning" && primed);
  const source = useRef<DOMRect | undefined>(undefined);
  const returnTurn =
    useRef<ReturnType<typeof import("./book-turn").prepareVolume>>(undefined);
  // Prepare just the current return while the reader is idle. Don't scroll
  // to another shelf or mount any visible layers until Back is pressed.
  useEffect(() => {
    if (
      !reading ||
      !ready ||
      !interactive ||
      reduce ||
      !turn ||
      !modestDevice()
    )
      return;
    const { prepareVolume } = turn;
    const dialog = reader.current!;
    const slot =
      ref.current?.querySelectorAll<HTMLButtonElement>(".book")[index];
    if (!slot) return;
    // The active demo can keep every frame busy. Bound the idle wait so
    // a quick return doesn't have to build the entire track on tap.
    const timer = afterScrolling(() => {
      const layer = dialog.querySelector<HTMLElement>(".returnStandby");
      const spread = dialog.querySelector<HTMLElement>(".showcase");
      if (dialog.open && layer && spread)
        returnTurn.current = prepareVolume(
          layer,
          spread,
          source.current,
          openness,
          slot,
          true,
        );
    }, 160);
    return () => {
      timer();
      returnTurn.current = undefined;
    };
  }, [reading, ready, interactive, reduce, index, favorites.saved]);
  useLayoutEffect(() => {
    const dialog = reader.current;
    if (!dialog || !opened) return;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }, [opened]);
  useLayoutEffect(() => {
    const dialog = reader.current;
    if (!dialog || (phase !== "turning" && !closing)) return;
    const spread = dialog.querySelector<HTMLElement>(".showcase")!;
    const layer = dialog.querySelector<HTMLElement>(".turnLeaf");
    const slot = closing
      ? ref.current?.querySelectorAll<HTMLButtonElement>(".book")[index]
      : undefined;
    let cancelled = false,
      stop: (() => void) | undefined;
    const finish = () => {
      if (cancelled || !dialog.open) return;
      cancelled = true;
      if (closing) {
        dialog.close();
        if (started || index !== 0 || !warm) setRendered(null);
        setPhase("shelf");
        slot?.focus({ preventScroll: true });
        return;
      }
      openness.current = 1;
      setStarted(true);
      setPhase("reading");
    };
    if (!closing) spread.style.opacity = "0";
    const timer = setTimeout(finish, 1800);
    const begin = ({ prepareVolume }: NonNullable<typeof turn>) => {
      if (cancelled || !dialog.open || !layer) return;
      const cached = returnTurn.current;
      const plan =
        closing && cached?.matches(slot)
          ? cached
          : prepareVolume(layer, spread, source.current, openness, slot);
      stop = plan?.start(finish, () => {
        if (!cancelled && !(warm && !started && index === 0)) setPrimed(true);
      });
    };
    if (!layer || reduce || (closing && (!slot || !openness.current)))
      queueMicrotask(finish);
    else if (turn) begin(turn);
    else void loadTurn().then(begin).catch(finish);
    const width = innerWidth;
    const resize = () => {
      // A collapsing touch browser toolbar should not end the turn.
      if (width !== innerWidth || !modestDevice()) finish();
    };
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      cancelled = true;
      window.removeEventListener("resize", resize);
      stop?.();
      spread.style.opacity = "";
    };
  }, [phase, closing, reduce, index, started, warm]);
  const guide = guides[project.scene];
  const tryOption = useCallback(
    (i: number) => {
      setChoice(i);
      setStage(project.scene === "flashcards" ? 0 : 1);
      setPlayback(project.scene === "flashcards" ? "seek" : "play");
      replay((t) => t + 1);
    },
    [project.scene],
  );
  const advance = useCallback(() => {
    setPlayback("seek");
    if (stage === 3 && project.scene === "flashcards") {
      setChoice((choice + 1) % 3);
      setStage(0);
    } else setStage((stage + 1) % 4);
  }, [stage, project.scene, choice]);
  const drawStep = useCallback((step: number) => {
    setStage(step);
    setPlayback("seek");
  }, []);
  const failScene = useCallback(() => setFailed(true), []);
  const list = projects;
  // Reveal the gilded chapter heading first, then the ink on the page.
  useLayoutEffect(() => {
    if (!reading || !interactive) return;
    const parts = reader.current!.querySelectorAll<HTMLElement>(
      ".projectCopy > *,.demoControls",
    );
    const stop = play(0.66, (t) => {
      parts.forEach((node, i) => {
        const amount = ease((t - i * 0.065) / 0.6);
        node.style.opacity = t === 1 ? "" : String(amount);
        node.style.translate = t === 1 ? "" : "0 " + (1 - amount) * 10 + "px";
      });
    });
    return () => {
      stop();
      parts.forEach((el) => {
        el.style.translate = el.style.opacity = "";
      });
    };
  }, [reading, interactive, index]);
  const clock = useRef({ frame: "", fraction: 0 });
  const progress = useRef<HTMLElement>(null);
  const duration = stage === 0 ? 1.05 : stageMs / 1000;
  const currentFrame = project.repo + take + "-" + stage;
  useEffect(() => {
    if (clock.current.frame !== currentFrame)
      clock.current = { frame: currentFrame, fraction: 0 };
    if (!running || !visible) return;
    return play(
      duration,
      (fraction) => {
        clock.current.fraction = fraction;
        if (progress.current)
          progress.current.style.transform = "scaleX(" + fraction + ")";
      },
      () => setStage(stage + 1),
      clock.current.fraction,
    );
  }, [stage, visible, running, currentFrame, duration]);
  const choose = useCallback((next: number) => {
    setChoice(
      projects[(next + projects.length) % projects.length].scene === "search"
        ? 5
        : 0,
    );
    select((next + projects.length) % projects.length);
    setStage(0);
    setPlayback("play");
    replay((t) => t + 1);
    if (reader.current?.open)
      reader.current.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  function closeReader() {
    if (closing) return;
    if (
      interactive &&
      !reduce &&
      (openness.current > 0 || phase === "turning") &&
      turn
    ) {
      setPhase("closing");
      return;
    }
    reader.current?.close();
    if (started || index !== 0 || !warm) setRendered(null);
    setPhase("shelf");
    ref.current?.querySelectorAll<HTMLButtonElement>(".book")[index]?.focus();
  }
  const openBook = useCallback(
    (i: number) => {
      const dialog = reader.current;
      if (!dialog || dialog.open) return;
      openness.current = 0;
      setPrimed(false);
      const slot = ref.current?.querySelectorAll<HTMLElement>(".book")[i];
      const jacket = slot?.querySelector(".jacket")?.getBoundingClientRect();
      source.current =
        jacket && jacket.width > 55 ? jacket : slot?.getBoundingClientRect();
      choose(i);
      if (i !== 0) setRendered(null);
      setPhase(reduce || !interactive ? "reading" : "turning");
      if (reduce || !interactive) setStarted(true);
    },
    [choose, reduce, interactive],
  );
  // Keep vertical scrolling native. Only capture a finger once the user
  // has moved horizontally, and let the first and last previews resist.
  const gesture = useRef<{
    pointerId: number;
    x: number;
    y: number;
    t: number;
    dragging: boolean;
  } | null>(null);
  const swiping = useRef({
    matrix: new Matrix4(),
    shift: 0,
    tilt: 0,
    stop: null as (() => void) | null,
  });
  useEffect(() => () => swiping.current.stop?.(), []);
  function pose(surface: HTMLElement, shift: number, tilt: number) {
    const state = swiping.current;
    state.shift = shift;
    state.tilt = tilt;
    state.matrix.makeRotationY((tilt * Math.PI) / 180).setPosition(shift, 0, 0);
    surface.style.transform = shift
      ? "perspective(800px) matrix3d(" + state.matrix.elements.join(",") + ")"
      : "";
  }
  function releaseSwipe(e: React.PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.pointerId !== e.pointerId) return;
    // Touch starts with implicit capture on the canvas. Its bubbling loss
    // during the handoff to the panel is not the end of the swipe.
    if (e.type === "lostpointercapture" && e.target !== e.currentTarget) return;
    gesture.current = null;
    const surface = e.currentTarget;
    const { shift, tilt } = swiping.current;
    if (start.dragging && shift)
      swiping.current.stop = play(0.3, (t) =>
        pose(surface, shift * (1 - ease(t)), tilt * (1 - ease(t))),
      );
    delete surface.dataset.drag;
    if (!start.dragging || e.type !== "pointerup") return;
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
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        dragging: false,
      };
    },
    onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
      const start = gesture.current;
      if (!start || start.pointerId !== e.pointerId) return;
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
      swiping.current.stop?.();
      pose(e.currentTarget, shift, tilt);
    },
    onPointerUp: releaseSwipe,
    onPointerCancel: releaseSwipe,
    onLostPointerCapture: releaseSwipe,
  };
  return (
    <div ref={ref} className="gallery">
      <ShelfSky live={live && !opened} heading />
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
      <Books
        live={live && !opened}
        nearby={nearby && interactive}
        open={openBook}
        saved={favorites.saved}
      />
      <dialog
        ref={reader}
        className="reader"
        data-phase={phase}
        data-near={(prepared || started) && interactive}
        inert={!opened}
        aria-labelledby="bookTitle"
        onCancel={(e) => {
          e.preventDefault();
          closeReader();
        }}
        onClose={() => {
          if (!reader.current?.open) setPhase("shelf");
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeReader();
        }}
        onKeyDown={(e) => {
          if (closing) return;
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
        <div className="readerVeil" aria-hidden="true">
          {opened && <Constellations live={reading && interactive} />}
        </div>
        {opened && interactive && (
          <div
            className={reading ? "returnStandby" : "turnLeaf"}
            hidden={reading}
            aria-hidden="true"
          >
            <div className="waitingCover" hidden={!!turn}>
              <Cover index={index} />
            </div>
          </div>
        )}
        <div className="spread" inert={closing}>
          <div className="galleryBar readerBar">
            <button className="backShelf" onClick={() => closeReader()}>
              <FiArrowLeft />
              Back to shelf
            </button>
            <span aria-live="polite">
              {volume(index)} / {projects.length}
            </span>
            <ThemeToggle />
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
          <article className="showcase" data-turning={phase === "turning"}>
            <span className="ribbon" aria-hidden="true">
              ✦
            </span>
            <div className="demoPanel" data-interactive={interactive}>
              <div
                {...swipe}
                ref={visual}
                className={"visual " + project.scene}
                data-visible={visible}
                data-ready={ready}
                role="group"
                aria-label={project.title + " example"}
              >
                {interactive && <BookMark scene={project.scene} />}
                {interactive
                  ? (started || warm || warming) && (
                      <Flow
                        active={reading || warming || (closing && ready)}
                        onReady={setRendered}
                        fail={failScene}
                        take={take}
                        scene={project.scene}
                        step={stage}
                        choice={choice}
                        choose={tryOption}
                        advance={advance}
                        draw={drawStep}
                        visible={
                          reading && inFrame && (!ready || playback !== "pause")
                        }
                      />
                    )
                  : opened && (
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
                  <output
                    key={currentFrame}
                    className="resultLine"
                    aria-live="polite"
                  >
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
                    } else if (!interactive) {
                      setStage(stage + 1);
                    } else setPlayback(running ? "pause" : "play");
                  }}
                >
                  {interactive && stage < 3 && (
                    <i
                      className="stepProgress"
                      key={currentFrame}
                      ref={progress}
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
                      : !interactive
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
              <small>Volume {volume(index)}</small>
              <h3 id="bookTitle">{project.title}</h3>
              <div className="chapterRule" aria-hidden="true">
                ✦
              </div>
              <p className="synopsis">{project.summary}</p>
              <div className="tags">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <p className="demoHelp">Use ← and → to turn the page.</p>
              <div className="projectLinks">
                <a href={github + "/" + project.repo}>
                  View on GitHub <FiArrowUpRight />
                </a>
                {project.website && (
                  <a href={project.website}>
                    Visit website <FiArrowUpRight />
                  </a>
                )}
              </div>
            </div>
          </article>
        </div>
      </dialog>
    </div>
  );
}

export default memo(Gallery);
