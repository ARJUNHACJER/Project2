import { useEffect, useState } from "react";
import { PenLine, Save, X, Calendar } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { SkillChip } from "@/components/SkillChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProgressBar } from "@/components/ProgressBar";
import { ThreadProgress } from "@/components/ThreadProgress";
import { AchievementBadge } from "@/components/AchievementBadge";
import { EmptyState } from "@/components/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import type {
  Profile,
  RoadmapProgressEntry,
  Achievement,
  EventParticipation,
} from "@/types/admin";

export default function ProfilePage() {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapProgressEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [events, setEvents] = useState<EventParticipation[]>([]);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<Profile>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function load() {
      const [profileRes, skillsRes, roadmapRes, achievementsRes, eventsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("user_skills").select("skill").eq("user_id", userId),
        supabase.from("roadmap_progress").select("*").eq("user_id", userId),
        supabase.from("achievements").select("*").eq("user_id", userId),
        supabase
          .from("event_participants")
          .select("id, event_id, events(title, event_date)")
          .eq("user_id", userId),
      ]);
      if (cancelled) return;

      setProfile((profileRes.data as Profile) ?? null);
      setSkills((skillsRes.data ?? []).map((r: { skill: string }) => r.skill));
      setRoadmap((roadmapRes.data as RoadmapProgressEntry[]) ?? []);
      setAchievements((achievementsRes.data as Achievement[]) ?? []);
      setEvents(
        (eventsRes.data ?? []).map((r) => {
          const event = Array.isArray(r.events) ? r.events[0] : r.events;
          return {
            id: String(r.id),
            event_id: String(r.event_id),
            event_title: event?.title ?? "Untitled event",
            event_date: event?.event_date ?? "",
          };
        }),
      );
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  function startEditing() {
    if (!profile) return;
    setDraft(profile);
    setEditing(true);
  }

  async function save() {
    if (!userId) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: draft.full_name,
        college: draft.college,
        branch: draft.branch,
        year: draft.year,
        career_goal: draft.career_goal,
        bio: draft.bio,
      })
      .eq("id", userId);
    setSaving(false);
    if (!error) {
      setProfile((prev) => (prev ? { ...prev, ...draft } : prev));
      setEditing(false);
    }
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <EmptyState
            icon={PenLine}
            title="Sign in to view your profile"
            description="Your profile, skills, and progress live here once you're signed in."
          />
        </PageContainer>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </PageContainer>
      </div>
    );
  }

  const roadmapByCareerPath = roadmap.reduce<Record<string, RoadmapProgressEntry[]>>(
    (acc, entry) => {
      acc[entry.career_path_id] = [...(acc[entry.career_path_id] ?? []), entry];
      return acc;
    },
    {},
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Profile</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {profile.full_name || "Your profile"}
            </h1>
          </div>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={startEditing} className="gap-1.5">
              <PenLine size={14} />
              Edit profile
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)} className="gap-1.5">
                <X size={14} />
                Cancel
              </Button>
              <Button size="sm" onClick={save} disabled={saving} className="gap-1.5">
                <Save size={14} />
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          )}
        </div>

        <div className="mb-8">
          <ProgressBar
            label="Profile completion"
            percent={profile.profile_completion}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <EntityCard>
              <h2 className="mb-4 text-sm font-semibold">Basics</h2>
              {!editing ? (
                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="College" value={profile.college} />
                  <Field
                    label="Branch & year"
                    value={
                      profile.branch
                        ? `${profile.branch}${profile.year ? ` · ${profile.year}` : ""}`
                        : null
                    }
                  />
                  <div className="sm:col-span-2">
                    <Field label="Career goal" value={profile.career_goal} />
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Bio" value={profile.bio} />
                  </div>
                </dl>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <EditField
                    label="Full name"
                    value={draft.full_name ?? ""}
                    onChange={(v) => setDraft((d) => ({ ...d, full_name: v }))}
                  />
                  <EditField
                    label="College"
                    value={draft.college ?? ""}
                    onChange={(v) => setDraft((d) => ({ ...d, college: v }))}
                  />
                  <EditField
                    label="Branch"
                    value={draft.branch ?? ""}
                    onChange={(v) => setDraft((d) => ({ ...d, branch: v }))}
                  />
                  <EditField
                    label="Year"
                    value={draft.year ?? ""}
                    onChange={(v) => setDraft((d) => ({ ...d, year: v }))}
                  />
                  <div className="sm:col-span-2">
                    <EditField
                      label="Career goal"
                      value={draft.career_goal ?? ""}
                      onChange={(v) => setDraft((d) => ({ ...d, career_goal: v }))}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs text-muted-foreground">Bio</label>
                    <Textarea
                      value={draft.bio ?? ""}
                      onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              )}
            </EntityCard>

            <EntityCard>
              <h2 className="mb-3 text-sm font-semibold">Skills</h2>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <SkillChip key={skill} label={skill} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No skills added yet. Add some from the onboarding form.
                </p>
              )}
            </EntityCard>

            {Object.entries(roadmapByCareerPath).map(([careerPathId, entries]) => {
              const stages = (["beginner", "intermediate", "advanced"] as const).map((stage) => ({
                key: stage,
                label: stage[0].toUpperCase() + stage.slice(1),
                items: entries
                  .filter((e) => e.stage === stage && e.completed)
                  .map((e) => e.item_label),
              }));
              const totalDone = entries.filter((e) => e.completed).length;
              return (
                <EntityCard key={careerPathId}>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Roadmap progress</h2>
                    <span className="font-mono text-xs text-muted-foreground">
                      {totalDone}/{entries.length} done
                    </span>
                  </div>
                  <ThreadProgress stages={stages} />
                </EntityCard>
              );
            })}

            {roadmap.length === 0 && (
              <EntityCard>
                <h2 className="mb-2 text-sm font-semibold">Roadmap progress</h2>
                <p className="text-sm text-muted-foreground">
                  Start a career path to track your progress here.
                </p>
              </EntityCard>
            )}
          </div>

          <div className="flex flex-col gap-6">
            <EntityCard>
              <h2 className="mb-3 text-sm font-semibold">Achievements & certificates</h2>
              {achievements.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {achievements.map((a) => (
                    <AchievementBadge key={a.id} achievement={a} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">None yet.</p>
              )}
            </EntityCard>

            <EntityCard>
              <div className="mb-3 flex items-center gap-2">
                <Calendar size={15} className="text-primary" />
                <h2 className="text-sm font-semibold">Events participated</h2>
              </div>
              {events.length > 0 ? (
                <ul className="space-y-2">
                  {events.map((e) => (
                    <li key={e.id} className="text-sm">
                      <span className="font-medium">{e.event_title}</span>
                      {e.event_date && (
                        <span className="ml-2 font-mono text-xs text-muted-foreground">
                          {new Date(e.event_date).toLocaleDateString()}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  You haven't joined any events yet.
                </p>
              )}
            </EntityCard>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{value || "—"}</dd>
    </div>
  );
}

function EditField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground">{label}</label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1" />
    </div>
  );
}
