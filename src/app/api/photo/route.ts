import { NextRequest, NextResponse } from "next/server";
import { getObject, keyFromPublicUrl } from "@/lib/storage";

export async function GET(req: NextRequest) {
  const encodedUrl = req.nextUrl.searchParams.get("url");
  if (!encodedUrl) {
    return new NextResponse("Missing url param", { status: 400 });
  }

  const publicUrl = decodeURIComponent(encodedUrl);
  const key = keyFromPublicUrl(publicUrl);

  if (!key) {
    return new NextResponse("Invalid photo URL", { status: 400 });
  }

  try {
    const { body, contentType } = await getObject(key);
    if (!body) return new NextResponse("Not found", { status: 404 });

    // @ts-expect-error — R2 body is a web ReadableStream
    return new NextResponse(body as ReadableStream, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
