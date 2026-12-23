import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { useAuth, getPortalPathForRole } from '@/context/AuthContext';
import { useAppData } from '@/context/DataContext';
import { OfficialLogo } from '@/components/OfficialLogo';
import { Button, Card, SampleDataBanner } from '@/components/ui/Primitives';
import type { AppRole } from '@/types/domain';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginDemoAs, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginWithEmail(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate(res.redirectTo ?? '/portal/student');
  }

  function handleQuickDemo(role: AppRole) {
    loginDemoAs(role);
    navigate(getPortalPathForRole(role));
  }

  const demoRoles: Array<{ role: AppRole; label: string; desc: string }> = [
    { role: 'student', label: 'Student Portal', desc: 'Assessment, explorer, appointments, action plan' },
    { role: 'mentor', label: 'Career Guider / Mentor', desc: 'Appointments, sessions, confidential notes' },
    { role: 'professor', label: 'Professor Portal', desc: 'Assigned students & academic progress' },
    { role: 'parent', label: 'Parent / Guardian', desc: 'Consent-gated child progress view' },
    { role: 'admin', label: 'Branch Admin', desc: 'Approvals, events, programmes, reports' },
    { role: 'super_admin', label: 'Super Admin', desc: 'All branches, analytics, audit logs' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <Card className="p-6 sm:p-8 lg:col-span-6">
          <OfficialLogo variant="dark" />
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Sign In to Your Portal</h1>
          <p className="mt-1 text-xs text-slate-500">Role-based redirection is verified automatically.</p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="font-semibold text-emeraldBrand hover:underline">
                Forgot Password?
              </Link>
              <Link to="/register" className="font-semibold text-navyBrand hover:underline">
                Student Registration
              </Link>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-6">
          <SampleDataBanner
            text={
              isDemoMode
                ? 'Local Demo Mode active: Choose any role below to inspect all 6 portals end-to-end. Production auth uses Supabase credentials from .env.local.'
                : 'Supabase Live Mode is configured.'
            }
          />
          {isDemoMode && (
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emeraldBrand" />
                <h2 className="text-sm font-extrabold text-slate-900">Quick Demo Role Preview</h2>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {demoRoles.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleQuickDemo(item.role)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-start transition hover:border-emeraldBrand hover:bg-emeraldBrand-50"
                  >
                    <p className="text-xs font-bold text-slate-900">{item.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.desc}</p>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { registerStudent } = useAuth();
  const { branches, submitRegistrationRequest } = useAppData();
  const navigate = useNavigate();

  const [requestedRole, setRequestedRole] = useState<'student' | 'parent'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [branchId, setBranchId] = useState(branches[0]?.id ?? 'br-hyd-main');
  const [institutionName, setInstitutionName] = useState('');
  const [gradeOrYear, setGradeOrYear] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    const res = await registerStudent({
      fullName,
      email,
      phone,
      password,
      requestedRole,
      branchId,
      institutionName,
      gradeOrYear,
      guardianName,
      guardianPhone,
    });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      return;
    }
    const branch = branches.find((b) => b.id === branchId);
    submitRegistrationRequest({
      userId: `u-${Date.now()}`,
      fullName,
      email,
      phone,
      requestedRole,
      branchId,
      branchName: branch?.name ?? 'Hyderabad Central Branch',
      institutionName: institutionName || 'N/A',
      gradeOrYear: gradeOrYear || 'N/A',
      guardianName,
      guardianPhone,
    });
    navigate('/pending-approval');
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Card className="p-6 sm:p-8">
        <OfficialLogo variant="dark" />
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Student & Parent Registration</h1>
        <p className="mt-1 text-xs text-slate-600">
          Public users may request a Student or Parent account only. Privileged roles are assigned strictly by administrators.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {(['student', 'parent'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRequestedRole(r)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold capitalize transition ${
                  requestedRole === r
                    ? 'border-emeraldBrand bg-emeraldBrand-50 text-emeraldBrand'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {r} Account
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Password (min 8 chars) *</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Branch / Zone *</label>
            <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emeraldBrand">
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {requestedRole === 'student' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">School / College *</label>
                  <input required value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Class / Year *</label>
                  <input required placeholder="e.g. Class 10 / Inter 1st Year" value={gradeOrYear} onChange={(e) => setGradeOrYear(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Parent / Guardian Name</label>
                  <input value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Parent / Guardian Phone</label>
                  <input value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
                </div>
              </div>
            </>
          )}

          <Button type="submit" size="lg" className="w-full">Submit Registration for Approval</Button>
        </form>
      </Card>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await requestPasswordReset(email);
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card className="p-8">
        <h1 className="text-xl font-extrabold text-slate-900">Forgot Password</h1>
        {sent ? (
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <CheckCircle2 className="h-8 w-8 text-emeraldBrand" />
            <p>If an account matches <strong>{email}</strong>, a recovery link has been queued.</p>
            <Link to="/login" className="inline-block font-bold text-emeraldBrand hover:underline">Return to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <input required type="email" placeholder="Registered email address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            <Button type="submit" className="w-full">Send Recovery Link</Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await updatePassword(password);
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card className="p-8">
        <h1 className="text-xl font-extrabold text-slate-900">Reset Password</h1>
        {done ? (
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <CheckCircle2 className="h-8 w-8 text-emeraldBrand" />
            <p>Your password update request was processed.</p>
            <Link to="/login" className="inline-block font-bold text-emeraldBrand hover:underline">Sign In</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <input required minLength={8} type="password" placeholder="New password (min 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emeraldBrand" />
            <Button type="submit" className="w-full">Update Password</Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export const PendingApprovalPage: React.FC = () => (
  <div className="mx-auto max-w-lg px-4 py-16">
    <Card className="p-8 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-goldBrand-50 text-goldBrand-dark">
        <Clock className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Registration Pending Approval</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Thank you for registering with SDI Ummeed Hyderabad. Your request has been sent to your assigned branch administrator for review and verification before portal access is activated.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link to="/" className="rounded-xl bg-emeraldBrand px-5 py-2.5 text-sm font-bold text-white">
          Return Home
        </Link>
        <Link to="/login" className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800">
          Login Page
        </Link>
      </div>
    </Card>
  </div>
);
