import { useEffect, useState, type RefObject } from "react";
import { lerp } from "three/src/math/MathUtils.js";
import { curve, ease, play } from "./timeline";

export function useVisible(
  ref: RefObject<Element | null>,
  margin = "0px",
  threshold = 0,
  once = false,
) {
  const [visible, set] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const seen =
          entry.isIntersecting && entry.intersectionRatio >= threshold;
        set(seen);
        if (seen && once) observer.disconnect();
      },
      { rootMargin: margin, threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, margin, threshold, once]);
  return visible;
}

// Three interpolants also drive the semantic DOM controls. CSS only defines
// their resting appearance, so keyboard focus and text remain native.
const pop = curve([0, 0.44, 1], [0.93, 1.035, 1]);
export function useInterface(live: boolean) {
  useEffect(() => {
    if (!live) return;
    const playing = new Map<HTMLElement, () => void>();
    function run(
      el: HTMLElement,
      duration: number,
      update: (p: number) => void,
    ) {
      if (playing.has(el)) {
        playing.get(el)?.();
        el.style.opacity = el.style.translate = el.style.scale = "";
      }
      playing.set(
        el,
        play(duration, update, () => playing.delete(el)),
      );
    }
    function arrive(el: HTMLElement, delay = 0) {
      run(el, 0.5 + delay, (t) => {
        const p = ease(t * (1 + delay * 2) - delay * 2);
        el.style.opacity = String(p);
        el.style.translate =
          "0 " + (1 - p) * (el.closest("h1") ? 45 : 14) + "px";
        if (t === 1) el.style.opacity = el.style.translate = "";
      });
    }
    const observer = new IntersectionObserver((entries) => {
      for (const item of entries)
        if (item.isIntersecting) {
          observer.unobserve(item.target);
          arrive(item.target as HTMLElement);
        }
    });
    document
      .querySelectorAll(
        ".journey section:not(#Home) > *, .lower section > h2, .stats > div, .timeline, #Contact .social",
      )
      .forEach((el) => observer.observe(el));
    document
      .querySelectorAll<HTMLElement>("h1 > span > *,.intro p,.actions,.foot")
      .forEach((el, i) => arrive(el, i * 0.055));
    function hover(e: PointerEvent) {
      if (e.pointerType === "touch" || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>("button:not(.book),a");
      if (
        !el ||
        el.closest(".matches") ||
        (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))
      )
        return;
      if (el.closest("#site-nav")) {
        const over = e.type === "pointerover";
        const from = Number(
          el.style.getPropertyValue("--pill") || (over ? 0 : 1),
        );
        run(el, over ? 0.19 : 0.14, (t) => {
          if (t === 1) el.style.removeProperty("--pill");
          else
            el.style.setProperty(
              "--pill",
              String(lerp(from, over ? 1 : 0, ease(t))),
            );
        });
        return;
      }
      const from = parseFloat(el.style.translate.split(" ")[1] || "0");
      const y =
        e.type === "pointerover" ? (el.closest(".social") ? -4 : -2) : 0;
      run(el, 0.18, (t) => {
        el.style.translate =
          t === 1 && !y ? "" : "0 " + lerp(from, y, ease(t)) + "px";
      });
    }
    const changes = new MutationObserver((records) => {
      for (const record of records) {
        const el = record.target;
        if (
          el instanceof HTMLElement &&
          el.matches('button[aria-pressed="true"],button[aria-expanded="true"]')
        ) {
          run(el, 0.31, (t) => {
            el.style.scale = t === 1 ? "" : String(pop(t));
          });
        }
        for (const child of record.addedNodes) {
          if (
            child instanceof HTMLElement &&
            child.matches(".results,.resultLine,.hint,.playIcon,.role strong")
          )
            arrive(child);
        }
      }
    });
    changes.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-pressed", "aria-expanded"],
    });
    document.addEventListener("pointerover", hover);
    document.addEventListener("pointerout", hover);
    return () => {
      observer.disconnect();
      changes.disconnect();
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("pointerout", hover);
      playing.forEach((stop, el) => {
        stop();
        el.style.removeProperty("--pill");
        el.style.opacity = el.style.translate = el.style.scale = "";
      });
    };
  }, [live]);
}
