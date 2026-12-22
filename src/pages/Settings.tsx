import { useState } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "../lib/api";
import { keys, useMe, useSession } from "../lib/queries";
import type { Me } from "../lib/types";
import { AvatarPicker } from "../components/AvatarPicker";
import { PageHeader } from "../components/Layout";
import { ThemeToggle } from "../components/ThemeToggle";
import { Button, Card, Field, Input, Textarea } from "../components/ui";

export function Settings() {
  const { data: me } = useMe();
  if (!me) return null;
  return <SettingsForm me={me} />;
}

function SettingsForm({ me }: { me: Me }) {
  const qc = useQueryClient();
  const session = useSession();
  const navigate = useNavigate();
  const [name, setName] = useState(me.name);
  const [username, setUsername] = useState(me.username ?? "");
  const [bio, setBio] = useState(me.bio);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const changed = name !== me.name || username !== me.username || bio !== me.bio;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const { user } = await api.patch<{ user: Me }>("/users/me", { name, username, bio });
      qc.setQueryData(keys.me, user);
      void qc.invalidateQueries({ queryKey: ["posts"] });
      toast.success("Profile saved");
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
      else toast.error(err instanceof Error ? err.message : "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" />
      <div className="space-y-4 p-3 sm:p-4">
        <Card className="p-5">
          <h2 className="font-semibold">Profile</h2>
          <form onSubmit={save} className="mt-4 space-y-4">
            <div className="flex items-center gap-4">
              <AvatarPicker me={me} />
              <p className="text-sm text-muted">Click your photo to change it. JPG, PNG, WebP or GIF, up to 5 MB.</p>
            </div>
            <Field label="Name" htmlFor="name" error={errors.name}>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
            </Field>
            <Field label="Username" htmlFor="username" error={errors.username}>
              <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} autoCapitalize="none" spellCheck={false} />
            </Field>
            <Field label="Bio" htmlFor="bio" error={errors.bio} hint={`${160 - bio.length} characters left`}>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={160} />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" loading={saving} disabled={!changed}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Account</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Email</dt>
              <dd className="truncate">{me.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Google</dt>
              <dd>{me.hasGoogle ? "Connected" : "Not connected"}</dd>
            </div>
          </dl>
          <div className="mt-4 -ml-2.5">
            <ThemeToggle withLabel />
          </div>
          <Button
            variant="secondary"
            className="mt-3 w-full text-red-600"
            onClick={async () => {
              await session.signOut();
              toast.success("Signed out");
              navigate("/");
            }}
          >
            <LogOut className="size-4" /> Sign out
          </Button>
        </Card>
      </div>
    </>
  );
}
