import React from 'react';
import { BookOpen, Calendar, Lock, ShieldCheck, Users } from 'lucide-react';
import { useAppData } from '@/context/DataContext';
import { Badge, Card, SampleDataBanner, StatCard } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';

export const ParentDashboard: React.FC = () => {
  const { parentLinks, toggleParentConsent, appointments, assessmentHistory } = useAppData();
  const link = parentLinks[0];
  const latestResult = assessmentHistory[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Parent / Guardian Portal</h1>
        <p className="text-xs text-slate-500">
          Access requires verified parent-student linking and explicit consent. Private mentor notes are never displayed here.
        </p>
      </div>

      <SampleDataBanner text="Safeguarding Notice: Confidential mentor notes are strictly excluded from Parent Portal queries by PostgreSQL RLS." />

      {link && (
        <Card id="consent" className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Linked Student: {link.studentName}</h2>
              <p className="text-xs text-slate-500">Relationship: {link.relationship}</p>
            </div>
            <Badge variant={link.isVerified ? 'emerald' : 'amber'}>
              {link.isVerified ? 'Verified Link' : 'Pending Verification'}
            </Badge>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { field: 'consentViewAssessments' as const, label: 'View RIASEC Summary', value: link.consentViewAssessments },
              { field: 'consentViewRecommendations' as const, label: 'View Career Recommendations', value: link.consentViewRecommendations },
              { field: 'consentViewAppointments' as const, label: 'View Appointments', value: link.consentViewAppointments },
            ].map((item) => (
              <button
                key={item.field}
                type="button"
                onClick={() => toggleParentConsent(link.id, item.field)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-start text-xs font-semibold text-slate-800 hover:bg-emeraldBrand-50"
              >
                <span>{item.label}</span>
                <Badge variant={item.value ? 'emerald' : 'slate'}>{item.value ? 'Allowed' : 'Restricted'}</Badge>
              </button>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emeraldBrand" /> Career Assessment Summary
          </h3>
          {!link?.consentViewAssessments ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-4 w-4" /> Consent is currently restricted for viewing assessment results.
            </p>
          ) : latestResult ? (
            <div className="mt-3 space-y-2 text-xs text-slate-700">
              <p><strong>Top Three Code:</strong> {latestResult.topThreeCode}</p>
              <p>{latestResult.explanation}</p>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">Student has not submitted an assessment yet.</p>
          )}
        </Card>

        <Card id="appointments" className="p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Calendar className="h-4 w-4 text-navyBrand" /> Upcoming Appointments
          </h3>
          {!link?.consentViewAppointments ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-4 w-4" /> Consent required to view appointment schedule.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {appointments.slice(0, 2).map((a) => (
                <div key={a.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="font-bold text-slate-900">{a.topic}</p>
                  <p className="text-slate-600">{formatDateTime(a.scheduledStart)} • {a.status}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export const ProfessorDashboard: React.FC = () => {
  const { resources, actionPlans } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Professor / Academic Advisor Portal</h1>
        <p className="text-xs text-slate-500">
          Monitor assigned students’ academic progress and share constructive development recommendations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Assigned Students" value={18} helper="Academic oversight" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Active Action Plans" value={actionPlans.length} helper="Tracking milestones" icon={<BookOpen className="h-5 w-5" />} accent="navy" />
        <StatCard label="Academic Guides" value={resources.length} helper="Library resources" icon={<ShieldCheck className="h-5 w-5" />} accent="gold" />
      </div>

      <Card id="students" className="p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Assigned Students (Sample Preview)</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-2.5 text-start">Student</th>
                <th className="py-2.5 text-start">Stream / Level</th>
                <th className="py-2.5 text-start">Progress Status</th>
                <th className="py-2.5 text-start">Recommended Focus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              <tr>
                <td className="py-3 font-bold text-slate-900">Sample Student (Hyderabad)</td>
                <td className="py-3 text-slate-600">Inter (MPC)</td>
                <td className="py-3"><Badge variant="emerald">On Track</Badge></td>
                <td className="py-3 text-slate-600">Complete quantitative career profile comparison</td>
              </tr>
              <tr>
                <td className="py-3 font-bold text-slate-900">Sample Student B</td>
                <td className="py-3 text-slate-600">Class 10</td>
                <td className="py-3"><Badge variant="amber">Needs Guidance</Badge></td>
                <td className="py-3 text-slate-600">Schedule stream selection session after exams</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
