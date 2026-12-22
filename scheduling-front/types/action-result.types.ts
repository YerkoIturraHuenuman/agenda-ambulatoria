export type ActionResult<T> = { ok: true; data: T } | { ok: false; status: number; code: string; message: string };
