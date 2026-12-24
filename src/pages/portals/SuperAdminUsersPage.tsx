import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import type { AccountStatus, AppRole } from '@/types/domain';

interface ManagedUserRow {
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  status: AccountStatus;
  role: AppRole;
  created_at: string;
}

const ROLE_OPTIONS: { value: AppRole; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'parent', label: 'Parent / Guardian' },
  { value: 'mentor', label: 'Mentor / Career Guider' },
  { value: 'professor', label: 'Professor' },
  { value: 'admin', label: 'Branch Admin' },
  { value: 'super_admin', label: 'Super Admin' },
];

export const SuperAdminUsersPage: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [draftRoles, setDraftRoles] = useState<Record<string, AppRole>>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const loadUsers = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setMessage({ type: 'err', text: 'Supabase is not connected.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    const { data, error } = await supabase.rpc('admin_list_users');
    setLoading(false);
    if (error) {
      setMessage({
        type: 'err',
        text: `Could not load users: ${error.message}. Run migration 0006 in Supabase SQL Editor.`,
      });
      return;
    }
    const rows = (data ?? []) as ManagedUserRow[];
    setUsers(rows);
    const nextDraft: Record<string, AppRole> = {};
    rows.forEach((r) => {
      nextDraft[r.user_id] = r.role;
    });
    setDraftRoles(nextDraft);
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function updateAccess(targetUserId: string, newRole: AppRole, newStatus: AccountStatus) {
    if (!isSupabaseConfigured || !supabase) return;
    setSavingId(targetUserId);
    setMessage(null);
    const { error } = await supabase.rpc('admin_set_user_access', {
      _target_user_id: targetUserId,
      _new_role: newRole,
      _new_status: newStatus,
    });
    setSavingId(null);
    if (error) {
      setMessage({ type: 'err', text: `Update failed: ${error.message}` });
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.user_id === targetUserId ? { ...u, role: newRole, status: newStatus } : u))
    );
    setMessage({
      type: 'ok',
      text: `Updated access: role set to ${newRole.replace('_', ' ')} (${newStatus.replace('_', ' ')}).`,
    });
  }

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      u.status.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Super Admin Governance
          </p>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <ShieldCheck className="h-6 w-6 text-emeraldBrand" /> Users & Role Access
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Promote any user to Mentor, Professor, or Admin, and allow or suspend access in one click.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadUsers()} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Users
        </Button>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            message.type === 'ok'
              ? 'border-emeraldBrand-200 bg-emeraldBrand-50 text-emeraldBrand'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, role, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 py-2 pe-3 ps-9 text-sm outline-none focus:border-emeraldBrand"
          />
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">All Registered Accounts</h2>
          <Badge variant="emerald">{filtered.length} users</Badge>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              {loading ? 'Loading users from Supabase...' : 'No matching users found.'}
            </p>
          ) : (
            filtered.map((u) => {
              const isSelf = user?.id === u.user_id || user?.email?.toLowerCase() === u.email.toLowerCase();
              const selectedRole = draftRoles[u.user_id] ?? u.role;
              const isBusy = savingId === u.user_id;

              return (
                <div
                  key={u.user_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{u.full_name}</span>
                      <Badge variant="navy">{u.role.replace('_', ' ')}</Badge>
                      <Badge
                        variant={
                          u.status === 'active'
                            ? 'emerald'
                            : u.status === 'pending_approval'
                            ? 'amber'
                            : 'rose'
                        }
                      >
                        {u.status.replace('_', ' ')}
                      </Badge>
                      {isSelf && <Badge variant="gold">You</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {u.email}
                      {u.phone ? ` • ${u.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedRole}
                      disabled={isSelf || isBusy}
                      onChange={(e) =>
                        setDraftRoles((prev) => ({
                          ...prev,
                          [u.user_id]: e.target.value as AppRole,
                        }))
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <Button
                      size="sm"
                      disabled={isSelf || isBusy}
                      onClick={() => void updateAccess(u.user_id, selectedRole, 'active')}
                    >
                      <UserCheck className="h-3.5 w-3.5" /> Allow & Save
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isSelf || isBusy}
                      onClick={() =>
                        void updateAccess(
                          u.user_id,
                          selectedRole,
                          u.status === 'pending_approval' ? 'rejected' : 'suspended'
                        )
                      }
                    >
                      <UserX className="h-3.5 w-3.5" />{' '}
                      {u.status === 'pending_approval' ? 'Reject' : "Don't Allow"}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
};
