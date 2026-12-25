import { useEffect, useRef, useState } from "react";
import { FiHeart, FiSearch, FiX, FiArrowUpRight } from "react-icons/fi";
import { play } from "./timeline";
import { projects } from "./projects";

const storageKey = "sp:project-favorites";

function ClearSaved({ clear }: { clear: () => void }) {
  const [confirm, ask] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const stop = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      stop.current?.();
      window.clearTimeout(timer.current);
    },
    [],
  );
  function cancel() {
    stop.current?.();
    window.clearTimeout(timer.current);
  }
  return (
    <button
      className="clearSaved"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        cancel();
        const el = e.currentTarget;
        if (document.querySelector(".magic")) {
          const reset = play(0.8, (t) =>
            el.style.setProperty("--hold", String(t)),
          );
          stop.current = () => {
            reset();
            el.style.removeProperty("--hold");
          };
        }
        timer.current = window.setTimeout(clear, 800);
      }}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onPointerUp={cancel}
      onBlur={() => ask(false)}
      onClick={(e) => {
        if (e.detail === 0) {
          if (confirm) clear();
          else ask(true);
        }
      }}
    >
      {confirm ? "Confirm clear" : "Hold to clear"}
    </button>
  );
}

export function useFavorites() {
  const [saved, save] = useState<string[]>([]);
  useEffect(() => {
    try {
      const existing: unknown = JSON.parse(
        localStorage.getItem(storageKey) || "[]",
      );
      if (Array.isArray(existing))
        queueMicrotask(() =>
          save(
            projects
              .map((p) => p.repo)
              .filter((name) => existing.includes(name)),
          ),
        );
    } catch {
      /* Private browsing can restrict storage. */
    }
  }, []);
  function store(next: string[]) {
    save(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Keep favorites for this visit. */
    }
  }

  return { saved, store };
}
type Favorites = ReturnType<typeof useFavorites>;
export function SaveProject({
  index,
  saved,
  store,
}: Favorites & { index: number }) {
  const repo = projects[index].repo;
  const liked = saved.includes(repo);

  return (
    <button
      className="saveProject"
      aria-pressed={liked}
      aria-label={
        liked
          ? "Unsave " + projects[index].title
          : "Save " + projects[index].title
      }
      title={liked ? "Unsave project" : "Save project"}
      onClick={() =>
        store(liked ? saved.filter((v) => v !== repo) : [...saved, repo])
      }
    >
      <FiHeart />
      <FiHeart aria-hidden="true" />
    </button>
  );
}

export default function ProjectFinder({
  saved,
  store,
  onChoose,
}: Favorites & {
  onChoose: (index: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const term = query.toLowerCase().trim();
  const matches = projects.filter((item) =>
    term
      ? [item.title, item.repo, ...item.tags].some((s) =>
          s.toLowerCase().includes(term),
        )
      : saved.includes(item.repo),
  );
  function close() {
    setOpen(false);
    setQuery("");
  }
  function select(i: number) {
    close();
    trigger.current?.focus({ preventScroll: true });
    onChoose(projects.indexOf(matches[i]));
  }
  return (
    <>
      <div
        className="finder"
        data-open={open}
        ref={box}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const buttons = Array.from(
              box.current?.querySelectorAll<HTMLButtonElement>(
                ".matches button",
              ) ?? [],
            );
            const i = buttons.findIndex((b) => b === document.activeElement);
            const next = i + (e.key === "ArrowDown" ? 1 : -1);
            if (buttons[next]) buttons[next].focus();
            else input.current?.focus();
          }
        }}
      >
        <button
          ref={trigger}
          className="searchToggle"
          aria-label={open ? "Close search" : "Search projects"}
          aria-expanded={open}
          onClick={() => {
            if (open) close();
            else {
              setOpen(true);
              input.current?.focus({ preventScroll: true });
            }
          }}
        >
          <FiSearch />
          <FiX />
        </button>
        <input
          type="search"
          ref={input}
          aria-label="Search all projects"
          tabIndex={open ? 0 : -1}
          placeholder="Search by project or skill"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length) {
              e.preventDefault();
              select(0);
            }
          }}
        />
        {open && (
          <div className="results">
            <div className="matchesTitle" aria-live="polite">
              {term ? "Results" : "Saved projects"} · {matches.length}
              {!term && saved.length > 1 && (
                <ClearSaved clear={() => store([])} />
              )}
            </div>
            {matches.length ? (
              <div className="matches">
                {matches.map((p, i) => (
                  <button key={p.repo} onClick={() => select(i)}>
                    {p.title}
                    <FiArrowUpRight />
                  </button>
                ))}
              </div>
            ) : (
              <p>
                {term
                  ? "No matches. Try another name or skill."
                  : "Tap a heart to save a project on this device."}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
