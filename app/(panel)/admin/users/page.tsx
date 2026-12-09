'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, ShieldCheck, Trash2, UserCheck, Users, X } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { adminService } from '@/services/adminService';
import type { User } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';
import { Button } from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [kpis, setKpis] = useState({ total_users: 0, active_subscriptions: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getUsers({
        search: search || undefined,
        role: roleFilter || undefined,
      });
      setUsers(res.items);
      setKpis(res.kpis);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setError(null);
    setIsCreating(true);

    const formData = new FormData(event.currentTarget);

    try {
      const created = await adminService.createUser({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
        role: String(formData.get('role') ?? 'researcher') as User['role'],
        department: String(formData.get('department') ?? '').trim() || undefined,
        orcid: String(formData.get('orcid') ?? '').trim() || undefined,
      });
      setFeedback(`Created user ${created.name} with role "${created.role}".`);
      setShowCreateModal(false);
      await loadUsers();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  }

  async function handleRoleChange(user: User, role: User['role']) {
    setFeedback(null);
    setError(null);
    try {
      await adminService.updateUser(user.id, { role });
      setFeedback(`Updated ${user.name}'s role to ${role}.`);
      await loadUsers();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDeleteUser(user: User) {
    if (!window.confirm(`Delete user "${user.name}"?`)) return;
    setFeedback(null);
    setError(null);
    try {
      await adminService.deleteUser(user.id);
      setFeedback(`Deleted ${user.name}.`);
      await loadUsers();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">User Management</h1>
          <p className="text-base text-muted">
            Search researchers, reviewers, and editors, create accounts, and assign roles.
          </p>
        </div>
        <Button type="button" onClick={() => setShowCreateModal(true)} className="px-3! py-1.5!">
          <Plus className="size-4" aria-hidden />
          Create User
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Total Users" value={kpis.total_users} icon={Users} />
        <KpiCard label="Active Subscriptions" value={kpis.active_subscriptions} icon={UserCheck} />
        <KpiCard label="Active Subscriptions" value={kpis.active_subscriptions} icon={UserCheck} />
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">{error}</div>
      )}

      <div className="overflow-hidden rounded-md border border-line bg-white">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by name or email..."
          filters={[
            {
              label: 'Role',
              value: roleFilter,
              onChange: setRoleFilter,
              options: [
                { label: 'Researcher', value: 'researcher' },
                { label: 'Reviewer', value: 'reviewer' },
                { label: 'Editor', value: 'editor' },
                { label: 'Admin', value: 'admin' },
              ],
            },
          ]}
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="border-b border-line bg-surface text-base uppercase text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">ORCID</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Subscription</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line *:even:bg-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-muted">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3 flex items-center gap-2">
                      <Avatar username={u.name} />
                      <div className="leading-4">
                        <div className="font-medium text-ink">{u.name}</div>
                        <div className="text-base text-muted">{u.department ?? '—'}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 font-mono text-base text-muted">{u.orcid ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md border border-line bg-surface px-1 text-base uppercase text-ink">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-base font-medium ${
                          u.has_active_subscription ? 'bg-emerald-50 text-emerald-700' : 'bg-surface text-muted'
                        }`}
                      >
                        {u.has_active_subscription ? `${u.subscription_plan ?? 'Researcher'}` : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          {
                            label: 'Set as Researcher',
                            icon: Users,
                            onClick: () => void handleRoleChange(u, 'researcher'),
                          },
                          {
                            label: 'Set as Reviewer',
                            icon: UserCheck,
                            onClick: () => void handleRoleChange(u, 'reviewer'),
                          },
                          {
                            label: 'Set as Editor',
                            icon: ShieldCheck,
                            onClick: () => void handleRoleChange(u, 'editor'),
                          },
                          {
                            label: 'Delete',
                            icon: Trash2,
                            variant: 'danger',
                            onClick: () => void handleDeleteUser(u),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-md border border-line bg-white p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-semibold text-ink">Create New User</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowCreateModal(false)}
                className="rounded-md p-1 text-muted hover:bg-surface"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <form onSubmit={(e) => void handleCreateUser(e)} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Full name</label>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>

              <div>
                <label className="mb-1 block text-base font-medium text-ink">Email address</label>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Password</label>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Assign Role</label>
                  <select
                    name="role"
                    required
                    defaultValue="researcher"
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                  >
                    <option value="researcher">Researcher</option>
                    <option value="reviewer">Reviewer</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-base font-medium text-ink">Department (optional)</label>
                  <input
                    name="department"
                    type="text"
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-base font-medium text-ink">ORCID iD (optional)</label>
                  <input
                    name="orcid"
                    type="text"
                    placeholder="0000-0000-0000-0000"
                    pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]"
                    className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Creating...' : 'Create User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
