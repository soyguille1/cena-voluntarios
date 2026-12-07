import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

function getToken(req: NextRequest) {
  return (
    req.cookies.get("vida_token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "")
  );
}

export async function GET(req: NextRequest) {
  const token = getToken(req);
  if (!token) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload || payload.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  return NextResponse.json({ ok: true, role: payload.role });
}
