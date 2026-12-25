/** Embeddable URL for a YouTube link, or null if it is not one. */
export function youtubeEmbed(url: string): string | null {
  const match = /^https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}
