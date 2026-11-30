// Accepts a JSON array ('["a","b"]') or a comma-separated list ('a,b').
export function parseNeedle(raw) {
  try {
    const parsed = JSON.parse(raw);
    return (Array.isArray(parsed) ? parsed : [parsed]).map(String);
  } catch {
    return raw.split(',').map((s) => s.trim()).filter(Boolean);
  }
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Newest tag belonging to `prefix`; prefix must be followed by an optional
// separator and a version number, so "dummy-web" never matches "dummy-web-admin-v1".
export function pickLatestTag(tagNames, prefix) {
  const re = new RegExp(`^${escapeRegExp(prefix)}[-/@_]?v?\\d`);
  return tagNames
    .filter((name) => re.test(name))
    .sort((a, b) => b.localeCompare(a, undefined, {numeric: true}))[0] ?? null;
}
