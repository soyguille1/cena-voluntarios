"use client";

import { useState } from "react";
import { useError } from "@/contexts/ErrorContext";

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("vida_token") : null;
  const headers: HeadersInit = {};
  if (token) {
    (headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return headers;
}

type Participant = {
  phone: string;
  first_name: string;
  last_name: string;
};

type Winner = {
  phone: string;
  first_name: string;
  last_name: string;
  round: number;
  drawn_at: string;
};

export default function DrawSystem({
  remaining,
  winners,
  currentRound,
  onDrawDone,
}: {
  remaining: Participant[];
  winners: Winner[];
  currentRound: number;
  onDrawDone: () => void;
}) {
  const [drawing, setDrawing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [currentWinner, setCurrentWinner] = useState<Participant | null>(null);
  const [showWinner, setShowWinner] = useState(false);
  const { addError } = useError();

  const handleDraw = async () => {
    if (remaining.length === 0) return;
    setDrawing(true);
    setShowWinner(false);

    try {
      const res = await fetch("/api/draw", {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.winner) {
        setCurrentWinner(data.winner);
        setShowWinner(true);
        onDrawDone();
      } else {
        addError("Error en el sorteo", data.error || "No se pudo realizar el sorteo", data.detail);
      }
    } catch (err: any) {
      addError("Error de red", err?.message || "No se pudo conectar con el servidor.");
    } finally {
      setDrawing(false);
    }
  };

  // Solo se puede reiniciar cuando ya salieron todos los participantes.
  const canReset = remaining.length === 0 && winners.length > 0;

  const handleReset = async () => {
    const ok = window.confirm(
      `¿Reiniciar el sorteo?

Todos los participantes vuelven a participar y empieza la ronda ${currentRound + 1}. ` +
        `Los ganadores de la ronda ${currentRound} quedan guardados en el historial.`
    );
    if (!ok) return;

    setResetting(true);
    try {
      const res = await fetch("/api/draw/reset", {
        method: "POST",
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentWinner(null);
        setShowWinner(false);
        onDrawDone();
      } else {
        addError("No se pudo reiniciar", data.error || "No se pudo reiniciar el sorteo.", data.detail);
      }
    } catch (err: any) {
      addError("Error de red", err?.message || "No se pudo conectar con el servidor.");
    } finally {
      setResetting(false);
    }
  };

  // Ganadores agrupados por ronda: la más reciente arriba; dentro de cada ronda, en orden de salida.
  const rounds = Array.from(new Set(winners.map((w) => w.round ?? 1))).sort((a, b) => b - a);
  const winnersByRound = rounds.map((round) => ({
    round,
    list: winners
      .filter((w) => (w.round ?? 1) === round)
      .sort((a, b) => new Date(a.drawn_at).getTime() - new Date(b.drawn_at).getTime()),
  }));

  return (
    <div>
      <p className="vida-eyebrow">PASO FINAL · RONDA {currentRound}</p>
      <h2 className="font-poppins font-bold text-[28px] tracking-[1px] mb-4">Realizar sorteo</h2>
      <p className="text-vida-muted text-sm -mt-2 mb-3">
        Elige al azar a un/a ganador/a entre todos los inscriptos cargados.
      </p>
      <p className="text-vida-muted text-sm mb-4">
        Participantes restantes: <span className="font-bold text-white">{remaining.length}</span>
      </p>
      <button
        onClick={handleDraw}
        disabled={drawing || remaining.length === 0}
        className="vida-btn-primary"
      >
        {drawing ? "Sorteando..." : "Sortear ganador/a"}
      </button>
      {remaining.length === 0 && (
        <p className="vida-msg err mt-2">No quedan participantes por sortear.</p>
      )}
      {canReset && (
        <button
          onClick={handleReset}
          disabled={resetting}
          className="vida-btn-ghost w-full mt-3"
        >
          {resetting ? "Reiniciando..." : `Reiniciar sorteo (empezar ronda ${currentRound + 1})`}
        </button>
      )}

      {currentWinner && (
        <div className={`vida-winner-box ${showWinner ? "show" : ""}`}>
          <p className="vida-eyebrow">GANADOR/A</p>
          <div className="font-poppins font-bold text-[32px] tracking-[1px] my-1">
            {currentWinner.first_name} {currentWinner.last_name}
          </div>
          <div className="text-vida-muted text-[13px]">
            {currentWinner.phone}
          </div>
          <div className="flex gap-2.5 mt-4 flex-wrap">
            <button
              onClick={handleDraw}
              disabled={drawing || remaining.length === 0}
              className="vida-btn-ghost flex-1 min-w-[140px]"
            >
              Sortear de nuevo
            </button>
          </div>
        </div>
      )}

      <div className="mt-8">
        <h3 className="font-poppins font-bold text-[22px] tracking-[1px] mb-3">Ganadores ({winners.length})</h3>
        {winners.length === 0 ? (
          <p className="text-vida-muted text-sm">Aún no hay ganadores.</p>
        ) : (
          winnersByRound.map(({ round, list }) => (
            <div key={round} className="mb-5">
              <p className="vida-eyebrow mb-1">
                RONDA {round}
                {round === currentRound ? " · ACTUAL" : ""} · {list.length} {list.length === 1 ? "GANADOR/A" : "GANADORES"}
              </p>
              <div className="vida-roster">
                {list.map((w, i) => (
                  <div
                    key={w.phone + w.drawn_at}
                    className="flex items-center gap-2.5 py-2.5 px-1 border-b border-white/[0.06] text-sm"
                  >
                    <span className="font-poppins font-bold text-vida-muted w-7 flex-shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold">
                      {w.first_name} {w.last_name}
                    </span>
                    <span className="text-vida-muted text-xs ml-auto text-right">
                      {w.phone}
                      {w.drawn_at && w.drawn_at !== "Invalid Date" && (
                        <> · {new Date(w.drawn_at).toLocaleString("es-PY")}</>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
