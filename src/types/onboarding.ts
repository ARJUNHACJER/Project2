export type OnboardingStep1 = {
  college: string;
  branch: string;
  year: string;
};

export type OnboardingStep2 = {
  career_goal: string;
};

export type OnboardingStep3 = {
  skills: string[];
};

export type OnboardingData = OnboardingStep1 & OnboardingStep2 & OnboardingStep3;

/**
 * Single source of truth for how profile_completion is derived.
 * Field-based percentage: each of the three onboarding steps is worth an
 * equal share of 100. This function is the ONLY place completion math
 * should happen so the rest of the app stays consistent.
 */
export function calculateProfileCompletion(data: {
  college?: string | null;
  branch?: string | null;
  year?: string | null;
  career_goal?: string | null;
  skills?: string[] | null;
}): number {
  const step1Done = Boolean(data.college && data.branch && data.year);
  const step2Done = Boolean(data.career_goal);
  const step3Done = Boolean(data.skills && data.skills.length > 0);

  let completion = 0;
  if (step1Done) completion = 33;
  if (step1Done && step2Done) completion = 66;
  if (step1Done && step2Done && step3Done) completion = 100;
  return completion;
}
