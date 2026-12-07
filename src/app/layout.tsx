import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ErrorProvider } from "@/contexts/ErrorContext";
import ErrorModal from "@/components/ErrorModal";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Cena de Voluntarios — Registro y Sorteo",
  description: "Registro para el sorteo de la Cena de Voluntarios de Iglesia Vida",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={`${poppins.variable} font-poppins`}>
        <ErrorProvider>
          {children}
          <ErrorModal />
        </ErrorProvider>
      </body>
    </html>
  );
}
