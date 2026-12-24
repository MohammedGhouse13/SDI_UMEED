import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import {
  ABOUT_TEAM_SDI_UMMEED,
  OFFICIAL_TEAM_MEMBERS,
  SPIRITUAL_LEADERSHIP,
  type OfficialTeamMember,
} from '@/data/officialTeam';
import { Badge, Card, SampleDataBanner, SectionHeader } from '@/components/ui/Primitives';
import { useAppData } from '@/context/DataContext';

const PageHero: React.FC<{ eyebrow: string; title: string; subtitle: string }> = ({
  eyebrow,
  title,
  subtitle,
}) => (
  <div className="genz-hero-mesh text-white">
    <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
      <p className="text-xs font-bold uppercase tracking-widest text-limeAccent">{eyebrow}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">{subtitle}</p>
    </div>
  </div>
);

const TONE_STYLES: Record<OfficialTeamMember['accentTone'], { avatar: string; border: string; pill: string }> = {
  emerald: {
    avatar: 'from-emeraldBrand to-emeraldBrand-dark text-white',
    border: 'border-emeraldBrand-200 hover:border-emeraldBrand',
    pill: 'bg-emeraldBrand-50 text-emeraldBrand border-emeraldBrand-200',
  },
  sky: {
    avatar: 'from-skyAccent to-navyBrand text-white',
    border: 'border-skyAccent/30 hover:border-skyAccent',
    pill: 'bg-skyAccent-soft text-skyAccent-dark border-skyAccent/30',
  },
  gold: {
    avatar: 'from-goldBrand to-goldBrand-dark text-emeraldBrand-dark',
    border: 'border-goldBrand/40 hover:border-goldBrand',
    pill: 'bg-goldBrand-50 text-goldBrand-dark border-goldBrand/40',
  },
  navy: {
    avatar: 'from-navyBrand to-navyBrand-dark text-white',
    border: 'border-navyBrand-100 hover:border-navyBrand',
    pill: 'bg-navyBrand-50 text-navyBrand border-navyBrand-100',
  },
  coral: {
    avatar: 'from-coralAccent to-amber-600 text-white',
    border: 'border-coralAccent/30 hover:border-coralAccent',
    pill: 'bg-coralAccent-soft text-coralAccent-dark border-coralAccent/30',
  },
  violet: {
    avatar: 'from-violetAccent to-navyBrand text-white',
    border: 'border-violetAccent/30 hover:border-violetAccent',
    pill: 'bg-violetAccent-soft text-violetAccent-dark border-violetAccent/30',
  },
};

export const AboutPage: React.FC = () => {
  const { siteContent } = useAppData();
  return (
  <div>
    <PageHero
      eyebrow="About Team SDI Ummeed"
      title="Combining Human Expertise with Technology for Hyderabad’s Youth"
      subtitle="Sunni Dawate Islami’s career guidance team, dedicated to educational and social upliftment."
    />
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <Card className="rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-slate-900">About Team SDI Ummeed</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {ABOUT_TEAM_SDI_UMMEED.summary}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {ABOUT_TEAM_SDI_UMMEED.approach}
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-3xl border-emeraldBrand-200 bg-emeraldBrand-50/40 p-6">
          <h3 className="text-lg font-extrabold text-emeraldBrand-dark">Programmes & Activities</h3>
          <ul className="mt-4 space-y-2.5">
            {ABOUT_TEAM_SDI_UMMEED.programmesAndActivities.map((activity) => (
              <li key={activity} className="flex items-center gap-2.5 text-sm font-medium text-slate-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emeraldBrand" />
                {activity}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-3xl border-goldBrand/40 bg-goldBrand-50/40 p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-dark">
            Spiritual Leadership
          </p>
          <h3 className="mt-2 text-lg font-extrabold text-emeraldBrand-dark">
            {siteContent.spiritualLeadershipName}
          </h3>
          <p className="mt-1 text-sm font-semibold text-slate-800">{siteContent.spiritualLeadershipTitle}</p>
          <p className="mt-1 text-xs text-slate-600">{siteContent.spiritualLeadershipCredentials}</p>
          <div className="mt-5">
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emeraldBrand hover:underline"
            >
              Meet the 6 Official Team Members <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[
          { title: 'Six Role-Based Portals', desc: 'Dedicated workflows for Students, Parents, Mentors, Professors, Branch Admins, and Super Admins.' },
          { title: 'Four Languages', desc: 'English, Urdu (full RTL), Hindi, and Telugu support built into the core interface.' },
          { title: 'Safeguarding Built In', desc: 'Verified parent-student linking, consent gates, and strictly private internal mentor notes.' },
        ].map((item) => (
          <Card key={item.title} className="rounded-2xl p-5">
            <h3 className="font-bold text-emeraldBrand-dark">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  </div>
  );
};

export const MissionVisionPage: React.FC = () => (
  <div>
    <PageHero
      eyebrow="Mission & Vision"
      title="Your Future. Your Skills. Your Story."
      subtitle="Our guiding philosophy blends academic clarity, ethical values, and lifelong community service."
    />
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-2">
      <Card className="rounded-3xl border-emeraldBrand-200 bg-emeraldBrand-50/50 p-8">
        <Target className="h-8 w-8 text-emeraldBrand" />
        <h2 className="mt-4 text-2xl font-extrabold text-emeraldBrand-dark">Mission</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          To deliver structured, accessible, and compassionate career guidance, educational resources, and mentoring to students across Hyderabad—helping every learner recognize their strengths and follow a practical, values-aligned action plan.
        </p>
      </Card>
      <Card className="rounded-3xl border-navyBrand-100 bg-navyBrand-50/50 p-8">
        <Compass className="h-8 w-8 text-navyBrand" />
        <h2 className="mt-4 text-2xl font-extrabold text-navyBrand">Vision</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          To cultivate a thriving ecosystem where students, families, and educators collaborate to raise skilled, confident, and socially responsible leaders ready for modern academic and professional opportunities.
        </p>
      </Card>
    </div>
  </div>
);

export const CareerGuidancePage: React.FC = () => (
  <div>
    <PageHero
      eyebrow="Career Guidance Framework"
      title="A Four-Step Journey From Curiosity to Action"
      subtitle="Every stage combines transparent self-reflection with real human mentorship."
    />
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
      <div className="grid gap-5 md:grid-cols-2">
        {[
          { step: '01', title: 'Discover Interests', desc: 'Complete the balanced 12-section Holland RIASEC assessment with save-and-resume support.' },
          { step: '02', title: 'Explore Pathways', desc: 'Browse 20+ detailed career profiles across 12 categories covering required education and skills.' },
          { step: '03', title: 'Consult a Mentor', desc: 'Book non-conflicting guidance sessions with assigned career guiders and professors.' },
          { step: '04', title: 'Follow Your Action Plan', desc: 'Track academic milestones, reading goals, and workshop tasks with downloadable PDF reports.' },
        ].map((item) => (
          <Card key={item.step} className="rounded-3xl p-6">
            <span className="text-xs font-extrabold tracking-widest text-goldBrand-dark">STEP {item.step}</span>
            <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
          </Card>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/portal/student/assessment" className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand px-5 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-dark">
          Take Career Assessment <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/career-explorer" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          Open Career Explorer
        </Link>
      </div>
    </div>
  </div>
);

export const MentorshipPage: React.FC = () => (
  <div>
    <PageHero
      eyebrow="Mentorship"
      title="Trusted Guidance Backed by Safeguarding"
      subtitle="Qualified career guiders and academic educators partner with students and families throughout each milestone."
    />
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { icon: <HeartHandshake className="h-5 w-5 text-emeraldBrand" />, title: 'Student-Mentor Matching', desc: 'Admins assign mentors based on student stream, language preference, and availability.' },
          { icon: <ShieldCheck className="h-5 w-5 text-navyBrand" />, title: 'Confidential Notes', desc: 'Internal mentor notes are protected by Row Level Security and never shown to students or parents.' },
          { icon: <Users className="h-5 w-5 text-violetAccent" />, title: 'Follow-Up Discipline', desc: 'Every session captures shared summaries, next follow-up dates, and trackable action plan tasks.' },
        ].map((item) => (
          <Card key={item.title} className="rounded-3xl p-6">
            {item.icon}
            <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
          </Card>
        ))}
      </div>
      <div className="text-center">
        <Link to="/team" className="inline-flex items-center gap-2 rounded-xl bg-emeraldBrand px-5 py-2.5 text-sm font-bold text-white hover:bg-emeraldBrand-dark">
          Meet Our Official Career Guidance Team <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </div>
);

export const TeamPage: React.FC = () => {
  const { teamMembers, siteContent } = useAppData();
  return (
  <div>
    <PageHero
      eyebrow="Official Team Profiles"
      title="Meet Team SDI Ummeed Hyderabad"
      subtitle="Six dedicated professionals, educators, engineers, and certified career counsellors combining human expertise with technology."
    />
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      {/* Spiritual Leadership Reference */}
      <Card className="rounded-3xl border-goldBrand/50 bg-gradient-to-r from-emeraldBrand-dark to-navyBrand p-6 text-white sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-goldBrand-light">
              <Sparkles className="h-3.5 w-3.5" /> Spiritual Leadership
            </p>
            <h2 className="mt-1.5 text-xl font-extrabold sm:text-2xl">
              {siteContent.spiritualLeadershipName}
            </h2>
            <p className="mt-1 text-sm font-semibold text-white/90">{siteContent.spiritualLeadershipTitle}</p>
            <p className="mt-0.5 text-xs text-white/75">{siteContent.spiritualLeadershipCredentials}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-white/85">
            Sunni Dawate Islami
          </div>
        </div>
      </Card>

      {/* Six Distinct Official Team Profiles */}
      <div className="space-y-4">
        <SectionHeader
          eyebrow="Six Separate Profiles"
          title="Our Official Team Members"
          subtitle="Accurate, verified profiles from the SDI Ummeed Hyderabad Official Team Brief. Dedicated educators, engineers, finance professionals, and certified career counsellors."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teamMembers.map((member) => {
            const tone = TONE_STYLES[member.accentTone];
            return (
              <article
                key={member.id}
                className={`bento-card flex flex-col border-2 p-6 ${tone.border}`}
              >
                <div className="flex items-start gap-4">
                  {/* Consistent professional initials placeholder — no invented photos */}
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-extrabold shadow-sm ${tone.avatar}`}
                    aria-label={`${member.fullName} profile placeholder`}
                    title="Professional placeholder until an approved photograph is supplied"
                  >
                    {member.initials}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Member #{member.order}
                    </span>
                    <h3 className="text-lg font-extrabold leading-snug text-slate-900">
                      {member.fullName}
                    </h3>
                    {member.professionalDesignation && (
                      <span
                        className={`mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tone.pill}`}
                      >
                        {member.professionalDesignation}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex-1 space-y-2.5 text-xs leading-relaxed text-slate-700">
                  <div className="flex items-start gap-2">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-emeraldBrand" />
                    <span>
                      <strong className="text-slate-900">Qualification:</strong> {member.qualification}
                    </span>
                  </div>

                  {member.certification && (
                    <div className="flex items-start gap-2">
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-goldBrand-dark" />
                      <span>
                        <strong className="text-slate-900">Certification:</strong> {member.certification}
                      </span>
                    </div>
                  )}

                  {member.experience && (
                    <div className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-skyAccent" />
                      <span>
                        <strong className="text-slate-900">Experience:</strong> {member.experience}
                      </span>
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-navyBrand" />
                    <span>{member.currentProfessionalInfo}</span>
                  </div>

                  {member.profileSummary && (
                    <p className="mt-3 rounded-2xl bg-violetAccent-soft/60 p-3 text-xs leading-relaxed text-slate-800">
                      {member.profileSummary}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Explicit Accuracy Note */}
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs text-slate-600">
        <strong>Identity & Accuracy Note:</strong> <strong>Mohammed Ghouse Mohiuddin</strong> (MBA Finance; Finance Manager at HSBC International Bank) and <strong>Mohammed Ghouse</strong> (B.Tech in Artificial Intelligence and Machine Learning; AI Engineer; Certified Career Counsellor) are two separate individuals and are maintained as distinct profiles.
      </div>
    </div>
  </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <div>
    <PageHero
      eyebrow="Legal Draft"
      title="Privacy Policy"
      subtitle="DRAFT — Requires formal legal and organisational review by Sunni Dawate Islami Hyderabad before public launch."
    />
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <SampleDataBanner text="DRAFT ONLY: This document is a working draft and does not constitute legal advice or certify statutory compliance." />
      <Card className="space-y-4 rounded-3xl p-6 sm:p-8">
        <SectionHeader title="1. Data We Collect" />
        <p>Account registration details (name, email, phone, branch, institution, grade/year), RIASEC career assessment responses, appointment schedules, and action plan progress.</p>
        <SectionHeader title="2. Protection of Minors & Consent" />
        <p>Parent/guardian accounts require verified linking to a student profile. Viewing assessment scores and recommendations requires explicit consent flags managed by the organisation.</p>
        <SectionHeader title="3. Confidential Mentor Notes" />
        <p>Internal guidance notes recorded by authorized mentors are access-restricted via database Row Level Security and are never exposed automatically to students or parents.</p>
        <SectionHeader title="4. Data Retention & Inquiries" />
        <p>Contact Sunni Dawate Islami Hyderabad administration for data correction or deletion requests. Replace this placeholder with official grievance officer contact details prior to launch.</p>
      </Card>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div>
    <PageHero
      eyebrow="Legal Draft"
      title="Terms and Conditions"
      subtitle="DRAFT — Requires formal legal and organisational review before public launch."
    />
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-12 text-sm leading-relaxed text-slate-700 sm:px-6">
      <SampleDataBanner text="DRAFT ONLY: Review and approve with qualified legal counsel prior to production release." />
      <Card className="space-y-4 rounded-3xl p-6 sm:p-8">
        <SectionHeader title="1. Educational Guidance Disclaimer" />
        <p>Career assessments, RIASEC profiles, and career catalogue entries are provided solely for educational exploration. They do not guarantee admission, employment, salary outcomes, or professional psychological diagnosis.</p>
        <SectionHeader title="2. Respectful Conduct & Account Security" />
        <p>Users must provide accurate information, protect login credentials, and follow respectful communication standards across all guidance sessions and events.</p>
        <SectionHeader title="3. Role-Based Authorization" />
        <p>Public registration allows student and parent requests only. Privileged roles (mentor, professor, admin, super admin) are strictly granted by authorized organisation administrators.</p>
      </Card>
    </div>
  </div>
);
