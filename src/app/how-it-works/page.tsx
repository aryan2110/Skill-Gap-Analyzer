import Link from "next/link";
import { ArrowRight, Compass, FileUp, GraduationCap, Layers } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";

const STEPS = [
  {
    number: "01",
    title: "Upload your resume",
    description: "We extract your skills and experience.",
    icon: FileUp,
  },
  {
    number: "02",
    title: "Choose your career direction",
    description: "Select an industry sector and an official NSQF occupation.",
    icon: Compass,
  },
  {
    number: "03",
    title: "See your skill gap",
    description: "Understand what you have and what to build.",
    icon: Layers,
  },
  {
    number: "04",
    title: "Find PMKVY opportunities",
    description: "Explore relevant courses and training centres.",
    icon: GraduationCap,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[var(--marg-bg)] text-[var(--marg-text)]">
      <PublicHeader />

      <main className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                HOW IT WORKS
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--marg-text)] sm:text-5xl">
                A simple{" "}
                <span className="font-editorial font-normal italic">
                  4 step process.
                </span>
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--marg-text-muted)] sm:text-base">
                From resume upload to verified PMKVY learning pathways in one
                focused anonymous session.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)]">
              <img
                src="/images/editorial-architecture.jpg"
                alt="Minimalist architectural campus geometry"
                className="aspect-[4/3] w-full object-cover grayscale contrast-110"
              />
            </div>
          </div>

          {/* Right Column: Four numbered rows with line icons and thin dividers */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="divide-y divide-[var(--marg-border)] border-t border-b border-[var(--marg-border)]">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="flex items-start justify-between gap-6 py-8 sm:py-9"
                  >
                    <div className="flex items-baseline gap-6 sm:gap-10">
                      <span className="text-3xl font-light tracking-tight text-[var(--marg-text-muted)] sm:text-4xl">
                        {step.number}
                      </span>
                      <div>
                        <h2 className="text-xl font-medium tracking-tight text-[var(--marg-text)] sm:text-2xl">
                          {step.title}
                        </h2>
                        <p className="mt-2 text-sm text-[var(--marg-text-muted)] sm:text-base">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--marg-border)] bg-[var(--marg-surface)] text-[var(--marg-text)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[var(--marg-text-muted)]">
                No account required. Your PDF or DOCX is parsed locally in your browser.
              </p>
              <Link
                href="/analyze"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--marg-forest)] px-6 text-sm font-medium text-[var(--marg-forest-fg)] transition-opacity hover:opacity-90"
              >
                <span>Start Your Analysis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
