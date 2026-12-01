/** Text value of a form field; files and missing fields become "". */
export function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** A checkbox or switch posted as "on"/"true". */
export function formFlag(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "on" || value === "true";
}

/** JSON posted in a hidden field; invalid JSON becomes null so validation rejects it. */
export function formJson(formData: FormData, name: string): unknown {
  try {
    return JSON.parse(formText(formData, name)) as unknown;
  } catch {
    return null;
  }
}
