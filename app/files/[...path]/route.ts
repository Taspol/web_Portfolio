import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/content/store";

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
};

// Serves files uploaded through the admin page from data/uploads.
// (Next.js only serves files that were in public/ at build time.)
export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const segments = (await ctx.params).path;
  // Uploads are flat and use generated names, so accept exactly one safe segment.
  if (segments.length !== 1 || !/^[a-z0-9-]+\.[a-z0-9]+$/.test(segments[0])) {
    return new Response("Not Found", { status: 404 });
  }
  const name = segments[0];
  const type = TYPES[name.split(".").pop()!];
  const full = path.join(UPLOAD_DIR, name);
  if (!type || path.dirname(full) !== UPLOAD_DIR) {
    return new Response("Not Found", { status: 404 });
  }

  try {
    const data = await fs.readFile(full);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(data.length),
        // Names are random and never reused, so they can be cached forever.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // Chrome refuses to render PDFs under a sandbox CSP, so only lock down images.
        ...(type === "application/pdf"
          ? {}
          : { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" }),
      },
    });
  } catch {
    return new Response("Not Found", { status: 404 });
  }
}
