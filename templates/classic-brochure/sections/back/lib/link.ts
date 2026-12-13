/** A value as a link a phone can open: an http(s) URL with a dotted host, a bare host given its scheme; else null. */
function openableLink(value: string | null | undefined): string | null {
  const candidate = value?.trim() ?? "";
  if (candidate === "") return null;
  const withScheme = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
  try {
    const url = new URL(withScheme);
    return url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * The QR's destination: the property's site when it has one, else the agent's own website,
 * else none (the code draws nothing until the user types a link). A value that does not
 * parse as an http(s) URL is not a link a phone can open, so it falls through.
 */
export function qrDestination(site: string | null | undefined, agentSite: string | null | undefined): string | null {
  return openableLink(site) ?? openableLink(agentSite);
}

/** The link's printed form under the code: its host, no scheme and no `www.`. */
export function linkLabel(link: string | null | undefined): string | null {
  const candidate = link?.trim() ?? "";
  if (candidate === "") return null;
  try {
    const url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    return url.hostname.replace(/^www\./i, "");
  } catch {
    return candidate;
  }
}
