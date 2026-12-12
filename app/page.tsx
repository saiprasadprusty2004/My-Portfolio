"use client";
import dynamic from "next/dynamic";
import { useCallback, useState, useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import gsap from "gsap";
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
import { skills, notes, projects, github, shortcuts } from "./data";
const Board = dynamic(() => import("./Board"), { ssr: false }),
  Flow = dynamic(() => import("./Flow"), { ssr: false });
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
function Project({ id, live }: { id: number; live: boolean }) {
  const [title, desc, tags, url, action, path] = projects[id],
    ref = useRef<HTMLDivElement>(null),
    nearby = useInView(ref, { once: true, margin: "240px 0px" }),
    visible = useInView(ref);
  const [step, set] = useState(0);
  useEffect(() => {
    if (step === 0 || step === 3) return;
    const timer = setTimeout(() => set(step + 1), 960);
    return () => clearTimeout(timer);
  }, [step]);
  return (
    <article>
      <div className="visual" ref={ref}>
        {nearby && live ? (
          <Flow id={id} step={step} visible={visible} />
        ) : (
          <strong>{path}</strong>
        )}
        <button onClick={() => set(1)} disabled={step === 1 || step === 2}>
          {step === 1 || step === 2 ? path.split(" → ")[step] : action + " ↗"}
        </button>
      </div>
      <div>
        <small aria-live="polite">
          0{id + 1} / {step ? path.split(" → ")[step] : "Interactive demo"}
        </small>
        <h3>{title}</h3>
        <p>{desc}</p>
        <div className="tags">
          {tags.split(" ").map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <a href={github + "/" + url}>
          View on GitHub <FiArrowUpRight />
        </a>
      </div>
    </article>
  );
}
function Stat({
  n,
  plus = false,
  children,
}: {
  n: number;
  plus?: boolean;
  children: React.ReactNode;
}) {
  const r = useRef<HTMLSpanElement>(null),
    seen = useInView(r, { once: true }),
    reduce = useReducedMotion();
  useEffect(() => {
    if (seen && !reduce) {
      const tween = gsap.fromTo(
        r.current,
        { innerText: 0 },
        { innerText: n, snap: { innerText: 1 }, duration: 1.4 },
      );
      return () => {
        tween.kill();
      };
    }
  }, [seen, n, reduce]);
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
export default function Home() {
  const [selected, pick] = useState(-1),
    [ready, setReady] = useState(false),
    [graphics, enable] = useState<boolean | null>(null),
    [open, toggle] = useState(false),
    [role, rotate] = useState(0),
    [current, mark] = useState("Home");
  const prefersReducedMotion = useReducedMotion(),
    reduce = graphics !== null && prefersReducedMotion,
    live = !!graphics && !reduce;
  const fallback = useCallback(() => enable(false), []);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    queueMicrotask(() => enable(!!gl));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
      if (e.ctrlKey || e.metaKey || e.altKey || scrollY > innerHeight * 2)
        return;
      const i = shortcuts.indexOf(e.key.toUpperCase());
      if (i >= 0) pick(i);
    };

    const sections = Array.from(document.querySelectorAll("section"));
    let starts: number[] = [];
    let active = -1;
    const scroll = () => {
      const line = window.scrollY + window.innerHeight * 0.42;
      let index = starts.length - 1;
      while (index > 0 && starts[index] > line) index--;
      if (index !== active) {
        active = index;
        mark(sections[index].id);
      }
    };
    const measure = () => {
      starts = sections.map(
        (section) => section.getBoundingClientRect().top + window.scrollY,
      );
      scroll();
    };
    const observer = new ResizeObserver(measure);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    const timer = setInterval(() => rotate((x) => (x + 1) % 3), 3500);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      clearInterval(timer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      {!ready && graphics !== false && !reduce && (
        <div className="boot" role="status">
          <b>SP.</b>
          <span>Loading interactive portfolio</span>
          <i />
          <button onClick={() => enable(false)}>
            Continue in lightweight mode
          </button>
        </div>
      )}
      <header>
        <div className="wrap bar">
          <a href="#Home" className="brand" aria-label="Sai Prasad home">
            SP<span>.</span>
          </a>
          <nav className={open ? "open" : ""}>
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
                href={"#" + t}
                onClick={() => toggle(false)}
              >
                {t}
              </a>
            ))}
          </nav>
          <a className="outline" href={"mailto:" + email}>
            Let’s talk <FiArrowUpRight />
          </a>
          <button
            className="menu"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </header>
      <main>
        <div className="sky">
          <div className="wrap journey">
            <div className="stage">
              <div className="orbit" aria-hidden="true" />
              <div className="board">
                {live ? (
                  <Board onReady={setReady} pick={pick} fail={fallback} />
                ) : graphics !== null ? (
                  <div className="flat">
                    {skills.map((s, i) => (
                      <button
                        key={s}
                        aria-label={s}
                        onClick={() => pick(i)}
                        style={{ backgroundImage: "url(/icons/" + i + ".svg)" }}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="loading">Loading keyboard</span>
                )}
              </div>
              <div className="hint" aria-live="polite">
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
                  Sai Prasad
                  <br />
                  <em>Prusty.</em>
                </h1>
                <div className="role">
                  <span>&gt;_</span>{" "}
                  <motion.strong
                    key={reduce ? 0 : role}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                  >
                    {
                      [
                        "Software Engineer",
                        "Full-Stack Developer",
                        "AI Developer",
                      ][reduce ? 0 : role]
                    }
                  </motion.strong>
                </div>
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
            <motion.div
              className="timeline"
              initial={{ x: reduce ? 0 : -25 }}
              whileInView={{ x: 0 }}
            >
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
            </motion.div>
          </section>
          <section id="Projects">
            <small>04 / Projects</small>
            <h2>Selected work.</h2>
            {projects.map(([t], i) => (
              <Project key={t} id={i} live={live} />
            ))}
          </section>
          <section id="Education">
            <small>05 / Education</small>
            <h2>Manipal Institute of Technology</h2>
            <p>B.Tech in Information Technology · 2023–2027</p>
            <strong>CGPA 7.91/10</strong>
            <h3 className="ach">Achievements</h3>
            <div className="stats">
              <Stat n={450} plus>
                DSA problems solved in C++
              </Stat>
              <Stat n={1}>Startup competition win with Comic Craft AI</Stat>
              <Stat n={100} plus>
                TechTatva participants supported with six volunteers
              </Stat>
            </div>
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
