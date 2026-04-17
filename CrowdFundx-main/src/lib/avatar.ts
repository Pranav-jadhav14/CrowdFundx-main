/** Served from /public — never empty, safe for `<img src={...} />`. */
export const DEFAULT_AVATAR_SRC = "/avatar-placeholder.svg";

export const DEFAULT_IMAGE_SRC = "/image-placeholder.svg";

/**
 * Returns a usable image URL or the default profile placeholder.
 * Avoids passing "" to `src` (React warns and browsers may refetch the page).
 */
export function avatarSrc(url: string | undefined | null): string {
  const s = typeof url === "string" ? url.trim() : "";
  return s !== "" ? s : DEFAULT_AVATAR_SRC;
}

/** For thumbnails / media fields (portfolio, etc.). */
export function imageSrc(url: string | undefined | null): string {
  const s = typeof url === "string" ? url.trim() : "";
  return s !== "" ? s : DEFAULT_IMAGE_SRC;
}
