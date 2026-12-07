import Link from "next/link";
import RegistrationForm from "@/components/RegistrationForm";

export default function RegisterPage() {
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
          <div className="absolute top-6 right-5">
            <Link href="/admin" className="vida-pill-btn no-underline">
              Soy administrador/a
            </Link>
          </div>
          <span className="inline-flex items-center gap-2.5 bg-white text-vida-deep px-4 py-1.5 rounded font-poppins text-sm font-bold tracking-[2px] -rotate-[1.5deg] shadow-lg">
            IGLESIA VIDA
          </span>
          <h1 className="font-poppins font-extrabold text-[clamp(40px,9vw,72px)] tracking-[3px] mt-3 mb-1 leading-[0.95]">
            CENA DE VOLUNTARIOS
          </h1>
        </header>

        <section className="max-w-[640px] mx-auto">
          <div className="vida-panel">
            <p className="vida-eyebrow">PASO 1</p>
            <h2 className="font-poppins font-bold text-[28px] tracking-[1px] mb-5">Anotate para el sorteo</h2>
            <RegistrationForm />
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
