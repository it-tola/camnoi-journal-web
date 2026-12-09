'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, Clock, Newspaper, Pencil, Plus, Trash2, X } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/axios';
import { adminService } from '@/services/adminService';
import { conferenceService } from '@/services/conferenceService';
import type { ConferenceRegistration, NewsArticleItem } from '@/services/types';
import { DataTableToolbar } from '@/components/admin/DataTableToolbar';
import { KpiCard } from '@/components/admin/KpiCard';
import { RowActionsMenu } from '@/components/admin/RowActionsMenu';
import { Button } from '@/components/ui/Button';

export default function AdminConferencePage() {
  const [tab, setTab] = useState<'registrations' | 'news'>('registrations');

  // Registrations state
  const [registrations, setRegistrations] = useState<ConferenceRegistration[]>([]);
  const [regKpis, setRegKpis] = useState({ total_registrations: 0, paid_registrations: 0, pending_registrations: 0 });
  const [regSearch, setRegSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');

  // News state
  const [news, setNews] = useState<NewsArticleItem[]>([]);
  const [newsSearch, setNewsSearch] = useState('');
  const [editingNews, setEditingNews] = useState<NewsArticleItem | null>(null);
  const [showNewsModal, setShowNewsModal] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRegistrations = useCallback(async () => {
    try {
      const res = await adminService.getRegistrations({
        search: regSearch || undefined,
        category: categoryFilter || undefined,
        mode: modeFilter || undefined,
        payment_status: paymentFilter || undefined,
      });
      setRegistrations(res.items);
      setRegKpis(res.kpis);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [regSearch, categoryFilter, modeFilter, paymentFilter]);

  const loadNews = useCallback(async () => {
    try {
      const list = await conferenceService.getNews();
      setNews(list);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRegistrations();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRegistrations]);

  useEffect(() => {
    let active = true;
    void conferenceService
      .getNews()
      .then((list) => {
        if (active) setNews(list);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFeedback(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      title: String(formData.get('title') ?? ''),
      category: String(formData.get('category') ?? ''),
      summary: String(formData.get('summary') ?? ''),
      body: String(formData.get('body') ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    };

    try {
      if (editingNews) {
        await adminService.updateNews(editingNews.id, payload);
        setFeedback('News article updated.');
      } else {
        await adminService.createNews(payload);
        setFeedback('News article published.');
      }
      setShowNewsModal(false);
      setEditingNews(null);
      await loadNews();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDeleteNews(article: NewsArticleItem) {
    if (!window.confirm(`Delete "${article.title}"?`)) return;
    try {
      await adminService.deleteNews(article.id);
      setFeedback('News article deleted.');
      await loadNews();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  const filteredNews = news.filter((item) =>
    newsSearch ? item.title.toLowerCase().includes(newsSearch.toLowerCase()) : true,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Conference &amp; News</h1>
          <p className="text-base text-muted">Manage attendee registrations and conference announcements.</p>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant={tab === 'registrations' ? 'primary' : 'outline'}
            onClick={() => setTab('registrations')}
          >
            Registrations
          </Button>
          <Button type="button" variant={tab === 'news' ? 'primary' : 'outline'} onClick={() => setTab('news')}>
            News Articles
          </Button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-base text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-base text-red-700">{error}</div>
      )}

      {tab === 'registrations' ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <KpiCard label="Total Registrations" value={regKpis.total_registrations} icon={CalendarDays} />
            <KpiCard label="Paid Attendees" value={regKpis.paid_registrations} icon={CheckCircle2} />
            <KpiCard label="Pending Payment" value={regKpis.pending_registrations} icon={Clock} />
          </div>

          <div className="overflow-hidden rounded-md border border-line bg-white">
            <DataTableToolbar
              search={regSearch}
              onSearchChange={setRegSearch}
              searchPlaceholder="Search attendee, email, or institution..."
              filters={[
                {
                  label: 'Category',
                  value: categoryFilter,
                  onChange: setCategoryFilter,
                  options: [
                    { label: 'Student', value: 'student' },
                    { label: 'Academic', value: 'academic' },
                    { label: 'Industry', value: 'industry' },
                    { label: 'Online', value: 'online_participant' },
                  ],
                },
                {
                  label: 'Mode',
                  value: modeFilter,
                  onChange: setModeFilter,
                  options: [
                    { label: 'On-site', value: 'onsite' },
                    { label: 'Online', value: 'online' },
                  ],
                },
                {
                  label: 'Payment',
                  value: paymentFilter,
                  onChange: setPaymentFilter,
                  options: [
                    { label: 'Paid', value: 'paid' },
                    { label: 'Pending', value: 'pending' },
                  ],
                },
              ]}
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead className="border-b border-line bg-surface text-base uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Attendee</th>
                    <th className="px-4 py-3 font-medium">Institution</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Fee</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line *:even:bg-gray-100">
                  {registrations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-muted">
                        No registrations found.
                      </td>
                    </tr>
                  ) : (
                    registrations.map((reg) => (
                      <tr key={reg.id} className="hover:bg-surface/60">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink">{reg.full_name}</div>
                          <div className="text-base text-muted">{reg.email}</div>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {reg.institution} ({reg.country})
                        </td>
                        <td className="px-4 py-3 capitalize text-ink">
                          {reg.participant_category.replace(/_/g, ' ')} · {reg.attendance_mode}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">${Number(reg.fee_amount).toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded-md border border-line bg-surface px-2 py-0.5 text-base uppercase text-ink">
                            {reg.payment_status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="overflow-hidden rounded-md border border-line bg-white">
          <DataTableToolbar
            search={newsSearch}
            onSearchChange={setNewsSearch}
            searchPlaceholder="Search news articles..."
            rightAction={
              <Button
                type="button"
                onClick={() => {
                  setEditingNews(null);
                  setShowNewsModal(true);
                }}
              >
                <Plus className="size-4" aria-hidden />
                New Article
              </Button>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="border-b border-line bg-surface text-base uppercase text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Published</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredNews.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-muted">
                      No news articles found.
                    </td>
                  </tr>
                ) : (
                  filteredNews.map((article) => (
                    <tr key={article.id} className="hover:bg-surface/60">
                      <td className="px-4 py-3 font-medium text-ink">
                        <div className="flex items-center gap-2">
                          <Newspaper className="size-4 text-brand" aria-hidden />
                          {article.title}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted">{article.category}</td>
                      <td className="px-4 py-3 text-muted">{article.published_on ?? '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu
                          actions={[
                            {
                              label: 'Edit Article',
                              icon: Pencil,
                              onClick: () => {
                                setEditingNews(article);
                                setShowNewsModal(true);
                              },
                            },
                            {
                              label: 'Delete Article',
                              icon: Trash2,
                              variant: 'danger',
                              onClick: () => void handleDeleteNews(article),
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
      )}

      {showNewsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-md border border-line bg-white p-6">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-semibold text-ink">
                {editingNews ? 'Edit News Article' : 'Publish News Article'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowNewsModal(false)}
                className="rounded-md p-1 text-muted hover:bg-surface"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveNews(e)} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Title</label>
                <input
                  name="title"
                  required
                  defaultValue={editingNews?.title ?? ''}
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Category</label>
                <input
                  name="category"
                  required
                  defaultValue={editingNews?.category ?? 'Program'}
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Summary</label>
                <input
                  name="summary"
                  required
                  defaultValue={editingNews?.summary ?? ''}
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-base font-medium text-ink">Body Paragraphs (one per line)</label>
                <textarea
                  name="body"
                  required
                  rows={4}
                  defaultValue={editingNews?.body.join('\n') ?? ''}
                  className="w-full rounded-md border border-line bg-white px-3 py-2 text-base"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowNewsModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Article</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
