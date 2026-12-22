import { useRef } from "react";
import { Camera } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../lib/api";
import { keys } from "../lib/queries";
import { IMAGE_TYPES, imageProblem, withImage } from "../lib/upload";
import type { Me } from "../lib/types";
import { Avatar } from "./Avatar";
import { Spinner } from "./ui";

export function AvatarPicker({ me }: { me: Me }) {
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const upload = useMutation({
    mutationFn: async (file: File) => {
      const problem = imageProblem(file);
      if (problem) throw new Error(problem);
      return api.post<{ user: Me }>("/users/me/avatar", await withImage(file, "avatars"));
    },
    onSuccess: ({ user }) => {
      qc.setQueryData(keys.me, user);
      toast.success("Photo updated");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <button type="button" onClick={() => input.current?.click()} className="group relative rounded-full" aria-label="Change profile photo">
      <Avatar user={me} size="lg" />
      <span className="absolute inset-0 grid place-items-center rounded-full bg-black/40 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
        {upload.isPending ? <Spinner className="text-white" /> : <Camera className="size-6" />}
      </span>
      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload.mutate(f);
          e.target.value = "";
        }}
      />
    </button>
  );
}
