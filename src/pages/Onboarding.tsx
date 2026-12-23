import { useState } from "react";
import { useNavigate } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, X } from "lucide-react";
import { api, ApiError } from "../lib/api";
import { keys, useMe, useSuggestions } from "../lib/queries";
import { useDebounced } from "../lib/useDebounced";
import type { Me } from "../lib/types";
import { Avatar } from "../components/Avatar";
import { AvatarPicker } from "../components/AvatarPicker";
import { FollowButton } from "../components/FollowButton";
import { Logo } from "../components/Logo";
import { Button, Field, Input, Textarea } from "../components/ui";

/** Two short steps after the first sign-in: who you are, then a few people to follow. */
export function Onboarding() {
  const { data: me } = useMe();
  const [step, setStep] = useState<1 | 2>(1);
  if (!me) return null;
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col px-5 py-8">
      <div className="flex items-center justify-between">
        <Logo />
        <span className="text-sm text-muted">Step {step} of 2</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
        <div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: step === 1 ? "50%" : "100%" }} />
      </div>
      {step === 1 ? <Profile me={me} onDone={() => setStep(2)} /> : <People />}
    </div>
  );
}

function Profile({ me, onDone }: { me: Me; onDone: () => void }) {
  const qc = useQueryClient();
  const [typed, setUsername] = useState<string | null>(me.username);
  const [name, setName] = useState(me.name);
  const [bio, setBio] = useState(me.bio);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const ideas = useQuery({ queryKey: ["username-ideas"], queryFn: () => api.get<{ ideas: string[] }>("/users/username-ideas") });
  const username = typed ?? ideas.data?.ideas[0] ?? "";
  const checked = useDebounced(username.trim().toLowerCase());
  const check = useQuery({
    queryKey: ["check-username", checked],
    queryFn: () => api.get<{ available: boolean; reason: string | null }>(`/users/check-username?username=${encodeURIComponent(checked)}`),
    enabled: checked.length > 0,
  });

  const current = checked === username.trim().toLowerCase();
  const ok = current && check.data?.available;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { user } = await api.patch<{ user: Me }>("/users/me", { username, name, bio });
      qc.setQueryData(keys.me, user);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? (err.fields.username ?? err.message) : "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {me.name.split(" ")[0]}!</h1>
        <p className="mt-1 text-muted">Choose how people will find you. You can change this later.</p>
      </div>
      <div className="flex items-center gap-4">
        <AvatarPicker me={me} />
        <p className="text-sm text-muted">{me.avatarUrl ? "Looking good. Click to change your photo." : "Add a photo so people recognise you."}</p>
      </div>
      <Field
        label="Username"
        htmlFor="username"
        error={error ?? (current && check.data && !check.data.available ? (check.data.reason ?? "Not available") : undefined)}
        hint={ok ? `${location.host}/u/${checked}` : "Letters, numbers and _ only."}
      >
        <div className="relative">
          <span className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">@</span>
          <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="pr-10 pl-8" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={20} />
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            {checked && (check.isFetching || !current) ? (
              <Loader2 className="size-4 animate-spin text-muted" />
            ) : ok ? (
              <Check className="size-4 text-emerald-500" aria-label="Available" />
            ) : checked && check.data ? (
              <X className="size-4 text-red-500" aria-label="Not available" />
            ) : null}
          </span>
        </div>
      </Field>
      {ideas.data && ideas.data.ideas.length > 0 && (
        <div className="-mt-3 flex flex-wrap gap-2">
          {ideas.data.ideas.map((i) => (
            <button type="button" key={i} onClick={() => setUsername(i)} className="rounded-full bg-[var(--surface-2)] px-3 py-1 text-sm hover:bg-brand-500/10 hover:text-brand-600">
              @{i}
            </button>
          ))}
        </div>
      )}
      <Field label="Name" htmlFor="name">
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      </Field>
      <Field label="Bio" htmlFor="bio" hint={`${160 - bio.length} characters left`}>
        <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={160} placeholder="What are you into?" />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={saving} disabled={!ok || !name.trim()}>
        Continue
      </Button>
    </form>
  );
}

function People() {
  const navigate = useNavigate();
  const people = useSuggestions().data ?? [];
  return (
    <div className="mt-10">
      <h1 className="text-2xl font-bold">Follow a few people</h1>
      <p className="mt-1 text-muted">Their posts show up in your Following feed.</p>
      <ul className="mt-6 space-y-2">
        {people.map((u) => (
          <li key={u.id} className="flex items-center gap-3 rounded-2xl p-3 surface">
            <Avatar user={u} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{u.name}</div>
              <div className="truncate text-sm text-muted">{u.bio || `@${u.username}`}</div>
            </div>
            <FollowButton username={u.username!} isFollowing={u.isFollowing} />
          </li>
        ))}
        {people.length === 0 && <li className="text-muted">No suggestions yet: you're one of the first here.</li>}
      </ul>
      <Button size="lg" className="mt-8 w-full" onClick={() => navigate("/", { replace: true })}>
        Go to my feed
      </Button>
    </div>
  );
}
