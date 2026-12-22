import { useEffect } from "react";
import { Link } from "react-router";
import { Bell, Heart, MessageCircle, Reply, UserPlus } from "lucide-react";
import { useMarkRead, useNotifications } from "../lib/queries";
import type { Notification } from "../lib/types";
import { cn } from "../lib/cn";
import { timeAgo } from "../lib/time";
import { Avatar } from "../components/Avatar";
import { InfiniteList } from "../components/InfiniteList";
import { PageHeader } from "../components/Layout";
import { EmptyState, Spinner } from "../components/ui";

const kinds = {
  like: { icon: Heart, text: "liked your post", tint: "text-rose-500 bg-rose-500/10" },
  comment: { icon: MessageCircle, text: "commented on your post", tint: "text-brand-600 bg-brand-500/10" },
  reply: { icon: Reply, text: "replied to your comment", tint: "text-sky-500 bg-sky-500/10" },
  follow: { icon: UserPlus, text: "followed you", tint: "text-emerald-500 bg-emerald-500/10" },
} as const;

export function Notifications() {
  const q = useNotifications();
  const markRead = useMarkRead();
  // Opening the page counts as reading everything on it.
  const { mutate } = markRead;
  useEffect(() => {
    if (q.data?.pages[0]?.items.some((n) => !n.read)) mutate();
  }, [q.data, mutate]);
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <>
      <PageHeader title="Notifications" />
      {q.isPending ? (
        <div className="flex justify-center p-10">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<Bell className="size-6" />} title="Nothing yet">
          When someone likes, comments on or follows you, you'll see it here.
        </EmptyState>
      ) : (
        <InfiniteList hasNextPage={q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={q.fetchNextPage}>
          <ul className="divide-y divide-[var(--border)]">
            {items.map((n) => (
              <Item key={n.id} n={n} />
            ))}
          </ul>
        </InfiniteList>
      )}
    </>
  );
}

function Item({ n }: { n: Notification }) {
  const k = kinds[n.type];
  const href = n.type === "follow" ? `/u/${n.actor.username}` : `/p/${n.post?.id}${n.type === "like" ? "" : "#comments"}`;
  return (
    <li>
      <Link to={href} className={cn("flex gap-3 px-4 py-4 transition hover:bg-[var(--surface-2)]", !n.read && "bg-brand-500/[0.04]")}>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", k.tint)}>
          <k.icon className={cn("size-[18px]", n.type === "like" && "fill-current")} />
        </span>
        <div className="min-w-0 flex-1">
          <Avatar user={n.actor} size="sm" />
          <p className="mt-2">
            <b>{n.actor.name}</b> {k.text} <span className="text-muted">· {timeAgo(n.createdAt)}</span>
          </p>
          {n.post?.text && <p className="mt-1 truncate text-muted">{n.post.text}</p>}
        </div>
        {!n.read && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />}
      </Link>
    </li>
  );
}
