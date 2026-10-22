"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * The outline of a white box with a round notch (radius 36) cut from its bottom-left corner around the
 * mic button (centre 20px in from the left and 20px up), as a CSS clip-path. The box corners have a 16px
 * radius, and the two ends of the cut are rounded with a 5px radius (the angle where the cut meets the
 * edges is about 56 degrees, so 9.4px along each side gives that round). Used by the entry screen's
 * description box and the suggestions page's note box.
 */
export function notchedBoxPath(w: number, h: number): string {
  const r = 16; // corner radius
  const R = 36; // notch radius
  const d = Math.sqrt(R * R - 20 * 20); // where the notch meets the left and bottom edges, measured from its centre
  const cap = 9.4;
  const k = cap / R; // the cap length as an angle
  const aRight = Math.atan2(20, d); // angle of the point on the bottom edge
  const aTop = Math.atan2(-d, -20); // angle of the point on the left edge
  const p = (a: number) => [20 + R * Math.cos(a), h - 20 + R * Math.sin(a)].map((v) => v.toFixed(2));
  const [rx, ry] = p(aRight - k);
  const [tx, ty] = p(aTop + k);
  const px = (20 + d).toFixed(2);
  const py = (h - 20 - d).toFixed(2);
  // On a short box (68px) the straight left edge between the top corner and the notch is only about 2px, so
  // the top end of the cut is rounded straight into the corner instead of along the edge.
  const leftEdgeEnd = Math.max(h - 20 - d - cap, r);
  return (
    "path('M" + r + " 0H" + (w - r) + "A" + r + " " + r + " 0 0 1 " + w + " " + r +
    "V" + (h - r) + "A" + r + " " + r + " 0 0 1 " + (w - r) + " " + h +
    "H" + (20 + d + cap).toFixed(2) + "Q" + px + " " + h + " " + rx + " " + ry +
    "A" + R + " " + R + " 0 0 0 " + tx + " " + ty +
    "Q0 " + py + " 0 " + leftEdgeEnd.toFixed(2) +
    "V" + r + "A" + r + " " + r + " 0 0 1 " + r + " 0Z')"
  );
}

/** The width and height of an element, kept up to date as it resizes. Zero until it has been measured. */
export function useElementSize<T extends HTMLElement>(): [RefObject<T>, { w: number; h: number }] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

