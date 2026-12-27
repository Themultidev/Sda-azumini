import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { calculateReward, rewardRules, type RewardCategory } from "@/lib/rewards";
import { isSabbathLocked } from "@/lib/sabbath";
import { saveUpload } from "@/lib/uploads";

export async function GET() {
  try {
    const db = await getDatabase();
    const items = await db.collection("kids_submissions").find({ approved: true }).sort({ createdAt: -1 }).limit(40).toArray();
    return NextResponse.json(items);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    if (isSabbathLocked()) {
      return NextResponse.json({ error: "Doing Kids is locked until Sabbath ends at 6:00 PM Saturday." }, { status: 423 });
    }
    const form = await request.formData();
    const body = Object.fromEntries(form.entries());
    const category = String(body.category) as RewardCategory;
    const name = String(body.name || "").trim();
    const description = String(body.description || "").trim();
    if (!name || !description || !(category in rewardRules)) {
      return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
    }

    const workFile = form.get("workFile");
    const voiceNote = form.get("voiceNote");
    if ((category === "writing" || category === "computer") && (!(voiceNote instanceof File) || !voiceNote.size)) {
      return NextResponse.json({ error: "Please add a voice note reading or explaining your work." }, { status: 400 });
    }
    const media = [];
    if (workFile instanceof File && workFile.size) media.push(await saveUpload(workFile, "work"));
    if (voiceNote instanceof File && voiceNote.size) media.push(await saveUpload(voiceNote, "voice"));

    const db = await getDatabase();
    const reward = calculateReward(category, String(body.computerLevel || ""));
    const submission = {
      name: name.slice(0, 80),
      description: description.slice(0, 4000),
      category,
      writingType: category === "writing" ? String(body.writingType || "story") : null,
      computerLevel: category === "computer" ? String(body.computerLevel || "advanced") : null,
      workUrl: String(body.workUrl || "").trim().slice(0, 500) || null,
      media,
      status: body.status === "finished" ? "finished" : "in-progress",
      reward,
      approved: false,
      moderationStatus: "pending",
      createdAt: new Date(),
      weekWindow: "Saturday 6:00 PM – Friday 6:00 PM",
    };
    const result = await db.collection("kids_submissions").insertOne(submission);
    return NextResponse.json({ id: result.insertedId, reward, message: "Your work has been sent!" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Submission service is not connected yet. Please try again later." }, { status: 503 });
  }
}
