import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type TourStep = {
  target: string;
  title: string;
  description: string;
};

type TargetPosition = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const steps: TourStep[] = [
  {
    target: "dashboard-header",
    title: "Welcome to your client dashboard",
    description: "This is your home for tracking client conversations and progress. You can reopen this quick tour from the header at any time.",
  },
  {
    target: "metrics",
    title: "See your progress at a glance",
    description: "These totals show how many cases you have, which are active, how many converted, and your conversion rate.",
  },
  {
    target: "search",
    title: "Find a client quickly",
    description: "Search by a client's name or company to narrow down the cases shown below.",
  },
  {
    target: "filters",
    title: "Filter by case stage",
    description: "Choose All, Active, Converted, or Lost to focus on cases at that stage.",
  },
  {
    target: "new-case",
    title: "Add a client case",
    description: "Create a case to record a client, their contact details, and the opportunity you're tracking.",
  },
  {
    target: "case-list",
    title: "Open a case to keep it moving",
    description: "Your cases appear here. Open any case to update its stage, keep dated notes, and manage its requirements. Start with New Case if the list is empty.",
  },
  {
    target: "export",
    title: "Export your case list",
    description: "Download your cases as an Excel spreadsheet whenever you need a separate copy of your records.",
  },
];

type GuidedWalkthroughProps = {
  isOpen: boolean;
  onClose: () => void;
};

const GuidedWalkthrough = ({ isOpen, onClose }: GuidedWalkthroughProps) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [position, setPosition] = useState<TargetPosition | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStepIndex(0);
    setPosition(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const activeStep = steps[stepIndex];
    const target = document.querySelector<HTMLElement>(`[data-tour="${activeStep.target}"]`);
    if (!target) return;

    const updatePosition = () => {
      const rect = target.getBoundingClientRect();
      const left = Math.max(4, Math.min(rect.left - 6, window.innerWidth - 20));
      const top = Math.max(4, Math.min(rect.top - 6, window.innerHeight - 20));
      setPosition({
        left,
        top,
        width: Math.max(12, Math.min(rect.width + 12, window.innerWidth - left - 4)),
        height: Math.max(12, Math.min(rect.height + 12, window.innerHeight - top - 4)),
      });
    };

    target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    let firstFrame = 0;
    let secondFrame = 0;
    firstFrame = window.requestAnimationFrame(() => {
      updatePosition();
      secondFrame = window.requestAnimationFrame(updatePosition);
    });
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, stepIndex]);

  useEffect(() => {
    if (isOpen) nextButtonRef.current?.focus();
  }, [isOpen, stepIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentStep = steps[stepIndex];
  const popoverHeight = popoverRef.current?.getBoundingClientRect().height ?? 260;
  const popoverWidth = Math.min(380, window.innerWidth - 32);
  const popoverLeft = position
    ? Math.max(16, Math.min(position.left, window.innerWidth - popoverWidth - 16))
    : 16;
  const roomBelow = position ? window.innerHeight - (position.top + position.height + 16) : 0;
  const popoverTop = position
    ? roomBelow >= popoverHeight + 8
      ? position.top + position.height + 16
      : Math.max(16, position.top - popoverHeight - 16)
    : 16;

  const goBack = () => setStepIndex((current) => Math.max(0, current - 1));
  const goForward = () => {
    if (stepIndex === steps.length - 1) {
      onClose();
      return;
    }
    setStepIndex((current) => current + 1);
  };

  return (
    <div className="fixed inset-0 z-[120]" aria-hidden={false}>
      <div className="absolute inset-0" aria-hidden="true" />
      {position && (
        <div
          className="pointer-events-none fixed rounded-xl transition-all duration-200"
          style={{
            left: position.left,
            top: position.top,
            width: position.width,
            height: position.height,
            boxShadow: "0 0 0 9999px rgba(8, 12, 20, .78), 0 0 0 2px hsl(var(--primary)), 0 12px 40px rgba(0, 0, 0, .24)",
            zIndex: 1,
          }}
        />
      )}

      <div
        ref={popoverRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        aria-describedby="walkthrough-description"
        className="fixed z-[122] w-[min(380px,calc(100vw-32px))] rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-2xl"
        style={{ left: popoverLeft, top: popoverTop }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            App walkthrough · {stepIndex + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close walkthrough"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 flex gap-1.5" aria-hidden="true">
          {steps.map((step, index) => (
            <span
              key={step.target}
              className={`h-1 flex-1 rounded-full ${index <= stepIndex ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>

        <h2 id="walkthrough-title" className="mb-2 text-lg font-semibold leading-snug">
          {currentStep.title}
        </h2>
        <p id="walkthrough-description" className="text-sm leading-relaxed text-muted-foreground">
          {currentStep.description}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3">
          {stepIndex === 0 ? (
            <Button type="button" variant="ghost" onClick={onClose} className="px-2 text-muted-foreground">
              Skip tour
            </Button>
          ) : (
            <Button type="button" variant="ghost" onClick={goBack} className="gap-1 px-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          )}
          <Button ref={nextButtonRef} type="button" onClick={goForward} className="gap-2">
            {stepIndex === steps.length - 1 ? "Finish tour" : "Next"}
            {stepIndex !== steps.length - 1 && <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GuidedWalkthrough;