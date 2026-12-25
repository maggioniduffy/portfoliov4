import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROLES } from "@/content/roles";
import { GEO_VIEWS } from "@/content/views";

describe("engines", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : `${dir}/${f.name}`));

  it("stay free of React and Next", () => {
    for (const f of files("engines")) expect(readFileSync(f, "utf8"), f).not.toMatch(/from "(react|next)/);
  });
});

describe("map views", () => {
  it("only the fire chapter shows fires, and it hides the rivers", () => {
    const fires = Object.entries(GEO_VIEWS).filter(([, v]) => v.fires);
    expect(fires.map(([id]) => id)).toEqual(["fire"]);
    expect(GEO_VIEWS.fire.rivers).toBe(false);
  });
  it("role ids are unique", () => {
    expect(new Set(ROLES.map((r) => r.id)).size).toBe(ROLES.length);
  });
});

it("the fonts for the Open Graph images exist", () => {
  for (const f of ["heading", "body"]) expect(existsSync(`assets/og/instrument-${f}.ttf`)).toBe(true);
});
