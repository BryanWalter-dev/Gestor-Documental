import Link from "next/link";
import { Suspense } from "react";
import { NavLinks } from "./NavLinks";

/**
 * Encabezado institucional. Es un Server Component (parte del "shell" estático prerenderizado);
 * sólo los enlaces, que dependen de la URL actual, son Client Component dentro de <Suspense>.
 */
export function Header() {
  return (
    <header className="header">
      <div className="header__contenido">
        <Link href="/" className="header__marca">
          <span className="header__logo" aria-hidden="true">
            G733
          </span>
          <span>
            <span className="header__titulo">Gestor Documental</span>
            <span className="header__subtitulo">Escuela Básica G-733 Chorombo Bajo · María Pinto</span>
          </span>
        </Link>
        <nav aria-label="Navegación principal">
          {/* Mientras se conoce la URL se muestran los mismos enlaces, sin marcar el activo. */}
          <Suspense fallback={<NavLinks pathname={null} />}>
            <NavLinks />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
