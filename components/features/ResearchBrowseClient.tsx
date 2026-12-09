'use client';

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, BookOpen, Search, X } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { getApiErrorMessage } from '@/lib/axios';
import { publicationService } from '@/services/publicationService';
import type { PublicationItem } from '@/services/types';
import { PublicationCard } from '@/components/features/PublicationCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const PAGE_SIZE = 9;
const SKELETON_COUNT = 3;
const SEARCH_DEBOUNCE_MS = 300;
const DEFAULT_SORT = 'latest';

const SELECT_CLASS_NAME =
  'rounded-md border border-line bg-white px-3.5 py-2.5 text-base text-ink focus:border-brand focus:outline-none';

type SortOption = 'latest' | 'popular';

interface BrowseFilters {
  search: string;
  category: string;
  journal: string;
  sort: SortOption;
  openAccessOnly: boolean;
  page: number;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  total: number;
}

const INITIAL_META: PaginationMeta = { current_page: 1, last_page: 1, total: 0 };

function parseFilters(params: Pick<URLSearchParams, 'get'>): BrowseFilters {
  return {
    search: params.get('q') ?? '',
    category: params.get('category') ?? '',
    journal: params.get('journal') ?? '',
    sort: params.get('sort') === 'popular' ? 'popular' : DEFAULT_SORT,
    openAccessOnly: params.get('open_access') === '1',
    page: Math.max(1, Number.parseInt(params.get('page') ?? '', 10) || 1),
  };
}

function buildQueryString(filters: BrowseFilters): string {
  const params = new URLSearchParams();

  if (filters.search) params.set('q', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.journal) params.set('journal', filters.journal);
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort);
  if (filters.openAccessOnly) params.set('open_access', '1');
  if (filters.page > 1) params.set('page', String(filters.page));

  return params.toString();
}

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

function FilterSelect({ label, value, onChange, children }: FilterSelectProps) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={SELECT_CLASS_NAME}
    >
      {children}
    </select>
  );
}

export function ResearchBrowseClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { journals, disciplines } = usePlatform();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [searchInput, setSearchInput] = useState(filters.search);

  const [items, setItems] = useState<PublicationItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(INITIAL_META);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const hasActiveFilters = Boolean(
    filters.search || filters.category || filters.journal || filters.openAccessOnly || filters.sort !== DEFAULT_SORT,
  );

  const updateFilters = useCallback(
    (changes: Partial<BrowseFilters>) => {
      // Any filter change returns to page 1 unless a page is passed explicitly.
      const queryString = buildQueryString({ ...filters, page: 1, ...changes });
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  useEffect(() => {
    if (searchInput === filters.search) return;

    const timer = setTimeout(() => updateFilters({ search: searchInput }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search, updateFilters]);

  useEffect(() => {
    let isCancelled = false;

    async function loadPublications() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const data = await publicationService.getAll({
          search: filters.search || undefined,
          category: filters.category || undefined,
          journal: filters.journal || undefined,
          sort: filters.sort,
          open_access: filters.openAccessOnly || undefined,
          page: filters.page,
          per_page: PAGE_SIZE,
        });

        if (isCancelled) return;
        setItems(data.items);
        setMeta(data.meta);
      } catch (err) {
        if (!isCancelled) setErrorMessage(getApiErrorMessage(err));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    void loadPublications();

    return () => {
      isCancelled = true;
    };
  }, [filters, reloadToken]);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => setSearchInput(event.target.value);

  const handleSortChange = (value: string) => updateFilters({ sort: value === 'popular' ? 'popular' : 'latest' });

  const handleResetFilters = () => {
    setSearchInput('');
    router.replace(pathname, { scroll: false });
  };

  const handleRetry = () => setReloadToken((previous) => previous + 1);

  const renderResults = () => {
    if (isLoading) {
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <Card key={index} className="h-72 animate-pulse bg-white p-6" />
          ))}
        </div>
      );
    }

    if (errorMessage) {
      return (
        <Card className="p-10 text-center">
          <AlertCircle className="mx-auto size-10 text-red-500" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold text-ink">Could not load research papers</h2>
          <p className="mt-2 text-muted">{errorMessage}</p>
          <div className="mt-5">
            <Button type="button" variant="outline" onClick={handleRetry}>
              Try again
            </Button>
          </div>
        </Card>
      );
    }

    if (items.length === 0) {
      return (
        <Card className="p-10 text-center">
          <BookOpen className="mx-auto size-10 text-muted" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold text-ink">No matching research papers</h2>
          <p className="mt-2 text-muted">Try adjusting your search keywords, discipline, or journal filter.</p>
          {hasActiveFilters && (
            <div className="mt-5">
              <Button type="button" variant="outline" onClick={handleResetFilters}>
                Reset all filters
              </Button>
            </div>
          )}
        </Card>
      );
    }

    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((publication) => (
          <PublicationCard key={publication.slug} publication={publication} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <Card className="p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
              <Search className="size-5" aria-hidden />
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search papers by title, author, or abstract..."
              aria-label="Search research papers"
              className="w-full rounded-md border border-line bg-white py-2.5 pr-4 pl-11 text-base text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none"
            />
          </div>

          <FilterSelect
            label="Filter by discipline"
            value={filters.category}
            onChange={(category) => updateFilters({ category })}
          >
            <option value="">All disciplines</option>
            {disciplines.map((discipline) => (
              <option key={discipline.slug} value={discipline.slug}>
                {discipline.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Filter by journal"
            value={filters.journal}
            onChange={(journal) => updateFilters({ journal })}
          >
            <option value="">All journals</option>
            {journals.map((journal) => (
              <option key={journal.slug} value={journal.slug}>
                {journal.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect label="Sort papers" value={filters.sort} onChange={handleSortChange}>
            <option value="latest">Latest published</option>
            <option value="popular">Most cited</option>
          </FilterSelect>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-base text-ink">
            <input
              type="checkbox"
              checked={filters.openAccessOnly}
              onChange={(event) => updateFilters({ openAccessOnly: event.target.checked })}
              className="size-4 accent-brand"
            />
            Open access only
          </label>

          <div className="flex items-center gap-4 text-base text-muted">
            <span aria-live="polite">
              {meta.total} {meta.total === 1 ? 'paper' : 'papers'} found
            </span>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-brand-dark"
              >
                <X className="size-4" aria-hidden />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </Card>

      {renderResults()}

      {meta.last_page > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between border-t border-line pt-6">
          <Button
            type="button"
            variant="outline"
            disabled={filters.page <= 1}
            onClick={() => updateFilters({ page: filters.page - 1 })}
          >
            Previous
          </Button>

          <span className="text-base text-muted">
            Page {meta.current_page} of {meta.last_page}
          </span>

          <Button
            type="button"
            variant="outline"
            disabled={filters.page >= meta.last_page}
            onClick={() => updateFilters({ page: filters.page + 1 })}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
