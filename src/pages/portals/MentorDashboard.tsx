import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, History, Lock, Star, Users } from 'lucide-react';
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
  } = useAppData();

  const isSuperAdmin = user?.role === 'super_admin';

  // Mentor isolation: each mentor sees only their own assigned bookings (Super Admin sees all)
  const myAppointments = useMemo(() => {
    if (isSuperAdmin) return appointments;
    const myEmail = (user?.email ?? '').trim().toLowerCase();
    const myName = (user?.fullName ?? '').trim().toLowerCase();
    return appointments.filter((apt) => {
      if (apt.mentorEmail && myEmail && apt.mentorEmail.trim().toLowerCase() === myEmail) {
        return true;
      }
      if (!apt.mentorEmail && myName && apt.mentorName.trim().toLowerCase() === myName) {
        return true;
      }
      return apt.mentorId === user?.id;
    });
  }, [appointments, isSuperAdmin, user?.email, user?.fullName, user?.id]);

  const activeAppointments = myAppointments.filter((a) => a.status !== 'completed' && a.status !== 'cancelled');
  const completedHistory = myAppointments.filter((a) => a.status === 'completed');

  const assignedStudents = useMemo(() => {
    const map = new Map<string, { studentId: string; studentName: string; bookingId: string }>();
    myAppointments.forEach((apt) => {
      const key = (apt.studentId || apt.studentName).toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          studentId: apt.studentId || apt.id,
          studentName: apt.studentName,
          bookingId: apt.id,
        });
      }
    });
    return Array.from(map.values());
  }, [myAppointments]);

  const myNotes = useMemo(() => {
    if (isSuperAdmin) return confidentialNotes;
    return confidentialNotes.filter((n) => !n.mentorId || n.mentorId === user?.id);
  }, [confidentialNotes, isSuperAdmin, user?.id]);

  const ratedSessions = completedHistory.filter((a) => typeof a.studentRating === 'number');
  const avgRating =
    ratedSessions.length > 0
      ? (ratedSessions.reduce((acc, a) => acc + (a.studentRating ?? 0), 0) / ratedSessions.length).toFixed(1)
      : '—';

  const [selectedStudentKey, setSelectedStudentKey] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [safeguardingFlag, setSafeguardingFlag] = useState(false);

  const effectiveStudent =
    assignedStudents.find((s) => s.bookingId === selectedStudentKey) ?? assignedStudents[0];

  function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteContent.trim() || !effectiveStudent) return;
    addConfidentialNote(
      {
        studentId: effectiveStudent.studentId,
        studentName: effectiveStudent.studentName,
        mentorId: user?.id ?? '',
        noteContent: noteContent.trim(),
        riskOrSafeguardingFlag: safeguardingFlag,
      },
      user?.email,
      user?.fullName,
      effectiveStudent.bookingId
    );
    setNoteContent('');
    setSafeguardingFlag(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Career Guider / Mentor Dashboard</h1>
        <p className="text-xs text-slate-500">
          {isSuperAdmin
            ? 'Super Admin view: showing all mentors’ sessions and confidential records.'
            : 'Showing only students and sessions assigned to your account. Private notes are hidden from students and parents.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Assigned Students"
          value={assignedStudents.length}
          helper="Unique students"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Active Queue"
          value={activeAppointments.length}
          helper="Upcoming or pending"
          icon={<Calendar className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Completed History"
          value={completedHistory.length}
          helper="Finished sessions"
          icon={<History className="h-5 w-5" />}
        />
        <StatCard
          label="Average Rating"
          value={avgRating === '—' ? '—' : `${avgRating} ★`}
          helper={`${ratedSessions.length} student review${ratedSessions.length === 1 ? '' : 's'}`}
          icon={<Star className="h-5 w-5" />}
          accent="gold"
        />
      </div>

      {/* Active Appointment Queue */}
      <Card id="appointments" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">Active Assigned Sessions</h2>
          <Badge variant="emerald">{activeAppointments.length} active</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {activeAppointments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              No active sessions are currently assigned to you.
            </p>
          ) : (
            activeAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {apt.studentName} — {apt.topic}
                    </p>
                    <Badge
                      variant={
                        apt.status === 'confirmed'
                          ? 'emerald'
                          : apt.status === 'rejected'
                          ? 'rose'
                          : 'amber'
                      }
                    >
                      {apt.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {formatDateTime(apt.scheduledStart)} • {apt.mode.replace('_', ' ')}
                    {isSuperAdmin && apt.mentorName ? ` • Mentor: ${apt.mentorName}` : ''}
                  </p>
                  {apt.studentNote && (
                    <p className="mt-1 text-xs italic text-slate-500">Student note: “{apt.studentNote}”</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {apt.status === 'requested' && (
                    <>
                      <Button size="sm" onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}>
                        Confirm
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => updateAppointmentStatus(apt.id, 'rejected')}>
                        Reject
                      </Button>
                    </>
                  )}
                  {apt.status === 'confirmed' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Completed Sessions History & Student Feedback */}
      <Card id="history" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-emeraldBrand" />
            <h2 className="text-lg font-extrabold text-slate-900">Completed Sessions History</h2>
          </div>
          <Badge variant="navy">{completedHistory.length} completed</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {completedHistory.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              Completed sessions and student feedback will appear here once you mark a session completed.
            </p>
          ) : (
            completedHistory.map((apt) => (
              <div
                key={apt.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {apt.studentName} — {apt.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDateTime(apt.scheduledStart)} • {apt.mode.replace('_', ' ')}
                      {isSuperAdmin && apt.mentorName ? ` • Mentor: ${apt.mentorName}` : ''}
                    </p>
                  </div>
                  {typeof apt.studentRating === 'number' ? (
                    <Badge variant="gold">
                      {'★'.repeat(apt.studentRating)} ({apt.studentRating}/5)
                    </Badge>
                  ) : (
                    <Badge variant="slate">Awaiting rating</Badge>
                  )}
                </div>
                {apt.studentFeedback && (
                  <p className="mt-2 rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-slate-700">
                    “{apt.studentFeedback}”
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Strictly Confidential Mentor Notes */}
      <Card id="notes" className="border-rose-200 bg-rose-50/30 p-6">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-rose-700" />
          <h2 className="text-lg font-extrabold text-slate-900">Confidential Internal Mentor Notes</h2>
        </div>
        <p className="mt-1 text-xs text-rose-700">
          Stored securely in Supabase and hidden from students and parents via RLS policies.
        </p>

        {assignedStudents.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-rose-200 bg-white px-4 py-5 text-center text-xs text-slate-500">
            Once a student is assigned to you, you can select them here to record private notes.
          </p>
        ) : (
          <form onSubmit={handleSaveNote} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Select Assigned Student
              </label>
              <select
                value={effectiveStudent?.bookingId ?? ''}
                onChange={(e) => setSelectedStudentKey(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
              >
                {assignedStudents.map((s) => (
                  <option key={s.bookingId} value={s.bookingId}>
                    {s.studentName}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Record an internal follow-up or safeguarding note..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={safeguardingFlag}
                  onChange={(e) => setSafeguardingFlag(e.target.checked)}
                />
                Flag for Safeguarding Officer review
              </label>
              <Button type="submit" variant="primary" size="sm">
                Save Confidential Note
              </Button>
            </div>
          </form>
        )}

        <div className="mt-5 space-y-2.5">
          {myNotes.length === 0 ? (
            <p className="text-xs text-slate-500">No private notes saved yet.</p>
          ) : (
            myNotes.map((n) => (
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
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
