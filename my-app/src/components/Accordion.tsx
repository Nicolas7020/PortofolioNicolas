"use client";

import { useState } from "react";
import type { JourneyItem } from "@/data/profile";

function Row({ item, startOpen }: { item: JourneyItem; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="row" data-open={open}>
      <h3>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="row-name">{item.title}</span>
          <span>{item.org}</span>
          <span className="row-end">
            {item.period}
            <span className="row-icon" aria-hidden="true" />
          </span>
        </button>
      </h3>
      <div className="row-body" inert={!open}>
        <div>
          <p>{item.description}</p>
        </div>
      </div>
    </div>
  );
}

export default function Accordion({ items }: { items: JourneyItem[] }) {
  return items.map((item, i) => <Row key={item.title + item.org} item={item} startOpen={i === 0} />);
}
