import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { Bell, Home, LogOut, PenSquare, Search, Settings, User } from "lucide-react";
import { toast } from "sonner";
import { useMe, useSession, useSuggestions, useTrendingTags, useUnreadCount } from "../lib/queries";
import { cn } from "../lib/cn";
import { compact } from "../lib/time";
import { Avatar } from "./Avatar";
import { Logo } from "./Logo";
import { Composer } from "./Composer";
import { Dialog } from "./Dialog";
import { FollowButton } from "./FollowButton";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui";

function useNav() {
  const { data: me } = useMe();
  const unread = useUnreadCount(!!me).data ?? 0;
  return [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/search", label: "Search", icon: Search },
    ...(me
      ? [
          { to: "/notifications", label: "Notifications", icon: Bell, badge: unread },
          { to: `/u/${me.username}`, label: "Profile", icon: User },
          { to: "/settings", label: "Settings", icon: Settings },
        ]
      : []),
  ];
}

function Badge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="absolute -top-1 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-semibold text-white" aria-label={`${count} unread`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}

function Sidebar({ onCompose }: { onCompose: () => void }) {
  const { data: me } = useMe();
  const session = useSession();
  const navigate = useNavigate();
  const nav = useNav();
  return (
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col items-center py-5 md:flex xl:w-64 xl:items-stretch xl:px-4">
      <div className="mb-6 px-2">
        <span className="xl:hidden">
          <Logo withText={false} />
        </span>
        <span className="hidden xl:block">
          <Logo />
        </span>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Main">
        {nav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn("flex items-center gap-4 rounded-full p-3 text-[17px] transition hover:bg-[var(--surface-2)] xl:px-4", isActive && "font-semibold text-brand-600 dark:text-brand-400")
            }
            aria-label={label}
          >
            <span className="relative">
              <Icon className="size-6" />
              <Badge count={badge} />
            </span>
            <span className="hidden xl:inline">{label}</span>
          </NavLink>
        ))}
      </nav>
      {me ? (
        <Button size="lg" className="mt-5 w-12 px-0 xl:w-full" onClick={onCompose} aria-label="New post">
          <PenSquare className="size-5 xl:hidden" />
          <span className="hidden xl:inline">New post</span>
        </Button>
      ) : (
        <div className="mt-5 hidden flex-col gap-2 xl:flex">
          <Link to="/signup">
            <Button className="w-full">Create account</Button>
          </Link>
          <Link to="/login">
            <Button variant="secondary" className="w-full">
              Sign in
            </Button>
          </Link>
        </div>
      )}
      <div className="mt-auto flex flex-col items-center gap-2 xl:items-stretch">
        <ThemeToggle />
        {me && (
          <div className="flex items-center gap-3 rounded-full p-2 xl:pr-3">
            <Avatar user={me} size="sm" />
            <div className="hidden min-w-0 flex-1 xl:block">
              <div className="truncate text-sm font-semibold">{me.name}</div>
              <div className="truncate text-sm text-muted">@{me.username}</div>
            </div>
            <button
              onClick={async () => {
                await session.signOut();
                toast.success("Signed out");
                navigate("/");
              }}
              className="hidden rounded-full p-2 text-muted hover:bg-[var(--surface-2)] xl:block"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function MobileBar({ onCompose }: { onCompose: () => void }) {
  const { data: me } = useMe();
  const nav = useNav().filter((n) => n.label !== "Settings");
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-[var(--bg)]/80 px-4 backdrop-blur-lg md:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {me ? (
            <Link to="/settings" aria-label="Settings">
              <Avatar user={me} size="sm" />
            </Link>
          ) : (
            <Link to="/login">
              <Button size="sm">Sign in</Button>
            </Link>
          )}
        </div>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-line bg-[var(--bg)]/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden" aria-label="Main">
        {nav.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => cn("relative rounded-full p-3", isActive ? "text-brand-600 dark:text-brand-400" : "text-muted")}>
            <span className="relative">
              <Icon className="size-6" />
              <Badge count={badge} />
            </span>
          </NavLink>
        ))}
      </nav>
      {me && (
        <button onClick={onCompose} className="fixed right-4 bottom-20 z-30 grid size-14 place-items-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 md:hidden" aria-label="New post">
          <PenSquare className="size-6" />
        </button>
      )}
    </>
  );
}

function RightRail() {
  const { data: me } = useMe();
  const tags = useTrendingTags().data ?? [];
  const people = useSuggestions().data ?? [];
  return (
    <aside className="sticky top-0 hidden h-dvh w-80 shrink-0 space-y-4 overflow-y-auto py-5 pl-6 lg:block">
      {!me && (
        <div className="overflow-hidden rounded-2xl p-5 text-white brand-gradient">
          <h2 className="text-lg font-semibold">New to LinkSphere?</h2>
          <p className="mt-1 text-sm text-white/85">Share posts and photos, follow people, and get notified when they reply.</p>
          <Link to="/signup">
            <Button variant="secondary" className="mt-4 w-full border-0 bg-white text-zinc-900 hover:bg-white/90">
              Create account
            </Button>
          </Link>
        </div>
      )}
      {tags.length > 0 && (
        <section className="surface rounded-2xl p-4" aria-labelledby="trending">
          <h2 id="trending" className="px-1 pb-2 font-semibold">
            Trending
          </h2>
          <ul>
            {tags.map((t) => (
              <li key={t.tag}>
                <Link to={`/tag/${encodeURIComponent(t.tag)}`} className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-[var(--surface-2)]">
                  <span className="font-medium">#{t.tag}</span>
                  <span className="text-sm text-muted">{compact(t.count)} {t.count === 1 ? "post" : "posts"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {people.length > 0 && (
        <section className="surface rounded-2xl p-4" aria-labelledby="who">
          <h2 id="who" className="px-1 pb-2 font-semibold">
            Who to follow
          </h2>
          <ul className="space-y-1">
            {people.map((u) => (
              <li key={u.id}>
                <Link to={`/u/${u.username}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-[var(--surface-2)]">
                  <Avatar user={u} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{u.name}</div>
                    <div className="truncate text-sm text-muted">@{u.username}</div>
                  </div>
                  <FollowButton username={u.username!} isFollowing={u.isFollowing} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="px-2 text-xs text-muted">
        LinkSphere · built by{" "}
        <a href="https://github.com/hardikparmarsde" className="hover:underline">
          Hardik Parmar
        </a>
        {" · "}
        <Link to="/privacy" className="hover:underline">Privacy</Link>
        {" · "}
        <Link to="/terms" className="hover:underline">Terms</Link>
      </p>
    </aside>
  );
}

export function Layout() {
  const [composing, setComposing] = useState(false);
  return (
    <div className="mx-auto flex max-w-7xl justify-center md:px-4">
      <Sidebar onCompose={() => setComposing(true)} />
      <div className="min-w-0 flex-1 md:max-w-[620px] md:border-x md:border-line">
        <MobileBar onCompose={() => setComposing(true)} />
        <main className="min-h-dvh pb-24 md:pb-10">
          <Outlet />
        </main>
      </div>
      <RightRail />
      <Dialog open={composing} onClose={() => setComposing(false)} title="New post">
        <div className="-m-5 [&>div]:rounded-none [&>div]:border-0">
          <Composer autoFocus onPosted={() => setComposing(false)} />
        </div>
      </Dialog>
    </div>
  );
}

/** A page title bar that stays at the top while scrolling. */
export function PageHeader({ title, children, back }: { title: string; children?: React.ReactNode; back?: boolean }) {
  const navigate = useNavigate();
  return (
    <div className="sticky top-14 z-20 border-b border-line bg-[var(--bg)]/80 backdrop-blur-lg md:top-0">
      <div className="flex h-14 items-center gap-3 px-4">
        {back && (
          <button onClick={() => (history.length > 1 ? navigate(-1) : navigate("/"))} className="-ml-2 rounded-full p-2 hover:bg-[var(--surface-2)]" aria-label="Back">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <h1 className="text-lg font-bold">{title}</h1>
      </div>
      {children}
    </div>
  );
}
