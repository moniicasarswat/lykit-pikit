"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";

export type CtaVariant = "primary" | "secondary";
export type CtaState = "default" | "hovered" | "pressed" | "disabled" | "loading";
export type CtaSize = "large" | "small";

type CtaButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  /** Primary is the filled olive button; secondary is the quieter outlined one. */
  variant?: CtaVariant;
  /** Large is the standard button; small keeps every other property and shrinks the type and padding. */
  size?: CtaSize;
  /**
   * Pins the button to one state, for showing all of them side by side (the demo page).
   * Leave it out in the product: hover, press and disabled happen on their own.
   */
  previewState?: CtaState;
  /** Loading state: the label gives way to a short bar that travels back and forth along a wavy path. The button keeps its size and cannot be pressed. */
  loading?: boolean;
  className?: string;
};

const BASE =
  "inline-flex items-center justify-center transition-[background-color,box-shadow,opacity,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--namegame-accent)] disabled:cursor-not-allowed ";

// Primary: Baloo 2 Bold 20px, white on olive. Hover turns the olive darker and lifts the shadow;
// pressed keeps the dark olive, flattens the shadow, sinks 2px and shrinks a touch (scale 0.985); disabled fades out and loses the shadow.
// Corner radius by size: 16px on the large buttons, 12px on the small ones.
const RADIUS: Record<CtaSize, string> = { large: "rounded-2xl ", small: "rounded-xl " };

const PRIMARY_BASE: Record<CtaSize, string> = {
  large: "px-7 py-[14px] font-[family-name:var(--font-baloo)] text-xl font-bold leading-[27px] text-white ",
  small: "px-5 py-2 text-sm font-medium leading-5 text-white ",
};
const PRIMARY: Record<CtaState, string> = {
  default:
    "bg-[var(--namegame-accent)] shadow-[0_14px_22px_-10px_rgba(20,26,10,0.35)] hover:bg-[var(--namegame-accent-dark)] hover:shadow-[0_18px_26px_-8px_rgba(20,26,10,0.45)] active:bg-[var(--namegame-accent-dark)] active:shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)] active:translate-y-[2px] active:scale-[0.985] disabled:bg-[var(--namegame-accent)] disabled:opacity-50 disabled:shadow-none",
  hovered: "bg-[var(--namegame-accent-dark)] shadow-[0_18px_26px_-8px_rgba(20,26,10,0.45)]",
  pressed: "bg-[var(--namegame-accent-dark)] shadow-[0_6px_10px_-6px_rgba(20,26,10,0.3)] translate-y-[2px] scale-[0.985]",
  disabled: "bg-[var(--namegame-accent)] opacity-50",
  // Loading looks like the disabled button (faded, no shadow), with the wavy bar on it.
  loading: "bg-[var(--namegame-accent)] opacity-50",
};

// Secondary: Inter Medium 16px in dark olive, white with an olive edge. Hover and pressed tint it.
const SECONDARY_BASE: Record<CtaSize, string> = {
  large:
    "border-[1.5px] border-[var(--namegame-accent)] px-5 py-[10px] text-base font-medium leading-6 text-[var(--namegame-accent-dark)] ",
  small:
    "border-[1.5px] border-[var(--namegame-accent)] px-4 py-[7px] text-sm font-medium leading-5 text-[var(--namegame-accent-dark)] ",
};
const SECONDARY: Record<CtaState, string> = {
  default:
    "bg-white hover:bg-[rgba(143,154,52,0.15)] active:bg-[rgba(143,154,52,0.28)] disabled:bg-white disabled:opacity-50",
  hovered: "bg-[rgba(143,154,52,0.15)]",
  pressed: "bg-[rgba(143,154,52,0.28)]",
  disabled: "bg-white opacity-50",
  loading: "bg-white opacity-50",
};

// The loading bar: a wave drawn across the button, and a 24px stretch of it that travels back and forth.
const WAVE_AMPLITUDE = 7; // how far the wave rises and falls from the middle, in px
const WAVE_LENGTH = 48; // one full wave, in px
const BAR_LENGTH = 24; // the visible stretch of the wave, measured along the wave
const BAR_THICKNESS = 3;
const BAR_SPEED = 94; // how fast the bar travels along the wave, in px per second, on every button

/**
 * The bar of the loading state (shared by the CTA button and the 2-in-1 button). It is a 24px stretch of a wavy line that
 * runs across the button's inner width: both ends of the bar stay on the wave while it slides from one side to the other
 * and back, so the bar bends with the wave instead of staying straight. It takes the button's text colour.
 * Put it in a `relative` button next to the invisible label. With reduced motion it stays still in the middle.
 */
export function LoadingBar({ inset = "inset-x-7" }: { inset?: string }) {
  const track = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPathElement>(null);
  const [width, setWidth] = useState(0);

  // The wave is as wide as the track, which follows the button's width.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const half = WAVE_AMPLITUDE + BAR_THICKNESS;
  let d = "";
  for (let x = 0; x <= width; x += 2) {
    const y = half + WAVE_AMPLITUDE * Math.sin((2 * Math.PI * x) / WAVE_LENGTH);
    d += (x === 0 ? "M" : "L") + x + " " + y.toFixed(2) + " ";
  }

  // Slide the visible stretch along the wave: offset 0 puts it at the start, and the last offset at the far end.
  useEffect(() => {
    const path = line.current;
    if (!path || width === 0) return;
    const total = path.getTotalLength();
    const travel = Math.max(total - BAR_LENGTH, 0);
    path.style.strokeDasharray = BAR_LENGTH + " " + total;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      path.style.strokeDashoffset = String(-travel / 2);
      return;
    }
    const motion = path.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -travel }], {
      // A fixed speed, so a wider button takes longer per sweep instead of moving the bar faster.
      duration: (travel / BAR_SPEED) * 1000,
      iterations: Infinity,
      direction: "alternate",
      easing: "linear",
    });
    return () => motion.cancel();
  }, [width, d]);

  return (
    <span ref={track} aria-hidden="true" className={"pointer-events-none absolute top-1/2 h-0 " + inset}>
      {width > 0 && (
        <svg width={width} height={half * 2} viewBox={"0 0 " + width + " " + half * 2} className="absolute left-0 top-0 -translate-y-1/2 overflow-visible">
          <path ref={line} d={d} fill="none" stroke="currentColor" strokeWidth={BAR_THICKNESS} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/**
 * The call-to-action button, from the Figma `Primary button` and `Secondary button` sets.
 * States: default, hovered, pressed, disabled and loading. Hover and press happen on their own;
 * disabled follows the `disabled` prop and loading the `loading` prop.
 */
export function CtaButton({
  variant = "primary",
  size = "large",
  previewState,
  className = "",
  type = "button",
  disabled,
  loading = false,
  children,
  ...rest
}: CtaButtonProps) {
  const state: CtaState = previewState ?? (loading ? "loading" : "default");
  const isLoading = state === "loading";
  const styles = variant === "primary" ? PRIMARY_BASE[size] + PRIMARY[state] : SECONDARY_BASE[size] + SECONDARY[state];
  const pinnedDisabled = state === "disabled";

  return (
    <button
      type={type}
      disabled={disabled || pinnedDisabled || isLoading}
      className={BASE + RADIUS[size] + (isLoading ? "relative pointer-events-none " : "") + styles + " " + className}
      {...rest}
      // A loading button does nothing when pressed.
      onClick={isLoading ? undefined : rest.onClick}
      aria-busy={isLoading || undefined}
      tabIndex={isLoading ? -1 : rest.tabIndex}
    >
      {isLoading ? (
        <>
          {/* The label stays (invisible) so the button keeps its width; screen readers still read it. */}
          <span className="invisible">{children}</span>
          <LoadingBar inset={size === "large" ? "inset-x-7" : variant === "primary" ? "inset-x-5" : "inset-x-4"} />
        </>
      ) : (
        children
      )}
    </button>
  );
}
