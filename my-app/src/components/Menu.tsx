"use client";

import { useEffect, useRef, useState } from "react";

export interface MenuLink {
  href: string;
  label: string;
}

/** The site's only navigation: one pill, always at the top centre, that opens into a list. */
export default function Menu({ links }: { links: MenuLink[] }) {
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    if (!open) return;

    // The current section is the last one that has reached the middle of the screen.
    let found = "";
    for (const { href } of links) {
      const target = href.startsWith("#") && document.querySelector(href);
      if (target && target.getBoundingClientRect().top <= window.innerHeight / 2) found = href;
    }
    setCurrent(found);

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, links]);

  return (
    <nav ref={root} className="menu" data-open={open} aria-label="Main" data-lenis-prevent>
      <button ref={button} type="button" aria-expanded={open} aria-controls="menu-list" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
        <span className="menu-icon" aria-hidden="true" />
      </button>
      <div className="menu-body" id="menu-list" inert={!open}>
        <ul>
          {links.map(({ href, label }) => {
            const outside = !href.startsWith("#");
            return (
              <li key={href}>
                <a
                  href={href}
                  aria-current={href === current ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  {...(outside && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
