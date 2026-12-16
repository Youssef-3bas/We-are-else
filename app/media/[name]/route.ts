import { readFile } from "node:fs/promises";
import { join } from "node:path";

const types: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const match = /^([a-f0-9-]+)\.(jpg|png|webp|gif|avif)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const file = await readFile(
      join(process.env.DATA_DIR || "data", "uploads", name),
    );
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": types[match[2]],
        "Content-Length": String(file.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
