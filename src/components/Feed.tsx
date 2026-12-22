import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import type { Page, Post } from "../lib/types";
import { InfiniteList } from "./InfiniteList";
import { PostCard, PostSkeleton } from "./PostCard";
import { Button } from "./ui";
import type { ReactNode } from "react";

/** A list of posts with loading, error, empty and end-of-feed states. */
export function Feed({ query, empty }: { query: UseInfiniteQueryResult<InfiniteData<Page<Post>>>; empty: ReactNode }) {
  if (query.isPending)
    return (
      <div className="space-y-3" aria-busy>
        {[0, 1, 2].map((i) => (
          <PostSkeleton key={i} />
        ))}
      </div>
    );
  if (query.isError)
    return (
      <div className="surface rounded-2xl p-8 text-center">
        <p className="font-medium">We couldn't load posts.</p>
        <p className="mt-1 text-sm text-muted">{query.error.message}</p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => query.refetch()}>
          <RefreshCw className="size-4" /> Try again
        </Button>
      </div>
    );
  const posts = query.data.pages.flatMap((p) => p.items);
  if (posts.length === 0) return <div className="surface rounded-2xl">{empty}</div>;
  return (
    <InfiniteList
      hasNextPage={query.hasNextPage}
      isFetchingNextPage={query.isFetchingNextPage}
      fetchNextPage={query.fetchNextPage}
      end={<p className="text-sm text-muted">You're all caught up</p>}
    >
      <div className="space-y-3">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </InfiniteList>
  );
}
