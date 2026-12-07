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

// Reinicia el sorteo: todos los participantes vuelven a participar y empieza una
// ronda nueva. Los ganadores anteriores se conservan con su número de ronda.
// La función reset_draw() se niega si todavía quedan participantes sin sortear.
export async function POST(req: NextRequest) {
  const authError = await requireAuth(req);
  if (authError) return authError;

  try {
    const { data, error } = await supabase.rpc("reset_draw");

    if (error) {
      const pending = error.message?.includes("quedan participantes");
      return NextResponse.json(
        {
          error: pending ? error.message : "No se pudo reiniciar el sorteo.",
          detail: pending ? undefined : error.message,
        },
        { status: pending ? 409 : 500 }
      );
    }

    return NextResponse.json({ round: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error interno" }, { status: 500 });
  }
}
