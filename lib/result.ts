export type Result<T, E extends string = string> =
  { ok: true; data: T } | { ok: false; error: E; message?: string };
