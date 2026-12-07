"use client";

import { useState } from "react";
import { useError } from "@/contexts/ErrorContext";
import { SuccessModal } from "./SuccessModal";

function emailValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function RegistrationForm({
  isAdmin = false,
  onSuccess,
}: {
  isAdmin?: boolean;
  onSuccess?: () => void;
}) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; message: string }>({ open: false, message: "" });
  const { addError } = useError();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const firstName = form.firstName.trim();
    const lastName = form.lastName.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();

    if (!firstName || !lastName || !email || !phone) {
      addError("Faltan datos", "Completá todos los campos para continuar.");
      return;
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 6) {
      addError("Teléfono inválido", "Número de teléfono demasiado corto.");
      return;
    }
    if (!emailValid(email)) {
      addError("Email inválido", "Revisá el formato del email.");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone: phone.replace(/\D/g, ""),
        }),
      });

      const contentType = res.headers.get("content-type") || "";
      let data: any = {};
      if (contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        addError("Error del servidor", `El servidor respondió con código ${res.status} y contenido inesperado.`, text.slice(0, 500));
        return;
      }

      if (res.ok) {
        setModal({ open: true, message: isAdmin ? "Inscripto/a agregado/a correctamente." : "Inscripción confirmada! Ya estás participando del sorteo." });
        setForm({ firstName: "", lastName: "", email: "", phone: "" });
        if (isAdmin && onSuccess) onSuccess();
      } else if (res.status === 409) {
        addError("Duplicado", data.error || "Este dato ya está registrado.");
      } else {
        addError("Error al guardar", data.error || `Error ${res.status}. Intenta de nuevo.`, data.detail);
      }
    } catch (err: any) {
      addError("Error de red", err?.message || "No se pudo conectar con el servidor. Revisá tu conexión a internet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-vida-deep/80 backdrop-blur-sm rounded-[14px]">
              <svg className="animate-spin h-8 w-8 text-white mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-white text-sm font-semibold tracking-[1px]">PROCESANDO INSCRIPCIÓN...</p>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-[11.5px] tracking-[1px] text-vida-muted uppercase mb-1.5">
              Nombre
            </label>
            <input
              type="text"
              placeholder="Ej: Martina"
              className="vida-input"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              disabled={loading}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-[11.5px] tracking-[1px] text-vida-muted uppercase mb-1.5">
                Apellido
              </label>
              <input
                type="text"
                placeholder="Ej: Gómez"
                className="vida-input"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                disabled={loading}
              />
            </div>
            <div>
              <label className="block text-[11.5px] tracking-[1px] text-vida-muted uppercase mb-1.5">
                Teléfono
              </label>
              <input
                type="tel"
                placeholder="Ej: 0972 832 796"
                className="vida-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                disabled={loading}
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-[11.5px] tracking-[1px] text-vida-muted uppercase mb-1.5">
              Email
            </label>
            <input
              type="email"
              placeholder="Ej: martina@email.com"
              className="vida-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              disabled={loading}
            />
          </div>
          <button type="submit" disabled={loading} className="vida-btn-primary">
            {loading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                GUARDANDO...
              </span>
            ) : isAdmin ? (
              "Agregar inscripto/a"
            ) : (
              "Confirmar inscripción"
            )}
          </button>
        </div>
      </form>
      <SuccessModal
        open={modal.open}
        message={modal.message}
        onClose={() => setModal({ open: false, message: "" })}
      />
    </>
  );
}
