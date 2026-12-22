import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Heart, MessageCircle, MoreHorizontal, Pencil, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Post } from "../lib/types";
import { useDeletePost, useEditPost, useMe, useToggleLike } from "../lib/queries";
import { compact, fullDate, timeAgo } from "../lib/time";
import { cn } from "../lib/cn";
import { Avatar } from "./Avatar";
import { RichText } from "./RichText";
import { Dialog } from "./Dialog";
import { Button, Textarea } from "./ui";
import { useAuthPrompt } from "../lib/authPrompt";

export function PostCard({ post, linkToPost = true }: { post: Post; linkToPost?: boolean }) {
  const { data: me } = useMe();
  const navigate = useNavigate();
  const like = useToggleLike();
  const askToSignIn = useAuthPrompt();
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const mine = !!me && post.author?.id === me.id;
  const author = post.author ?? { id: "", name: "Deleted user", username: null, avatarUrl: null, bio: "" };
  const open = () => linkToPost && navigate(`/p/${post.id}`);

  const share = async () => {
    const url = `${location.origin}/p/${post.id}`;
    try {
      if (navigator.share) await navigator.share({ url, title: `${author.name} on LinkSphere` });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* the share sheet was closed */
    }
  };

  return (
    <article
      onClick={open}
      className={cn("surface rounded-2xl p-4 transition sm:p-5", linkToPost && "cursor-pointer hover:border-brand-200 dark:hover:border-brand-500/30")}
      aria-label={`Post by ${author.name}`}
    >
      <header className="flex items-start gap-3">
        <Link to={author.username ? `/u/${author.username}` : "#"} onClick={(e) => e.stopPropagation()}>
          <Avatar user={author} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <Link to={author.username ? `/u/${author.username}` : "#"} onClick={(e) => e.stopPropagation()} className="truncate font-semibold hover:underline">
              {author.name}
            </Link>
            {author.username && <span className="truncate text-sm text-muted">@{author.username}</span>}
            <span className="text-sm text-muted" aria-hidden>
              ·
            </span>
            <time dateTime={post.createdAt} title={fullDate(post.createdAt)} className="text-sm text-muted">
              {timeAgo(post.createdAt)}
            </time>
            {post.edited && <span className="text-xs text-muted">(edited)</span>}
          </div>
        </div>
        {mine && (
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setMenu((m) => !m)} className="-m-1.5 rounded-full p-1.5 text-muted hover:bg-[var(--surface-2)]" aria-label="Post options" aria-expanded={menu}>
              <MoreHorizontal className="size-5" />
            </button>
            {menu && (
              <div className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl py-1 shadow-lg surface" role="menu" onMouseLeave={() => setMenu(false)}>
                <button role="menuitem" className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-[var(--surface-2)]" onClick={() => (setMenu(false), setEditing(true))}>
                  <Pencil className="size-4" /> Edit
                </button>
                <button role="menuitem" className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-[var(--surface-2)]" onClick={() => (setMenu(false), setConfirmDelete(true))}>
                  <Trash2 className="size-4" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {post.text && (
        <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words">
          <RichText text={post.text} />
        </p>
      )}
      {post.imageUrl && (
        <div className="mt-3 overflow-hidden rounded-xl border border-line bg-[var(--surface-2)]">
          <img src={post.imageUrl} alt="" loading="lazy" className="max-h-[520px] w-full object-cover" />
        </div>
      )}

      <footer className="mt-3 -mb-1 flex items-center gap-1 text-muted" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => (me ? like.mutate(post) : askToSignIn("like posts"))}
          aria-pressed={post.likedByMe}
          aria-label={post.likedByMe ? "Unlike" : "Like"}
          className={cn(
            "group flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm transition hover:bg-rose-500/10 hover:text-rose-500",
            post.likedByMe && "text-rose-500",
          )}
        >
          <Heart className={cn("size-[18px] transition group-active:scale-125", post.likedByMe && "fill-current")} />
          <span className="tabular-nums">{post.likeCount > 0 ? compact(post.likeCount) : ""}</span>
        </button>
        <Link
          to={`/p/${post.id}#comments`}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm transition hover:bg-brand-500/10 hover:text-brand-600"
          aria-label={`${post.commentCount} comments`}
        >
          <MessageCircle className="size-[18px]" />
          <span className="tabular-nums">{post.commentCount > 0 ? compact(post.commentCount) : ""}</span>
        </Link>
        <button onClick={share} className="ml-auto rounded-full p-2 transition hover:bg-[var(--surface-2)]" aria-label="Share">
          <Share2 className="size-[18px]" />
        </button>
      </footer>

      <div onClick={(e) => e.stopPropagation()}>
        <EditDialog post={post} open={editing} onClose={() => setEditing(false)} />
        <DeleteDialog post={post} open={confirmDelete} onClose={() => setConfirmDelete(false)} />
      </div>
    </article>
  );
}

function EditDialog({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const [text, setText] = useState(post.text);
  const edit = useEditPost();
  return (
    <Dialog open={open} onClose={onClose} title="Edit post">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          edit.mutate({ id: post.id, text }, { onSuccess: () => (toast.success("Post updated"), onClose()), onError: (err) => toast.error(err.message) });
        }}
        className="space-y-4"
      >
        <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} maxLength={2000} aria-label="Post text" autoFocus />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={edit.isPending} disabled={!text.trim() && !post.imageUrl}>
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function DeleteDialog({ post, open, onClose }: { post: Post; open: boolean; onClose: () => void }) {
  const del = useDeletePost();
  const navigate = useNavigate();
  return (
    <Dialog open={open} onClose={onClose} title="Delete post?">
      <p className="text-muted">This removes the post with its likes and comments. You can't undo this.</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="danger"
          loading={del.isPending}
          onClick={() =>
            del.mutate(post.id, {
              onSuccess: () => {
                toast.success("Post deleted");
                onClose();
                if (location.pathname.startsWith("/p/")) navigate("/");
              },
              onError: (err) => toast.error(err.message),
            })
          }
        >
          Delete
        </Button>
      </div>
    </Dialog>
  );
}

export function PostSkeleton() {
  return (
    <div className="surface rounded-2xl p-5" aria-hidden>
      <div className="flex items-center gap-3">
        <div className="skeleton size-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-36 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton h-3.5 w-full rounded" />
        <div className="skeleton h-3.5 w-4/5 rounded" />
      </div>
    </div>
  );
}
