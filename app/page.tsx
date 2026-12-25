"use client";
import dynamic from "next/dynamic";
import { useCallback, useState, useEffect, useRef } from "react";
import { useInterface, useVisible } from "./ui";
import { ease, play } from "./timeline";
import {
  FiArrowUpRight,
  FiArrowDown,
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { SiLeetcode } from "react-icons/si";
import { skills, notes, github, shortcuts, keyOrder, columns } from "./data";
import Atmosphere from "./Atmosphere";
import { inKeyboardArea, isTypingTarget } from "./input";
import ThemeToggle from "./ThemeToggle";
import Rank from "./Rank";
import Gallery from "./Gallery";
const Board = dynamic(() => import("./Board"), { ssr: false });
const email = "saiprasadprusty2004@gmail.com";
function Social() {
  return (
    <div className="social">
      <a aria-label="GitHub" href={github}>
        <FiGithub />
      </a>
      <a
        aria-label="LinkedIn"
        href="https://www.linkedin.com/in/sai-prasad-prusty-54516028a"
      >
        <FiLinkedin />
      </a>
      <a aria-label="LeetCode" href="https://leetcode.com/u/mentor2004/">
        <SiLeetcode />
      </a>
      <a aria-label="Email" href={"mailto:" + email}>
        <FiMail />
      </a>
    </div>
  );
}
function Stat({
  live,
  n,
  plus = false,
  children,
}: {
  live: boolean;
  n: number;
  plus?: boolean;
  children: React.ReactNode;
}) {
  const r = useRef<HTMLSpanElement>(null),
    seen = useVisible(r, "0px", 0, true);
  useEffect(() => {
    const label = r.current;
    if (!seen || !label || !live) return;
    const stop = play(1.12, (t) => {
      const value = String(Math.round(n * ease(t)));
      if (label.textContent !== value) label.textContent = value;
    });
    return () => {
      stop();
      label.textContent = String(n);
    };
  }, [seen, n, live]);
  return (
    <div>
      <h3>
        <span ref={r}>{n}</span>
        {plus && "+"}
      </h3>
      {children}
    </div>
  );
}
function Role({ reduce }: { reduce: boolean }) {
  const [role, rotate] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  useEffect(() => {
    if (reduce || !visible) return;
    const timer = setTimeout(() => rotate((x) => (x + 1) % 3), 3500);
    return () => clearTimeout(timer);
  }, [reduce, visible, role]);
  return (
    <div ref={ref} className="role">
      <span>&gt;_</span>{" "}
      <strong key={reduce ? 0 : role}>
        {
          ["Software Engineer", "Full-Stack Developer", "AI Developer"][
            reduce ? 0 : role
          ]
        }
      </strong>
    </div>
  );
}
export default function Home() {
  const [selected, setSelected] = useState(-1),
    [ready, setReady] = useState(false),
    [reduce, setReduce] = useState(false),
    [graphics, enable] = useState<boolean | null>(null),
    [open, toggle] = useState(false),
    [current, mark] = useState("Home");
  const live = !!graphics && !reduce;
  useInterface(live);
  const lastLink = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const glow = document.querySelector<HTMLElement>(".navGlow");
    const link = glow?.parentElement;
    const old = lastLink.current;
    if (!link || !glow) return;
    lastLink.current = link;
    if (!live || !old || old === link || innerWidth <= 1000) return;
    const dx =
      old.offsetLeft -
      link.offsetLeft +
      (old.offsetWidth - link.offsetWidth) / 2;
    return play(0.33, (t) => {
      glow.style.translate = dx * (1 - ease(t)) + "px";
    });
  }, [current, live]);
  const pick = useCallback((i: number) => {
    setSelected(i);
    window.dispatchEvent(new Event("skillpulse"));
  }, []);
  const fallback = useCallback(() => enable(false), []);
  useEffect(() => {
    if (graphics === false || reduce)
      delete document.documentElement.dataset.pane;
  }, [graphics, reduce]);
  useEffect(() => {
    const supported = typeof WebGL2RenderingContext !== "undefined";
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(preference.matches);
    queueMicrotask(() => {
      sync();
      enable(supported);
    });
    preference.addEventListener("change", sync);

    return () => preference.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if (
        live ||
        e.repeat ||
        isTypingTarget(e.target) ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !inKeyboardArea()
      )
        return;
      const i = shortcuts.indexOf(e.key.toUpperCase());
      if (i >= 0) pick(i);
    };

    const sections = Array.from(document.querySelectorAll("section"));
    let starts: number[] = [];
    let bottom = 0;
    let active = -1;
    const scroll = () => {
      const line = window.scrollY + window.innerHeight * 0.42;
      let index = starts.length - 1;
      while (index > 0 && starts[index] > line) index--;
      if (window.scrollY >= bottom) index = sections.length - 1;
      if (index !== active) {
        active = index;
        mark(sections[index].id);
      }
    };
    const measure = () => {
      bottom = document.documentElement.scrollHeight - window.innerHeight - 2;
      starts = sections.map(
        (section) => section.getBoundingClientRect().top + window.scrollY,
      );
      scroll();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, [live, pick]);
  return (
    <>
      <Atmosphere ready={ready} live={live} onSkip={fallback} />
      <header>
        <div className="wrap bar">
          <a href="#Home" className="brand" aria-label="Sai Prasad home">
            SP<span>.</span>
          </a>
          <nav aria-label="Main" id="site-nav" className={open ? "open" : ""}>
            {[
              "Home",
              "About",
              "Skills",
              "Experience",
              "Projects",
              "Education",
              "Contact",
            ].map((t) => (
              <a
                key={t}
                className={current === t ? "active" : ""}
                aria-current={current === t ? "location" : undefined}
                href={"#" + t}
                onClick={() => toggle(false)}
              >
                {current === t && <span className="navGlow" />}
                {t}
              </a>
            ))}
          </nav>
          <div className="barActions">
            <ThemeToggle />
            <a className="outline" href={"mailto:" + email}>
              Let’s talk <FiArrowUpRight />
            </a>
            <button
              className="menu"
              aria-label="Menu"
              aria-controls="site-nav"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              <FiMenu />
              <FiX />
            </button>
          </div>
        </div>
      </header>
      <main onClick={() => toggle(false)}>
        <div className="sky">
          <div className="wrap journey">
            <div className="stage">
              <div
                className="board"
                style={{ "--columns": columns } as React.CSSProperties}
              >
                {live ? (
                  <Board onReady={setReady} pick={pick} fail={fallback} />
                ) : graphics !== null ? (
                  <div className="flat">
                    {keyOrder.map((i) => (
                      <button
                        aria-pressed={i === selected}
                        key={skills[i]}
                        aria-label={skills[i]}
                        aria-keyshortcuts={shortcuts[i]}
                        onClick={() => pick(i)}
                        style={{ backgroundImage: "url(/icons/" + i + ".svg)" }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="keyGhost" aria-label="Loading keyboard">
                    {skills.map((s) => (
                      <i key={s} />
                    ))}
                  </div>
                )}
              </div>
              <div className="hint" key={selected} aria-live="polite">
                {selected < 0 ? (
                  <>
                    <kbd>Q</kbd>
                    <kbd>W</kbd>
                    <kbd>E</kbd> Tap a key to explore
                  </>
                ) : (
                  <>
                    <kbd>{shortcuts[selected]}</kbd> {skills[selected]} ·{" "}
                    {notes[selected]}
                  </>
                )}
              </div>
            </div>
            <section id="Home">
              <div className="intro">
                <div className="status">
                  <b /> Open to opportunities
                </div>
                <h1>
                  <span>
                    <span>Sai Prasad</span>
                  </span>{" "}
                  <span>
                    <em>
                      Prusty<span>.</span>
                    </em>
                  </span>
                </h1>
                <Role reduce={!live} />
                <p>
                  I build full-stack applications, AI-powered tools, and
                  reliable distributed systems.
                </p>
                <div className="actions">
                  <a className="primary" href="#Projects">
                    View projects <FiArrowDown />
                  </a>
                  <a className="outline" download href="/Sai-Prasad-Prusty.pdf">
                    <FiDownload /> Résumé
                  </a>
                </div>
              </div>
              <div className="foot">
                <Social />
                {live && (
                  <button className="lightMode" onClick={fallback}>
                    Reduce motion
                  </button>
                )}
                <a href="#About">
                  <FiArrowDown /> Scroll to explore
                </a>
              </div>
            </section>
            <section id="About">
              <small>01 / About me</small>
              <h2>From APIs to AI.</h2>
              <p>
                I’m Sai, a final-year Information Technology student at Manipal
                Institute of Technology in Manipal, India. I like building
                software that keeps working when requests pile up or services
                fail.
              </p>
              <p>
                My work spans React interfaces, Python automation, and backend
                systems built with FastAPI and Node.js.
              </p>
            </section>
            <section id="Skills">
              <small>02 / Skills</small>
              <h2>My toolkit.</h2>
              <p>Choose a skill or press its shortcut.</p>
              <div className="tags">
                {skills.map((s, i) => (
                  <button
                    key={s}
                    aria-keyshortcuts={shortcuts[i]}
                    aria-pressed={selected === i}
                    onClick={() => pick(i)}
                  >
                    <kbd>{shortcuts[i]}</kbd>
                    {s}
                  </button>
                ))}
              </div>
              <p aria-live="polite">
                {selected >= 0 && skills[selected] + " · " + notes[selected]}
              </p>
            </section>
          </div>
        </div>
        <div className="wrap lower">
          <section id="Experience">
            <small>03 / Experience</small>
            <h2>Research internship.</h2>
            <div className="timeline">
              <small>May – July 2026 · Remote</small>
              <h3>Ganpat University</h3>
              <strong>Software Engineering & Generative AI</strong>
              <p>
                On a three-person team, I built four REST routes and streamed
                generation progress to a React interface. Our Python workflows
                supported five visual styles, four genres and eight languages.
              </p>
              <p>
                I ran 23 verification checks. Four-panel outputs took a median
                of 41.2 seconds across eight runs.
              </p>
            </div>
          </section>
          <section id="Projects">
            <small>04 / Projects</small>
            <h2>Project library.</h2>
            <Gallery live={live} reduce={!live} />
          </section>
          <section id="Education">
            <small>05 / Education</small>
            <h2>Manipal Institute of Technology</h2>
            <p>B.Tech in Information Technology · 2023–2027</p>
            <strong>CGPA 7.91/10</strong>
            <h3 className="ach">Achievements</h3>
            <div className="stats">
              <Stat live={live} n={450} plus>
                DSA problems solved in C++
              </Stat>
              <Stat live={live} n={1}>
                Startup competition win with Comic Craft AI
              </Stat>
              <Stat live={live} n={100} plus>
                participants at TechTatva’s gaming event, which I led as a
                managing committee member with six volunteers.
              </Stat>
            </div>
            <Rank live={live} />
          </section>
          <section id="Contact">
            <small>06 / Contact</small>
            <h2>Let’s build together.</h2>
            <a href={"mailto:" + email}>
              {email} <FiArrowUpRight />
            </a>
            <Social />
            <a href="#Home">Back to top ↑</a>
          </section>
        </div>
      </main>
    </>
  );
}
