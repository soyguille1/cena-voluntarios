import Link from "next/link";

export default function Home() {
  return (
    <>
      <div className="vida-bg-pattern" />
      <div className="vida-bg-glow" />
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 pb-10">
        <header className="text-center py-10 md:py-14 relative">
          <span className="inline-flex items-center gap-2.5 bg-white text-vida-deep px-4 py-1.5 rounded font-poppins text-sm font-bold tracking-[2px] -rotate-[1.5deg] shadow-lg">
            IGLESIA VIDA
          </span>
          <h1 className="font-poppins font-extrabold text-[clamp(40px,9vw,72px)] tracking-[3px] mt-3 mb-1 leading-[0.95]">
            CENA DE VOLUNTARIOS
          </h1>
        </header>

        <div className="vida-panel max-w-md w-full text-center">
          <p className="vida-eyebrow">BIENVENIDO/A</p>
          <h2 className="font-poppins font-bold text-[28px] tracking-[1px] mb-5">Participá del sorteo</h2>
          <Link href="/register" className="vida-btn-primary inline-block no-underline">
            IR A INSCRIPCIÓN
          </Link>
          <div className="mt-5">
            <Link
              href="/admin"
              className="vida-pill-btn inline-block no-underline"
            >
              Soy administrador/a
            </Link>
          </div>
        </div>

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
