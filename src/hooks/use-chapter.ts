import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/** Colours of the page block currently under the header, so the bar blends into it. */
export function useChapterColours() {
  const { pathname } = useLocation();
  const [field, setField] = useState({ backgroundColor: "rgb(255, 255, 255)", color: "rgb(15, 15, 15)" });

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const probe = 80;
      const chapter = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]")).find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      const next = chapter ? getComputedStyle(chapter) : { backgroundColor: "rgb(255, 255, 255)", color: "rgb(15, 15, 15)" };
      setField((f) =>
        f.backgroundColor === next.backgroundColor && f.color === next.color ? f : { backgroundColor: next.backgroundColor, color: next.color },
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Lazy pages mount their first block after the route changes.
    const observer = new MutationObserver(schedule);
    const main = document.querySelector("main");
    if (main) observer.observe(main, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [pathname]);

  return field;
}
