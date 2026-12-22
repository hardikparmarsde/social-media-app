export interface PublicUser {
  id: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  bio: string;
}

export interface Profile extends PublicUser {
  followerCount: number;
  followingCount: number;
  postCount: number;
  joinedAt: string | null;
  /** null when it's you, or when you're signed out. */
  isFollowing: boolean | null;
}

export interface Me extends Profile {
  email: string;
  hasGoogle: boolean;
  needsOnboarding: boolean;
}

export interface Post {
  id: string;
  author: PublicUser | null;
  text: string;
  imageUrl: string | null;
  tags: string[];
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  createdAt: string;
  edited: boolean;
}

export interface Comment {
  id: string;
  parentId: string | null;
  author: PublicUser | null;
  text: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "reply" | "follow";
  actor: PublicUser;
  post: { id: string; text: string; imageUrl: string | null } | null;
  read: boolean;
  createdAt: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}
