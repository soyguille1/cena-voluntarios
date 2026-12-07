import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Proteger API routes administrativas
  const protectedApiPaths = ["/api/draw", "/api/winners"];
  const isProtectedApi = protectedApiPaths.some((p) => pathname.startsWith(p)) ||
    (pathname === "/api/participants" && req.method === "GET");

  if (isProtectedApi) {
    const cookieToken = req.cookies.get("vida_token")?.value;
    const headerToken = req.headers.get("authorization")?.replace("Bearer ", "");
    const token = cookieToken || headerToken;

    if (!token) {
      return NextResponse.json(
        { error: "No autorizado", detail: "No se encontró token en cookies ni en header Authorization." },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { error: "No autorizado", detail: "Token inválido o expirado." },
        { status: 401 }
      );
    }
    if (payload.role !== "admin") {
      return NextResponse.json(
        { error: "No autorizado", detail: "El token no tiene rol de admin." },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/draw/:path*", "/api/winners", "/api/participants"],
};
