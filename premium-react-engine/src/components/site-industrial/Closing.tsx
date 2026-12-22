"use client";

import { FormEvent, useState } from "react";
import { MagneticButton } from "@/engine/site/MagneticButton";
import { BRAND, CONTACT, DATA, SIGNATURE } from "./industrialContent";

export function Wordmark({ large }: { large?: boolean }) {
  return (
    <span className={`ind-marca ${large ? "ind-marca-grande" : ""}`}>
      <span>{BRAND.name}</span>
      <span className="ind-marca-linha">{BRAND.line}</span>
    </span>
  );
}

export function DataSection() {
  return (
    <section id="dados" className="ind-fluxo" aria-labelledby="t-dados">
      <div className="ind-coluna">
        <h2 id="t-dados" className="ind-titulo ind-titulo-menor">{DATA.title}</h2>
        <dl className="ind-dados">
          {DATA.rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="ind-frase">{DATA.uses}</p>
      </div>
    </section>
  );
}

function Field({ id, label, type = "text", area }: { id: string; label: string; type?: string; area?: boolean }) {
  return (
    <div className="ind-campo">
      <label htmlFor={id}>{label}</label>
      {area ? <textarea id={id} name={id} rows={2} required /> : <input id={id} name={id} type={type} autoComplete={id === "email" ? "email" : "name"} required />}
    </div>
  );
}

/** Contato demonstrativo (não envia dados) e rodapé como piso da própria cena. */
export function ContactSection({ reducedMotion }: { reducedMotion: boolean }) {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    setSent(true);
  };
  return (
    <section id="contato" className="ind-fluxo ind-contato" aria-labelledby="t-contato">
      <div className="ind-coluna">
        <h2 id="t-contato" className="ind-titulo ind-titulo-menor">{CONTACT.title}</h2>
        <form onSubmit={onSubmit} className="ind-form">
          <Field id="nome" label={CONTACT.name} />
          <Field id="email" label={CONTACT.email} type="email" />
          <Field id="mensagem" label={CONTACT.message} area />
          <MagneticButton type="submit" reducedMotion={reducedMotion}>{CONTACT.send}</MagneticButton>
          <p role="status" className="ind-status">{sent ? CONTACT.sent : ""}</p>
        </form>
      </div>
      <footer className="ind-rodape">
        <Wordmark />
        <p>{CONTACT.demo}</p>
        <p data-testid="assinatura" className="ind-assinatura">{SIGNATURE}</p>
      </footer>
    </section>
  );
}
