import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Search as SearchIcon, X } from "lucide-react";
import { useSearch, useTrendingTags } from "../lib/queries";
import { useDebounced } from "../lib/useDebounced";
import { Avatar } from "../components/Avatar";
import { FollowButton } from "../components/FollowButton";
import { PageHeader } from "../components/Layout";
import { PostCard } from "../components/PostCard";
import { EmptyState, Spinner } from "../components/ui";

export function Search() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const term = useDebounced(q.trim());
  const results = useSearch(term);
  const tags = useTrendingTags().data ?? [];
  const update = (v: string) => {
    setQ(v);
    setParams(v.trim() ? { q: v } : {}, { replace: true });
  };
  return (
    <>
      <PageHeader title="Search">
        <div className="px-4 pb-3">
          <div className="relative">
            <SearchIcon className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => update(e.target.value)}
              placeholder="Search people, posts or #tags"
              aria-label="Search"
              autoFocus
              className="h-12 w-full rounded-full bg-[var(--surface-2)] pr-11 pl-12 text-[15px] placeholder:text-[var(--muted)] focus:bg-[var(--surface)] focus:ring-2 focus:ring-brand-500/40 focus:outline-none"
            />
            {q && (
              <button onClick={() => update("")} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted hover:bg-[var(--border)]" aria-label="Clear search">
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </PageHeader>
      <div className="p-3 sm:p-4">
        {!term ? (
          tags.length > 0 && (
            <section>
              <h2 className="px-1 pb-3 font-semibold">Trending topics</h2>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Link key={t.tag} to={`/tag/${encodeURIComponent(t.tag)}`} className="rounded-full surface px-4 py-2 font-medium hover:border-brand-500">
                    #{t.tag}
                  </Link>
                ))}
              </div>
            </section>
          )
        ) : results.isPending ? (
          <div className="flex justify-center p-10">
            <Spinner />
          </div>
        ) : results.isError ? (
          <p className="p-6 text-center text-muted">{results.error.message}</p>
        ) : results.data.users.length === 0 && results.data.posts.length === 0 ? (
          <EmptyState icon={<SearchIcon className="size-6" />} title={`No results for "${term}"`}>
            Try a different word, a name, or a #tag.
          </EmptyState>
        ) : (
          <div className="space-y-6">
            {results.data.users.length > 0 && (
              <section>
                <h2 className="px-1 pb-2 font-semibold">People</h2>
                <ul className="surface divide-y divide-[var(--border)] rounded-2xl">
                  {results.data.users.map((u) => (
                    <li key={u.id}>
                      <Link to={`/u/${u.username}`} className="flex items-center gap-3 p-3 hover:bg-[var(--surface-2)]">
                        <Avatar user={u} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold">{u.name}</div>
                          <div className="truncate text-sm text-muted">@{u.username}</div>
                        </div>
                        <FollowButton username={u.username!} isFollowing={u.isFollowing} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {results.data.posts.length > 0 && (
              <section>
                <h2 className="px-1 pb-2 font-semibold">Posts</h2>
                <div className="space-y-3">
                  {results.data.posts.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}
