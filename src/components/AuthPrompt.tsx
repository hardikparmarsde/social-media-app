import { useCallback, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { Dialog } from "./Dialog";
import { Button } from "./ui";

import { AuthPromptContext as Ctx } from "../lib/authPrompt";

/** Signed-out visitors can look around; trying to act asks them to sign in, and brings them back after. */
export function AuthPromptProvider({ children }: { children: ReactNode }) {
  const [action, setAction] = useState<string | null>(null);
  const location = useLocation();
  const next = encodeURIComponent(location.pathname + location.search);
  return (
    <Ctx.Provider value={useCallback((a: string) => setAction(a), [])}>
      {children}
      <Dialog open={action !== null} onClose={() => setAction(null)} title="Join LinkSphere">
        <p className="text-muted">Create a free account to {action}, follow people and join the conversation.</p>
        <div className="mt-5 grid gap-2">
          <Link to={`/signup?next=${next}`} onClick={() => setAction(null)}>
            <Button className="w-full">Create account</Button>
          </Link>
          <Link to={`/login?next=${next}`} onClick={() => setAction(null)}>
            <Button variant="secondary" className="w-full">
              Sign in
            </Button>
          </Link>
        </div>
      </Dialog>
    </Ctx.Provider>
  );
}
