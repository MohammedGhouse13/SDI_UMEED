import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, ChevronLeft, ChevronRight, Printer, RotateCcw, Save } from 'lucide-react';
import { ASSESSMENT_OPTIONS, ASSESSMENT_QUESTIONS, TOTAL_ASSESSMENT_SECTIONS } from '@/data/assessmentQuestions';
import { CAREER_CATALOGUE } from '@/data/careerCatalogue';
import { ASSESSMENT_DISCLAIMER, calculateRiasecResult, RIASEC_DIMENSIONS } from '@/lib/riasecEngine';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';
import type { RiasecDimension, RiasecResult } from '@/types/domain';

export const CareerAssessmentPage: React.FC = () => {
  const { user } = useAuth();
  const {
    assessmentDraftResponses,
    saveAssessmentDraft,
    saveAssessmentResult,
    assessmentHistory,
    assessmentQuestions,
    careers,
  } = useAppData();

  const [section, setSection] = useState(1);
  const [responses, setResponses] = useState<Record<string, number>>(assessmentDraftResponses);
  const [activeResult, setActiveResult] = useState<RiasecResult | null>(assessmentHistory[0] ?? null);
  const [savedBanner, setSavedBanner] = useState(false);

  const sectionQuestions = useMemo(
    () => assessmentQuestions.filter((q) => q.sectionNumber === section),
    [section]
  );

  const answeredCount = Object.keys(responses).length;
  const totalCount = assessmentQuestions.length;
  const progressPct = Math.round((answeredCount / totalCount) * 100);
  const sectionComplete = sectionQuestions.every((q) => responses[q.id] >= 1);

  function handleSelect(questionId: string, score: number) {
    setResponses((prev) => ({ ...prev, [questionId]: score }));
    setSavedBanner(false);
  }

  function handleSaveDraft() {
    saveAssessmentDraft(responses);
    setSavedBanner(true);
  }

  function handleSubmitAssessment() {
    if (answeredCount < totalCount) return;
    const result = calculateRiasecResult(
      user?.id ?? 'u-student-1',
      assessmentQuestions,
      responses,
      careers
    );
    saveAssessmentResult(result);
    setActiveResult(result);
  }

  function handleRetake() {
    setActiveResult(null);
    setResponses({});
    setSection(1);
    saveAssessmentDraft({});
  }

  if (activeResult) {
    const chartData = (['R', 'I', 'A', 'S', 'E', 'C'] as RiasecDimension[]).map((dim) => ({
      dimension: RIASEC_DIMENSIONS[dim].shortLabel,
      code: dim,
      score: activeResult.percentages[dim],
    }));

    return (
      <div className="print-container space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Your RIASEC Career Report</h1>
            <p className="text-xs text-slate-500">Generated {formatDateTime(activeResult.calculatedAt)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print / Save PDF
            </Button>
            <Button variant="secondary" onClick={handleRetake}>
              <RotateCcw className="h-4 w-4" /> Retake Assessment
            </Button>
          </div>
        </div>

        {/* Summary Card */}
        <Card className="border-emeraldBrand-200 bg-emeraldBrand-dark p-6 text-white sm:p-8 print-break-inside-avoid">
          <p className="text-xs font-bold uppercase tracking-widest text-goldBrand-light">
            SDI Ummeed Hyderabad • Holland RIASEC Profile
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold">Top Interest Code: {activeResult.topThreeCode}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
                {activeResult.explanation}
              </p>
            </div>
            <div className="flex gap-2">
              {activeResult.topThree.map((d) => (
                <div key={d} className="rounded-xl bg-white/15 px-4 py-2 text-center">
                  <p className="text-xl font-extrabold text-goldBrand-light">{d}</p>
                  <p className="text-[11px]">{activeResult.percentages[d]}%</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Disclaimer */}
        <div className="rounded-xl border border-goldBrand/50 bg-goldBrand-50 px-4 py-3 text-xs font-medium text-emeraldBrand-dark">
          <strong>Important Guidance Note:</strong> {activeResult.disclaimer}
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2 print-break-inside-avoid">
          <Card className="p-5">
            <h3 className="text-sm font-extrabold text-slate-900">RIASEC Interest Radar</h3>
            <div className="mt-3 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="Interest %" dataKey="score" stroke="#075B43" fill="#075B43" fillOpacity={0.35} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-extrabold text-slate-900">Six-Dimension Breakdown (%)</h3>
            <div className="mt-3 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#123B66" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Top Career Matches */}
        <Card className="p-6 print-break-inside-avoid">
          <h3 className="text-lg font-extrabold text-slate-900">Recommended Careers to Explore</h3>
          <p className="mt-1 text-xs text-slate-500">
            Ranked deterministically via cosine similarity between your RIASEC scores and career trait profiles.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {activeResult.matches.slice(0, 6).map((m) => (
              <div key={m.career.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="emerald">#{m.rank} • {m.matchPercentage}% Alignment</Badge>
                  <Badge variant="navy">{m.career.riasecCode}</Badge>
                </div>
                <h4 className="mt-2 text-base font-extrabold text-slate-900">{m.career.title}</h4>
                <p className="mt-1 text-xs text-slate-600">{m.reason}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  <strong>Education:</strong> {m.career.requiredEducation}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Holland RIASEC Framework
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">Career Interest Assessment</h1>
          <p className="mt-1 text-xs text-slate-600">{ASSESSMENT_DISCLAIMER}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleSaveDraft}>
          <Save className="h-4 w-4" /> Save & Resume Later
        </Button>
      </div>

      {savedBanner && (
        <div className="rounded-xl border border-emeraldBrand-200 bg-emeraldBrand-50 px-4 py-2 text-xs font-semibold text-emeraldBrand">
          Progress saved locally. You can resume at any time.
        </div>
      )}

      {/* Progress Bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Section {section} of {TOTAL_ASSESSMENT_SECTIONS}: {sectionQuestions[0]?.sectionTitle}</span>
          <span>{answeredCount} / {totalCount} answered ({progressPct}%)</span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emeraldBrand transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </Card>

      {/* Section Questions */}
      <div className="space-y-4">
        {sectionQuestions.map((q, idx) => (
          <Card key={q.id} className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navyBrand-50 text-xs font-bold text-navyBrand">
                {(section - 1) * 3 + idx + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900">{q.prompt}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {ASSESSMENT_OPTIONS.map((opt) => {
                    const selected = responses[q.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleSelect(q.id, opt.value)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          selected
                            ? 'border-emeraldBrand bg-emeraldBrand text-white shadow-sm'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emeraldBrand/60 hover:bg-emeraldBrand-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-12 sm:pb-4">
        <Button
          variant="outline"
          disabled={section === 1}
          onClick={() => setSection((s) => Math.max(1, s - 1))}
        >
          <ChevronLeft className="h-4 w-4" /> Previous Section
        </Button>

        {section < TOTAL_ASSESSMENT_SECTIONS ? (
          <Button
            disabled={!sectionComplete}
            onClick={() => { setSection((s) => Math.min(TOTAL_ASSESSMENT_SECTIONS, s + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            Next Section <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            variant="gold"
            size="lg"
            disabled={answeredCount < totalCount}
            onClick={handleSubmitAssessment}
          >
            <CheckCircle2 className="h-4 w-4" /> Submit & View RIASEC Report
          </Button>
        )}
      </div>
    </div>
  );
};
