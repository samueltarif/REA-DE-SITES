"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import ViewCanvas from "@/components/ViewCanvas";
import Footer from "@/components/Footer";

interface FizziShellProps {
  children: React.ReactNode;
}

/**
 * Wraps routes with the Fizzi header, persistent ViewCanvas and footer
 * while keeping isolated /lab/* sandboxes free of competing WebGL canvases.
 */
export default function FizziShell({ children }: FizziShellProps) {
  const pathname = usePathname();
  // Rotas isoladas: laboratórios e sites autorais com Canvas próprio (sem cabeçalho/rodapé do Fizzi).
  const isLabRoute = pathname?.startsWith("/lab") || pathname?.startsWith("/vitaminas") || pathname?.startsWith("/industrial");
  // O site autoral já declara o próprio <main>, cabeçalho e rodapé.
  if (pathname?.startsWith("/vitaminas") || pathname?.startsWith("/industrial")) return <>{children}</>;

  if (isLabRoute) {
    return <main>{children}</main>;
  }

  return (
    <>
      <Header />
      <main>
        {children}
        <ViewCanvas />
      </main>
      <Footer />
    </>
  );
}
