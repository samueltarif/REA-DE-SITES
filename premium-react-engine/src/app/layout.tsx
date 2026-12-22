import type { Metadata } from "next";
import localFont from "next/font/local";
import { PrismicPreview } from "@prismicio/next";

import { repositoryName } from "@/prismicio";
import FizziShell from "@/components/FizziShell";
import "./app.css";

export const metadata: Metadata = {
  metadataBase: new URL("http://127.0.0.1:3100"),
};

const alpino = localFont({
  src: "../../public/fonts/Alpino-Variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-alpino",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const enablePrismicPreview = process.env.USE_PRISMIC_REMOTE === "1";

  return (
    <html lang="pt-BR" className={`${alpino.variable} overflow-x-hidden`}>
      <body className="overflow-x-hidden bg-yellow-300">
        <FizziShell>{children}</FizziShell>
        {enablePrismicPreview ? (
          <PrismicPreview repositoryName={repositoryName} />
        ) : null}
      </body>
    </html>
  );
}
