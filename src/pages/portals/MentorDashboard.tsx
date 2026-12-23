import React, { useState } from 'react';
import { Calendar, CheckCircle2, Lock, Target, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { Badge, Button, Card, StatCard } from '@/components/ui/Primitives';
import { formatDateTime } from '@/lib/utils';

export const MentorDashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    appointments,
    updateAppointmentStatus,
    confidentialNotes,
    addConfidentialNote,
    actionPlans,
  } = useAppData();

  const [noteContent, setNoteContent] = useState('');
  const [safeguardingFlag, setSafeguardingFlag] = useState(false);

  function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteContent.trim()) return;
    addConfidentialNote({
      studentId: 'u-student-1',
      studentName: 'Sample Student (Hyderabad)',
      mentorId: user?.id ?? 'u-mentor-1',
      noteContent: noteContent.trim(),
      riskOrSafeguardingFlag: safeguardingFlag,
    });
    setNoteContent('');
    setSafeguardingFlag(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Career Guider / Mentor Dashboard</h1>
        <p className="text-xs text-slate-500">
          Confidential internal mentor notes are isolated from student and parent portals via RLS policies.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Students" value={12} helper="Active mentorship" icon={<Users className="h-5 w-5" />} />
        <StatCard label="Appointments" value={appointments.length} helper="Approve or complete" icon={<Calendar className="h-5 w-5" />} accent="navy" />
        <StatCard label="Private Notes" value={confidentialNotes.length} helper="Mentor-only visibility" icon={<Lock className="h-5 w-5" />} accent="gold" />
        <StatCard label="Active Plans" value={actionPlans.length} helper="Student follow-ups" icon={<Target className="h-5 w-5" />} />
      </div>

      {/* Appointments Queue */}
      <Card id="appointments" className="p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Appointment Queue</h2>
        <div className="mt-4 space-y-3">
          {appointments.map((apt) => (
            <div key={apt.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{apt.studentName} — {apt.topic}</p>
                  <Badge variant={apt.status === 'confirmed' ? 'emerald' : apt.status === 'completed' ? 'navy' : 'amber'}>
                    {apt.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-600">{formatDateTime(apt.scheduledStart)} • {apt.mode.replace('_', ' ')}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {apt.status === 'requested' && (
                  <>
                    <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}>Confirm</Button>
                    <Button size="sm" variant="danger" onClick={() => updateAppointmentStatus(apt.id, 'rejected')}>Reject</Button>
                  </>
                )}
                {apt.status === 'confirmed' && (
                  <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(apt.id, 'completed')}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Strictly Confidential Mentor Notes */}
      <Card id="notes" className="border-rose-200 bg-rose-50/30 p-6">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-rose-700" />
          <h2 className="text-lg font-extrabold text-slate-900">Confidential Internal Mentor Notes</h2>
        </div>
        <p className="mt-1 text-xs text-rose-700">
          Never automatically visible to students or parents. Use only for professional guidance records.
        </p>

        <form onSubmit={handleSaveNote} className="mt-4 space-y-3">
          <textarea
            rows={3}
            placeholder="Record an internal follow-up or safeguarding note..."
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={safeguardingFlag} onChange={(e) => setSafeguardingFlag(e.target.checked)} />
              Flag for Safeguarding Officer review
            </label>
            <Button type="submit" variant="primary" size="sm">Save Confidential Note</Button>
          </div>
        </form>

        <div className="mt-5 space-y-2.5">
          {confidentialNotes.map((n) => (
            <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{n.studentName}</span>
                <div className="flex items-center gap-2">
                  {n.riskOrSafeguardingFlag && <Badge variant="rose">Safeguarding Flag</Badge>}
                  <span className="text-slate-500">{formatDateTime(n.createdAt)}</span>
                </div>
              </div>
              <p className="mt-2 leading-relaxed text-slate-700">{n.noteContent}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
