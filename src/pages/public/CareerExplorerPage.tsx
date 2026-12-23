import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, GraduationCap, Search, X } from 'lucide-react';
import { CAREER_CATALOGUE, CAREER_CATEGORIES } from '@/data/careerCatalogue';
import { RIASEC_DIMENSIONS } from '@/lib/riasecEngine';
import { Badge, Card } from '@/components/ui/Primitives';
import type { CareerProfile, RiasecDimension } from '@/types/domain';

export const CareerExplorerPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedDimension, setSelectedDimension] = useState<string>('ALL');
  const [activeCareer, setActiveCareer] = useState<CareerProfile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAREER_CATALOGUE.filter((c) => {
      if (selectedCategory !== 'ALL' && c.category !== selectedCategory) return false;
      if (selectedDimension !== 'ALL' && !c.riasecCode.includes(selectedDimension)) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory, selectedDimension]);

  return (
    <div>
      <div className="bg-emeraldBrand-dark text-white">
        <div className="geo-accent mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">Career Explorer</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Explore {CAREER_CATALOGUE.length} Careers Across {CAREER_CATEGORIES.length} Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/85">
            Compare education pathways, foundational skills, work areas, and aligned Holland RIASEC dimensions. No invented salary guarantees—focused on honest academic exploration.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        {/* Filters */}
        <Card className="grid gap-3 p-4 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search careers, skills, or categories..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pe-3 ps-9 text-sm outline-none focus:border-emeraldBrand"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
            >
              <option value="ALL">All 12 Categories</option>
              {CAREER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedDimension}
              onChange={(e) => setSelectedDimension(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
            >
              <option value="ALL">All RIASEC Dimensions</option>
              {(['R', 'I', 'A', 'S', 'E', 'C'] as RiasecDimension[]).map((d) => (
                <option key={d} value={d}>
                  {d} — {RIASEC_DIMENSIONS[d].shortLabel}
                </option>
              ))}
            </select>
          </div>
        </Card>

        <p className="text-xs font-semibold text-slate-500">
          Showing {filtered.length} of {CAREER_CATALOGUE.length} career profiles
        </p>

        {/* Grid */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((career) => (
            <Card key={career.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="emerald">{career.category}</Badge>
                <Badge variant="navy">{career.riasecCode}</Badge>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">{career.title}</h2>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600">{career.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {career.requiredSkills.slice(0, 3).map((skill) => (
                  <span key={skill} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {skill}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveCareer(career)}
                className="mt-4 w-full rounded-xl bg-emeraldBrand-50 py-2 text-xs font-bold text-emeraldBrand transition hover:bg-emeraldBrand hover:text-white"
              >
                View Full Pathway
              </button>
            </Card>
          ))}
        </div>
      </div>

      {/* Career Detail Modal */}
      {activeCareer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="emerald">{activeCareer.category}</Badge>
                  <Badge variant="navy">RIASEC: {activeCareer.riasecCode}</Badge>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{activeCareer.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCareer(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">{activeCareer.summary}</p>

            <div className="mt-6 space-y-4 text-sm">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 font-bold text-emeraldBrand-dark">
                  <GraduationCap className="h-4 w-4" /> Required Education
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeCareer.requiredEducation}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 font-bold text-navyBrand">
                  <Compass className="h-4 w-4" /> Typical Career Pathway
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{activeCareer.careerPathway}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">Key Skills</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeCareer.requiredSkills.map((s) => (
                    <Badge key={s} variant="slate">{s}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900">Potential Work Areas</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeCareer.workAreas.map((w) => (
                    <Badge key={w} variant="gold">{w}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="flex items-center gap-2 font-bold text-slate-900">
                  <BookOpen className="h-4 w-4 text-emeraldBrand" /> Further Learning Resources
                </p>
                <ul className="mt-1.5 list-disc space-y-1 ps-5 text-xs text-slate-600">
                  {activeCareer.learningResources.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
