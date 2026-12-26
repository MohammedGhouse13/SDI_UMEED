import React, { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, Calendar, Check, Copy, Download, Mail, Shield, UserCheck, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { Badge, Button, Card, StatCard } from '@/components/ui/Primitives';
import { exportToCsv, formatDateTime } from '@/lib/utils';

const INTEREST_DISTRIBUTION = [
  { dim: 'Realistic', count: 0 },
  { dim: 'Investigative', count: 0 },
  { dim: 'Artistic', count: 0 },
  { dim: 'Social', count: 0 },
  { dim: 'Enterprising', count: 0 },
  { dim: 'Conventional', count: 0 },
];

export const BranchAdminDashboard: React.FC<{ isSuperAdmin?: boolean }> = ({ isSuperAdmin = false }) => {
  const { user } = useAuth();
  const {
    branches,
    addBranch,
    registrationRequests,
    reviewRegistrationRequest,
    events,
    addEvent,
    programmes,
    appointments,
    teamMembers,
    assignAppointmentMentor,
    updateAppointmentStatus,
    auditLogs,
    contactMessages,
  } = useAppData();

  const [selectedMentors, setSelectedMentors] = useState<Record<string, string>>({});
  const [copiedAptId, setCopiedAptId] = useState<string | null>(null);

  function buildMentorEmailData(
    mentorName: string,
    mentorEmail: string,
    studentName: string,
    topic: string,
    scheduledStart: string,
    mode: string
  ) {
    const slotLabel = formatDateTime(scheduledStart);
    const subject = `SDI Ummeed: New Student Session Assigned — ${studentName}`;
    const body =
      `Assalamu Alaikum ${mentorName},

` +
      `You have been assigned a guidance session on SDI Ummeed Hyderabad.

` +
      `Student: ${studentName}
` +
      `Topic: ${topic}
` +
      `Mode: ${mode.replace('_', ' ')}
` +
      `Scheduled: ${slotLabel}

` +
      `Please log in to your Mentor Portal to confirm and record private notes after the session:
` +
      `https://sdi-ummeed-hyd.netlify.app/portal/mentor

` +
      `JazakAllah Khair,
SDI Ummeed Hyderabad Team`;
    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(mentorEmail)}` +
      `&su=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
    const mailtoUrl =
      `mailto:${encodeURIComponent(mentorEmail)}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;
    return { subject, body, gmailUrl, mailtoUrl };
  }
  const [liveMentors, setLiveMentors] = useState<Array<{ id: string; fullName: string; email?: string }>>([]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.rpc('admin_list_mentors').then(({ data, error }) => {
      if (!error && Array.isArray(data) && data.length > 0) {
        setLiveMentors(
          data.map((m: { user_id: string; full_name: string; email: string }) => ({
            id: m.user_id,
            fullName: m.full_name,
            email: m.email,
          }))
        );
      }
    });
  }, []);

  const mentorOptions: Array<{ id: string; fullName: string; email?: string }> =
    liveMentors.length > 0
      ? liveMentors
      : teamMembers.map((m) => ({ id: m.id, fullName: m.fullName }));

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCity, setNewBranchCity] = useState('');
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventVenue, setNewEventVenue] = useState('');

  const pendingCount = registrationRequests.filter((r) => r.status === 'pending').length;

  function handleExportReport() {
    exportToCsv(
      `sdi-ummeed-${isSuperAdmin ? 'all-branches' : 'hyderabad'}-approvals.csv`,
      registrationRequests.map((r) => ({
        Name: r.fullName,
        Email: r.email,
        Role: r.requestedRole,
        Branch: r.branchName,
        Status: r.status,
        Submitted: r.submittedAt,
      }))
    );
  }

  function handleAddBranch(e: React.FormEvent) {
    e.preventDefault();
    if (!newBranchName.trim() || !newBranchCity.trim()) return;
    addBranch({
      organisationId: 'org-sdi-hyd',
      code: newBranchCity.slice(0, 3).toUpperCase() + '-01',
      name: newBranchName.trim(),
      city: newBranchCity.trim(),
      state: 'Telangana',
      address: `${newBranchCity.trim()} — Pending official address`,
      zonesCount: 1,
      isActive: true,
    });
    setNewBranchName('');
    setNewBranchCity('');
  }

  function handleAddEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    addEvent({
      title: newEventTitle.trim(),
      description: 'Added by branch administrator.',
      eventType: 'Workshop',
      startAt: '2027-02-15T10:30:00+05:30',
      venue: newEventVenue.trim() || 'Hyderabad Study Desk',
      capacity: 100,
      status: 'upcoming',
    });
    setNewEventTitle('');
    setNewEventVenue('');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isSuperAdmin ? 'Super Admin — Platform Overview' : 'Branch Admin — Hyderabad'}
          </h1>
          <p className="text-xs text-slate-500">
            {isSuperAdmin
              ? 'Multi-branch governance, audit logs, and platform-wide analytics.'
              : 'Branch-scoped student approvals, events, programmes, and reports.'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleExportReport}>
          <Download className="h-4 w-4" /> Export CSV Report
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={branches.reduce((acc, b) => acc + b.studentsCount, 0)}
          helper={isSuperAdmin ? `Across ${branches.length} branches` : 'Hyderabad branch'}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Approvals"
          value={pendingCount}
          helper="Registration queue"
          icon={<UserCheck className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="Active Programmes"
          value={programmes.length}
          helper={`${events.length} scheduled events`}
          icon={<Calendar className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Branches / Zones"
          value={branches.length}
          helper="Scalable architecture"
          icon={<Building2 className="h-5 w-5" />}
        />
      </div>

      {/* Registration Approvals */}
      <Card id="approvals" className="p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Registration Approvals Queue</h2>
        <div className="mt-4 space-y-3">
          {registrationRequests.map((req) => (
            <div key={req.id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">{req.fullName}</p>
                  <Badge variant="navy">{req.requestedRole}</Badge>
                  <Badge variant={req.status === 'approved' ? 'emerald' : req.status === 'rejected' ? 'rose' : 'amber'}>
                    {req.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {req.email} • {req.institutionName} ({req.gradeOrYear}) • {req.branchName}
                </p>
              </div>
              {req.status === 'pending' && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => reviewRegistrationRequest(req.id, true, user?.fullName ?? 'Admin')}>
                    Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => reviewRegistrationRequest(req.id, false, user?.fullName ?? 'Admin', 'Needs verification')}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Mentor Appointments & Assignment Queue */}
      <Card id="appointments" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">Mentor Appointments & Assignment</h2>
          <Badge variant="emerald">{appointments.length} total</Badge>
        </div>
        <div className="mt-4 space-y-3">
          {appointments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              No mentor appointment requests yet. New student bookings will appear here live.
            </p>
          ) : (
            appointments.map((apt) => {
              const chosenId = selectedMentors[apt.id] ?? apt.mentorId ?? mentorOptions[0]?.id ?? '';
              const chosenMember = mentorOptions.find((m) => m.id === chosenId) ?? mentorOptions[0];
              return (
                <div
                  key={apt.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{apt.studentName}</span>
                      <Badge variant="slate">{apt.mode.replace('_', ' ')}</Badge>
                      <Badge
                        variant={
                          apt.status === 'confirmed'
                            ? 'emerald'
                            : apt.status === 'cancelled'
                            ? 'rose'
                            : 'amber'
                        }
                      >
                        {apt.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">
                      Topic: <strong>{apt.topic}</strong> • {formatDateTime(apt.scheduledStart)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Current Mentor: <strong>{apt.mentorName || 'Unassigned'}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={chosenId}
                      onChange={(e) =>
                        setSelectedMentors((prev) => ({ ...prev, [apt.id]: e.target.value }))
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                    >
                      {mentorOptions.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName}{m.email ? ` (${m.email})` : ''}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      onClick={() => {
                        if (chosenMember) {
                          assignAppointmentMentor(apt.id, chosenMember.id, chosenMember.fullName, chosenMember.email);
                          if (chosenMember.email) {
                            const { gmailUrl } = buildMentorEmailData(
                              chosenMember.fullName,
                              chosenMember.email,
                              apt.studentName,
                              apt.topic,
                              apt.scheduledStart,
                              apt.mode
                            );
                            window.open(gmailUrl, '_blank', 'noopener,noreferrer');
                          }
                        }
                      }}
                    >
                      Assign & Confirm
                    </Button>
                    {apt.status !== 'cancelled' && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>

                  {apt.mentorEmail && apt.status !== 'cancelled' && (() => {
                    const { body, gmailUrl, mailtoUrl } = buildMentorEmailData(
                      apt.mentorName,
                      apt.mentorEmail,
                      apt.studentName,
                      apt.topic,
                      apt.scheduledStart,
                      apt.mode
                    );
                    return (
                      <div className="mt-2 flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-xs">
                        <span className="text-slate-600">
                          Send directly from your own email to <strong>{apt.mentorEmail}</strong> (no API key needed):
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={gmailUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emeraldBrand px-2.5 py-1 text-xs font-semibold text-white hover:bg-emeraldBrand-dark"
                          >
                            <Mail className="h-3.5 w-3.5" /> Open in Gmail
                          </a>
                          <a
                            href={mailtoUrl}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Mail App
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(body);
                              setCopiedAptId(apt.id);
                              setTimeout(() => setCopiedAptId((cur) => (cur === apt.id ? null : cur)), 2000);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            {copiedAptId === apt.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emeraldBrand" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" /> Copy Message
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Analytics Chart + Quick Event Creator */}
      <div id="analytics" className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <h2 className="text-lg font-extrabold text-slate-900">Career Interest Distribution</h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={INTEREST_DISTRIBUTION}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="dim" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#075B43" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card id="events" className="p-6 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-slate-900">Quick Create Event</h2>
          <form onSubmit={handleAddEvent} className="mt-4 space-y-3">
            <input required placeholder="Event Title" value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Venue or Online Link" value={newEventVenue} onChange={(e) => setNewEventVenue(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <Button type="submit" className="w-full">Publish Event</Button>
          </form>
          <p className="mt-4 text-xs text-slate-500">
            Contact inquiries received: <strong>{contactMessages.length}</strong>
          </p>
        </Card>
      </div>

      {/* Super Admin: Multi-Branch Expansion & Audit Logs */}
      {isSuperAdmin && (
        <>
          <Card id="branches" className="p-6">
            <h2 className="text-lg font-extrabold text-slate-900">Branches & Expansion Management</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {branches.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <Badge variant="emerald">{b.code}</Badge>
                    <span className="font-bold text-slate-700">{b.studentsCount} students</span>
                  </div>
                  <p className="mt-2 font-bold text-slate-900">{b.name}</p>
                  <p className="text-slate-500">{b.city}, {b.state}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddBranch} className="mt-4 flex flex-wrap gap-2">
              <input placeholder="New Branch Name (e.g. Warangal Zone)" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <input placeholder="City" value={newBranchCity} onChange={(e) => setNewBranchCity(e.target.value)} className="w-40 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <Button type="submit" variant="secondary">Add Branch</Button>
            </form>
          </Card>

          <Card id="audit" className="p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Shield className="h-5 w-5 text-emeraldBrand" /> Security Audit Logs
            </h2>
            <div className="mt-4 space-y-2 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <div>
                    <span className="font-bold text-slate-900">{log.action}</span> — <span className="text-slate-700">{log.details}</span>
                  </div>
                  <span className="text-slate-500">{log.actorName} • {formatDateTime(log.createdAt)}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
