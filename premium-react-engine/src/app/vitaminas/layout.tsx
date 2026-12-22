import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./site.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  display: "swap",
  variable: "--font-display",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "S. Tarif — Vitaminas em Gomas | Pequenas gomas. Grandes momentos.",
  description:
    "S. Tarif Vitaminas em Gomas: gomas macias de morango e framboesa para deixar a sua rotina mais saborosa. Conheça o sabor, os ingredientes e escolha o seu kit. Produto demonstrativo.",
  openGraph: {
    title: "S. Tarif — Vitaminas em Gomas",
    description: "Pequenas gomas. Grandes momentos. Morango e framboesa, macias e mastigáveis. Produto demonstrativo.",
    locale: "pt_BR",
    type: "website",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ece3f8",
};

export default function VitaminasLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${body.variable}`}>{children}</div>;
}
