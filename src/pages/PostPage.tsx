import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { MessageCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAddComment, useComments, useDeleteComment, useMe, usePost } from "../lib/queries";
import type { Comment } from "../lib/types";
import { fullDate, timeAgo } from "../lib/time";
import { Avatar } from "../components/Avatar";
import { PageHeader } from "../components/Layout";
import { PostCard, PostSkeleton } from "../components/PostCard";
import { RichText } from "../components/RichText";
import { useAuthPrompt } from "../lib/authPrompt";
import { Button, EmptyState, Spinner, Textarea } from "../components/ui";

export function PostPage() {
  const id = useParams().id!;
  const post = usePost(id);
  const comments = useComments(id);
  const { data: me } = useMe();
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  // Replies grouped under the comment they answer.
  const children = useMemo(() => {
    const map = new Map<string | null, Comment[]>();
    for (const c of comments.data ?? []) map.set(c.parentId, [...(map.get(c.parentId) ?? []), c]);
    return map;
  }, [comments.data]);

  useEffect(() => {
    if (location.hash === "#comments" && comments.data) document.getElementById("comments")?.scrollIntoView({ behavior: "smooth" });
  }, [comments.data]);

  if (post.isError)
    return (
      <>
        <PageHeader title="Post" back />
        <EmptyState icon={<MessageCircle className="size-6" />} title="This post isn't here" action={<Link to="/"><Button>Back to the feed</Button></Link>}>
          It may have been deleted.
        </EmptyState>
      </>
    );

  return (
    <>
      <PageHeader title="Post" back />
      <div className="space-y-3 p-3 sm:p-4">
        {post.data ? <PostCard post={post.data} linkToPost={false} /> : <PostSkeleton />}
        <section id="comments" className="surface scroll-mt-20 rounded-2xl" aria-label="Comments">
          {me ? (
            <CommentForm postId={id} replyTo={replyTo} onDone={() => setReplyTo(null)} />
          ) : (
            <p className="border-b border-line p-4 text-sm text-muted">
              <Link to={`/login?next=/p/${id}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                Sign in
              </Link>{" "}
              to join the conversation.
            </p>
          )}
          {comments.isPending ? (
            <div className="flex justify-center p-8">
              <Spinner />
            </div>
          ) : (children.get(null) ?? []).length === 0 ? (
            <p className="p-8 text-center text-muted">No comments yet. Start the conversation.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {(children.get(null) ?? []).map((c) => (
                <Thread key={c.id} comment={c} children={children} postId={id} postAuthorId={post.data?.author?.id} onReply={setReplyTo} depth={0} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function CommentForm({ postId, replyTo, onDone }: { postId: string; replyTo: Comment | null; onDone: () => void }) {
  const [text, setText] = useState("");
  const add = useAddComment(postId);
  const { data: me } = useMe();
  return (
    <form
      className="flex gap-3 border-b border-line p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        add.mutate({ text: text.trim(), parentId: replyTo?.id ?? null }, { onSuccess: () => (setText(""), onDone()), onError: (err) => toast.error(err.message) });
      }}
    >
      {me && <Avatar user={me} size="sm" />}
      <div className="flex-1 space-y-2">
        {replyTo && (
          <div className="flex items-center justify-between rounded-lg bg-[var(--surface-2)] px-3 py-1.5 text-sm">
            <span>
              Replying to <b>{replyTo.author?.name ?? "comment"}</b>
            </span>
            <button type="button" onClick={onDone} className="text-muted hover:text-[var(--text)]">
              Cancel
            </button>
          </div>
        )}
        <Textarea
          id="comment"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && e.currentTarget.form?.requestSubmit()}
          rows={2}
          maxLength={1000}
          placeholder={replyTo ? "Write a reply" : "Add a comment"}
          aria-label={replyTo ? "Write a reply" : "Add a comment"}
          autoFocus={!!replyTo}
          key={replyTo?.id ?? "top"}
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={add.isPending} disabled={!text.trim()}>
            {replyTo ? "Reply" : "Comment"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Thread({
  comment,
  children,
  postId,
  postAuthorId,
  onReply,
  depth,
}: {
  comment: Comment;
  children: Map<string | null, Comment[]>;
  postId: string;
  postAuthorId?: string;
  onReply: (c: Comment) => void;
  depth: number;
}) {
  const { data: me } = useMe();
  const del = useDeleteComment(postId);
  const ask = useAuthPrompt();
  const replies = children.get(comment.id) ?? [];
  const canDelete = !!me && (comment.author?.id === me.id || postAuthorId === me.id);
  const author = comment.author ?? { id: "", name: "Deleted user", username: null, avatarUrl: null, bio: "" };
  return (
    <li className={depth === 0 ? "p-4" : "pt-4"}>
      <div className="flex gap-3">
        <Link to={author.username ? `/u/${author.username}` : "#"}>
          <Avatar user={author} size="sm" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm">
            <Link to={author.username ? `/u/${author.username}` : "#"} className="font-semibold hover:underline">
              {author.name}
            </Link>
            <time dateTime={comment.createdAt} title={fullDate(comment.createdAt)} className="text-muted">
              {timeAgo(comment.createdAt)}
            </time>
          </div>
          <p className="mt-0.5 text-[15px] whitespace-pre-wrap break-words">
            <RichText text={comment.text} />
          </p>
          <div className="mt-1 flex gap-3 text-sm text-muted">
            {depth < 4 && (
              <button onClick={() => (me ? onReply(comment) : ask("reply"))} className="font-medium hover:text-brand-600">
                Reply
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => del.mutate(comment.id, { onSuccess: () => toast.success(replies.length ? "Comment and replies deleted" : "Comment deleted") })}
                className="flex items-center gap-1 hover:text-red-600"
                aria-label="Delete comment"
              >
                <Trash2 className="size-3.5" /> Delete
              </button>
            )}
          </div>
          {replies.length > 0 && (
            <ul className="mt-1 border-l-2 border-line pl-4">
              {replies.map((r) => (
                <Thread key={r.id} comment={r} children={children} postId={postId} postAuthorId={postAuthorId} onReply={onReply} depth={depth + 1} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </li>
  );
}
