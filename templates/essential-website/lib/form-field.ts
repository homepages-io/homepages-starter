/**
 * A lead form's field as text. `FormData.get()` is `string | File`, and String()-coercing
 * would send "[object File]" to the lead record as the visitor's name or email.
 */
export function fieldText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}
