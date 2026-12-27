import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "sda-azumini",
    timestamp: new Date().toISOString(),
  });
}
