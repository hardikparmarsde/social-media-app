import { Link } from "react-router";

export function Logo({ withText = true }: { withText?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight" aria-label="LinkSphere home">
      <img src="/favicon.svg" alt="" className="size-8 rounded-lg" />
      {withText && <span className="text-lg">LinkSphere</span>}
    </Link>
  );
}
