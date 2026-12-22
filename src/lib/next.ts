/** Where to go after signing in: only same-site paths, so ?next= can't send people to another site. */
export function safeNext(search = location.search): string {
  const next = new URLSearchParams(search).get("next") ?? "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
