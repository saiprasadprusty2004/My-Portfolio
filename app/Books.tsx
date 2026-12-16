import type { CSSProperties } from "react";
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
  FiCalendar,
  FiMessageSquare,
  FiCode,
  FiCommand,
  FiHeart,
} from "react-icons/fi";
import { projects, type Scene } from "./projects";
import type { IconType } from "react-icons";
import "./books.css";

const bindings: Record<Scene, [string, IconType, string, number]> = {
  energy: ["Campus Energy", FiZap, "#329ffc", 97],
  loan: ["BorrowBuddy", FiBookOpen, "#28cfc6", 91],
  support: ["SupportPilot AI", FiCpu, "#8464ff", 100],
  comic: ["ComicCraft AI", FiFeather, "#dc619c", 94],
  market: ["Noir Market", FiShoppingBag, "#798ee1", 96],
  tasks: ["HowerFlow", FiGrid, "#3599df", 87],
  cube: ["Cube Solver", FiBox, "#9d65ff", 99],
  sentiment: ["Review Sentiment", FiSmile, "#e28072", 92],
  whiteboard: ["Whiteboard", FiEdit3, "#41b5f2", 97],
  ledger: ["Banking & Payments", FiCreditCard, "#39c8b2", 99],
  cluster: ["ClusterGuard", FiServer, "#607cff", 90],
  access: ["AccessGuard", FiLock, "#8e67ed", 96],
  flashcards: ["CogniDeck", FiLayers, "#d95d9a", 92],
  call: ["Plivo Calling", FiPhoneCall, "#418cdf", 88],
  calendar: ["HowerFlow · Spring", FiCalendar, "#35bab3", 99],
  chat: ["Real-time Chat", FiMessageSquare, "#7475ff", 94],
  search: ["Algorithms", FiCode, "#ba69dc", 97],
  portfolio: ["My Portfolio", FiCommand, "#8f59ff", 100],
};
export function volume(i: number) {
  return String(i + 1).padStart(2, "0");
}
export function Cover({ index }: { index: number }) {
  const [name, Icon, color] = bindings[projects[index].scene];
  return (
    <div
      className="turnLeaf"
      aria-hidden="true"
      style={{ "--binding": color } as CSSProperties}
    >
      <span>SP　 /　{volume(index)}</span>
      <Icon />
      <strong>{name}</strong>
    </div>
  );
}
export function Books({
  open,
  saved,
}: {
  open: (i: number) => void;
  saved: string[];
}) {
  return (
    <div className="library" aria-label="Project books" role="group">
      {/* The frame clips unused compartments as the grid changes from one to three rows. */}
      <div className="caseInterior" aria-hidden="true">
        {[0, 1, 2].map((row) => (
          <div className="bay" key={row}>
            <span className="canopy" />
            <span className="bayLight" />
            <span className="plank" />
          </div>
        ))}
      </div>
      {projects.map((p, i) => {
        const [name, Icon, color, height] = bindings[p.scene];
        return (
          <button
            key={p.repo}
            className="book"
            aria-label={"Open " + p.title}
            aria-haspopup="dialog"
            onClick={() => open(i)}
            onPointerMove={(event) => {
              if (
                event.pointerType !== "mouse" ||
                window.matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                return;
              const book = event.currentTarget;
              const rect = book.getBoundingClientRect();
              book.style.setProperty(
                "--glint-x",
                event.clientX - rect.left + "px",
              );
              book.style.setProperty(
                "--glint-y",
                event.clientY - rect.top + rect.height * 0.09 + "px",
              );
            }}
            style={
              { "--binding": color, "--height": height + "%" } as CSSProperties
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
                <Icon />
              </span>
              <span className="pages" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
