import { useState } from "react";
import { useFollow, useMe } from "../lib/queries";
import { Button } from "./ui";
import { useAuthPrompt } from "../lib/authPrompt";

/** "Follow", or "Following" that turns into "Unfollow" on hover. */
export function FollowButton({ username, isFollowing, size = "sm" }: { username: string; isFollowing: boolean | null; size?: "sm" | "md" }) {
  const { data: me } = useMe();
  const follow = useFollow();
  const ask = useAuthPrompt();
  const [hover, setHover] = useState(false);
  if (me?.username === username) return null;
  const following = !!isFollowing;
  return (
    <Button
      size={size}
      variant={following ? "secondary" : "primary"}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!me) return ask(`follow @${username}`);
        follow.mutate({ username, follow: !following });
      }}
      className={following && hover ? "border-red-300 text-red-600 dark:border-red-500/40" : undefined}
      aria-pressed={following}
    >
      {following ? (hover ? "Unfollow" : "Following") : "Follow"}
    </Button>
  );
}
