import { NextResponse } from "next/server";
import { isSameOrigin, loginAdmin, logoutAdmin, requestIp } from "@/lib/admin";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const { email, password } = await request.json();
    const result = await loginAdmin(String(email || ""), String(password || ""), requestIp(request));
    if (!result.ok) return NextResponse.json({ error: "Email or password is incorrect.", retryAfter: result.retryAfter }, { status: 401, headers: result.retryAfter ? { "Retry-After": String(result.retryAfter) } : undefined });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error && error.message.includes("12 and 128") ? error.message : "Authentication is not configured yet.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  await logoutAdmin();
  return NextResponse.json({ ok: true }, { headers: { "Clear-Site-Data": "\"cache\", \"cookies\", \"storage\"" } });
}
