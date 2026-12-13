// Which contacts the partner logo rail starts from: one per brokerage, so a team of five
// at two firms rotates two logos, not five with repeats.

export interface LogoContact {
  readonly org_name: string | null;
  readonly logo_dark: unknown;
}

/**
 * The contacts carrying a dark logo, the first of each brokerage kept, in roster order.
 * A brokerage is its name, ignoring case and spacing; a contact with no name counts by
 * its logo, so two unnamed contacts holding the same file still collapse to one.
 */
export function partnerLogoContacts<C extends LogoContact>(contacts: readonly C[]): C[] {
  const seen = new Set<string>();
  return contacts.filter((contact) => {
    if (contact.logo_dark === null || contact.logo_dark === undefined) return false;
    const org = contact.org_name?.trim().replace(/\s+/g, " ").toLowerCase();
    const key = org ? `org:${org}` : `logo:${JSON.stringify(contact.logo_dark)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
