import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Lock, Plus, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Badge, Button, Card, StatCard } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';

interface LiveParentLink {
  id: string;
  studentEmail: string;
  studentName: string;
  relationship: string;
  isVerified: boolean;
  consentViewAssessments: boolean;
  consentViewRecommendations: boolean;
  consentViewAppointments: boolean;
}

interface ChildAppointmentRow {
  id: string;
  studentName: string;
  mentorName: string;
  topic: string;
  mode: string;
  status: string;
  scheduledStart: string;
}

export const ParentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { assessmentHistory } = useAppData();

  const [links, setLinks] = useState<LiveParentLink[]>([]);
  const [childAppointments, setChildAppointments] = useState<ChildAppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [relationship, setRelationship] = useState('Father');
  const [formMsg, setFormMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const latestResult = assessmentHistory[0];

  const loadParentData = async () => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      setLoading(false);
      return;
    }
    try {
      const { data: linkRows } = await supabase
        .from('guardian_student_links')
        .select('*')
        .eq('parent_user_id', user.id)
        .order('created_at', { ascending: false });

      if (Array.isArray(linkRows)) {
        setLinks(
          linkRows.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            studentEmail: String(r.student_email ?? ''),
            studentName: String(r.student_name ?? 'Student'),
            relationship: String(r.relationship ?? 'Guardian'),
            isVerified: Boolean(r.is_verified),
            consentViewAssessments: Boolean(r.consent_view_assessments),
            consentViewRecommendations: Boolean(r.consent_view_recommendations),
            consentViewAppointments: Boolean(r.consent_view_appointments),
          }))
        );
      }

      const { data: aptRows } = await supabase.rpc('parent_get_child_appointments');
      if (Array.isArray(aptRows)) {
        setChildAppointments(
          aptRows.map((a: Record<string, unknown>) => ({
            id: String(a.id),
            studentName: String(a.student_name ?? 'Student'),
            mentorName: String(a.mentor_name ?? 'Unassigned'),
            topic: String(a.topic ?? 'Career Guidance'),
            mode: String(a.mode ?? 'online'),
            status: String(a.status ?? 'confirmed'),
            scheduledStart: String(a.scheduled_start ?? new Date().toISOString()),
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadParentData();
  }, [user?.id]);

  async function handleRequestLink(e: React.FormEvent) {
    e.preventDefault();
    setFormMsg(null);
    if (!studentName.trim() || !studentEmail.trim()) return;

    if (!isSupabaseConfigured || !supabase || !user?.id) {
      setFormMsg({ ok: false, text: 'Supabase is not connected.' });
      return;
    }

    const { error } = await supabase.from('guardian_student_links').insert({
      parent_user_id: user.id,
      parent_email: user.email,
      student_email: studentEmail.trim().toLowerCase(),
      student_name: studentName.trim(),
      relationship,
      is_verified: false,
    });

    if (error) {
      setFormMsg({ ok: false, text: error.message });
      return;
    }

    setStudentName('');
    setStudentEmail('');
    setFormMsg({
      ok: true,
      text: 'Link request submitted. An admin will verify this connection before student details appear.',
    });
    await loadParentData();
  }

  const verifiedLinks = links.filter((l) => l.isVerified);
  const canViewAssessments = verifiedLinks.some((l) => l.consentViewAssessments);
  const canViewAppointments = verifiedLinks.some((l) => l.consentViewAppointments);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Parent / Guardian Portal</h1>
        <p className="text-xs text-slate-500">
          Verified parent-student linking with explicit consent. Private mentor notes are never accessible here.
        </p>
      </div>

      {/* Request Student Link */}
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-emeraldBrand" />
          <h2 className="text-lg font-extrabold text-slate-900">Link Your Child / Student Account</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Enter the student’s name and registered email. An administrator verifies the link to protect student privacy.
        </p>

        {formMsg && (
          <div
            className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
              formMsg.ok
                ? 'border border-emeraldBrand-200 bg-emeraldBrand-50 text-emeraldBrand'
                : 'border border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {formMsg.text}
          </div>
        )}

        <form onSubmit={handleRequestLink} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            required
            placeholder="Student Full Name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
          />
          <input
            required
            type="email"
            placeholder="Student Registered Email"
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
          />
          <select
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Guardian">Guardian</option>
          </select>
          <Button type="submit">
            <Plus className="h-4 w-4" /> Request Link
          </Button>
        </form>
      </Card>

      {/* Linked Students List */}
      <Card id="consent" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">Linked Students</h2>
          <Badge variant="emerald">{verifiedLinks.length} verified</Badge>
        </div>

        <div className="mt-4 space-y-3">
          {loading ? (
            <p className="text-xs text-slate-500">Loading your linked student accounts…</p>
          ) : links.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              No student accounts linked yet. Submit a link request above to get started.
            </p>
          ) : (
            links.map((link) => (
              <div
                key={link.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">{link.studentName}</p>
                    <Badge variant={link.isVerified ? 'emerald' : 'amber'}>
                      {link.isVerified ? 'Verified Link' : 'Pending Verification'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {link.relationship} • {link.studentEmail}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant={link.consentViewAssessments ? 'emerald' : 'slate'}>
                    Assessments: {link.consentViewAssessments ? 'Allowed' : 'Restricted'}
                  </Badge>
                  <Badge variant={link.consentViewAppointments ? 'emerald' : 'slate'}>
                    Appointments: {link.consentViewAppointments ? 'Allowed' : 'Restricted'}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emeraldBrand" /> Career Assessment Summary
          </h3>
          {!canViewAssessments ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-4 w-4" /> A verified link with assessment consent is required to view summaries.
            </p>
          ) : latestResult ? (
            <div className="mt-3 space-y-2 text-xs text-slate-700">
              <p>
                <strong>Top Three Code:</strong> {latestResult.topThreeCode}
              </p>
              <p>{latestResult.explanation}</p>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              No assessment summary has been shared yet.
            </p>
          )}
        </Card>

        <Card id="appointments" className="p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Calendar className="h-4 w-4 text-navyBrand" /> Child’s Guidance Appointments
          </h3>
          {!canViewAppointments ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Lock className="h-4 w-4" /> A verified link with appointment consent is required to view sessions.
            </p>
          ) : childAppointments.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No guidance sessions scheduled for your linked student yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {childAppointments.map((a) => (
                <div key={a.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-slate-900">{a.topic}</p>
                    <Badge variant={a.status === 'confirmed' ? 'emerald' : a.status === 'completed' ? 'navy' : 'amber'}>
                      {a.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-slate-600">
                    {formatDateTime(a.scheduledStart)} • {a.mode.replace('_', ' ')} • {a.mentorName}
                  </p>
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
        <StatCard label="Assigned Students" value={0} helper="Live assignments" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Active Action Plans" value={actionPlans.length} helper="Tracking milestones" icon={<BookOpen className="h-5 w-5" />} accent="navy" />
        <StatCard label="Academic Guides" value={resources.length} helper="Library resources" icon={<ShieldCheck className="h-5 w-5" />} accent="gold" />
      </div>

      <Card id="students" className="p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Assigned Students</h2>
        <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No students have been assigned to your academic advisor account yet.
        </p>
      </Card>
    </div>
  );
};
