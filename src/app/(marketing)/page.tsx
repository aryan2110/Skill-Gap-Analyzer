import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, FileText, GraduationCap, Layers } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";

const FOUR_STEPS = [
  {
    num: "01",
    title: "Upload your resume",
    description: "We extract your skills and experience locally in your browser.",
    icon: FileText,
  },
  {
    num: "02",
    title: "Choose your career direction",
    description: "Select a sector and choose an officially sourced NSQF occupation.",
    icon: Compass,
  },
  {
    num: "03",
    title: "See your skill gap",
    description: "Understand what you already have and what to build next.",
    icon: Layers,
  },
  {
    num: "04",
    title: "Find PMKVY opportunities",
    description: "Explore relevant NSQF courses and nearby training centres.",
    icon: GraduationCap,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--marg-bg)] text-[var(--marg-text)]">
      <PublicHeader />

      <main className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Hero */}
        <section className="grid items-center gap-12 py-12 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="lg:col-span-6 lg:pr-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
              SKILL GAP ANALYZER × PMKVY
            </p>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-[var(--marg-text)] sm:text-5xl lg:text-[64px]">
              Turn your resume
              <br />
              into a{" "}
              <span className="font-editorial font-normal italic">
                learning path.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--marg-text-muted)] sm:text-lg">
              Upload your resume, choose a career direction and find the skills to
              build with PMKVY courses and verified training centres.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/analyze"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--marg-forest)] px-6 text-sm font-medium text-[var(--marg-forest-fg)] transition-opacity hover:opacity-90"
              >
                <span>Analyze My Skills</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/#pmkvy"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-[var(--marg-border)] bg-transparent px-5 text-sm font-medium text-[var(--marg-text)] transition-colors hover:bg-[var(--marg-surface-2)]"
              >
                <span>Learn about PMKVY</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Editorial Visual */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-[520px] pt-4">
              {/* Top editorial labels */}
              <div className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                <span>SKILLS / TRAINING / OPPORTUNITY</span>
                <span>PMKVY / SKILL INDIA</span>
              </div>

              <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-md border border-[var(--marg-border)] bg-[#FAF8F2] dark:bg-[#EAE7DD]">
                {/* Organic lime abstract shape */}
                <svg
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                  className="absolute -right-8 -top-6 h-[86%] w-[86%] text-[var(--marg-lime)]"
                >
                  <path
                    fill="currentColor"
                    d="M326.5,73.5C368.1,115.2,383.8,183.7,365.7,242.5C347.6,301.3,295.7,350.4,234.4,366.8C173.1,383.2,102.4,366.8,60.3,321.4C18.2,276,4.7,201.5,24.8,140.4C44.9,79.3,98.6,31.6,162.8,19.4C227,7.2,284.9,31.8,326.5,73.5Z"
                  />
                </svg>

                {/* Monochrome student portrait */}
                <img
                  src="/images/hero-student.jpg"
                  alt="Student looking ahead toward career opportunities"
                  className="relative z-10 h-full w-full object-cover object-top grayscale contrast-110 mix-blend-multiply"
                />

                {/* Bottom-left editorial caption bar */}
                <div className="absolute bottom-4 left-4 z-20 rounded border border-[var(--marg-border)] bg-[var(--marg-surface)]/95 px-3 py-1.5 text-[11px] font-medium tracking-wide text-[var(--marg-text)]">
                  Evidence-based · Anonymous · No percentage scores
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PMKVY & 4-Step Overview */}
        <section
          id="pmkvy"
          className="border-t border-[var(--marg-border)] py-16 lg:py-20"
        >
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marg-text-muted)]">
                ABOUT PMKVY &amp; MARG.
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-[var(--marg-text)] sm:text-4xl">
                Clear skill guidance aligned to{" "}
                <span className="font-editorial font-normal italic">
                  Pradhan Mantri Kaushal Vikas Yojana.
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--marg-text-muted)] sm:text-base">
                MARG compares your resume against official occupation standards or
                official NSQF occupations, competency by competency—then surfaces
                verified PMKVY and NSQF programmes and training centres near you.
              </p>
              <div className="mt-6">
                <Link
                  href="/how-it-works"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--marg-forest)] hover:underline dark:text-[var(--marg-lime)]"
                >
                  <span>Read the full 4-step process</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="divide-y divide-[var(--marg-border)] border-y border-[var(--marg-border)] lg:col-span-7">
              {FOUR_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="flex items-start justify-between gap-6 py-5"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono text-xs font-medium text-[var(--marg-text-muted)]">
                        {step.num}
                      </span>
                      <div>
                        <h3 className="text-base font-medium text-[var(--marg-text)]">
                          {step.title}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--marg-text-muted)]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                    <Icon
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--marg-text-muted)]"
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--marg-border)] py-8">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[var(--marg-text-muted)] sm:px-8 lg:px-12">
          <span>MARG. — Skill Gap Analyzer for PMKVY</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/how-it-works" className="whitespace-nowrap hover:text-[var(--marg-text)]">
              How It Works
            </Link>
            <Link href="/analyze" className="whitespace-nowrap hover:text-[var(--marg-text)]">
              New Analysis
            </Link>
            <Link href="/courses" className="whitespace-nowrap hover:text-[var(--marg-text)]">
              Courses
            </Link>
            <Link href="/training-centres" className="whitespace-nowrap hover:text-[var(--marg-text)]">
              Training Centres
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
