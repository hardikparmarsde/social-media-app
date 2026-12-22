import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useMe } from "../lib/queries";
import { Spinner } from "./ui";
import { safeNext } from "../lib/next";

function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <Spinner className="size-7" />
    </div>
  );
}

/** Pages for signed-in users. New accounts finish onboarding first. */
export function RequireAuth({ children, allowOnboarding = false }: { children: ReactNode; allowOnboarding?: boolean }) {
  const { data: me, isPending } = useMe();
  const location = useLocation();
  if (isPending) return <Loading />;
  if (!me) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (me.needsOnboarding && !allowOnboarding) return <Navigate to="/onboarding" replace />;
  return children;
}

/** Sign-in pages: signed-in users go on to where they were heading. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { data: me, isPending } = useMe();
  if (isPending) return <Loading />;
  if (me) return <Navigate to={me.needsOnboarding ? "/onboarding" : safeNext()} replace />;
  return children;
}

/** Anyone can browse; a signed-in user who hasn't picked a username is sent to onboarding. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  if (me?.needsOnboarding) return <Navigate to="/onboarding" replace />;
  return children;
}
