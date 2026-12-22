import type { Metadata, Viewport } from "next";
import { Archivo, Source_Serif_4 } from "next/font/google";
import "./industrial.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font-archivo" });
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], display: "swap", variable: "--font-serif4" });

const title = "S. Tarif Industrial | Controle no limite do frio";
const description = "Válvula globo criogênica com haste estendida, DN25 e PN50, para trabalho de −196 °C a +120 °C. Produto demonstrativo.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, locale: "pt_BR", type: "website" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#12181f" };

export default function IndustrialLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${archivo.variable} ${serif.variable}`}>{children}</div>;
}
