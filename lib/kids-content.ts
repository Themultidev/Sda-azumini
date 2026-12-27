import { getDatabase } from "@/lib/mongodb";

export type ContentKind = "kid-of-day" | "gallery" | "story" | "spiritual";
export type KidsContent = { _id?: unknown; kind: ContentKind; title: string; caption: string; body?: string; childName?: string; imageUrl?: string; audioUrl?: string; pdfUrl?: string; featured?: boolean; published?: boolean; lesson?: string; createdAt?: Date };

export async function getKidsContent(kind?: ContentKind) {
  try {
    const db = await getDatabase();
    const query = { published: true, ...(kind ? { kind } : {}) };
    return await db.collection<KidsContent>("kids_content").find(query).sort({ featured: -1, createdAt: -1 }).toArray();
  } catch { return []; }
}
