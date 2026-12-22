import { Link, useSearchParams } from "react-router";
import { Sparkles, Users } from "lucide-react";
import { useFeed, useMe } from "../lib/queries";
import { cn } from "../lib/cn";
import { Composer } from "../components/Composer";
import { Feed } from "../components/Feed";
import { PageHeader } from "../components/Layout";
import { Button, EmptyState } from "../components/ui";

export function Home() {
  const { data: me } = useMe();
  const [params, setParams] = useSearchParams();
  const tab = me && params.get("feed") === "following" ? "following" : "all";
  const feed = useFeed(tab);
  return (
    <>
      <PageHeader title="Home">
        {me && (
          <div className="grid grid-cols-2" role="tablist">
            {(["all", "following"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setParams(t === "all" ? {} : { feed: t })}
                className={cn("relative py-3.5 text-[15px] font-medium transition hover:bg-[var(--surface-2)]", tab === t ? "text-[var(--text)]" : "text-muted")}
              >
                {t === "all" ? "For you" : "Following"}
                {tab === t && <span className="absolute inset-x-0 bottom-0 mx-auto h-1 w-14 rounded-full bg-brand-600" />}
              </button>
            ))}
          </div>
        )}
      </PageHeader>
      <div className="space-y-3 p-3 sm:p-4">
        {me && <Composer />}
        <Feed
          query={feed}
          empty={
            tab === "following" ? (
              <EmptyState icon={<Users className="size-6" />} title="Your following feed is empty" action={<Link to="/search"><Button>Find people</Button></Link>}>
                Follow people to see their posts here.
              </EmptyState>
            ) : (
              <EmptyState icon={<Sparkles className="size-6" />} title="No posts yet">
                Be the first to post something.
              </EmptyState>
            )
          }
        />
      </div>
    </>
  );
}
