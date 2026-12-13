// Where a long email may wrap. The footer's "Contact us" column is 200 px at lg and 250 px
// at bp1440, and a contact's address runs longer ("monique@corbelresidential.example"
// sets about 245 px). A line break is offered after the "@" (a <wbr>), so the address
// wraps there, never inside a word, and only when it outgrows the column.

/** The two halves of an email split after its first "@" (the "@" stays with the local
 *  part), or null when there is no "@" to break after. */
export function splitAfterAt(email: string): [string, string] | null {
  const at = email.indexOf("@");
  return at <= 0 || at === email.length - 1 ? null : [email.slice(0, at + 1), email.slice(at + 1)];
}
