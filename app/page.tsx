import Chat from "@/components/Chat";
import { AskButton } from "@/components/AskButton";
import AchievementsTicker from "@/components/AchievementsTicker";
import QRCodeBadge from "@/components/QRCodeBadge";
import ProjectsGallery from "@/components/ProjectsGallery";
import { profile } from "@/data/profile";
import {
  // Github,
  Linkedin,
  Mail,
  Globe,
  MapPin,
  Phone,
  ArrowRight,
  CheckCircle2,
  Calendar,
  FileText,
} from "lucide-react";

export default function HomePage() {
  const c = profile.contact as Record<string, string | undefined>;
  const contactLinks = [
    c.email && {
      icon: Mail,
      label: "Email",
      href: `mailto:${c.email}`,
    },
    c.linkedin && {
      icon: Linkedin,
      label: "LinkedIn",
      href: c.linkedin,
    },
    // c.github && {
    //   icon: Github,
    //   label: "GitHub",
    //   href: c.github,
    // },
    c.phone && {
      icon: Phone,
      label: "Call",
      href: `tel:${c.phone.replace(/\s+/g, "")}`,
    },
    c.portfolio && {
      icon: Globe,
      label: "Portfolio",
      href: c.portfolio,
    },
  ].filter(Boolean) as { icon: typeof Mail; label: string; href: string }[];

  const skillsCount = Object.values(profile.skills).flat().length;
  const experienceCount = profile.experience.length;

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(47,99,255,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(219,39,119,0.15),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(47,99,255,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(219,39,119,0.18),transparent_55%)]" />
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-brand-300/30 blur-3xl dark:bg-brand-700/20" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-fuchsia-300/25 blur-3xl dark:bg-fuchsia-700/20" />

      {/* Two-column layout on desktop, stacked on mobile */}
      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-2 lg:items-start lg:gap-10">
        {/* ── Left column: hero / about ──────────────────────────── */}
        <section className="flex min-w-0 flex-col">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Available for opportunities
          </div>

          <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Meet{" "}
            <span className="bg-gradient-to-r from-brand-600 via-fuchsia-500 to-orange-500 bg-clip-text text-transparent">
              {profile.shortName}
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            {profile.tagline}
          </p>

          {profile.location && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <MapPin className="h-4 w-4" /> {profile.location}
            </p>
          )}

          {/* Primary CTAs */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {c.calendlyUrl && (
              <a
                href={c.calendlyUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-2 text-sm font-semibold text-brand-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-100 hover:shadow-md dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-300 dark:hover:bg-brand-950/60"
              >
                <Calendar className="h-4 w-4" />
                Schedule a call
              </a>
            )}
            {c.resumeUrl && (
              <a
                href={c.resumeUrl}
                target="_blank"
                rel="noreferrer"
                download
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500"
              >
                <FileText className="h-4 w-4" />
                Resume
              </a>
            )}
            <ProjectsGallery />
            <QRCodeBadge />
          </div>

          {/* Contact pills */}
          {contactLinks.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {contactLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500"
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </a>
              ))}
            </div>
          )}

          {/* Stat cards (clickable) */}
          <div className="mt-6 grid grid-cols-3 gap-3 sm:max-w-md">
            <StatCard
              label="Projects"
              value={`${profile.projects.length}+`}
              prompt={`Tell me about ${profile.shortName}'s best projects in detail.`}
            />
            <StatCard
              label="Skills"
              value={`${skillsCount}+`}
              prompt={`What are ${profile.shortName}'s strongest technical skills?`}
            />
            <StatCard
              label="Experience"
              value={`${experienceCount}`}
              prompt={`Walk me through ${profile.shortName}'s work experience and internships.`}
            />
          </div>

          {/* Achievements ticker */}
          <AchievementsTicker />

          <ul className="mt-6 hidden flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400 sm:flex">
            {[
              "Trained on verified profile data",
              "Answers in seconds",
              "Private & secure",
            ].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                {t}
              </li>
            ))}
          </ul>
        </section>

        {/* ── Right column: chat (always visible on desktop) ────── */}
        <section
          id="chat-panel"
          className="h-[70vh] min-h-[520px] w-full min-w-0 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:max-h-[820px]"
        >
          <Chat />
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  prompt,
}: {
  label: string;
  value: string;
  prompt: string;
}) {
  return (
    <AskButton
      prompt={prompt}
      ariaLabel={`Ask the chat: ${prompt}`}
      className="group relative w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 px-3 py-3 text-center shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-500/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:border-slate-700/60 dark:bg-slate-900/50 dark:hover:border-brand-600"
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-500/0 via-fuchsia-500/0 to-orange-500/0 opacity-0 transition-opacity duration-300 group-hover:from-brand-500/10 group-hover:via-fuchsia-500/10 group-hover:to-orange-500/10 group-hover:opacity-100" />
      <div className="relative bg-gradient-to-br from-slate-900 to-slate-600 bg-clip-text text-xl font-bold text-transparent transition-all duration-200 group-hover:from-brand-600 group-hover:to-fuchsia-600 dark:from-white dark:to-slate-300 dark:group-hover:from-brand-300 dark:group-hover:to-fuchsia-300">
        {value}
      </div>
      <div className="relative mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 transition-colors group-hover:text-brand-700 dark:text-slate-400 dark:group-hover:text-brand-300">
        {label}
      </div>
      <div className="relative mt-1 flex items-center justify-center gap-0.5 text-[9px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-500">
        <span>Ask</span>
        <ArrowRight className="h-2.5 w-2.5" />
      </div>
    </AskButton>
  );
}
