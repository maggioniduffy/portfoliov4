import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import type { PortfolioTheme } from "./Header";

const RULES: Record<PortfolioTheme, { box: string; d: string }> = {
  geo: { box: "0 0 400 22", d: "M0 11 C40 2 70 20 110 11 S180 2 220 11 S290 20 330 11 S380 4 400 11" },
  software: { box: "0 0 400 14", d: "M0 7H120L128 1H250L262 13H330L336 7H400" },
};

/** The line under a card's label: flowing water on one side, a circuit trace on the other. */
export function Rule({ theme }: { theme: PortfolioTheme }) {
  const { box, d } = RULES[theme];
  return (
    <svg className="rule" viewBox={box} preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
      <path className="run" d={d} />
    </svg>
  );
}

export function Label({ num, children }: { num: string; children: ReactNode }) {
  return (
    <p className="label">
      <b>{num}</b>
      <span>{children}</span>
    </p>
  );
}

/** One full-screen section with its card. */
export function Chapter({ id, full, children }: { id: string; full?: boolean; children: ReactNode }) {
  return (
    <section className="chapter" id={id}>
      <div className="wrap">
        <div className={full ? "card full" : "card"}>{children}</div>
      </div>
    </section>
  );
}

export function Chips({ items }: { items: readonly string[] }) {
  return (
    <ul className="chips" role="list">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/** A pill that leaves the site. */
export function Out({ href, solid, children }: { href: string; solid?: boolean; children: ReactNode }) {
  return (
    <a className={solid ? "pill solid" : "pill"} href={href}>
      {children}
    </a>
  );
}

export function Shot({ href, label, image }: { href: string; label: string; image: StaticImageData }) {
  return (
    <a className="shot" href={href} aria-label={label}>
      <Image src={image} alt="" sizes="(max-width: 900px) calc(100vw - 80px), 424px" />
    </a>
  );
}

export function Kit({ rows }: { rows: { name: string; text: string }[] }) {
  return (
    <dl className="kit">
      {rows.map((r) => (
        <div key={r.name}>
          <dt>{r.name}</dt>
          <dd>{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Ring with live coordinates that follows the mouse. */
export function CursorRing() {
  return (
    <div className="ring" data-ring aria-hidden="true">
      <i />
      <span />
    </div>
  );
}
