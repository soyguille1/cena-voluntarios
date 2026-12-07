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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { first_name, last_name, email, phone } = body;

    if (!first_name || !last_name || !email || !phone) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("participants")
      .insert([{ first_name, last_name, email, phone }])
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        const msg = error.message?.toLowerCase?.() || "";
        const field = msg.includes("email") ? "email" : msg.includes("phone") ? "teléfono" : "dato";
        return NextResponse.json(
          { error: `Este ${field} ya está registrado.`, detail: error.message },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ participant: data }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/participants ERROR:");
    console.error("  message:", err?.message);
    console.error("  stack:", err?.stack);
    console.error("  cause:", err?.cause);
    return NextResponse.json(
      {
        error: err?.message || err?.toString?.() || "Error interno",
        detail: err?.cause?.message || "No se pudo conectar con Supabase. Verificá SUPABASE_URL y la conexión DNS.",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const authError = await requireAuth(req);
  if (authError) return authError;

  try {
    const { data, error } = await supabase
      .from("participants")
      .select("id, phone, first_name, last_name, email, created_at, is_winner")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ participants: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}
