import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, Calendar, Download, Shield, UserCheck, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { Badge, Button, Card, StatCard } from '@/components/ui/Primitives';
import { exportToCsv, formatDateTime } from '@/lib/utils';

const INTEREST_DISTRIBUTION = [
  { dim: 'Realistic', count: 28 },
  { dim: 'Investigative', count: 44 },
  { dim: 'Artistic', count: 21 },
  { dim: 'Social', count: 38 },
  { dim: 'Enterprising', count: 32 },
  { dim: 'Conventional', count: 25 },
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
    auditLogs,
    contactMessages,
  } = useAppData();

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

      {/* Analytics Chart + Quick Event Creator */}
      <div id="analytics" className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <h2 className="text-lg font-extrabold text-slate-900">Career Interest Distribution (Sample Analytics)</h2>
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
