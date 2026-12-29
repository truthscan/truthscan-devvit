/** Pure helpers: pick the image to check, and turn a TruthScan response into a comment. */

const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff', '.avif'];

/** The post's own image URL, or null when the post is not a single-image post. */
export function imageUrlFromPost(post: { url?: string }): string | null {
  let parsed: URL;
  try {
    parsed = new URL(post.url ?? '');
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  const path = parsed.pathname.toLowerCase();
  return IMAGE_EXTS.some((ext) => path.endsWith(ext)) ? parsed.toString() : null;
}

// Every label the TruthScan image API documents for `final_result`.
const HEADLINES: Record<string, string> = {
  'ai generated': '🧠 **Likely AI-generated**',
  real: '📷 **Likely real (not AI-generated)**',
  'ai edited': '🧠 **Likely edited with AI**',
  'digitally edited': '🖌️ **Likely digitally edited**',
};

/**
 * Comment text for a finished detection, or null when there is no clear verdict.
 *
 * Uses `final_result` + `final_label_confidence`. The API docs say not to decide
 * on `result`: it is only the first-stage AI score and ignores edited images.
 */
export function formatReply(response: Record<string, unknown>): string | null {
  const details = (response.result_details ?? {}) as Record<string, unknown>;
  const label = details.final_result ?? response.final_result;
  const headline = typeof label === 'string' ? HEADLINES[label.trim().toLowerCase()] : undefined;
  if (!headline) return null;

  const confidence = details.final_label_confidence ?? response.final_label_confidence;
  const suffix =
    typeof confidence === 'number' && Number.isFinite(confidence)
      ? ` (${Math.round(confidence)}% confidence)`
      : '';

  return (
    `${headline}${suffix}\n\n` +
    `_AI detection can be wrong. Treat this as a signal, not proof._\n\n` +
    `^(I am an automated app, TruthScan AI Detector. A moderator of this community asked for this check.)`
  );
}

/** Plain message for the moderator when the check did not finish. Nothing is posted. */
export function errorMessage(status: number): string {
  if (status === 504) return 'This check is taking too long. Nothing was posted, please try again in a minute.';
  if (status === 400) return 'TruthScan could not read this image. Nothing was posted.';
  if (status === 403) return 'TruthScan is not available right now. Nothing was posted, please contact support.';
  return 'The check failed. Nothing was posted, please try again later.';
}
