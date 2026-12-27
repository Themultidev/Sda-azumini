import { GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "stream";
import { getDatabase } from "@/lib/mongodb";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const allowed = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf", "audio/mpeg", "audio/mp4", "audio/webm", "audio/ogg", "audio/wav", "video/webm"]);

export async function saveUpload(file: File, role: string) {
  if (!allowed.has(file.type)) throw new Error(`Unsupported ${role} file type.`);
  if (file.size > MAX_FILE_SIZE) throw new Error(`${role} must be smaller than 15 MB.`);
  const db = await getDatabase();
  const bucket = new GridFSBucket(db, { bucketName: "kids_media" });
  const upload = bucket.openUploadStream(file.name.replace(/[^a-zA-Z0-9._-]/g, "-"), { metadata: { contentType: file.type, role } });
  await new Promise<void>((resolve, reject) => Readable.fromWeb(file.stream() as never).pipe(upload).on("error", reject).on("finish", () => resolve()));
  return { id: upload.id.toString(), name: file.name, type: file.type, role, url: `/api/files/${upload.id}` };
}

export async function deleteUpload(id?: string) {
  if (!id || !ObjectId.isValid(id)) return;
  const db = await getDatabase();
  await new GridFSBucket(db, { bucketName: "kids_media" }).delete(new ObjectId(id)).catch(() => undefined);
}
