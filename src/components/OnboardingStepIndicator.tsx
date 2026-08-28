import { cn } from "@/lib/utils";

export function OnboardingStepIndicator({
  currentStep,
  totalSteps = 3,
}: {
  currentStep: number;
  totalSteps?: number;
}) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <div className="mx-auto mb-6 flex w-full max-w-xs items-center">
      {steps.map((step) => {
        const isCompleted = step < currentStep;
        const isCurrent = step === currentStep;

        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium",
                isCompleted &&
                  "border-secondary bg-secondary text-secondary-foreground",
                isCurrent &&
                  "border-primary bg-transparent text-primary",
                !isCompleted &&
                  !isCurrent &&
                  "border-border bg-transparent text-muted-foreground"
              )}
            >
              {step}
            </div>
            {step !== totalSteps && (
              <div
                className={cn(
                  "mx-2 h-px flex-1",
                  isCompleted ? "bg-secondary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
