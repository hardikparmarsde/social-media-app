import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError, qs } from "./api";
import { withImage } from "./upload";
import type { Comment, Me, Notification, Page, Post, Profile, PublicUser } from "./types";

export const keys = {
  me: ["me"] as const,
  feed: (feed: string, tag?: string) => ["posts", "feed", feed, tag ?? ""] as const,
  userPosts: (username: string) => ["posts", "user", username] as const,
  post: (id: string) => ["post", id] as const,
  comments: (id: string) => ["comments", id] as const,
  profile: (username: string) => ["profile", username] as const,
  people: (username: string, which: string) => ["people", username, which] as const,
  notifications: ["notifications"] as const,
  unread: ["notifications", "unread"] as const,
  search: (q: string) => ["search", q] as const,
  suggestions: ["suggestions"] as const,
  tags: ["trending-tags"] as const,
};

// ─── Session ──────────────────────────────────────────────────────────────

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => {
      try {
        return (await api.get<{ user: Me }>("/auth/me")).user;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    staleTime: 5 * 60_000,
  });
}

/** After signing in or out, everything that depends on who you are is fetched again. */
export function useSession() {
  const qc = useQueryClient();
  return {
    signedIn: (user: Me) => {
      qc.setQueryData(keys.me, user);
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "me" });
    },
    signOut: async () => {
      await api.post("/auth/logout");
      qc.setQueryData(keys.me, null);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" });
    },
  };
}

// ─── Posts ────────────────────────────────────────────────────────────────

export function useFeed(feed: "all" | "following", tag?: string) {
  return useInfiniteQuery({
    queryKey: keys.feed(feed, tag),
    queryFn: ({ pageParam }) => api.get<Page<Post>>(`/posts${qs({ feed, tag, cursor: pageParam, limit: 10 })}`),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useUserPosts(username: string) {
  return useInfiniteQuery({
    queryKey: keys.userPosts(username),
    queryFn: ({ pageParam }) => api.get<Page<Post>>(`/users/${username}/posts${qs({ cursor: pageParam, limit: 10 })}`),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function usePost(id: string) {
  return useQuery({ queryKey: keys.post(id), queryFn: async () => (await api.get<{ post: Post }>(`/posts/${id}`)).post });
}

/** Puts a changed post into every list and page that shows it. */
function updatePostEverywhere(qc: QueryClient, id: string, change: (p: Post) => Post | null) {
  qc.setQueriesData<InfiniteData<Page<Post>>>({ queryKey: ["posts"] }, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((pg) => ({
            ...pg,
            items: pg.items.flatMap((p) => (p.id === id ? (change(p) ?? []) : [p])),
          })),
        }
      : data,
  );
  qc.setQueryData<Post>(keys.post(id), (p) => (p ? (change(p) ?? undefined) : p));
  qc.setQueriesData<{ users: Profile[]; posts: Post[] }>({ queryKey: ["search"] }, (data) =>
    data ? { ...data, posts: data.posts.flatMap((p) => (p.id === id ? (change(p) ?? []) : [p])) } : data,
  );
}

/** Likes show at once and are rolled back if the server says no. */
export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (post: Post) => api[post.likedByMe ? "delete" : "put"]<{ post: Post }>(`/posts/${post.id}/like`),
    onMutate: async (post) => {
      await qc.cancelQueries({ queryKey: ["posts"] });
      const liked = !post.likedByMe;
      updatePostEverywhere(qc, post.id, (p) => ({ ...p, likedByMe: liked, likeCount: Math.max(0, p.likeCount + (liked ? 1 : -1)) }));
      return { post };
    },
    onError: (err, _post, ctx) => {
      if (ctx) updatePostEverywhere(qc, ctx.post.id, () => ctx.post);
      toast.error(err.message);
    },
    onSuccess: ({ post }) => updatePostEverywhere(qc, post.id, () => post),
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ text, image }: { text: string; image?: File }) =>
      api.post<{ post: Post }>("/posts", image ? await withImage(image, "posts", { text }) : { text }),
    onSuccess: ({ post }) => {
      // Show the new post at the top of the feeds that are already loaded.
      qc.setQueriesData<InfiniteData<Page<Post>>>({ queryKey: ["posts"] }, (data) => {
        if (!data?.pages[0]) return data;
        const [first, ...rest] = data.pages;
        return { ...data, pages: [{ ...first, items: [post, ...first.items] }, ...rest] };
      });
      void qc.invalidateQueries({ queryKey: keys.me });
      void qc.invalidateQueries({ queryKey: keys.tags });
    },
  });
}

export function useEditPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) => api.patch<{ post: Post }>(`/posts/${id}`, { text }),
    onSuccess: ({ post }) => updatePostEverywhere(qc, post.id, () => post),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/posts/${id}`),
    onSuccess: (_r, id) => {
      updatePostEverywhere(qc, id, () => null);
      qc.removeQueries({ queryKey: keys.post(id) });
      void qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

// ─── Comments ─────────────────────────────────────────────────────────────

export function useComments(postId: string) {
  return useQuery({
    queryKey: keys.comments(postId),
    queryFn: async () => (await api.get<{ items: Comment[] }>(`/posts/${postId}/comments`)).items,
  });
}

export function useAddComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { text: string; parentId?: string | null }) => api.post<{ comment: Comment }>(`/posts/${postId}/comments`, body),
    onSuccess: ({ comment }) => {
      qc.setQueryData<Comment[]>(keys.comments(postId), (list) => [...(list ?? []), comment]);
      updatePostEverywhere(qc, postId, (p) => ({ ...p, commentCount: p.commentCount + 1 }));
    },
  });
}

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<{ deleted: number }>(`/comments/${id}`),
    onSuccess: ({ deleted }) => {
      void qc.invalidateQueries({ queryKey: keys.comments(postId) });
      updatePostEverywhere(qc, postId, (p) => ({ ...p, commentCount: Math.max(0, p.commentCount - deleted) }));
    },
  });
}

// ─── People ───────────────────────────────────────────────────────────────

export function useProfile(username: string) {
  return useQuery({ queryKey: keys.profile(username), queryFn: async () => (await api.get<{ user: Profile }>(`/users/${username}`)).user });
}

export function usePeople(username: string, which: "followers" | "following", enabled: boolean) {
  return useInfiniteQuery({
    queryKey: keys.people(username, which),
    queryFn: ({ pageParam }) => api.get<Page<PublicUser>>(`/users/${username}/${which}${qs({ cursor: pageParam, limit: 20 })}`),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
    enabled,
  });
}

/** Follow buttons in suggestion and search lists show the new state too. */
function setFollowingInLists(qc: QueryClient, username: string, follow: boolean) {
  const flip = (u: Profile) => (u.username === username ? { ...u, isFollowing: follow } : u);
  qc.setQueryData<Profile[]>(keys.suggestions, (list) => list?.map(flip));
  qc.setQueriesData<{ users: Profile[]; posts: Post[] }>({ queryKey: ["search"] }, (d) => (d ? { ...d, users: d.users.map(flip) } : d));
}

export function useFollow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ username, follow }: { username: string; follow: boolean }) =>
      api[follow ? "post" : "delete"]<{ user: Profile }>(`/users/${username}/follow`),
    onMutate: ({ username, follow }) => {
      const before = qc.getQueryData<Profile>(keys.profile(username));
      if (before) qc.setQueryData<Profile>(keys.profile(username), { ...before, isFollowing: follow, followerCount: before.followerCount + (follow ? 1 : -1) });
      setFollowingInLists(qc, username, follow);
      return { before, username, follow };
    },
    onError: (err, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.profile(ctx.username), ctx.before);
      if (ctx) setFollowingInLists(qc, ctx.username, !ctx.follow);
      toast.error(err.message);
    },
    onSuccess: ({ user }) => {
      qc.setQueryData(keys.profile(user.username!), user);
      void qc.invalidateQueries({ queryKey: keys.me });
      void qc.invalidateQueries({ queryKey: keys.feed("following") });
      void qc.invalidateQueries({ queryKey: ["people"] });
    },
  });
}

export function useSuggestions(enabled = true) {
  return useQuery({
    queryKey: keys.suggestions,
    queryFn: async () => (await api.get<{ users: Profile[] }>("/users/suggestions")).users,
    staleTime: 60_000,
    enabled,
  });
}

export function useTrendingTags() {
  return useQuery({
    queryKey: keys.tags,
    queryFn: async () => (await api.get<{ tags: Array<{ tag: string; count: number }> }>("/search/trending-tags")).tags,
    staleTime: 5 * 60_000,
  });
}

export function useSearch(q: string) {
  return useQuery({
    queryKey: keys.search(q),
    queryFn: () => api.get<{ users: Profile[]; posts: Post[] }>(`/search${qs({ q })}`),
    enabled: q.trim().length > 0,
  });
}

// ─── Notifications ────────────────────────────────────────────────────────

export function useUnreadCount(enabled: boolean) {
  return useQuery({
    queryKey: keys.unread,
    queryFn: async () => (await api.get<{ count: number }>("/notifications/unread-count")).count,
    enabled,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
}

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: keys.notifications,
    queryFn: ({ pageParam }) => api.get<Page<Notification>>(`/notifications${qs({ cursor: pageParam })}`),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/notifications/read"),
    onSuccess: () => qc.setQueryData(keys.unread, 0),
  });
}
