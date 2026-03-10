/**
 * PATHS UTILITY — Single Source of Truth for Asset/URL Paths
 * ============================================================
 * This module is the ONLY place path logic lives.
 *
 * HOW TO UPDATE THE URL IN FUTURE:
 *   1. Open .env
 *   2. Change NEXT_PUBLIC_BASE_PATH=/vmsoftsys  →  NEXT_PUBLIC_BASE_PATH=/new-path
 *   3. Run: npm run build
 *   Done. Nothing else needs to change.
 *
 * RULES FOR DEVS:
 *   - Next.js <Image src="/logo.png">  →  works automatically (basePath is applied by Next.js)
 *   - Next.js <Link href="/about">      →  works automatically (basePath is applied by Next.js)
 *   - Raw <img src="...">              →  use  assetUrl('/logo.png')
 *   - Raw <link href="...">            →  use  assetUrl('/favicon.png')
 *   - CSS url('...')  in JSX strings   →  use  assetUrl('/vmsoftsys/images/arrow.svg')
 *   - innerHTML / string templates     →  use  assetUrl('/logo.png')
 */

/** The subdirectory the app lives in, e.g. "/vmsoftsys". Empty string if at root. */
export const basePath: string = process.env.NEXT_PUBLIC_BASE_PATH || "";

/**
 * Prepends the basePath to a public-folder asset path.
 *
 * @param path  Must start with "/", e.g. "/logo.png" or "/vmsoftsys/images/hero/slider-1.jpg"
 * @returns     Full prefixed path, e.g. "/vmsoftsys/logo.png"
 *
 * @example
 *   assetUrl('/logo.png')              // → '/vmsoftsys/logo.png'
 *   assetUrl('/vmsoftsys/images/arrows/left.svg')// → '/vmsoftsys/vmsoftsys/images/arrows/left.svg'
 */
export function assetUrl(path: string): string {
  if (!path.startsWith("/")) {
    // Already an absolute URL (http/https) or relative path — return as-is
    return path;
  }

  // If basePath is set and the path already starts with it, don't prepend it again
  if (basePath && path.startsWith(basePath)) {
    return path;
  }

  return `${basePath}${path}`;
}
