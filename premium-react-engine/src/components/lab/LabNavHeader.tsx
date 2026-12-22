"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV_LINKS = [
  { href: "/", label: "Início Fizzi (/)" },
  { href: "/lab/product", label: "Lab. Produto (/lab/product)" },
  { href: "/lab/rendering", label: "Lab. Renderização (/lab/rendering)" },
  { href: "/lab/vitaminas", label: "Lab. S. Tarif (/lab/vitaminas)" },
  { href: "/lab/criogenico", label: "Lab. Criogênico (/lab/criogenico)" },
] as const;

export function LabNavHeader({ title }: { title: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b border-slate-800 bg-slate-950/95 px-4 py-3 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-orange-500 px-2 py-0.5 text-xs font-black uppercase tracking-wider text-slate-950">
            Motor R3F
          </span>
          <h1 className="text-base font-bold tracking-tight md:text-lg">
            {title}
          </h1>
        </div>
        <nav
          aria-label="Navegação dos laboratórios"
          className="flex flex-wrap items-center gap-2"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors md:text-sm",
                  active
                    ? "bg-amber-300 text-slate-950"
                    : "bg-slate-800/80 text-slate-200 hover:bg-slate-700",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
