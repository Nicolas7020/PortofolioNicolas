"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";
import type { ShapeName } from "@/lib/shapes";
import type { Stage } from "@/lib/stage";

/**
 * Drives the page: smooth scrolling, the 3D stage behind it, and scroll-linked reveals.
 * Panels opt in with data-shape, tilting screenshots with data-tilt, text with data-reveal.
 */
export default function Motion() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panels = [...document.querySelectorAll<HTMLElement>("[data-shape]")];
    const tilts = [...document.querySelectorAll<HTMLElement>("[data-tilt]")];

    const lenis = still ? null : new Lenis({ lerp: 0.065, wheelMultiplier: 0.75, anchors: true });

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("shown");
          observer.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -12% 0px" }
    );
    document.documentElement.classList.add("motion");
    document.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));

    let stage: Stage | null = null;
    let disposed = false;
    let frame = 0;

    import("@/lib/stage")
      .then(({ createStage }) => {
        if (disposed) return;
        stage = createStage(canvas, panels.map((p) => p.dataset.shape as ShapeName), still);
        canvas.classList.add("shown");
      })
      .catch(() => {
        // No WebGL: the page still reads as plain black.
      });

    const loop = (time: number) => {
      lenis?.raf(time);
      const h = window.innerHeight;
      const rects = panels.map((p) => p.getBoundingClientRect());
      stage?.render(time, rects);

      // Panel text clears out before the blocks fly apart behind it.
      panels.forEach((panel, i) => {
        if (i === panels.length - 1 || rects[i].bottom < 0 || rects[i].top > h) return;
        const view = panel.firstElementChild as HTMLElement;
        view.style.opacity = String(Math.max(0, Math.min(1, (rects[i].bottom - h * 0.5) / (h * 0.45))));
      });

      for (const el of tilts) {
        const top = (el.parentElement as HTMLElement).getBoundingClientRect().top;
        const t = still ? 1 : Math.max(0, Math.min(1, (h - top) / (h * 0.85)));
        el.style.setProperty("--tilt", String(1 - t));
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    const onResize = () => stage?.resize();
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      stage?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      lenis?.destroy();
      stage?.dispose();
    };
  }, []);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
