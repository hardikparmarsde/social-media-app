import { useState } from "react";
import { Link, useParams } from "react-router";
import { CalendarDays, PenLine, UserX } from "lucide-react";
import { useMe, usePeople, useProfile, useUserPosts } from "../lib/queries";
import { compact } from "../lib/time";
import { Avatar } from "../components/Avatar";
import { Dialog } from "../components/Dialog";
import { Feed } from "../components/Feed";
import { FollowButton } from "../components/FollowButton";
import { InfiniteList } from "../components/InfiniteList";
import { PageHeader } from "../components/Layout";
import { Button, EmptyState, Spinner } from "../components/ui";

export function ProfilePage() {
  const username = (useParams().username ?? "").toLowerCase();
  const profile = useProfile(username);
  const posts = useUserPosts(username);
  const { data: me } = useMe();
  const [list, setList] = useState<"followers" | "following" | null>(null);
  const isMe = me?.username === username;

  if (profile.isError)
    return (
      <>
        <PageHeader title="Profile" back />
        <EmptyState icon={<UserX className="size-6" />} title="This account doesn't exist" action={<Link to="/search"><Button>Search for people</Button></Link>}>
          Check the username and try again.
        </EmptyState>
      </>
    );
  const u = profile.data;
  return (
    <>
      <PageHeader title={u?.name ?? "Profile"} back />
      <div className="h-32 brand-gradient sm:h-40" />
      <div className="px-4 pb-4">
        <div className="-mt-12 flex items-end justify-between">
          {u ? <Avatar user={u} size="xl" className="ring-4 ring-[var(--bg)]" /> : <div className="skeleton size-28 rounded-full ring-4 ring-[var(--bg)]" />}
          {u &&
            (isMe ? (
              <Link to="/settings">
                <Button variant="secondary">
                  <PenLine className="size-4" /> Edit profile
                </Button>
              </Link>
            ) : (
              <FollowButton username={username} isFollowing={u.isFollowing} size="md" />
            ))}
        </div>
        {u ? (
          <div className="mt-3">
            <h2 className="text-xl font-bold">{u.name}</h2>
            <p className="text-muted">@{u.username}</p>
            {u.bio && <p className="mt-3 whitespace-pre-wrap">{u.bio}</p>}
            {u.joinedAt && (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                <CalendarDays className="size-4" /> Joined {new Date(u.joinedAt).toLocaleDateString("en", { month: "long", year: "numeric" })}
              </p>
            )}
            <div className="mt-3 flex gap-5 text-sm">
              <button onClick={() => setList("following")} className="hover:underline">
                <b>{compact(u.followingCount)}</b> <span className="text-muted">Following</span>
              </button>
              <button onClick={() => setList("followers")} className="hover:underline">
                <b>{compact(u.followerCount)}</b> <span className="text-muted">{u.followerCount === 1 ? "Follower" : "Followers"}</span>
              </button>
              <span>
                <b>{compact(u.postCount)}</b> <span className="text-muted">{u.postCount === 1 ? "Post" : "Posts"}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            <div className="skeleton h-5 w-40 rounded" />
            <div className="skeleton h-4 w-24 rounded" />
          </div>
        )}
      </div>
      <div className="border-t border-line p-3 sm:p-4">
        <Feed
          query={posts}
          empty={
            <EmptyState icon={<PenLine className="size-6" />} title={isMe ? "You haven't posted yet" : "No posts yet"}>
              {isMe ? "Share what you're working on." : `When @${username} posts, it'll show up here.`}
            </EmptyState>
          }
        />
      </div>
      <Dialog open={list !== null} onClose={() => setList(null)} title={list === "followers" ? "Followers" : "Following"}>
        {list && <PeopleList username={username} which={list} onPick={() => setList(null)} />}
      </Dialog>
    </>
  );
}

function PeopleList({ username, which, onPick }: { username: string; which: "followers" | "following"; onPick: () => void }) {
  const q = usePeople(username, which, true);
  if (q.isPending) return <div className="flex justify-center py-6"><Spinner /></div>;
  const people = q.data?.pages.flatMap((p) => p.items) ?? [];
  if (people.length === 0) return <p className="py-6 text-center text-muted">{which === "followers" ? "No followers yet." : "Not following anyone yet."}</p>;
  return (
    <InfiniteList hasNextPage={q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={q.fetchNextPage}>
      <ul className="-mx-2 space-y-1">
        {people.map((p) => (
          <li key={p.id}>
            <Link to={`/u/${p.username}`} onClick={onPick} className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface-2)]">
              <Avatar user={p} size="sm" />
              <div className="min-w-0">
                <div className="truncate font-semibold">{p.name}</div>
                <div className="truncate text-sm text-muted">@{p.username}</div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </InfiniteList>
  );
}
