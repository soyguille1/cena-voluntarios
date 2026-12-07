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
      .from("participants")
      .select("id, phone, first_name, last_name")
      .eq("is_winner", false);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ participants: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAuth(req);
  if (authError) return authError;

  try {
    const { data: candidates, error: fetchError } = await supabase
      .from("participants")
      .select("id, phone, first_name, last_name")
      .eq("is_winner", false);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    if (!candidates || candidates.length === 0) {
      return NextResponse.json({ error: "No hay participantes disponibles" }, { status: 400 });
    }

    const { data: state, error: stateError } = await supabase
      .from("draw_state")
      .select("current_round")
      .eq("id", 1)
      .single();

    if (stateError || !state) {
      return NextResponse.json(
        {
          error: "No se pudo leer la ronda actual del sorteo.",
          detail: stateError?.message || "Falta ejecutar supabase_migration_rondas.sql en Supabase.",
        },
        { status: 500 }
      );
    }

    const winner = candidates[Math.floor(Math.random() * candidates.length)];

    const { error: updateError } = await supabase
      .from("participants")
      .update({ is_winner: true })
      .eq("id", winner.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    const { error: insertError } = await supabase.from("winners").insert([
      {
        participant_id: winner.id,
        phone: winner.phone,
        first_name: winner.first_name,
        last_name: winner.last_name,
        round: state.current_round,
        drawn_at: new Date().toISOString(),
      },
    ]);

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ winner });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}
