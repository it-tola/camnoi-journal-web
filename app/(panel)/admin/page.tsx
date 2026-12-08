'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpenCheck, CalendarDays, CreditCard, DollarSign, Eye, FileCheck2, FileText, Users } from 'lucide-react';
import { adminService } from '@/services/adminService';
import type { AdminOverviewData } from '@/services/types';
import { getApiErrorMessage } from '@/lib/axios';
import { KpiCard } from '@/components/admin/KpiCard';
import { OverviewCharts } from '@/components/admin/OverviewCharts';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';

export default function AdminOverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void adminService
      .getOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <div className="rounded-md border border-red-200 bg-red-50 p-4 text-base text-red-700">{error}</div>;
  }

  if (!data) {
    return <p className="text-base text-muted">Loading overview metrics...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Dashboard Overview</h1>
        <p className="text-base text-muted">Submissions, subscriptions, revenue, and conference activity.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Submissions"
          value={data.kpis.total_submissions}
          hint={`${data.kpis.pending_review} pending review`}
          icon={FileText}
        />
        <KpiCard
          label="Published Papers"
          value={data.kpis.published_papers}
          hint="Open-access & proceedings"
          icon={BookOpenCheck}
        />
        <KpiCard
          label="Active 1-Yr Subscriptions"
          value={data.kpis.active_subscriptions}
          hint={`${data.kpis.total_users} registered users`}
          icon={Users}
        />
        <KpiCard
          label="Total Revenue (USD)"
          value={`$${data.kpis.total_revenue_usd.toFixed(2)}`}
          hint={`${data.kpis.conference_registrations} conference registrations`}
          icon={DollarSign}
        />
      </div>

      {/* 70% Bar Chart / 30% Donut Chart */}
      <OverviewCharts monthlySeries={data.monthly_series} statusBreakdown={data.status_breakdown} />

      {/* Quick Actions & Recent Submissions */}
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div className="rounded-md border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-ink">Quick Actions</h2>
          <p className="mt-0.5 text-base text-muted">Jump directly to common editorial tasks</p>
          <div className="mt-4 space-y-2">
            <Link
              href="/admin/submissions"
              className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-3 py-2.5 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <FileCheck2 className="size-4 text-brand" aria-hidden />
              Review Pending Papers
            </Link>
            <Link
              href="/admin/payments"
              className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-3 py-2.5 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <CreditCard className="size-4 text-brand" aria-hidden />
              Verify Bakong Payments
            </Link>
            <Link
              href="/admin/conference"
              className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-3 py-2.5 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <CalendarDays className="size-4 text-brand" aria-hidden />
              Conference &amp; News
            </Link>
            <Link
              href="/admin/users"
              className="flex items-center gap-2.5 rounded-md border border-line bg-surface px-3 py-2.5 text-base font-medium text-ink transition-colors hover:border-brand hover:text-brand"
            >
              <Users className="size-4 text-brand" aria-hidden />
              Manage Users
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-md border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Recent Submissions</h2>
              <p className="text-base text-muted">Latest manuscripts awaiting screening or review</p>
            </div>
            <Link href="/admin/submissions" className="text-base font-medium text-brand hover:text-brand-dark">
              View all
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="border-b border-line bg-surface text-base uppercase text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.recent_submissions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-muted">
                      No submissions yet.
                    </td>
                  </tr>
                ) : (
                  data.recent_submissions.map((item) => (
                    <tr key={item.id} className="hover:bg-surface/60">
                      <td className="px-4 py-3 font-mono text-base text-brand">{item.paper_code}</td>
                      <td className="max-w-xs truncate px-4 py-3 font-medium text-ink">{item.title}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base capitalize text-ink">
                          {item.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu
                          actions={[
                            {
                              label: 'Review & Update Status',
                              icon: Eye,
                              onClick: () => router.push(`/admin/submissions?search=${item.paper_code}`),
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
      </div>
    </div>
  );
}
