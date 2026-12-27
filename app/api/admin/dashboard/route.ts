import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { isAdmin, isSameOrigin } from "@/lib/admin";
import { getDatabase } from "@/lib/mongodb";
import { saveUpload } from "@/lib/uploads";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = await getDatabase();
  const [submissions, content] = await Promise.all([
    db.collection("kids_submissions").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
    db.collection("kids_content").find({}).sort({ createdAt: -1 }).limit(150).toArray(),
  ]);
  return NextResponse.json({ submissions, content });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const form = await request.formData();
  const action = String(form.get("action") || "");
  const db = await getDatabase();

  if (action === "create-content") {
    const image = form.get("image");
    const audio = form.get("audio");
    const imageMedia = image instanceof File && image.size ? await saveUpload(image, "archive-image") : null;
    const audioMedia = audio instanceof File && audio.size ? await saveUpload(audio, "story-audio") : null;
    const document = {
      kind: String(form.get("kind")), title: String(form.get("title") || "").trim(), caption: String(form.get("caption") || "").trim(),
      body: String(form.get("body") || "").trim(), childName: String(form.get("childName") || "").trim(), lesson: String(form.get("lesson") || "").trim(),
      imageUrl: imageMedia?.url || String(form.get("imageUrl") || "").trim(), imageId: imageMedia?.id || null, audioUrl: audioMedia?.url || "", audioId: audioMedia?.id || null,
      featured: form.get("featured") === "on", published: true, createdAt: new Date(), updatedAt: new Date(),
    };
    if (!document.title || !["kid-of-day", "gallery", "story", "spiritual"].includes(document.kind)) return NextResponse.json({ error: "Title and valid content type are required." }, { status: 400 });
    await db.collection("kids_content").insertOne(document);
    return NextResponse.json({ ok: true });
  }

  const id = String(form.get("id") || "");
  if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Invalid item." }, { status: 400 });

  if (action === "publish-submission") {
    const submission = await db.collection("kids_submissions").findOne({ _id: new ObjectId(id) });
    if (!submission) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    const target = String(form.get("target") || "story");
    const work = submission.media?.find((item: { role: string }) => item.role === "work");
    const voice = submission.media?.find((item: { role: string }) => item.role === "voice");
    await db.collection("kids_content").insertOne({ kind: target, title: String(form.get("title") || `${submission.name}'s work`), caption: submission.description, body: submission.description, childName: submission.name, lesson: String(form.get("lesson") || ""), imageUrl: work?.type?.startsWith("image/") ? work.url : "", pdfUrl: work?.type === "application/pdf" ? work.url : "", audioUrl: voice?.url || "", sourceSubmissionId: submission._id, featured: form.get("featured") === "on", published: true, createdAt: new Date(), updatedAt: new Date() });
    await db.collection("kids_submissions").updateOne({ _id: submission._id }, { $set: { approved: true, moderationStatus: "published", publishedTarget: target } });
    return NextResponse.json({ ok: true });
  }

  if (action === "moderate-submission") {
    await db.collection("kids_submissions").updateOne({ _id: new ObjectId(id) }, { $set: { moderationStatus: String(form.get("status") || "reviewed") } });
    return NextResponse.json({ ok: true });
  }
  if (action === "update-content") {
    await db.collection("kids_content").updateOne({ _id: new ObjectId(id) }, { $set: { title: String(form.get("title") || ""), caption: String(form.get("caption") || ""), body: String(form.get("body") || ""), lesson: String(form.get("lesson") || ""), featured: form.get("featured") === "on", published: form.get("published") === "on", updatedAt: new Date() } });
    return NextResponse.json({ ok: true });
  }
  if (action === "delete-content") {
    await db.collection("kids_content").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
