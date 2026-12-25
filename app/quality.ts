function memoryGB() {
  const device = navigator as Navigator & { deviceMemory?: number };
  return device.deviceMemory ?? 8;
}

// Multisampling needs extra colour and depth buffers. Keep native pixel
// density even on phones with too little memory for those extra samples.
export function smoothEdges() {
  return memoryGB() > 2;
}

// Start conservatively on small devices, then use actual frame times to
// catch slow GPUs on machines with more cores. Never assume a 60 Hz display.
export function modestDevice() {
  return (
    (navigator.hardwareConcurrency || 8) <= 4 ||
    memoryGB() <= 4 ||
    // A phone can report eight logical cores while driving a 3x screen.
    (navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches)
  );
}

export function framePressure() {
  let fast = 0,
    debt = 0;
  return (seconds: number) => {
    if (seconds <= 0 || seconds > 0.1) return false;
    if (seconds < 0.011) fast = Math.min(12, fast + 1);
    // A single cold frame, focus change or resize shouldn't lower quality.
    const budget = fast >= 10 ? 0.012 : 0.021;
    debt = Math.max(0, debt + (seconds > budget ? 1 : -0.5));
    if (debt < 12) return false;
    debt = 0;
    fast = 0;
    return true;
  };
}

// Avoid decoding artwork or compiling a scene in the middle of a fling.
// On browsers without idle callbacks, wait for the same quiet interval.
export function afterScrolling(work: () => void, idleTimeout = 600) {
  let timer = 0,
    idle = 0;
  function cancel() {
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
    window.removeEventListener("scroll", postpone);
  }
  function run() {
    cancel();
    work();
  }
  function postpone() {
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
    timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(run, { timeout: idleTimeout });
      else run();
    }, 180);
  }
  window.addEventListener("scroll", postpone, { passive: true });
  postpone();
  return cancel;
}
