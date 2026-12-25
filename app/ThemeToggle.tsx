"use client";
import { useSyncExternalStore } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

const isLight = () => document.documentElement.dataset.theme === "light";
const defaultTheme = () => false;

function subscribe(refresh: () => void) {
  function sync(e: StorageEvent) {
    if (e.key !== "sp:theme" && e.key !== null) return;
    document.documentElement.dataset.theme =
      e.newValue === "light" ? "light" : "dark";
    refresh();
  }
  window.addEventListener("storage", sync);
  window.addEventListener("themechange", refresh);
  return () => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("themechange", refresh);
  };
}
function toggleTheme() {
  const next = isLight() ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("sp:theme", next);
  } catch {
    /* Keep the current tab usable without storage. */
  }
  window.dispatchEvent(new Event("themechange"));
}

export const useLightTheme = () =>
  useSyncExternalStore(subscribe, isLight, defaultTheme);
export default function ThemeToggle() {
  const light = useLightTheme();
  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return (
    <button
      className="themeToggle"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      <FiSun aria-hidden="true" />
      <FiMoon aria-hidden="true" />
    </button>
  );
}
