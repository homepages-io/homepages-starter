/** The section title computed from the agent's name: "<First name>'s read on the local
 *  area", or a nameless fallback when the name is blank. */
export function localReadTitle(nameFact: string | null | undefined): string {
  const firstName = nameFact?.trim().split(/\s+/)[0] ?? "";
  if (!firstName) return "A local's read on the area";
  return `${firstName}'s read on the local area`;
}
