"use client";

import { useState } from "react";

import { CtaButton, type CtaState } from "@/components/CtaButton";
import { LoadMoreCta } from "@/components/LoadMoreCta";
import { QuestionCta } from "@/components/QuestionCta";
import { MicButton, type MicButtonState } from "@/components/MicButton";
import { SplitCtaButton, type SplitCtaState } from "@/components/SplitCtaButton";
import { VoiceMeter } from "@/components/VoiceMeter";
import { NameCard, type NameCardArrangement } from "@/components/NameCard";
import { CompareCard } from "@/components/CompareCard";
import { SAMPLE_COMPARE } from "@/lib/mock/samples";
import { CheckEndingButton, DomainRow, Fact, Meter, StandoutChip, ValuePill } from "@/components/CompareParts";

const micStates: { state: MicButtonState; label: string }[] = [
  { state: "default", label: "Default" },
  { state: "hovered", label: "Hovered" },
  { state: "listening", label: "Listening" },
];

const ctaStates: { state: CtaState; label: string }[] = [
  { state: "default", label: "Default" },
  { state: "hovered", label: "Hovered" },
  { state: "pressed", label: "Pressed" },
  { state: "disabled", label: "Disabled" },
  { state: "loading", label: "Loading" },
];

const splitStates: { state: SplitCtaState; label: string }[] = [
  { state: "default", label: "Default" },
  { state: "analyze-hovered", label: "Hovering Analyze" },
  { state: "generate-hovered", label: "Hovering Generate names" },
  { state: "loading", label: "Loading (Generate names)" },
  { state: "analyze-loading", label: "Loading (Analyze)" },
];

const arrangements: NameCardArrangement[] = ["chips-above-left", "chips-below-right", "chips-above-right"];

export default function Home() {
  const [tapListening, setTapListening] = useState(false);

  // From 1200px up the cards are scaled to 0.86 and kept on one row; the
  // 128px gap clears the chips and panels that overhang each header.
  // 0.86 keeps the card's smallest text (14px chips) at 12px.
  return (
    <>
    <main className="flex min-h-screen flex-wrap items-center justify-center gap-x-[190px] gap-y-[300px] px-[90px] py-[190px] min-[1200px]:flex-nowrap min-[1200px]:gap-x-32 min-[1200px]:px-12">
      {arrangements.map((arrangement) => (
        <NameCard
          key={arrangement}
          className="shrink-0 min-[1200px]:[zoom:0.86]"
          arrangement={arrangement}
          name="Brightloom"
          style="Coined"
          reasons={["Short and easy to say", "Feels warm and handmade", "Stands out locally"]}
          cardState="ready"
          domainChips={[
            { suffix: ".com", status: "taken" },
            { suffix: ".in", status: "available" },
            { suffix: ".shop", status: "available" },
          ]}
          selected={false}
          onToggleSelect={() => {}}
        />
      ))}
    </main>
    <section className="flex flex-col items-center gap-4 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-bold leading-[38px] text-[#141A0A]">Mic button</h2>
      <div className="flex gap-24">
        {micStates.map(({ state, label }) => (
          <div key={state} className="flex flex-col items-center gap-3">
            <div style={{ zoom: 3.75 }}>
              <MicButton previewState={state} />
            </div>
            <span className="text-sm leading-5 text-[#95987D]">{label}</span>
          </div>
        ))}
        <div className="flex flex-col items-center gap-3">
          <div style={{ zoom: 3.75 }}>
            <MicButton listening={tapListening} onClick={() => setTapListening((v) => !v)} />
          </div>
          <span className="text-sm leading-5 text-[#95987D]">Tap to try</span>
        </div>
      </div>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-bold leading-[38px] text-[#141A0A]">CTA button</h2>
      {(["primary", "secondary"] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap items-start justify-center gap-10">
          {ctaStates.map(({ state, label }) => (
            <div key={state} className="flex flex-col items-center gap-3">
              <CtaButton variant={variant} previewState={state}>
                {variant === "primary" ? "Generate names" : "I have my own name"}
              </CtaButton>
              <span className="text-sm leading-5 text-[#95987D]">
                {variant === "primary" ? "Primary" : "Secondary"} · {label}
              </span>
            </div>
          ))}
        </div>
      ))}
      {(["primary", "secondary"] as const).map((variant) => (
        <div key={variant + "-small"} className="flex flex-wrap items-start justify-center gap-10">
          {ctaStates.map(({ state, label }) => (
            <div key={state} className="flex flex-col items-center gap-3">
              <CtaButton variant={variant} size="small" previewState={state}>
                {variant === "primary" ? "Generate names" : "I have my own name"}
              </CtaButton>
              <span className="text-sm leading-5 text-[#95987D]">
                {variant === "primary" ? "Primary" : "Secondary"} · Small · {label}
              </span>
            </div>
          ))}
        </div>
      ))}
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-bold leading-[38px] text-[#141A0A]">2-in-1 CTA button</h2>
      <div className="flex flex-wrap items-start justify-center gap-10">
        {splitStates.map(({ state, label }) => (
          <div key={state} className="flex flex-col items-center gap-3">
            <SplitCtaButton previewState={state} />
            <span className="text-sm leading-5 text-[#95987D]">{label}</span>
          </div>
        ))}
        <div className="flex flex-col items-center gap-3">
          <SplitCtaButton />
          <span className="text-sm leading-5 text-[#95987D]">Hover me</span>
        </div>
      </div>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-bold leading-[38px] text-[#141A0A]">Load more button</h2>
      <div className="flex flex-wrap items-start justify-center gap-10">
        <div className="flex flex-col items-center gap-3">
          <LoadMoreCta />
          <span className="text-sm leading-5 text-[#95987D]">Default</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <LoadMoreCta loading />
          <span className="text-sm leading-5 text-[#95987D]">Loading (Load more)</span>
        </div>
      </div>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-bold leading-[38px] text-[#141A0A]">Question button</h2>
      <div className="flex flex-wrap items-start justify-center gap-10">
        <div className="flex flex-col items-center gap-3">
          <QuestionCta />
          <span className="text-sm leading-5 text-[#95987D]">Default</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <QuestionCta loading="continue" />
          <span className="text-sm leading-5 text-[#95987D]">Loading (Continue)</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <QuestionCta loading="more" />
          <span className="text-sm leading-5 text-[#95987D]">Loading (More)</span>
        </div>
      </div>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[38px] text-[#141A0A]">Voice meter</h2>
      <div className="w-[576px] max-w-full rounded-2xl bg-white px-6 py-4 shadow-[0_8px_16px_rgba(20,26,10,0.12)]">
        <VoiceMeter className="w-full" />
      </div>
      <span className="text-sm leading-5 text-[#95987D]">Shown inside the input box while listening</span>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[38px] text-[#141A0A]">Compare card</h2>
      <div className="flex flex-wrap items-start justify-center gap-6">
        <div className="flex w-[408px] max-w-full flex-col items-center gap-3">
          <CompareCard data={SAMPLE_COMPARE[0]} highlighted />
          <span className="text-sm leading-5 text-[#95987D]">Generated · leads the selected standout</span>
        </div>
        <div className="flex w-[408px] max-w-full flex-col items-center gap-3">
          <CompareCard data={SAMPLE_COMPARE[1]} />
          <span className="text-sm leading-5 text-[#95987D]">Yours</span>
        </div>
        <div className="flex w-[408px] max-w-full flex-col items-center gap-3">
          <CompareCard data={SAMPLE_COMPARE[4]} />
          <CompareCard data={{ ...SAMPLE_COMPARE[3], scoring: true }} />
          <span className="text-sm leading-5 text-[#95987D]">Weak fit, one ending taken</span>
        </div>
      </div>
    </section>
    <section className="flex flex-col items-center gap-6 pb-24 font-[family-name:var(--font-inter)]">
      <h2 className="font-[family-name:var(--font-baloo)] text-[28px] font-medium leading-[38px] text-[#141A0A]">Compare card parts</h2>
      <div className="flex flex-wrap items-start justify-center gap-12">
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-col gap-3">
            {([3, 2, 1] as const).map((l) => (
              <Fact key={l} label={"Meter · level " + l}>
                <Meter level={l} label="Demo" />
              </Fact>
            ))}
          </div>
          <span className="text-sm leading-5 text-[#95987D]">Meter</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            <ValuePill tone="good">8 · Medium</ValuePill>
            <ValuePill>Low</ValuePill>
          </div>
          <span className="text-sm leading-5 text-[#95987D]">Value pills</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <ul className="flex w-[300px] flex-col gap-1.5">
            <DomainRow domain="milletly.com" status="taken" />
            <DomainRow domain="milletly.in" status="available" />
          </ul>
          <span className="text-sm leading-5 text-[#95987D]">Domain row · Taken, Free</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <div className="w-[300px]">
            <CheckEndingButton />
          </div>
          <span className="text-sm leading-5 text-[#95987D]">Check another ending</span>
        </div>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-6">
        {[false, true].map((sel) => (
          <div key={String(sel)} className="flex flex-col items-center gap-3">
            <StandoutChip label="Strongest fit" selected={sel} />
            <span className="text-sm leading-5 text-[#95987D]">Standout chip · {sel ? "Selected" : "Default"}</span>
          </div>
        ))}
      </div>
    </section>
    </>
  );
}
