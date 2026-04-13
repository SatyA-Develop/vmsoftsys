/**
 * Decode HTML entities in a string.
 * This should be used on the client side as it depends on DOMParser.
 */
export const decodeHTML = (html: string): string => {
  if (typeof document !== "undefined") {
    try {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const text = doc.documentElement.textContent || html;
      return text.replace(/\u00A0/g, " ");
    } catch (e) {
      // Fall through to regex
    }
  }
  // Server-side fallback using regex for common entities
  return html
    .replace(/&amp;/g, "&")
    .replace(/&#038;/g, "&") // Common WordPress entity
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&nbsp;/g, " ");
};

/**
 * Strips HTML tags from a string.
 */
export const stripTags = (html: string): string => {
  return html.replace(/<[^>]*>?/gm, "");
};

/**
 * Combines stripping tags and decoding HTML for a clean text excerpt.
 */
export const getCleanExcerpt = (html: string, limit: number = 150): string => {
  const clean = decodeHTML(stripTags(html));
  if (clean.length <= limit) return clean;
  return clean.substring(0, limit) + "...";
};
