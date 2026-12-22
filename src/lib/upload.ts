import { api } from "./api";

/** Cloudinary's free plan takes images up to 10 MB. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** A reason the file can't be used, or null when it's fine. */
export function imageProblem(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Images must be JPG, PNG, WebP or GIF";
  if (file.size > MAX_IMAGE_BYTES) return "Images can be at most 10 MB";
  return null;
}

type DirectUpload = { url: string; fields: Record<string, string>; maxBytes: number };

/**
 * The request body for a form with a photo. When the server hands out a signed upload, the photo goes
 * straight from the browser to the image host and only its link is sent to the API. Otherwise (local
 * development) the file itself is sent to the API.
 */
export async function withImage(file: File, folder: "posts" | "avatars", fields: Record<string, string> = {}) {
  const { direct } = await api.post<{ direct: DirectUpload | null }>("/images/sign", { folder });
  if (!direct) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.set(k, v);
    form.set("image", file);
    return form;
  }
  const upload = new FormData();
  for (const [k, v] of Object.entries(direct.fields)) upload.set(k, v);
  upload.set("file", file);
  const res = await fetch(direct.url, { method: "POST", body: upload });
  const body = (await res.json().catch(() => null)) as { secure_url?: string; error?: { message?: string } } | null;
  if (!res.ok || !body?.secure_url) throw new Error(body?.error?.message ?? "The photo didn't upload. Please try again.");
  return { ...fields, imageUrl: body.secure_url };
}
