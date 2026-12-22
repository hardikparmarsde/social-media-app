import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { api } from "../lib/api";
import { useSession } from "../lib/queries";
import type { Me } from "../lib/types";

export const googleEnabled = !!import.meta.env.VITE_GOOGLE_CLIENT_ID;

/** Google's own button. Its ID token is checked by the API, which then starts a session. */
export function GoogleButton({ onSignedIn, text = "continue_with" }: { onSignedIn: (user: Me) => void; text?: "continue_with" | "signup_with" | "signin_with" }) {
  const session = useSession();
  if (!googleEnabled) return null;
  return (
    <div className="flex justify-center [color-scheme:light]">
      <GoogleLogin
        text={text}
        shape="pill"
        size="large"
        width="320"
        onSuccess={async ({ credential }) => {
          if (!credential) return toast.error("Google didn't send an account. Please try again.");
          try {
            const { user } = await api.post<{ user: Me }>("/auth/google", { credential });
            session.signedIn(user);
            onSignedIn(user);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Google sign-in failed");
          }
        }}
        onError={() => toast.error("Google sign-in was cancelled or failed")}
      />
    </div>
  );
}
