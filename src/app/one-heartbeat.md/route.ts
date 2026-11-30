import { servePageMirror } from "@/lib/pageMirrors";

/** /one-heartbeat.md — the markdown mirror of /one-heartbeat (src/lib/pageMirrors). */
export const dynamic = "force-static";

export function GET() {
  return servePageMirror("/one-heartbeat");
}
