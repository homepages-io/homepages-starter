/** The panel headline computed from the address: "The perks of City, State", either part
 *  alone when the other is blank, and null (the headline hidden) when both are. */
export function perksHeadline(cityFact: string | null | undefined, stateFact: string | null | undefined): string | null {
  const locality = [cityFact?.trim() ?? "", stateFact?.trim() ?? ""].filter(Boolean).join(", ");
  if (!locality) return null;
  return `The perks of ${locality}`;
}
