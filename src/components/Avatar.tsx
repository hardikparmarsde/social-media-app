import { useState } from "react";
import { cn } from "../lib/cn";

const sizes = { xs: "size-6 text-[10px]", sm: "size-9 text-sm", md: "size-11 text-base", lg: "size-20 text-2xl", xl: "size-28 text-4xl" };
const tints = ["bg-violet-500", "bg-indigo-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-fuchsia-500", "bg-cyan-500"];

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase() || "?";
}

/** A photo, or coloured initials when there's no photo or it fails to load. */
export function Avatar({ user, size = "md", className }: { user: { name: string; avatarUrl: string | null }; size?: keyof typeof sizes; className?: string }) {
  const [failed, setFailed] = useState(false);
  const tint = tints[[...user.name].reduce((a, c) => a + c.charCodeAt(0), 0) % tints.length];
  if (user.avatarUrl && !failed) {
    return (
      <img
        src={user.avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn("shrink-0 rounded-full object-cover ring-1 ring-black/5", sizes[size], className)}
      />
    );
  }
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-full font-semibold text-white", tint, sizes[size], className)}>
      {initials(user.name)}
    </span>
  );
}
