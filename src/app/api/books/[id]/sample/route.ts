import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import { getBookById } from "@/data/catalog";

const SAMPLES_ROOT = path.resolve(process.cwd(), "src", "content", "samples");

export async function GET(
  req: NextRequest,
  context: { params: { id: string } }
) {
  const book = getBookById(context.params.id);
  if (!book) {
    return NextResponse.json({ error: "Book not found." }, { status: 404 });
  }

  const rawPage = req.nextUrl.searchParams.get("page") ?? "";
  const pageNum = Number(rawPage);
  const maxPages = book.samplePages.length;

  if (
    !/^\d+$/.test(rawPage) ||
    !Number.isInteger(pageNum) ||
    pageNum < 1 ||
    pageNum > maxPages
  ) {
    return NextResponse.json(
      { error: `Only sample pages 1 to ${maxPages} are available.` },
      { status: 404 }
    );
  }

  const candidates: { ext: string; mime: string }[] = [
    { ext: "png", mime: "image/png" },
    { ext: "jpg", mime: "image/jpeg" },
    { ext: "webp", mime: "image/webp" },
    { ext: "svg", mime: "image/svg+xml; charset=utf-8" },
  ];

  for (const candidate of candidates) {
    const targetPath = path.resolve(
      SAMPLES_ROOT,
      book.id,
      `page-${pageNum}.${candidate.ext}`
    );
    if (!targetPath.startsWith(SAMPLES_ROOT + path.sep)) {
      return NextResponse.json({ error: "Invalid sample path." }, { status: 400 });
    }

    try {
      const fileBytes = await fs.readFile(targetPath);
      return new NextResponse(fileBytes, {
        status: 200,
        headers: {
          "Content-Type": candidate.mime,
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      // Try next extension
    }
  }

  return NextResponse.json(
    { error: "Sample page asset not found." },
    { status: 404 }
  );
}
