"use client";
import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";
import { useInView } from "motion/react";
import {
  FiArrowUpRight,
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiPause,
  FiRotateCcw,
} from "react-icons/fi";
import { projects, otherRepos } from "./projects";
import Preview from "./Previews";
import { github } from "./data";

const Flow = dynamic(() => import("./Flow"), { ssr: false });
const featuredCount = 12;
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
  const visible = useInView(visual, { amount: 0.45 });
  const [index, select] = useState(0);
  const [expanded, expand] = useState(false);
  const [stage, setStage] = useState(0);
  const [playback, setPlayback] = useState<"play" | "pause" | "seek">("play");
  const [take, replay] = useState(0);
  const running = playback === "play" && !reduce && stage < 3;
  const project = projects[index];
  const list = expanded ? projects : projects.slice(0, featuredCount);
  useEffect(() => {
    if (!running || !visible) return;
    const timer = setTimeout(() => setStage(stage + 1), stageMs);
    return () => clearTimeout(timer);
  }, [stage, visible, running, index, take]);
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
  function choose(next: number, focus = false) {
    select((next + list.length) % list.length);
    setStage(0);
    setPlayback("play");
    replay((t) => t + 1);
    if (focus)
      ref.current?.scrollIntoView({
        block: "start",
        behavior: reduce ? "instant" : "smooth",
      });
  }
  return (
    <div ref={ref} className="gallery">
      <div className="galleryBar">
        <span aria-live="polite">
          {expanded ? "All projects" : "Featured projects"} · {index + 1} /{" "}
          {list.length}
        </span>
        <button aria-label="Previous project" onClick={() => choose(index - 1)}>
          <FiChevronLeft />
        </button>
        <button aria-label="Next project" onClick={() => choose(index + 1)}>
          <FiChevronRight />
        </button>
      </div>
      <article className="showcase">
        <div
          ref={visual}
          className={"visual " + project.scene}
          data-visible={visible}
          role="group"
          aria-label={project.title + " example"}
        >
          {nearby &&
          live &&
          (project.scene === "cube" || project.scene === "cluster") ? (
            <Flow
              scene={project.scene}
              step={stage}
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
            {project.stages.map((label, i) => (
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
          <button
            className="playDemo"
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
            {stage === 3 ? <FiRotateCcw /> : running ? <FiPause /> : <FiPlay />}
            {stage === 3
              ? "Replay"
              : running
                ? "Pause"
                : reduce
                  ? "Next step"
                  : stage === 0
                    ? project.action
                    : "Resume"}
          </button>
        </div>
        <div key={project.repo} className="projectCopy">
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <div className="tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <a href={github + "/" + project.repo}>
            View on GitHub <FiArrowUpRight />
          </a>
        </div>
      </article>
      <div className="projectList">
        {list.map((item, i) => (
          <button
            key={item.repo}
            aria-pressed={i === index}
            onClick={() => choose(i, true)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <button
        className="moreProjects"
        aria-expanded={expanded}
        onClick={() => {
          if (expanded && index >= featuredCount) choose(0);
          expand(!expanded);
        }}
      >
        {expanded ? "Show featured projects" : "All projects"}{" "}
        {expanded ? "−" : "+"}
      </button>
      {expanded && (
        <div className="repositoryLinks">
          <h3>Other repositories</h3>
          {otherRepos.map((item) => (
            <a key={item.repo} href={github + "/" + item.repo}>
              {item.title}{" "}
              <span>{item.fork ? "Fork" : "Empty repository"}</span>
              <FiArrowUpRight />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
