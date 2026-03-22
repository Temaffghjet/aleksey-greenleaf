export function withRef(
  path: string,
  refParam: string | null | undefined,
): string {
  if (!refParam) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}from=${encodeURIComponent(refParam)}`;
}
