import { clamp } from "three/src/math/MathUtils.js";
import { Matrix4 } from "three/src/math/Matrix4.js";
import { ease, play, pauseAmbient } from "./timeline";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  memo,
  type CSSProperties,
} from "react";
import {
  FiZap,
  FiBookOpen,
  FiCpu,
  FiFeather,
  FiShoppingBag,
  FiGrid,
  FiBox,
  FiSmile,
  FiEdit3,
  FiCreditCard,
  FiServer,
  FiLock,
  FiLayers,
  FiPhoneCall,
  FiTerminal,
  FiRepeat,
  FiGitBranch,
  FiMessageSquare,
  FiCode,
  FiCommand,
  FiHeart,
  FiKey,
} from "react-icons/fi";
import { projects, type Scene } from "./projects";
import ShelfSky from "./ShelfSky";
import type { IconType } from "react-icons";
import "./books.css";

const bindings: Record<Scene, [string, IconType, string, number]> = {
  rivet: ["Rivet", FiTerminal, "#863f33", 99],
  practice: ["PracticeLoop", FiRepeat, "#366359", 92],
  llvm: ["LLVM Optimizer", FiGitBranch, "#324e75", 100],
  keydock: ["KeyDock", FiKey, "#652f50", 95],
  energy: ["Campus Energy", FiZap, "#935324", 97],
  loan: ["BorrowBuddy", FiBookOpen, "#6d4156", 91],
  support: ["SupportPilot AI", FiCpu, "#526038", 100],
  comic: ["ComicCraft AI", FiFeather, "#924a39", 94],
  market: ["Noir Market", FiShoppingBag, "#2f6066", 96],
  tasks: ["HowerFlow", FiGrid, "#77532a", 87],
  cube: ["Cube Solver", FiBox, "#55436d", 99],
  sentiment: ["Review Sentiment", FiSmile, "#384f5c", 92],
  whiteboard: ["Whiteboard", FiEdit3, "#794429", 97],
  ledger: ["Banking & Payments", FiCreditCard, "#713548", 99],
  cluster: ["ClusterGuard", FiServer, "#415e75", 90],
  access: ["AccessGuard", FiLock, "#426041", 96],
  flashcards: ["CogniDeck", FiLayers, "#8f532b", 92],
  call: ["Plivo Calling", FiPhoneCall, "#563954", 88],
  chat: ["Real-time Chat", FiMessageSquare, "#893931", 94],
  search: ["Algorithms", FiCode, "#27514c", 97],
  portfolio: ["My Portfolio", FiCommand, "#594464", 100],
};
export function volume(i: number) {
  return String(i + 1).padStart(2, "0");
}
export function Cover({ index }: { index: number }) {
  const [name, Icon, color] = bindings[projects[index].scene];
  return (
    <div
      className="coverArt"
      aria-hidden="true"
      style={{ "--binding": color } as CSSProperties}
    >
      <span>Vol. {volume(index)}</span>
      <div className="seal">
        <Icon />
      </div>
      <strong>{name}</strong>
    </div>
  );
}
export function BookMark({ scene }: { scene: Scene }) {
  const [, Icon] = bindings[scene];
  return (
    <div className="bookMark" aria-hidden="true">
      <Icon />
    </div>
  );
}
export const Books = memo(function Books({
  open,
  saved,
  live,
  nearby,
}: {
  open: (i: number) => void;
  live: boolean;
  nearby: boolean;
  saved: string[];
}) {
  const library = useRef<HTMLDivElement>(null);
  const retract = useRef<(() => void) | null>(null);
  const paused = useRef(!live);
  useLayoutEffect(() => {
    paused.current = !live;
    if (!live) retract.current?.();
  }, [live]);
  useEffect(() => {
    if (!nearby) return;
    const books = library.current!.querySelectorAll<HTMLButtonElement>(".book");
    const controller = new AbortController();
    // Batch geometry reads on resize, never between one book leaving
    // and the next entering on the same pointer event.
    const bounds = new Map<
      HTMLButtonElement,
      { height: number; slide: number }
    >();
    function measure() {
      const viewport = document.documentElement.clientWidth;
      for (const slot of books) {
        const { width, height, left } = slot.getBoundingClientRect();
        const reach = height * 0.7 + width * 0.68;
        const slide = clamp(
          -height * 0.22,
          12 - left,
          viewport - left - reach - 12,
        );
        bounds.set(slot, { height, slide });
      }
    }
    const touch = matchMedia("(hover: none)").matches;
    const observer = new ResizeObserver(() => {
      if (touch) bounds.clear();
      else measure();
    });
    observer.observe(library.current!);
    if (!touch) {
      measure();
      window.addEventListener("resize", measure, { signal: controller.signal });
    }
    const cleanups = Array.from(books, (slot) => {
      const binding = slot.querySelector<HTMLElement>(".binding")!;
      const transform = new Matrix4(),
        pitch = new Matrix4();
      let amount = 0,
        stop: (() => void) | undefined;
      function move(out: boolean) {
        if (paused.current) return;
        if (!out && !slot.hasAttribute("data-moving")) return;
        stop?.();
        const from = amount;
        // The hit area stays on the shelf. Swing the front towards the
        // viewer and move end volumes inward so the whole face is visible.
        if (!bounds.has(slot)) measure();
        const { height, slide } = bounds.get(slot)!;
        const duration = Math.max(0.075, out ? 0.32 * (1 - from) : 0.24 * from);
        pauseAmbient(duration * 1000 + 40);
        slot.style.zIndex = out ? "3" : "2";
        slot.dataset.moving = "";
        stop = play(
          duration,
          (t) => {
            amount =
              from +
              ((out ? 1 : 0) - from) * (out ? 1 - (1 - t) ** 2.45 : ease(t));
            transform.makeRotationY(-amount * 1.07);
            transform.multiply(pitch.makeRotationX(-0.09 * amount));
            transform.setPosition(
              slide * amount,
              -height * 0.073 * amount,
              height * 0.34 * amount,
            );
            binding.style.transform =
              "matrix3d(" + transform.elements.join(",") + ")";
          },
          () => {
            if (!out) {
              binding.style.transform = "";
              slot.style.zIndex = "";
              delete slot.dataset.moving;
            }
          },
        );
      }
      function reset() {
        if (!slot.hasAttribute("data-moving")) return;
        stop?.();
        amount = 0;
        binding.style.transform = slot.style.zIndex = "";
        delete slot.dataset.moving;
      }
      const options = { signal: controller.signal };
      slot.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType !== "touch") move(true);
        },
        options,
      );
      slot.addEventListener("pointerleave", () => move(false), options);
      slot.addEventListener(
        "focus",
        () => {
          if (slot.matches(":focus-visible")) move(true);
        },
        options,
      );
      slot.addEventListener("blur", () => move(false), options);
      return reset;
    });
    // The native modal already makes the shelf inert. Keep the listeners
    // and measurements instead of rebuilding all 21 on each close.
    retract.current = () => cleanups.forEach((reset) => reset());
    return () => {
      controller.abort();
      observer.disconnect();
      cleanups.forEach((fn) => fn());
      retract.current = null;
    };
  }, [nearby]);
  return (
    <div
      ref={library}
      className="library"
      data-near={nearby}
      aria-label="Project books"
      role="group"
    >
      <div className="caseInterior" aria-hidden="true">
        <ShelfSky live={live} />
      </div>
      <div className="inlay" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <span className="arcSigil" />
      </div>
      <Volumes open={open} saved={saved} />
    </div>
  );
});

// Scrolling into range and pausing the sky do not change the books.
const Volumes = memo(function Volumes({
  open,
  saved,
}: {
  open: (i: number) => void;
  saved: string[];
}) {
  return (
    <>
      {projects.map((p, i) => {
        const [name, Icon, color, height] = bindings[p.scene];
        return (
          <button
            key={p.repo}
            className="book"
            aria-label={"Open " + p.title}
            aria-haspopup="dialog"
            onClick={() => open(i)}
            style={
              {
                "--binding": color,
                "--height": height / 100,
                "--offset": `${(i * 61) % 204}px ${(i * 59) % 343}px`,
              } as CSSProperties
            }
          >
            <span className="binding" aria-hidden="true">
              <span className="spine">
                <Icon />
                <strong>{name}</strong>
                <span className="bookIndex">
                  {saved.includes(p.repo) ? (
                    <FiHeart fill="currentColor" />
                  ) : (
                    volume(i)
                  )}
                </span>
              </span>
              <span className="jacket">
                <span className="volumeLabel">Vol. {volume(i)}</span>
                <span className="seal">
                  <Icon />
                </span>
                <strong>{name}</strong>
              </span>
              <span className="pages" />
            </span>
          </button>
        );
      })}
    </>
  );
});
