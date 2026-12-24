import { useEffect, useRef } from "react";

/** Fades in [data-reveal] children as they enter. Content stays visible without JS or with reduced motion. */
export function useReveal<T extends HTMLElement>() {
  const root = useRef<T>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-shown", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = () => el.querySelectorAll("[data-reveal]:not([data-shown])").forEach((n) => io.observe(n));
    // Blocks already on screen appear at once.
    el.querySelectorAll("[data-reveal]").forEach((n) => {
      if (n.getBoundingClientRect().top < window.innerHeight) n.setAttribute("data-shown", "");
    });
    el.classList.add("reveal-on");
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      el.classList.remove("reveal-on");
    };
  }, []);
  return root;
}
