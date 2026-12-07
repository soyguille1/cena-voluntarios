"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useError } from "@/contexts/ErrorContext";
import RegistrationForm from "@/components/RegistrationForm";
import UserList from "@/components/UserList";
import DrawSystem from "@/components/DrawSystem";

type Tab = "manual" | "users" | "draw";

type Participant = {
  id: number;
  phone: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
  is_winner: boolean;
};

type Winner = {
  phone: string;
  first_name: string;
  last_name: string;
  round: number;
  drawn_at: string;
};

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pass, setPass] = useState("");
  const [tab, setTab] = useState<Tab>("manual");
  const [loading, setLoading] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [currentRound, setCurrentRound] = useState(1);
  const [dataLoading, setDataLoading] = useState(false);
  const { addError } = useError();

  const getAuthHeaders = () => {
    const token = localStorage.getItem("vida_token");
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const loadData = () => {
    setDataLoading(true);
    fetch("/api/admin/data", { headers: getAuthHeaders() })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) {
            localStorage.removeItem("vida_token");
            addError("Sesión expirada", data.error || "Tu sesión expiró. Serás redirigido.");
            setTimeout(() => window.location.reload(), 1500);
          } else {
            addError("Error al cargar datos", data.error || `Error ${res.status}`, data.detail);
          }
        } else {
          setParticipants(data.participants || []);
          setWinners(data.winners || []);
          setCurrentRound(data.currentRound ?? 1);
        }
        setDataLoading(false);
      })
      .catch((err) => {
        addError("Error de red", err?.message || "No se pudo cargar los datos del panel.");
        setDataLoading(false);
      });
  };

  useEffect(() => {
    if (loggedIn) loadData();
  }, [loggedIn]);

  useEffect(() => {
    const token = localStorage.getItem("vida_token");
    if (!token) {
      setLoggedIn(false);
      setChecking(false);
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.ok) {
          setLoggedIn(true);
        } else {
          const data = await res.json().catch(() => ({}));
          localStorage.removeItem("vida_token");
          setLoggedIn(false);
          addError("Sesión inválida", data.detail || data.error || "Tu sesión anterior no es válida. Volvé a iniciar sesión.");
        }
      })
      .catch((err: any) => {
        localStorage.removeItem("vida_token");
        setLoggedIn(false);
        addError("Error de red", err?.message || "No se pudo verificar tu sesión.");
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pass }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem("vida_token", data.token);
        window.location.reload();
      } else {
        addError("Acceso denegado", data.error || "Contraseña incorrecta.", data.detail);
      }
    } catch (err: any) {
      addError("Error de red", err?.message || "No se pudo conectar con el servidor de login.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("vida_token");
    window.location.href = "/";
  };

  if (checking) {
    return (
      <>
        <div className="vida-bg-pattern" />
        <div className="vida-bg-glow" />
        <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 pb-10">
          <div className="text-vida-muted text-sm">Verificando sesión...</div>
        </main>
      </>
    );
  }

  if (!loggedIn) {
    return (
      <>
        <div className="vida-bg-pattern" />
        <div className="vida-bg-glow" />
        <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 pb-10">
          <header className="text-center py-8 md:py-12">
            <span className="inline-flex items-center gap-2.5 bg-white text-vida-deep px-4 py-1.5 rounded font-poppins text-sm font-bold tracking-[2px] -rotate-[1.5deg] shadow-lg">
              IGLESIA VIDA
            </span>
            <h1 className="font-poppins font-extrabold text-[clamp(36px,7vw,56px)] tracking-[3px] mt-3 mb-1 leading-[0.95]">
              CENA DE VOLUNTARIOS
            </h1>
          </header>

          <section className="w-full max-w-[520px]">
            <div className="vida-panel">
              <p className="vida-eyebrow">ACCESO RESTRINGIDO</p>
              <h2 className="font-poppins font-bold text-[28px] tracking-[1px] mb-5">Panel de administración</h2>
              <div className="mb-4">
                <label className="block text-[11.5px] tracking-[1px] text-vida-muted uppercase mb-1.5">
                  Contraseña
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="vida-input"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
              </div>
              <button className="vida-btn-primary" onClick={handleLogin}>
                Ingresar
              </button>
              <Link href="/" className="vida-pill-btn block text-center mt-3.5 no-underline">
                ← Volver al registro
              </Link>
            </div>
          </section>

          <footer className="mt-auto pt-10 pb-6 text-center px-5">
            <div className="max-w-lg mx-auto border-t border-vida-line/40 pt-6">
              <p className="text-white/85 text-[13px] italic leading-relaxed font-light">
                "Porque Dios no es injusto para olvidar vuestra obra y el trabajo de amor que habéis mostrado hacia su nombre, habiendo ayudado a los santos y ayudándoles aún."
              </p>
              <p className="text-white/60 text-[11px] mt-2 font-semibold tracking-[1px]">HEBREOS 6:10</p>
            </div>
          </footer>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="vida-bg-pattern" />
      <div className="vida-bg-glow" />
      <main className="relative z-10 min-h-screen px-5 pb-10">
        <header className="text-center pt-9 pb-5 px-5 relative">
          <div className="absolute top-6 left-5">
            <Link href="/" className="vida-pill-btn no-underline">
              ← Volver
            </Link>
          </div>
          <span className="inline-flex items-center gap-2.5 bg-white text-vida-deep px-4 py-1.5 rounded font-poppins text-sm font-bold tracking-[2px] -rotate-[1.5deg] shadow-lg">
            IGLESIA VIDA
          </span>
          <h1 className="font-poppins font-extrabold text-[clamp(40px,9vw,72px)] tracking-[3px] mt-3 mb-1 leading-[0.95]">
            CENA DE VOLUNTARIOS
          </h1>
        </header>

        <section className="max-w-[1040px] mx-auto">
          <span className="inline-block text-[11px] tracking-[1px] text-vida-muted border border-vida-line px-2.5 py-1 rounded-[20px] mb-3.5">
            SESIÓN DE ADMINISTRADOR/A
          </span>

          <div className="flex flex-wrap gap-2 mb-5">
            {([
              { key: "manual" as Tab, label: "Inscribir" },
              { key: "users" as Tab, label: "Listado" },
              { key: "draw" as Tab, label: "Sorteo" },
            ]).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`vida-tab-btn ${tab === t.key ? "active" : ""}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "manual" && (
            <div className="vida-panel">
              <p className="vida-eyebrow">CARGA MANUAL</p>
              <h2 className="font-poppins font-bold text-[28px] tracking-[1px] mb-5">Inscribir voluntario/a</h2>
              <RegistrationForm isAdmin onSuccess={loadData} />
            </div>
          )}

          {tab === "users" && (
            <div className="vida-panel">
              <UserList
                participants={participants}
                loading={dataLoading}
                onRefresh={loadData}
              />
            </div>
          )}

          {tab === "draw" && (
            <div className="vida-panel">
              <DrawSystem
                remaining={participants.filter((p) => !p.is_winner)}
                winners={winners}
                currentRound={currentRound}
                onDrawDone={loadData}
              />
            </div>
          )}

          <div className="mt-5 text-right">
            <button className="vida-pill-btn" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </section>

        <footer className="text-center px-5 py-5 pb-10">
          <div className="max-w-lg mx-auto border-t border-vida-line/40 pt-6">
            <p className="text-white/85 text-[13px] italic leading-relaxed font-light">
              "Porque Dios no es injusto para olvidar vuestra obra y el trabajo de amor que habéis mostrado hacia su nombre, habiendo ayudado a los santos y ayudándoles aún."
            </p>
            <p className="text-white/60 text-[11px] mt-2 font-semibold tracking-[1px]">HEBREOS 6:10</p>
          </div>
        </footer>
      </main>
    </>
  );
}
