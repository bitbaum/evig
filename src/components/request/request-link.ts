/**
 * What a link brings along to the request form, behind the `#`, which a
 * browser never sends to a server: `#<anchor>-<option value>`, and optionally
 * `?note=<text>` with the message already written. Loki links here with what a
 * computer is and what it needs. The person reads it, changes it and sends it.
 */
export const NOTE_MAX = 4000;

export function readRequestLink(
  hash: string,
  anchor: string,
): { value: string; note: string | null } | null {
  const [target = '', query = ''] = hash.split(/\?(.*)/s);
  if (!target.startsWith(`#${anchor}-`)) return null;
  const note = new URLSearchParams(query).get('note')?.trim().slice(0, NOTE_MAX);
  return { value: target.slice(anchor.length + 2), note: note || null };
}
