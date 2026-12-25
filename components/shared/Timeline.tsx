"use client";
import type { CSSProperties } from "react";
import type { Role } from "@/content/roles";
import { roleStore } from "@/lib/scene";
import { useStore } from "@/lib/store";

export interface TimelineRole {
  id: Role["id"];
  kind: Role["kind"];
  months: number;
  title: string;
  org: string;
  text: string;
}

interface Props {
  label: string;
  previous: string;
  next: string;
  years: string[];
  roles: TimelineRole[];
}

const Chevron = ({ right = false }) => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={right ? "M2 2l6 6-6 6" : "M8 2L2 8l6 6"} />
  </svg>
);

/** Bars to choose a role from. Every role is in the HTML; the selected one is shown. */
export function Timeline({ label, previous, next, years, roles }: Props) {
  const stored = useStore(roleStore);
  const active = roles.some((r) => r.id === stored) ? stored : roleStore.initial;
  const step = (by: number) => {
    const i = roles.findIndex((r) => r.id === active);
    roleStore.set(roles[(i + by + roles.length) % roles.length].id);
  };
  return (
    <div className="timeline">
      <div className="ticks" role="group" aria-label={label}>
        {roles.map((r) => (
          <button
            key={r.id}
            type="button"
            className={r.kind}
            style={{ flexGrow: 3 + Math.sqrt(r.months), "--h": `${30 + r.months * 1.25}%` } as CSSProperties}
            aria-pressed={r.id === active}
            aria-label={`${r.title}, ${r.org}`}
            onClick={() => roleStore.set(r.id)}
          >
            <i />
          </button>
        ))}
      </div>
      <div className="years" aria-hidden="true">
        {years.map((y) => (
          <span key={y}>{y}</span>
        ))}
      </div>
      {/* On phones the bars are too narrow to be the only way to choose. */}
      <div className="steps">
        <button type="button" className="pill" aria-label={previous} onClick={() => step(-1)}>
          <Chevron />
        </button>
        <button type="button" className="pill" aria-label={next} onClick={() => step(1)}>
          <Chevron right />
        </button>
      </div>
      <div className="roles" aria-live="polite">
        {roles.map((r) => (
          <div key={r.id} className="role" data-on={r.id === active || undefined}>
            <div>
              <b>{r.title}</b> <span>{r.org}</span>
            </div>
            <p>{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
