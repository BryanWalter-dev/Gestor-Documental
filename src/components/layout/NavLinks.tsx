"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/", etiqueta: "Documentos", activo: (p: string) => p === "/" || /^\/documentos\/\d+$/.test(p) },
  { href: "/documentos/nuevo", etiqueta: "Registrar documento", activo: (p: string) => p === "/documentos/nuevo" },
];

function Lista({ pathname }: { pathname: string | null }) {
  return (
    <ul className="nav">
      {ENLACES.map((e) => {
        const activo = pathname !== null && e.activo(pathname);
        return (
          <li key={e.href}>
            <Link
              href={e.href}
              className={`nav__enlace ${activo ? "nav__enlace--activo" : ""}`}
              aria-current={activo ? "page" : undefined}
            >
              {e.etiqueta}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ListaConRuta() {
  return <Lista pathname={usePathname()} />;
}

/**
 * Enlaces de navegación. Marca la sección actual con aria-current="page".
 * Con `pathname={null}` se usa como fallback estático (sin leer la URL).
 */
export function NavLinks({ pathname }: { pathname?: string | null }) {
  return pathname === undefined ? <ListaConRuta /> : <Lista pathname={pathname} />;
}
