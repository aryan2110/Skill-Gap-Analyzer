import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  number: number;
  label: string;
}

export function Stepper({
  steps,
  currentStep,
}: {
  steps: StepItem[];
  currentStep: number;
}) {
  return (
    <nav aria-label="Analysis steps" className="rounded-xl border border-slate-200 bg-white p-4">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {steps.map((step) => {
          const isComplete = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          return (
            <li key={step.number} className="flex items-center gap-2.5">
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  isComplete && "border-teal-600 bg-teal-600 text-white",
                  isCurrent && "border-[#0F2942] bg-[#0F2942] text-white",
                  !isComplete && !isCurrent && "border-slate-300 bg-slate-50 text-slate-500",
                )}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.number}
              </span>
              <span
                className={cn(
                  "text-xs font-medium leading-tight",
                  isCurrent ? "text-slate-900" : isComplete ? "text-teal-800" : "text-slate-500",
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
