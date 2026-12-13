import type { Metadata, Viewport } from "next";
import { Header } from "@/components/layout/Header";
import { ToastProvider } from "@/components/ui/ToastProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Gestor Documental · Escuela G-733 Chorombo Bajo",
    template: "%s · Gestor Documental G-733",
  },
  description: "Gestión de memos, oficios, citaciones, acuerdos, reuniones comunales y permisos del equipo directivo.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#14365d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL">
      <body>
        {/* WCAG 2.4.1: permite saltar la navegación con el teclado. */}
        <a href="#contenido" className="saltar-enlace">
          Saltar al contenido principal
        </a>
        <ToastProvider>
          <Header />
          <main id="contenido" className="contenido" tabIndex={-1}>
            {children}
          </main>
          <footer className="pie">
            Escuela Básica G-733 Chorombo Bajo · Comuna de María Pinto · Gestor Documental v1.0
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
