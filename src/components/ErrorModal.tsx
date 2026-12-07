"use client";

import { useError } from "@/contexts/ErrorContext";

export default function ErrorModal() {
  const { errors, removeError, clearErrors } = useError();

  if (errors.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-20 pointer-events-none">
      <div className="flex flex-col gap-3 w-full max-w-md pointer-events-auto">
        {errors.map((err) => (
          <div
            key={err.id}
            className="bg-vida-dark/95 border border-vida-salmon/40 rounded-xl px-5 py-4 shadow-2xl backdrop-blur-sm animate-slide-in"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-9 h-9 rounded-full bg-vida-salmon/20 flex items-center justify-center mt-0.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F5C6CB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-poppins font-bold text-[18px] tracking-[0.5px] text-vida-salmon">
                    {err.title}
                  </h4>
                  <button
                    onClick={() => removeError(err.id)}
                    className="text-vida-muted/60 hover:text-white transition-colors text-xs leading-none"
                    aria-label="Cerrar"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
                <p className="text-white/80 text-sm mt-1 leading-relaxed">
                  {err.message}
                </p>
                {err.detail && (
                  <div className="mt-2.5 p-2.5 bg-black/25 rounded-lg border border-white/5">
                    <p className="text-[11px] text-vida-muted/70 uppercase tracking-[1px] mb-1">Detalle técnico</p>
                    <p className="text-[12px] text-vida-muted font-mono leading-snug break-words">
                      {err.detail}
                    </p>
                  </div>
                )}
                <p className="text-[10px] text-vida-muted/40 mt-2 text-right">
                  {err.timestamp.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {errors.length > 1 && (
          <div className="text-center">
            <button
              onClick={clearErrors}
              className="text-[11px] text-vida-muted/60 hover:text-white uppercase tracking-[1px] transition-colors"
            >
              Cerrar todos los errores
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
