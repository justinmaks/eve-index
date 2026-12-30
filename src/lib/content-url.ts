export function hasCanonicalUrlShape(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.search === "";
  } catch {
    return false;
  }
}
