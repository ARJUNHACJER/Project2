import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import type { ToolkitItem, ToolkitSection } from "@/types/content";

// Static checklist content. Where a specialized tool already exists
// (resume builders, portfolio hosts, etc.) we link out instead of building
// a competing in-house editor — see `externalLink` on each item.
const SECTIONS: { key: ToolkitSection; title: string; items: ToolkitItem[] }[] = [
  {
    key: "resume",
    title: "Resume",
    items: [
      {
        key: "resume.one_page",
        section: "resume",
        label: "Fits on one page",
        helpText: "Recruiters skim; a single page forces you to prioritize.",
      },
      {
        key: "resume.quantified_impact",
        section: "resume",
        label: "Bullet points show measurable impact, not just duties",
        helpText: "\"Cut load time 40%\" beats \"Worked on performance.\"",
      },
      {
        key: "resume.built_with_template",
        section: "resume",
        label: "Built or checked with a dedicated resume tool",
        externalLink: { label: "Open Overleaf resume templates", url: "https://www.overleaf.com/gallery/tagged/cv" },
      },
      {
        key: "resume.proofread",
        section: "resume",
        label: "Proofread by someone other than you",
      },
    ],
  },
  {
    key: "portfolio",
    title: "Portfolio",
    items: [
      {
        key: "portfolio.live_site",
        section: "portfolio",
        label: "Live, deployed site with a real URL",
        helpText: "A GitHub repo alone isn't a portfolio — deploy it.",
        externalLink: { label: "Deploy free on Vercel", url: "https://vercel.com" },
      },
      {
        key: "portfolio.top_projects",
        section: "portfolio",
        label: "2–3 best projects featured, not everything you've built",
      },
      {
        key: "portfolio.writeups",
        section: "portfolio",
        label: "Each project has a short write-up of problem, approach, result",
      },
    ],
  },
  {
    key: "github",
    title: "GitHub profile",
    items: [
      {
        key: "github.pinned_repos",
        section: "github",
        label: "6 pinned repos, each with a clear README",
      },
      {
        key: "github.profile_readme",
        section: "github",
        label: "Profile README introduces you in a few lines",
        externalLink: { label: "GitHub profile README guide", url: "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme" },
      },
      {
        key: "github.commit_history",
        section: "github",
        label: "Recent, real commit history (not just forks)",
      },
    ],
  },
  {
    key: "linkedin",
    title: "LinkedIn",
    items: [
      {
        key: "linkedin.headline",
        section: "linkedin",
        label: "Headline says what you do, not just your job title",
      },
      {
        key: "linkedin.about",
        section: "linkedin",
        label: "About section written in first person, not a resume dump",
      },
      {
        key: "linkedin.open_to",
        section: "linkedin",
        label: "\"Open to work\" and target roles set, if job hunting",
        externalLink: { label: "Open LinkedIn settings", url: "https://www.linkedin.com/mypreferences/d/settings/job-seeking-preferences" },
      },
    ],
  },
];

export default function ToolkitPage() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!userId) {
      setLoaded(true);
      return;
    }
    let cancelled = false;
    supabase
      .from("toolkit_progress")
      .select("item_key, checked")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (cancelled) return;
        const map: Record<string, boolean> = {};
        (data ?? []).forEach((row: { item_key: string; checked: boolean }) => {
          map[row.item_key] = row.checked;
        });
        setChecked(map);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function toggle(itemKey: string) {
    if (!userId) return;
    const next = !checked[itemKey];
    setChecked((prev) => ({ ...prev, [itemKey]: next }));
    const { error } = await supabase
      .from("toolkit_progress")
      .upsert(
        { user_id: userId, item_key: itemKey, checked: next },
        { onConflict: "user_id,item_key" },
      );
    if (error) {
      // revert on failure
      setChecked((prev) => ({ ...prev, [itemKey]: !next }));
    }
  }

  const totalItems = SECTIONS.flatMap((s) => s.items).length;
  const totalChecked = Object.values(checked).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Career toolkit
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Get your materials ready
          </h1>
          <p className="mt-2 text-muted-foreground">
            A checklist for the four things recruiters actually look at.
          </p>
          {userId && (
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              {totalChecked}/{totalItems} complete
            </p>
          )}
          {!userId && (
            <p className="mt-2 text-xs text-muted-foreground">
              Sign in to save your progress across visits.
            </p>
          )}
        </div>

        <Accordion type="multiple" defaultValue={["resume"]} className="w-full">
          {SECTIONS.map((section) => (
            <AccordionItem key={section.key} value={section.key}>
              <AccordionTrigger className="text-sm font-semibold">
                {section.title}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col">
                  {section.items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start gap-3 border-b border-border px-1 py-3 last:border-0"
                    >
                      <Checkbox
                        id={item.key}
                        checked={!!checked[item.key]}
                        disabled={!loaded || !userId}
                        onCheckedChange={() => toggle(item.key)}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <label htmlFor={item.key} className="text-sm font-medium">
                          {item.label}
                        </label>
                        {item.helpText && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.helpText}
                          </p>
                        )}
                        {item.externalLink && (
                          <a
                            href={item.externalLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            {item.externalLink.label}
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </PageContainer>
    </div>
  );
}
