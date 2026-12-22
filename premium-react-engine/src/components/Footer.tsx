import React from "react";
import Link from "next/link";
import { FizziLogo } from "./FizziLogo";
import CircleText from "./CircleText";

export default function Footer() {
  return (
    <footer className="bg-[#FEE832] text-[#FE6334]">
      <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-4 px-4 py-10">
        <FizziLogo />
        <nav
          aria-label="Laboratórios R3F"
          className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold uppercase tracking-wider text-sky-950/80"
        >
          <Link href="/lab/product" className="underline hover:text-orange-700">
            Lab. de Produto (/lab/product)
          </Link>
          <Link href="/lab/rendering" className="underline hover:text-orange-700">
            Lab. de Renderização (/lab/rendering)
          </Link>
        </nav>
        <p className="text-center text-xs font-medium tracking-wide text-sky-950">
          Design e desenvolvimento por S. Tarif
        </p>
        <div className="absolute right-24 top-0 size-28 origin-center -translate-y-14 md:size-48 md:-translate-y-28">
          <CircleText />
        </div>
      </div>
    </footer>
  );
}
