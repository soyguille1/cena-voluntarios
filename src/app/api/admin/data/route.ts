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
    const [participantsRes, winnersRes] = await Promise.all([
      supabase
        .from("participants")
        .select("id, phone, first_name, last_name, email, created_at, is_winner")
        .order("created_at", { ascending: false }),
      supabase
        .from("winners")
        .select("phone, first_name, last_name, drawn_at")
        .order("drawn_at", { ascending: false }),
    ]);

    if (participantsRes.error) {
      return NextResponse.json({ error: participantsRes.error.message }, { status: 500 });
    }
    if (winnersRes.error) {
      return NextResponse.json({ error: winnersRes.error.message }, { status: 500 });
    }

    return NextResponse.json({
      participants: participantsRes.data || [],
      winners: winnersRes.data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}
