import Link from "next/link";

export const PAGE_SIZE = 25;

type Filters = Record<string, string | undefined>;

export function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export function normalizePage(raw: string | string[] | undefined): number {
  const page = Number(firstParam(raw) || "1");
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function pageHref(base: string, filters: Filters, page: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  params.set("page", String(page));
  return `${base}?${params.toString()}`;
}

export function TablePagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav className="flex items-center gap-4 text-sm text-text-secondary" aria-label="Pagination">
      {page > 1 ? <Link href={hrefFor(page - 1)}>Previous</Link> : <span>Previous</span>}
      <span>Page {page} of {pageCount}</span>
      {page < pageCount ? <Link href={hrefFor(page + 1)}>Next</Link> : <span>Next</span>}
    </nav>
  );
}
