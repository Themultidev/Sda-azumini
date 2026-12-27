import { GridFSBucket, ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ObjectId.isValid(id)) return new NextResponse("Not found", { status: 404 });
  try {
    const db = await getDatabase();
    const file = await db.collection("kids_media.files").findOne({ _id: new ObjectId(id) });
    if (!file) return new NextResponse("Not found", { status: 404 });
    const chunks: Buffer[] = [];
    for await (const chunk of new GridFSBucket(db, { bucketName: "kids_media" }).openDownloadStream(new ObjectId(id))) chunks.push(chunk);
    return new NextResponse(Buffer.concat(chunks), { headers: { "Content-Type": String(file.metadata?.contentType || "application/octet-stream"), "Content-Disposition": `inline; filename="${file.filename}"`, "Cache-Control": "public, max-age=86400" } });
  } catch { return new NextResponse("Not found", { status: 404 }); }
}
