import { useEffect, useRef, useState, type DragEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { useCreatePost, useMe } from "../lib/queries";
import { cn } from "../lib/cn";
import { Avatar } from "./Avatar";
import { Button } from "./ui";

const MAX = 2000;
const MAX_IMAGE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** Write a post: text, an optional photo (picked, dropped or pasted), and a live character count. */
export function Composer({ onPosted, autoFocus }: { onPosted?: () => void; autoFocus?: boolean }) {
  const { data: me } = useMe();
  const create = useCreatePost();
  const [text, setText] = useState("");
  const [image, setImageState] = useState<{ file: File; url: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  const setImage = (file: File | null) =>
    setImageState((old) => {
      if (old) URL.revokeObjectURL(old.url);
      return file ? { file, url: URL.createObjectURL(file) } : null;
    });

  // Grow the box with the text instead of scrolling inside it.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`;
  }, [text]);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error("Images must be JPG, PNG, WebP or GIF");
    if (file.size > MAX_IMAGE) return toast.error("Images can be at most 5 MB");
    setImage(file);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files[0]);
  };

  const left = MAX - text.length;
  const canPost = (text.trim().length > 0 || !!image) && left >= 0 && !create.isPending;

  const submit = () => {
    if (!canPost) return;
    const form = new FormData();
    form.set("text", text.trim());
    if (image) form.set("image", image.file);
    create.mutate(form, {
      onSuccess: () => {
        setText("");
        setImage(null);
        toast.success("Posted");
        onPosted?.();
      },
      onError: (err) => toast.error(err.message),
    });
  };

  if (!me) return null;
  return (
    <div
      onDragOver={(e) => (e.preventDefault(), setDragging(true))}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn("surface rounded-2xl p-4 transition sm:p-5", dragging && "border-brand-500 ring-2 ring-brand-500/30")}
    >
      <div className="flex gap-3">
        <Avatar user={me} />
        <div className="min-w-0 flex-1">
          <label htmlFor="composer" className="sr-only">
            What's happening?
          </label>
          <textarea
            id="composer"
            ref={area}
            value={text}
            autoFocus={autoFocus}
            onChange={(e) => setText(e.target.value)}
            onPaste={(e) => pick([...e.clipboardData.files].find((f) => f.type.startsWith("image/")))}
            onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && submit()}
            placeholder="What's happening? Use #tags to join a topic"
            rows={2}
            className="w-full resize-none bg-transparent pt-2 text-[17px] placeholder:text-[var(--muted)] focus:outline-none"
          />
          {image && (
            <div className="relative mt-2 overflow-hidden rounded-xl border border-line">
              <img src={image.url} alt="Selected photo" className="max-h-80 w-full object-cover" />
              <button onClick={() => setImage(null)} className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white backdrop-blur hover:bg-black/80" aria-label="Remove photo">
                <X className="size-4" />
              </button>
            </div>
          )}
          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
            <button type="button" onClick={() => fileInput.current?.click()} className="rounded-full p-2 text-brand-600 hover:bg-brand-500/10 dark:text-brand-400" aria-label="Add a photo">
              <ImagePlus className="size-5" />
            </button>
            <input ref={fileInput} type="file" accept={TYPES.join(",")} className="hidden" onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ""))} />
            <span className={cn("ml-auto text-sm tabular-nums", left < 0 ? "text-red-500" : left < 100 ? "text-amber-500" : "text-muted")} aria-live="polite">
              {left < 200 ? left : ""}
            </span>
            <Button onClick={submit} disabled={!canPost} loading={create.isPending}>
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
