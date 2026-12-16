"use client";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { memo, useRef } from "react";

const motes = Array.from({ length: 32 }, (_, i) => ({
  x: ((i * 47) % 98) + 1,
  y: ((i * 61) % 84) + 8,
  size: i % 6 === 0 ? 4 : 2,
  delay: -(i % 13) * 0.39,
}));
function Rank() {
  const ref = useRef<HTMLDivElement>(null);

  const visible = useInView(ref, { margin: "120px 0px" });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.34, 0.61, 0.93, 1],
    [0, 0.12, 1, 1, 0, 0],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.36, 0.66, 1],
    [0.69, 1, 1, 0.89],
  );
  const filter = useTransform(
    scrollYProgress,
    [0, 0.34, 0.65, 0.95],
    ["blur(14px)", "blur(0px)", "blur(0px)", "blur(11px)"],
  );
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.36, 0.65, 1],
    [0, 45, 45, 81],
  );
  const y = useTransform(scrollYProgress, [0, 0.36, 0.65, 1], [52, 0, 0, -32]);
  const particles = useTransform(
    scrollYProgress,
    [0, 0.4, 0.63, 1],
    [1.45, 1, 1, 1.55],
  );
  return (
    <div id="valorant" ref={ref} className="rankSpace" data-active={visible}>
      <motion.div className="rankAura" style={{ opacity }}>
        <motion.div
          className="dust"
          aria-hidden="true"
          style={{ scale: particles }}
        >
          {motes.map((m, i) => (
            <i
              key={i}
              style={{
                left: m.x + "%",
                top: m.y + "%",
                width: m.size,
                height: m.size,
                animationDelay: m.delay + "s",
              }}
            />
          ))}
        </motion.div>
        <motion.div className="rank" style={{ scale, filter, y }}>
          <motion.span className="gem" aria-hidden="true" style={{ rotate }}>
            <i />
          </motion.span>
          <div>
            <small>VALORANT rank</small>
            <strong>Diamond 1</strong>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default memo(Rank);
