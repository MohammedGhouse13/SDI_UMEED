import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  GraduationCap,
  HeartHandshake,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppData } from '@/context/DataContext';
import { ABOUT_TEAM_SDI_UMMEED, OFFICIAL_TEAM_MEMBERS } from '@/data/officialTeam';
import { Badge, Card, SampleDataBanner, SectionHeader } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';
import { RIASEC_DIMENSIONS } from '@/lib/riasecEngine';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { programmes, events, resources } = useAppData();

  const featuredProgrammes = programmes.filter((p) => p.isFeatured).slice(0, 3);
  const upcomingEvents = events.filter((e) => e.status === 'upcoming').slice(0, 3);
  const publicResources = resources.filter((r) => r.visibility === 'public').slice(0, 3);

  return (
    <div>
      {/* Gen Z Hero Section preserving official emerald / dark green / gold identity */}
      <section className="genz-hero-mesh relative overflow-hidden text-white">
        <div className="geo-accent pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-limeAccent/40 bg-limeAccent/15 px-3.5 py-1 text-xs font-bold text-limeAccent">
              <Sparkles className="h-3.5 w-3.5" />
              {t('hero.badge')}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              {t('hero.title')}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
              {t('hero.subtitle')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-2xl bg-goldBrand px-6 py-3.5 text-sm font-extrabold text-emeraldBrand-dark shadow-md transition hover:bg-goldBrand-light"
              >
                <Rocket className="h-4 w-4" />
                {t('hero.ctaRegister')}
              </Link>
              <Link
                to="/career-explorer"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Compass className="h-4 w-4 text-sky-300" />
                {t('hero.ctaExplore')}
              </Link>
              <Link
                to="/portal/student/assessment"
                className="inline-flex items-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold text-limeAccent hover:text-white"
              >
                {t('hero.ctaAssessment')} →
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-limeAccent" />
                12-Section RIASEC Test
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-300" />
                20+ Career Pathways
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-goldBrand-light" />
                6 Certified & Expert Team Members
              </span>
            </div>
          </div>

          {/* Right Bento Highlights */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
              <p className="text-xs font-bold uppercase tracking-wider text-goldBrand-light">
                Built for Modern Students
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: 'RIASEC Sections', value: '12', icon: <ClipboardCheck className="h-4 w-4 text-limeAccent" />, bg: 'bg-emeraldBrand-dark/75' },
                  { label: 'Career Profiles', value: '20+', icon: <Compass className="h-4 w-4 text-sky-300" />, bg: 'bg-navyBrand/70' },
                  { label: 'Official Team', value: '6', icon: <Users className="h-4 w-4 text-violet-300" />, bg: 'bg-emeraldBrand-dark/75' },
                  { label: 'Languages', value: '4', icon: <GraduationCap className="h-4 w-4 text-coralAccent" />, bg: 'bg-navyBrand/70' },
                ].map((stat) => (
                  <div key={stat.label} className={`rounded-2xl border border-white/10 p-4 ${stat.bg}`}>
                    {stat.icon}
                    <p className="mt-2 text-2xl font-extrabold text-white">{stat.value}</p>
                    <p className="text-xs text-white/75">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-emeraldBrand/50 px-3.5 py-2.5 text-xs text-white/90">
                <ShieldCheck className="h-4 w-4 shrink-0 text-goldBrand-light" />
                Private mentor notes, consent-gated parent access & zero pressure XP.
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6">
        {/* Student Journey Bento Section */}
        <section className="space-y-6">
          <SectionHeader
            eyebrow="Your Student Journey"
            title="Four Clear Steps to Build Your Direction"
            subtitle="Go from “I’m not sure what to pick” to a practical, mentor-backed plan with real milestones."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Discover', desc: 'Take the 12-section Holland RIASEC assessment at your own pace with save & resume.', accent: 'bg-limeAccent-soft text-limeAccent-dark', icon: <Sparkles className="h-5 w-5" /> },
              { step: '02', title: 'Explore', desc: 'Filter 20+ careers by skills, education pathways, and your personal interest code.', accent: 'bg-skyAccent-soft text-skyAccent-dark', icon: <Compass className="h-5 w-5" /> },
              { step: '03', title: 'Connect', desc: 'Book non-conflicting sessions with mentors and attend verified workshops.', accent: 'bg-violetAccent-soft text-violetAccent-dark', icon: <HeartHandshake className="h-5 w-5" /> },
              { step: '04', title: 'Level Up', desc: 'Complete action-plan goals, earn genuine activity badges, and export your PDF report.', accent: 'bg-coralAccent-soft text-coralAccent-dark', icon: <Award className="h-5 w-5" /> },
            ].map((item) => (
              <div key={item.step} className="bento-card p-6">
                <div className="flex items-center justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${item.accent}`}>
                    {item.icon}
                  </span>
                  <span className="text-xs font-extrabold text-slate-400">STEP {item.step}</span>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About Team SDI Ummeed & Official Programmes */}
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="Team SDI Ummeed"
              title="Human Expertise + Technology for Real Student Impact"
              subtitle={ABOUT_TEAM_SDI_UMMEED.summary}
            />
            <div className="mt-6 flex flex-wrap gap-2">
              {ABOUT_TEAM_SDI_UMMEED.programmesAndActivities.map((act) => (
                <span
                  key={act}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emeraldBrand-200 bg-emeraldBrand-50 px-3 py-1 text-xs font-semibold text-emeraldBrand"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {act}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/team" className="inline-flex items-center gap-1.5 text-sm font-bold text-emeraldBrand hover:underline">
                Meet All 6 Official Team Members <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-1.5 text-sm font-bold text-navyBrand hover:underline">
                About SDI Ummeed →
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            {OFFICIAL_TEAM_MEMBERS.map((member) => (
              <Link
                key={member.id}
                to="/team"
                className="bento-card flex items-center gap-3 p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emeraldBrand-dark text-xs font-extrabold text-goldBrand-light">
                  {member.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-slate-900">{member.fullName}</p>
                  <p className="truncate text-[11px] font-medium text-slate-500">
                    {member.professionalDesignation ?? member.qualification}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* RIASEC Career Assessment Intro */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeader
              eyebrow="Career Discovery Engine"
              title="Find Your Holland RIASEC Interest Profile"
              subtitle="Our transparent, deterministic 12-section questionnaire maps your interests across six dimensions and recommends careers to explore—never as a rigid diagnosis, always as a launchpad."
            />
            <Link
              to="/portal/student/assessment"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-emeraldBrand px-5 py-3 text-sm font-bold text-white transition hover:bg-emeraldBrand-dark"
            >
              Start Assessment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(['R', 'I', 'A', 'S', 'E', 'C'] as const).map((code) => {
              const dim = RIASEC_DIMENSIONS[code];
              return (
                <div key={code} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                      style={{ backgroundColor: dim.color }}
                    >
                      {code}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{dim.name}</h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{dim.summary}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured Programmes */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Programmes & Workshops"
              title="Structured Pathways for Every Stage"
              subtitle="Explore career foundation programmes, scholarship awareness, and mentoring circles."
            />
            <Link to="/programmes" className="text-sm font-bold text-emeraldBrand hover:underline">
              View All Programmes →
            </Link>
          </div>
          <SampleDataBanner />
          <div className="grid gap-6 md:grid-cols-3">
            {featuredProgrammes.map((prog) => (
              <div key={prog.id} className="bento-card flex flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="emerald">{prog.category}</Badge>
                  <Badge variant={prog.status === 'open' ? 'gold' : 'navy'}>{prog.status}</Badge>
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-slate-900">{prog.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{prog.description}</p>
                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>{prog.eligibility}</span> • <span>{prog.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Events & Opportunity Hub */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-end justify-between">
              <SectionHeader eyebrow="Upcoming Opportunities" title="Workshops & Seminars" />
              <Link to="/events" className="text-sm font-bold text-emeraldBrand hover:underline">
                All Events →
              </Link>
            </div>
            <div className="space-y-3">
              {upcomingEvents.map((evt) => (
                <Card key={evt.id} className="flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="navy">{evt.eventType}</Badge>
                      {evt.isSample && <Badge variant="amber">Sample</Badge>}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{evt.title}</h3>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-emeraldBrand" />
                      {formatDateTime(evt.startAt)} • {evt.venue}
                    </p>
                  </div>
                  <Link
                    to="/events"
                    className="shrink-0 rounded-xl bg-emeraldBrand-50 px-4 py-2 text-xs font-bold text-emeraldBrand hover:bg-emeraldBrand hover:text-white"
                  >
                    Details
                  </Link>
                </Card>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-3xl bg-gradient-to-br from-navyBrand to-emeraldBrand-dark p-8 text-white shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violetAccent/30 text-violet-200">
                  <Target className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-2xl font-extrabold">Your Personalised Student Hub</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/85">
                  Track weekly goals, earn genuine activity badges from completed tasks, view your next recommended step, and connect with mentors—without unhealthy pressure or public comparison.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="rounded-2xl bg-limeAccent px-5 py-2.5 text-sm font-extrabold text-emeraldBrand-dark hover:bg-lime-300"
                >
                  Open Student Portal
                </Link>
                <Link
                  to="/contact"
                  className="rounded-2xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Educational Resources Preview */}
        <section className="space-y-6">
          <div className="flex items-end justify-between">
            <SectionHeader
              eyebrow="Skill Development & Resources"
              title="Guides, Templates & Multilingual Material"
              subtitle="Downloadable career planning guides designed for students, parents, and mentors."
            />
            <Link to="/resources" className="text-sm font-bold text-emeraldBrand hover:underline">
              Browse Library →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {publicResources.map((res) => (
              <div key={res.id} className="bento-card p-5">
                <div className="flex items-center gap-2 text-skyAccent">
                  <BookOpen className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">{res.resourceType}</span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-slate-900">{res.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{res.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
