"use client";

export function SuccessModal({ open, message, onClose }: { open: boolean; message: string; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="bg-vida-dark border border-vida-line rounded-[14px] p-8 max-w-sm w-full text-center animate-[vida-pop_0.35s_ease]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-vida-deep border border-vida-line mb-4">
          <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="font-poppins font-bold text-xl tracking-[1px] text-white mb-2">¡LISTO!</h2>
        <p className="text-vida-muted mb-6">{message}</p>
        <button
          onClick={onClose}
          className="vida-btn-primary"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
