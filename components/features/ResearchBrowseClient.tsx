'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, Filter, Search } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { publicationService } from '@/services/publicationService';
import type { PublicationItem } from '@/services/types';
import { PublicationCard } from '@/components/features/PublicationCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

// const FALLBACK_ITEMS: PublicationItem[] = fallbackPublications.map((item, idx) => ({
//   id: idx + 1,
//   slug: item.slug,
//   title: item.title,
//   category: item.category,
//   authors: item.authors,
//   affiliation: item.affiliation,
//   published_on: item.publishedOn,
//   abstract: item.abstract,
//   tags: item.tags,
//   citations: item.citations,
//   journal: item.journal,
//   doi: item.doi,
//   open_access: item.openAccess,
// }));

export function ResearchBrowseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { journals, disciplines } = usePlatform();

  const query = searchParams.get('q') ?? '';
  const sortParams = searchParams.get('sort') === 'popular' ? 'popular' : 'latest';
  const categoryParams = searchParams.get('category') ?? '';
  const journalParams = searchParams.get('journal') ?? '';
  const openAccessParams = searchParams.get('open_access') === '1';

  const [search, setSearch] = useState(query);
  const [category, setCategory] = useState(categoryParams);
  const [journal, setJournal] = useState(journalParams);
  const [sort, setSort] = useState<'latest' | 'popular'>(sortParams);
  const [openAccessOnly, setOpenAccessOnly] = useState(openAccessParams);
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<PublicationItem[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const loadPublications = useCallback(async () => {
    setIsLoading(true);

    const payload = {
      search: search || undefined,
      category: category || undefined,
      journal: journal || undefined,
      sort,
      open_access: openAccessOnly || undefined,
      page,
      per_page: 9,
    };

    try {
      const data = await publicationService.getAll(payload);
      setItems(data.items);
      setMeta(data.meta);
      setUsingFallback(false);
    } catch {
      // const filtered = FALLBACK_ITEMS.filter((pub) => {
      //   if (category && pub.category?.toLowerCase() !== category.toLowerCase()) return false;
      //   if (journal && pub.journal?.toLowerCase() !== journal.toLowerCase()) return false;
      //   if (openAccessOnly && !pub.open_access) return false;
      //   if (search) {
      //     const q = search.toLowerCase();
      //     return (
      //       pub.title.toLowerCase().includes(q) ||
      //       pub.abstract.toLowerCase().includes(q) ||
      //       pub.authors.toLowerCase().includes(q)
      //     );
      //   }
      //   return true;
      // }).sort((a, b) => (sort === 'popular' ? b.citations - a.citations : 0));
      // setItems(filtered);
      // setMeta({ current_page: 1, last_page: 1, total: filtered.length });
      // setUsingFallback(true);
    } finally {
      setIsLoading(false);
    }
  }, [search, category, journal, sort, openAccessOnly, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPublications();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadPublications]);

  function updateQueryUrl(next: {
    q?: string;
    category?: string;
    journal?: string;
    sort?: string;
    open_access?: boolean;
  }) {
    const params = new URLSearchParams();
    const qVal = next.q ?? search;
    const catVal = next.category ?? category;
    const jVal = next.journal ?? journal;
    const sortVal = next.sort ?? sort;
    const oaVal = next.open_access ?? openAccessOnly;

    if (qVal) params.set('q', qVal);
    if (catVal) params.set('category', catVal);
    if (jVal) params.set('journal', jVal);
    if (sortVal !== 'latest') params.set('sort', sortVal);
    if (oaVal) params.set('open_access', '1');

    const qs = params.toString();
    router.replace(qs ? `/research?${qs}` : '/research', { scroll: false });
  }

  function resetFilters() {
    setSearch('');
    setCategory('');
    setJournal('');
    setSort('latest');
    setOpenAccessOnly(false);
    setPage(1);
    router.replace('/research', { scroll: false });
  }

  const disciplineOptions = disciplines.length > 0 ? disciplines.map((d) => ({ label: d.name, value: d.slug })): [
          { label: 'Computer science', value: 'Computer science' },
          { label: 'Environmental science', value: 'Environmental science' },
          { label: 'Engineering', value: 'Engineering' },
          { label: 'Social sciences', value: 'Social sciences' },
        ];

  return (
    <div className="space-y-8">
      {/* Search & Filter Toolbar */}
      <Card className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
              <Search className="size-5" aria-hidden />
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setSearch(value);
                setPage(1);
                updateQueryUrl({ q: value });
              }}
              placeholder="Search papers by title, author, or abstract..."
              aria-label="Search research papers"
              className="w-full rounded-md border border-line bg-white py-2.5 pr-4 pl-11 text-base text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by discipline"
            value={category}
            onChange={(e) => {
              const value = e.target.value;
              setCategory(value);
              setPage(1);
              updateQueryUrl({ category: value });
            }}
            className="rounded-md border border-line bg-white px-3.5 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All disciplines</option>
            {disciplineOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by journal"
            value={journal}
            onChange={(e) => {
              const value = e.target.value;
              setJournal(value);
              setPage(1);
              updateQueryUrl({ journal: value });
            }}
            className="rounded-md border border-line bg-white px-3.5 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
          >
            <option value="">All journals</option>
            {journals.map((j) => (
              <option key={j.slug} value={j.slug}>
                {j.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort papers"
            value={sort}
            onChange={(e) => {
              const value = e.target.value === 'popular' ? 'popular' : 'latest';
              setSort(value);
              setPage(1);
              updateQueryUrl({ sort: value });
            }}
            className="rounded-md border border-line bg-white px-3.5 py-2.5 text-base text-ink focus:border-brand focus:outline-none"
          >
            <option value="latest">Latest published</option>
            <option value="popular">Most cited</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-base text-ink">
            <input
              type="checkbox"
              checked={openAccessOnly}
              onChange={(e) => {
                const checked = e.target.checked;
                setOpenAccessOnly(checked);
                setPage(1);
                updateQueryUrl({ open_access: checked });
              }}
              className="size-4 accent-brand"
            />
            Open access only
          </label>

          <div className="flex items-center gap-4 text-base text-muted">
            <span>
              {meta.total} {meta.total === 1 ? 'paper' : 'papers'} found
              {usingFallback ? ' (offline preview)' : ''}
            </span>
            {(search || category || journal || openAccessOnly || sort !== 'latest') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-brand-dark"
              >
                <Filter className="size-4" aria-hidden />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="h-72 animate-pulse bg-white p-6">
              <div className="h-full w-full" />
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 text-center">
          <BookOpen className="mx-auto size-10 text-muted" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold text-ink">No matching research papers</h2>
          <p className="mt-2 text-muted">Try adjusting your search keywords, discipline, or journal filter.</p>
          <div className="mt-5">
            <Button type="button" variant="outline" onClick={resetFilters}>
              Reset all filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((publication) => (
            <PublicationCard key={publication.slug} publication={publication} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {meta.last_page > 1 && (
        <div className="flex items-center justify-between border-t border-line pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-base text-muted">
            Page {meta.current_page} of {meta.last_page}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={page >= meta.last_page}
            onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
