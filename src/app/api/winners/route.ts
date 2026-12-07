import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyToken } from "@/lib/auth";

function getToken(req: NextRequest) {
  return (
    req.cookies.get("vida_token")?.value ||
    req.headers.get("authorization")?.replace("Bearer ", "")
  );
}

async function requireAuth(req: NextRequest) {
  const token = getToken(req);
  if (!token) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const payload = await verifyToken(token);
  if (!payload || payload.role !== "admin") {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return null;
}

export async function GET(req: NextRequest) {
  const authError = await requireAuth(req);
  if (authError) return authError;

  try {
    const { data, error } = await supabase
      .from("winners")
      .select("phone, first_name, last_name, round, drawn_at")
      .order("drawn_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ winners: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}
