"use client";

import { useEffect, useRef } from "react";

/**
 * The thin reading-progress line on wide screens, and the number that drives the sunlight glow.
 *
 * It writes one CSS variable, --dive (0 at the top of the page, 1 at the bottom), on <html>. The
 * glow in globals.css fades with it and the line fills with it. It reads the scroll position in a
 * passive listener, batched to one update per frame, and changes the label only when the whole
 * percentage changes. The line is a visual aid only, so it is hidden from assistive technology.
 * Without JavaScript it stays hidden and the glow stays at full strength.
 */
export function ReadingGauge() {
  const box = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    let frame = 0;
    let lastPercent = -1;

    const update = () => {
      frame = 0;
      const room = html.scrollHeight - html.clientHeight;
      const p = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      html.style.setProperty("--dive", p.toFixed(4));
      // A page that is barely taller than the screen has nothing to show.
      if (box.current) box.current.hidden = room < 120;
      const percent = Math.round(p * 100);
      if (percent !== lastPercent && label.current) {
        label.current.textContent = `reading ${percent}%`;
        lastPercent = percent;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Pages change height as content arrives and when you move between pages.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      html.style.removeProperty("--dive");
    };
  }, []);

  return (
    <div ref={box} className="reading-gauge" aria-hidden="true" hidden>
      <div className="reading-gauge-fill" />
      <div className="reading-gauge-head" />
      <span ref={label} className="reading-gauge-read">
        reading 0%
      </span>
    </div>
  );
}
