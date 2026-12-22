import { useEffect, useRef, type ReactNode } from "react";
import { Button, Spinner } from "./ui";

/** Loads the next page when the end of the list scrolls into view, with a button as a fallback. */
export function InfiniteList({
  children,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  end,
}: {
  children: ReactNode;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
  end?: ReactNode;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && !isFetchingNextPage && fetchNextPage(), { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  return (
    <>
      {children}
      <div ref={sentinel} className="flex justify-center py-6">
        {isFetchingNextPage ? (
          <Spinner />
        ) : hasNextPage ? (
          <Button variant="ghost" size="sm" onClick={() => fetchNextPage()}>
            Load more
          </Button>
        ) : (
          end
        )}
      </div>
    </>
  );
}
