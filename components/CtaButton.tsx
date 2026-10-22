"use client";

import type { ButtonHTMLAttributes } from "react";

export type CtaVariant = "primary" | "secondary";
export type CtaState = "default" | "hovered" | "pressed" | "disabled";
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
};

/**
 * The call-to-action button, from the Figma `Primary button` and `Secondary button` sets.
 * States: default, hovered, pressed and disabled. Hover and press happen on their own;
 * disabled follows the `disabled` prop.
 */
export function CtaButton({
  variant = "primary",
  size = "large",
  previewState,
  className = "",
  type = "button",
  disabled,
  children,
  ...rest
}: CtaButtonProps) {
  const state: CtaState = previewState ?? "default";
  const styles = variant === "primary" ? PRIMARY_BASE[size] + PRIMARY[state] : SECONDARY_BASE[size] + SECONDARY[state];
  const pinnedDisabled = state === "disabled";

  return (
    <button
      type={type}
      disabled={disabled || pinnedDisabled}
      className={BASE + RADIUS[size] + styles + " " + className}
      {...rest}
    >
      {children}
    </button>
  );
}
