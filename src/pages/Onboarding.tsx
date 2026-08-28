import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/ui/form-error";
import { PillOption } from "@/components/ui/pill-option";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import { calculateProfileCompletion } from "@/types/onboarding";

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];

const SKILL_OPTIONS = [
  "JavaScript",
  "Python",
  "React",
  "Node.js",
  "SQL",
  "UI/UX Design",
  "Data Analysis",
  "Machine Learning",
  "Cloud/DevOps",
  "Public Speaking",
  "Product Management",
  "Digital Electronics",
];

export default function Onboarding() {
  const { session, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [skills, setSkills] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Restore progress from the persisted profile row (survives refresh).
  useEffect(() => {
    if (!profile) return;
    setCollege(profile.college ?? "");
    setBranch(profile.branch ?? "");
    setYear(profile.year ?? "");
    setCareerGoal(profile.career_goal ?? "");
    setSkills(profile.skills ?? []);

    if (profile.profile_completion >= 66) {
      setStep(3);
    } else if (profile.profile_completion >= 33) {
      setStep(2);
    } else {
      setStep(1);
    }
  }, [profile]);

  async function persist(fields: {
    college?: string;
    branch?: string;
    year?: string;
    career_goal?: string;
    skills?: string[];
  }): Promise<boolean> {
    if (!session?.user) {
      setError("Your session has expired. Please log in again.");
      return false;
    }
    setError(null);
    setIsSaving(true);

    const merged = {
      college: fields.college ?? college,
      branch: fields.branch ?? branch,
      year: fields.year ?? year,
      career_goal: fields.career_goal ?? careerGoal,
      skills: fields.skills ?? skills,
    };

    const profile_completion = calculateProfileCompletion(merged);

    const { data: updatedProfile, error: updateError } = await supabase
      .from("profiles")
      .update({
        ...merged,
        profile_completion,
        updated_at: new Date().toISOString(),
      })
      .eq("id", session.user.id)
      .select("id")
      .maybeSingle();

    setIsSaving(false);

    if (updateError || !updatedProfile) {
      setError(updateError?.message ?? "Unable to save your profile. Please try again.");
      return false;
    }

    await refreshProfile();
    return true;
  }

  async function handleStep1Submit() {
    if (!college.trim() || !branch.trim() || !year.trim()) {
      setError("Please fill in college, branch, and year.");
      return;
    }
    const ok = await persist({ college, branch, year });
    if (ok) setStep(2);
  }

  async function handleStep2Submit() {
    if (!careerGoal.trim()) {
      setError("Please share your career goal.");
      return;
    }
    const ok = await persist({ career_goal: careerGoal });
    if (ok) setStep(3);
  }

  async function handleStep3Submit() {
    if (skills.length === 0) {
      setError("Please select at least one skill.");
      return;
    }
    const ok = await persist({ skills });
    if (ok) navigate("/dashboard");
  }

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex flex-col items-center px-4 py-10">
        <EntityCard className="w-full max-w-[460px] hover:border-border">
          <FormError message={error} />

          {step === 1 && (
            <div className="flex flex-col gap-4">
              <h1 className="text-xl font-semibold">Tell us about your campus</h1>
              <div>
                <Label htmlFor="college">College</Label>
                <Input
                  id="college"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. JNTU College of Engineering"
                />
              </div>
              <div>
                <Label htmlFor="branch">Branch</Label>
                <Input
                  id="branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. Electronics & Communication"
                />
              </div>
              <div>
                <Label>Year</Label>
                <div className="flex flex-wrap gap-2">
                  {YEAR_OPTIONS.map((option) => (
                    <PillOption
                      key={option}
                      label={option}
                      selected={year === option}
                      onClick={() => setYear(option)}
                    />
                  ))}
                </div>
              </div>
              <Button
                className="mt-2 w-full"
                onClick={handleStep1Submit}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Continue"}
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <h1 className="text-xl font-semibold">What's your career goal?</h1>
              <div>
                <Label htmlFor="careerGoal">Career goal</Label>
                <Input
                  id="careerGoal"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                  placeholder="e.g. Become a UI/UX designer"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setStep(1)}
                  disabled={isSaving}
                >
                  Back
                </Button>
                <Button
                  className="w-full"
                  onClick={handleStep2Submit}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Continue"}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              <h1 className="text-xl font-semibold">Pick your skills</h1>
              <p className="text-sm text-muted-foreground">
                Select all that apply — you can update these later.
              </p>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map((skill) => (
                  <PillOption
                    key={skill}
                    label={skill}
                    selected={skills.includes(skill)}
                    onClick={() => toggleSkill(skill)}
                  />
                ))}
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setStep(2)}
                  disabled={isSaving}
                >
                  Back
                </Button>
                <Button
                  className="w-full"
                  onClick={handleStep3Submit}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Finish"}
                </Button>
              </div>
            </div>
          )}
        </EntityCard>
      </div>
    </div>
  );
}
