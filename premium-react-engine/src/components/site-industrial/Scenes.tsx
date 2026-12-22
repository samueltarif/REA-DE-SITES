"use client";

import { CSSProperties } from "react";
import { PARTS, SceneCopy, SCENES } from "./industrialContent";

function Title({ scene, main }: { scene: SceneCopy; main: boolean }) {
  const Tag = main ? "h1" : "h2";
  return (
    <Tag className="ind-titulo" aria-label={scene.title?.join(" ")}>
      {scene.title?.map((l) => (
        <span key={l} aria-hidden className="ind-mascara"><span data-linha className="block">{l}</span></span>
      ))}
    </Tag>
  );
}

/** Anatomia: uma peça por vez, nome e material. Todas permanecem no DOM para leitores de tela. */
function Anatomy() {
  return (
    <>
      <h2 className="sr-only">Anatomia da válvula</h2>
      <ol className="ind-pecas">
        {PARTS.map((p) => (
          <li key={p.name} data-peca>
            <strong className="ind-peca-nome">{p.name}</strong>
            <span className="ind-peca-material">{p.material}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** As dez cenas: a seção dá o tempo da rolagem; o texto fica fixo no espaço livre do quadro. */
export function Scenes({ webgl }: { webgl: boolean }) {
  return (
    <>
      {SCENES.map((s, i) => (
        <section key={s.id} id={s.id} className="ind-cena" style={{ "--h": s.h[0], "--hm": s.h[1] } as CSSProperties}>
          {!webgl && (
            <picture>
              <source media="(max-width: 1023px), (orientation: portrait)" srcSet={`/images/industrial/cel-${String(i + 1).padStart(2, "0")}.webp`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/images/industrial/pc-${String(i + 1).padStart(2, "0")}.webp`} alt="" loading={i ? "lazy" : "eager"} className="ind-estatica" />
            </picture>
          )}
          <div data-cena={s.id} className={`ind-texto ind-${s.place}`}>
            {s.id === "anatomia" ? <Anatomy /> : s.title ? <Title scene={s} main={i === 0} /> : <h2 className="sr-only">−196 °C</h2>}
            {s.text && (webgl || s.title) && <div className="ind-mascara"><p data-frase className="ind-frase">{s.text}</p></div>}
          </div>
        </section>
      ))}
    </>
  );
}
