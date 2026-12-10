import { ChevronLeft, ChevronRight, Compass, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";

const SEEN_KEY = "campustrace-tour-seen";

const STEPS: { target: string; title: string; text: string }[] = [
  {
    target: "samples",
    title: "Pick a sample report",
    text: "Tap one of the sample chips, such as “Earbuds case”. It fills in a realistic lost report for you — no typing needed.",
  },
  {
    target: "submit",
    title: "Send it to the agents",
    text: "Press “Find my item”. The Vision Agent reads the report and the Matcher Agent scores it against every found item.",
  },
  {
    target: "feed",
    title: "Watch the agents work",
    text: "The Live Agent Feed shows each step as it happens, with the agent's name, a time and a status badge.",
  },
  {
    target: "matches",
    title: "Prove it's yours",
    text: "Open “Verify ownership” on the match. The Verifier Agent asks 2 secret questions — try a wrong answer first to see a fake claim get rejected.",
  },
  {
    target: "bell",
    title: "Get the handover",
    text: "Once verified, the Coordinator Agent picks a safe meeting spot and time. Alerts appear here, plus simulated email and SMS cards on the match.",
  },
  {
    target: "reset",
    title: "Replay for the next judge",
    text: "Press “Reset my demo” to clear your reports and alerts and put the item back, then run the whole flow again.",
  },
];

export function Walkthrough({ onStart }: { onStart: () => void }) {
  const [step, setStep] = useState<number | null>(null);

  // Offer the tour once per browser, after mount so server and browser agree.
  useEffect(() => {
    if (window.localStorage.getItem(SEEN_KEY)) return;
    window.localStorage.setItem(SEEN_KEY, "1");
    onStart();
    setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step === null) return;
    const current = STEPS[step];
    if (!current) return;
    // The tab switch from onStart renders after this effect, so look on the next frame.
    let el: HTMLElement | null = null;
    const frame = window.requestAnimationFrame(() => {
      el = document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`);
      if (!el) return;
      el.setAttribute("data-tour-active", "");
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    });
    return () => {
      window.cancelAnimationFrame(frame);
      el?.removeAttribute("data-tour-active");
    };
  }, [step]);

  const current = step === null ? undefined : STEPS[step];

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          onStart();
          setStep(0);
        }}
      >
        <Compass /> <span className="hidden sm:inline">Demo guide</span>
        <span className="sr-only sm:hidden">Demo guide</span>
      </Button>
      {/* Rendered at the page root: the blurred header would otherwise trap a fixed element. */}
      {current &&
        step !== null &&
        createPortal(
          <div
            role="dialog"
            aria-label="Demo guide"
            className="fixed bottom-4 left-1/2 z-40 w-[min(27rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl bg-hero-gradient p-5 text-hero-foreground shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-widest text-accent">
                Step {step + 1} of {STEPS.length}
              </p>
              <button
                type="button"
                onClick={() => setStep(null)}
                aria-label="Close demo guide"
                className="-m-1 rounded p-1 text-hero-muted transition-colors hover:text-hero-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <h2 className="mt-1 text-lg font-semibold">{current.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-hero-muted" aria-live="polite">
              {current.text}
            </p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex gap-1.5" aria-hidden>
                {STEPS.map((s, i) => (
                  <span
                    key={s.target}
                    className={
                      i === step
                        ? "h-1.5 w-5 rounded-full bg-accent"
                        : "size-1.5 rounded-full bg-hero-foreground/30"
                    }
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={step === 0}
                  onClick={() => setStep(step - 1)}
                >
                  <ChevronLeft /> Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button
                    size="sm"
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                    onClick={() => setStep(step + 1)}
                  >
                    Next <ChevronRight />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                    onClick={() => setStep(null)}
                  >
                    Done
                  </Button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
